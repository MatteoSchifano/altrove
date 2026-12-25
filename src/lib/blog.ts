/* ─────────────────────────────────────────────────────────────
   Altrove · blog.ts — gli articoli del blog.

   Il libro tiene ciò che dura; il blog prova ciò che è appena uscito e
   rimanda al capitolo che lo spiega. La linea editoriale è in
   EDITORIALE.md: lo schema (content.config.ts) e i controlli qui sotto
   ne fanno rispettare la parte che una macchina può verificare. Se un
   articolo non li passa, il build si ferma.
   ───────────────────────────────────────────────────────────── */

import { existsSync } from 'node:fs';
import { getCollection, type CollectionEntry } from 'astro:content';
import { getOtherLocales, localizedPath, t, type Locale, type TranslationKey } from './i18n';
import { isPublic } from './blogGate.mjs';
import { coverFor } from './covers';
import { ROADMAP } from './roadmap';
import { resolveReadingTime } from './readingTime';

export type BlogEntry = CollectionEntry<'blog'>;
export type Topic = BlogEntry['data']['topic'];

/** Le rubriche, nell'ordine in cui si presentano. */
export const TOPICS: readonly Topic[] = ['interfaces', 'agents', 'bench', 'tools'];

export const topicLabel = (topic: Topic, locale: Locale) =>
  t(`blog.topic.${topic}` as TranslationKey, locale);

export const postSlug = (entry: BlogEntry) => entry.id.slice(entry.data.lang.length + 1);

export const postHref = (entry: BlogEntry) =>
  localizedPath(`/blog/${postSlug(entry)}/`, entry.data.lang);

export const ogPath = (entry: BlogEntry) => `/og/blog/${entry.data.lang}/${postSlug(entry)}.png`;

/** Data leggibile da una ISO "YYYY-MM-DD". */
export const formatDate = (iso: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'it-IT', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(`${iso}T00:00:00Z`));

/** I campi che le due versioni devono avere identici: sono fatti, non testo. */
const SHARED = ['format', 'topic', 'pubDate', 'updatedDate', 'draft', 'agent', 'reviewedOn'] as const;

function check(posts: BlogEntry[]) {
  const fail = (entry: BlogEntry, why: string): never => {
    throw new Error(`blog/${entry.id}: ${why}`);
  };
  const chapters = new Set(ROADMAP.map((r) => r.translationKey));

  for (const post of posts) {
    const { lang, translationKey, sources, chapters: related } = post.data;
    if (!post.id.startsWith(`${lang}/`)) fail(post, `"lang: ${lang}" non è la sua cartella`);

    const twins = posts.filter((p) => p.data.translationKey === translationKey && p !== post);
    if (twins.length !== 1 || twins[0]!.data.lang === lang) {
      fail(post, `serve una sola versione nell'altra lingua con translationKey "${translationKey}"`);
    }
    const twin = twins[0]!.data;
    for (const key of SHARED) {
      if (twin[key] !== post.data[key]) fail(post, `"${key}" è diverso nelle due lingue`);
    }
    if (twin.sources.map((s) => s.url).join() !== sources.map((s) => s.url).join()) {
      fail(post, 'le fonti sono diverse nelle due lingue');
    }
    /* Ciò che scrive un agente esce solo dopo che Matteo l'ha riletto. */
    if (post.data.agent && !post.data.draft && !post.data.reviewedOn) {
      fail(post, 'scritto da un agente e non ancora riletto: manca "reviewedOn"');
    }
    if (!coverFor(translationKey)) {
      fail(post, `manca la copertina src/assets/covers/${translationKey}.svg`);
    }
    const { kind } = post.data.cta;
    if (twin.cta.kind !== kind) fail(post, 'l’invito finale è diverso nelle due lingue');
    if (kind === 'chapter' && related.length === 0) fail(post, 'invita a un capitolo, ma non ne collega');
    if (kind === 'test' && !post.data.tested.code) fail(post, 'invita a rifare la prova, ma manca "tested.code"');
    const lost = related.find((key) => !chapters.has(key));
    if (lost) fail(post, `il capitolo "${lost}" non esiste`);
  }
}

/** Gli articoli visibili di una lingua, dal più recente. In dev anche le bozze. */
export async function getPosts(locale: Locale): Promise<BlogEntry[]> {
  const all = await getCollection('blog');
  check(all);
  return all
    .filter(({ data }) => data.lang === locale && (import.meta.env.DEV || isPublic(data)))
    .sort(
      (a, b) =>
        b.data.pubDate.localeCompare(a.data.pubDate) || a.data.title.localeCompare(b.data.title),
    );
}

/** Ciò che serve a una riga d'elenco. */
export interface PostSummary {
  href: string;
  translationKey: string;
  title: string;
  excerpt: string;
  topic: string;
  format: string;
  pubDate: string;
  date: string;
  readMinutes: number;
  draft: boolean;
}

export function summarize(entry: BlogEntry): PostSummary {
  const { lang, translationKey, title, excerpt, topic, format, pubDate, draft } = entry.data;
  return {
    translationKey,
    href: postHref(entry),
    title,
    excerpt,
    topic: topicLabel(topic, lang),
    format: t(`blog.format.${format}` as TranslationKey, lang),
    pubDate,
    date: formatDate(pubDate, lang),
    readMinutes: resolveReadingTime(entry.body, undefined),
    draft,
  };
}

/** Le rotte articolo di una lingua, ognuna con la sua traduzione. */
export async function postPaths(locale: Locale) {
  const alternates = await getPosts(getOtherLocales(locale)[0]!);
  return (await getPosts(locale)).map((entry) => {
    /* La card social si genera a mano (npm run og): un articolo senza
       la sua uscirebbe con un'immagine rotta ovunque lo si condivida. */
    if (!import.meta.env.DEV && !existsSync(`public${ogPath(entry)}`)) {
      throw new Error(`blog/${entry.id}: manca la card social. Lancia "npm run og".`);
    }
    return {
      params: { slug: postSlug(entry) },
      props: {
        entry,
        alt: alternates.find((e) => e.data.translationKey === entry.data.translationKey)!,
      },
    };
  });
}

/** La rotta dell'indice esiste solo se c'è almeno un articolo. */
export const blogIndexPaths = async (locale: Locale) =>
  (await getPosts(locale)).length > 0 ? [{ params: { index: undefined } }] : [];
