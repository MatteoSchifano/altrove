/* Come si scrivono le cifre del conteggio: lo stesso formato nell'HTML
   e in ogni fotogramma, così l'ultimo è identico al primo render. */
export type Format = 'int' | 'time' | 'pct';

// 'always': in italiano il punto manca sotto le cinque cifre, e il
// conteggio passerebbe da 9999 a 10.000 cambiando forma a metà corsa
export const countFormat = (locale?: string) => new Intl.NumberFormat(locale, { useGrouping: 'always' });

export function formatValue(v: number, kind: Format, fmt: Intl.NumberFormat): string {
  const n = Math.round(v);
  if (kind === 'int') return fmt.format(n);
  if (kind === 'pct') return `${n}%`;
  // time: secondi → "m:ss"
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
}
