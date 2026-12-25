/* ─────────────────────────────────────────────────────────────
   Il feed del blog, separato da quello dei capitoli: chi segue il
   libro ha scelto un canale lento, e non si ritrova le novità dentro.
   ───────────────────────────────────────────────────────────── */

import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts, summarize } from './blog';
import { t, type Locale } from './i18n';

/** Come per l'indice: niente articoli, niente feed. */
export const feedPaths = async (locale: Locale) =>
  (await getPosts(locale)).length > 0 ? [{ params: { feed: 'rss' } }] : [];

export async function blogFeed(context: APIContext, locale: Locale) {
  const posts = await getPosts(locale);
  return rss({
    title: t('blog.title', locale),
    description: t('blog.description', locale),
    site: context.site!,
    items: posts.map((entry) => {
      const { href, topic } = summarize(entry);
      return {
        title: entry.data.title,
        description: entry.data.excerpt,
        link: href,
        pubDate: new Date(`${entry.data.pubDate}T00:00:00Z`),
        categories: [topic],
      };
    }),
    customData: `<language>${locale === 'en' ? 'en' : 'it-IT'}</language>`,
  });
}
