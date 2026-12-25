// @ts-check
import { defineConfig } from 'astro/config';

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

import { readChapters, readPosts } from './scripts/chapter-frontmatter.mjs';

const posts = readPosts();

const SITE = 'https://altrove.dev';

/* ─── hreflang della sitemap ─────────────────────────────────
   L'opzione `i18n` di @astrojs/sitemap accoppia le pagine con lo
   stesso path, ma gli slug sono tradotti: le coppie IT/EN si fanno
   qui tramite `translationKey`, con gli stessi codici dell'HTML
   (it, en, x-default → italiano). La 404 la esclude già
   l'integrazione. lastmod solo sugli articoli, che hanno una data vera. */
function sitemapAlternates() {
  /** @type {Map<string, Record<string, string>>} */
  const pairs = new Map([['home', { it: '/', en: '/en/' }]]);
  for (const { lang, slug, translationKey } of readChapters()) {
    const prefix = lang === 'it' ? '' : `/${lang}`;
    const pair = pairs.get(translationKey) ?? {};
    pair[lang] = `${prefix}/chapters/${slug}/`;
    pairs.set(translationKey, pair);
  }
  if (posts.length > 0) pairs.set('blog', { it: '/blog/', en: '/en/blog/' });
  for (const { lang, slug, translationKey } of posts) {
    const pair = pairs.get(`blog/${translationKey}`) ?? {};
    pair[lang] = `${lang === 'it' ? '' : `/${lang}`}/blog/${slug}/`;
    pairs.set(`blog/${translationKey}`, pair);
  }

  /** @type {Map<string, { lang: string, url: string }[]>} */
  const byUrl = new Map();
  for (const { it, en } of pairs.values()) {
    if (!it || !en) continue;
    const links = [
      { lang: 'it', url: SITE + it },
      { lang: 'en', url: SITE + en },
      { lang: 'x-default', url: SITE + it },
    ];
    byUrl.set(SITE + it, links);
    byUrl.set(SITE + en, links);
  }
  return byUrl;
}

const alternates = sitemapAlternates();
const lastmod = new Map(
  posts.map((p) => [
    `${SITE}${p.lang === 'it' ? '' : `/${p.lang}`}/blog/${p.slug}/`,
    p.updatedDate ?? p.pubDate,
  ]),
);

// https://astro.build/config
export default defineConfig({
  // Dominio canonico di Altrove. Usato per RSS, sitemap,
  // canonical link e qualsiasi URL assoluto.
  site: SITE,

  // Un solo URL per pagina, con lo slash finale (lo stesso di
  // canonical, sitemap e RSS). In produzione l'altra forma è
  // reindirizzata da vercel.json.
  trailingSlash: 'always',

  // Italian default at /, English at /en/.
  // prefixDefaultLocale: false → l'italiano vive sulla root,
  // l'inglese sotto /en/. La logica di routing è gestita dai
  // file in src/pages/ + src/pages/en/.
  i18n: {
    locales: ['it', 'en'],
    defaultLocale: 'it',
    routing: {
      prefixDefaultLocale: false,
    },
  },
  // Il codice nei testi usa gli inchiostri del sito, non un tema
  // d'editor: i colori sono in ReadingBody.astro, chiaro e scuro compresi.
  markdown: { shikiConfig: { theme: 'css-variables' } },
  integrations: [
    mdx(),
    sitemap({
      serialize(item) {
        const links = alternates.get(item.url);
        const date = lastmod.get(item.url);
        return { ...item, ...(links && { links }), ...(date && { lastmod: date }) };
      },
    }),
  ],
});
