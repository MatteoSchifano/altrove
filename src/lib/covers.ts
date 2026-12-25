/* ─────────────────────────────────────────────────────────────
   Le copertine del blog: un SVG per articolo, in src/assets/covers,
   con il nome della translationKey. Niente testo dentro (vale per le
   due lingue) e niente colori: solo le classi di Cover.astro, così
   seguono il tema.
   ───────────────────────────────────────────────────────────── */
const files = import.meta.glob<string>('../assets/covers/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export const coverFor = (translationKey: string): string | undefined =>
  files[`../assets/covers/${translationKey}.svg`];
