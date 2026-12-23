/* ─────────────────────────────────────────────────────────────
   /en/rss.xml — RSS feed for English chapters.
   ───────────────────────────────────────────────────────────── */

import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getReleasedChapters, releaseEpoch } from '../../lib/chapters';
import { t, localizedPath } from '../../lib/i18n';

export async function GET(context: APIContext) {
  const chapters = (
    await getReleasedChapters((data) => data.lang === 'en')
  ).sort((a, b) => Number(b.data.number) - Number(a.data.number));

  return rss({
    title: t('site.title', 'en'),
    description: t('site.description', 'en'),
    site: context.site!,
    items: chapters.map((c) => {
      const slug = c.id.startsWith('en/') ? c.id.slice(3) : c.id;
      const releaseAt = releaseEpoch(c.data.releaseDate);
      return {
        title: `${t('chapter.chapter', 'en')} ${c.data.number} · ${c.data.title}`,
        description: c.data.excerpt,
        link: localizedPath(`/chapters/${slug}/`, 'en'),
        pubDate: releaseAt === null ? undefined : new Date(releaseAt),
        categories: c.data.tags,
      };
    }),
    customData: '<language>en</language>',
    stylesheet: undefined,
  });
}
