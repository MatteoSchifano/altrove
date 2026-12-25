/* Gli stessi quattro valori, scritti nella grammatica di una locale.
   Lo usano sia il server (primo render, anche senza JS) sia le tab. */
const VALUES = {
  int: 1234567,
  // quattro cifre: è lì che italiano e tedesco si separano (1999,50 / 1.999,50)
  money: 1999.5,
  percent: 0.7341,
  date: new Date('2026-05-13T09:24:00Z'),
};

export function localeValues(locale: string, currency: string) {
  return {
    int: new Intl.NumberFormat(locale).format(VALUES.int),
    // i decimali sono quelli propri di ogni valuta (lo yen non ne ha)
    cur: new Intl.NumberFormat(locale, { style: 'currency', currency }).format(VALUES.money),
    pct: new Intl.NumberFormat(locale, {
      style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1,
    }).format(VALUES.percent),
    // Fuso dichiarato: senza, ogni lettore vedrebbe un'ora diversa
    dt: new Intl.DateTimeFormat(locale, {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
      timeZone: 'Europe/Rome', timeZoneName: 'short',
    }).format(VALUES.date),
  };
}
