/* I capitoli veri, per le demo che li nominano: titoli, tag e URL
   vengono dalla content collection al build, così i dati di esempio
   non possono andare fuori sincrono col libro. */
import { getChapters } from '../../lib/chapters';
import { localizedPath, type Locale } from '../../lib/i18n';

export async function listChapters(locale: Locale) {
  const all = await getChapters((d) => d.lang === locale);
  return all
    .map((e) => ({
      number: e.data.number,
      title: e.data.title.replace(/'/g, '’'),
      excerpt: e.data.excerpt.replace(/'/g, '’'),
      tags: e.data.tags,
      body: e.body ?? '',
      href: localizedPath(`/chapters/${e.id.slice(locale.length + 1)}/`, locale),
    }))
    .sort((a, b) => a.number.localeCompare(b.number));
}
