/* Come si scrivono le cifre delle card statistiche: lo stesso formato
   nell'HTML e in ogni fotogramma, così l'ultimo è identico al primo render. */
export type Fmt = 'int' | 'pct' | 'dec';

export function statFormat(locale: string | undefined) {
  const tag = locale === 'en' ? 'en-US' : 'it-IT';
  // 'always' come nel capitolo 6: in italiano il punto manca sotto le cinque cifre
  const nfInt = new Intl.NumberFormat(tag, { useGrouping: 'always' });
  const nfDec = new Intl.NumberFormat(tag, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  return (v: number, kind: Fmt): string => {
    if (kind === 'int') return nfInt.format(Math.round(v));
    if (kind === 'pct') return `${Math.round(v)}%`;
    return nfDec.format(v); // dec
  };
}
