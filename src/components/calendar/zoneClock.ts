/* L'ora di un fuso, con il solo Intl. Tutti i conti passano da Date.UTC:
   il fuso di chi guarda non deve entrarci mai. */
const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

/** L'ora "da parete" di un istante, scritta come se fosse UTC. */
export function zoneClock(timeZone: string) {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone, hourCycle: 'h23',
    year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: 'numeric', second: 'numeric',
  });
  const wall = (instant: number) => {
    const p: Record<string, number> = {};
    for (const { type, value } of fmt.formatToParts(instant)) p[type] = Number(value);
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  };
  const offset = (instant: number) => wall(instant) - Math.floor(instant / 1000) * 1000;

  /** Il primo minuto con lo scarto nuovo, sapendo che cambia fra `lo` e `hi`. */
  const changeBetween = (lo: number, hi: number) => {
    const before = offset(lo);
    let [a, b] = [Math.floor(lo / MIN), Math.ceil(hi / MIN)];
    while (b - a > 1) {
      const mid = Math.floor((a + b) / 2);
      if (offset(mid * MIN) === before) a = mid; else b = mid;
    }
    return b * MIN;
  };
  const describe = (at: number) => {
    const shift = offset(at) - offset(at - MIN);
    const to = wall(at);
    // from: cosa segnava l'orologio un attimo prima; to: cosa segna dopo
    return { at, from: to - shift, to, shift };
  };

  /** I prossimi cambi d'ora. Può tornarne meno di `count`: le leggi cambiano. */
  const nextChanges = (now: number, count: number) => {
    const found: ReturnType<typeof describe>[] = [];
    for (let t = now, i = 0; i < 400 && found.length < count; i++, t += DAY) {
      if (offset(t) !== offset(t + DAY)) found.push(describe(changeBetween(t, t + DAY)));
    }
    return found;
  };

  /** Quante volte esiste quest'ora locale: mai, una, due. */
  const resolve = (local: number) => {
    const [before, after] = [offset(local - DAY), offset(local + DAY)];
    const instants = [...new Set([before, after])]
      .map((o) => ({ instant: local - o, offset: o }))
      .filter((c) => offset(c.instant) === c.offset)
      .sort((a, b) => a.instant - b.instant);
    const change = before === after ? null : describe(changeBetween(local - DAY, local + DAY));
    return { instants, change };
  };

  return { offset, wall, nextChanges, resolve };
}

/** "+02:00" */
export function offsetLabel(ms: number): string {
  const m = Math.round(Math.abs(ms) / MIN);
  return `${ms < 0 ? '-' : '+'}${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}
