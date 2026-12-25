/* ─────────────────────────────────────────────────────────────
   blogGate.mjs — quando un articolo è pubblico.

   Un articolo esce se non è bozza e se la sua data è arrivata (giorno
   di Roma). Finché non esce NON esiste: niente pagina, indice, feed,
   sitemap né llms.txt. È diverso dai capitoli, che si aprono da soli
   sul client: qui pubblicare è sempre un deploy.

   ALTROVE_DRAFTS=1 include le bozze anche in un build, per provarle.
   Lo fanno da sole le anteprime di Vercel: Matteo legge lì l'articolo
   della PR, prima di approvarlo. In produzione mai.
   In .mjs perché lo leggono sia Astro sia astro.config/gli script.
   ───────────────────────────────────────────────────────────── */

/** Oggi a Roma, "YYYY-MM-DD". */
export const today = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(new Date());

export const draftsIncluded = () =>
  process.env.VERCEL_ENV !== 'production' &&
  (process.env.ALTROVE_DRAFTS === '1' || process.env.VERCEL_ENV === 'preview');

/** @param {{ draft: boolean, pubDate: string }} post */
export const isPublic = ({ draft, pubDate }) =>
  draftsIncluded() || (!draft && pubDate <= today());
