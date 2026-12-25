/* Lettura minima del frontmatter di capitoli e articoli, per chi gira fuori da
   Astro (astro.config per la sitemap, generate-og per le immagini), dove
   `getCollection` non esiste. Legge solo campi scalari su una riga. */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { isPublic } from '../src/lib/blogGate.mjs';

const CHAPTERS = new URL('../src/content/chapters/', import.meta.url);
const BLOG = new URL('../src/content/blog/', import.meta.url);

function field(frontmatter, key) {
  const raw = frontmatter.match(new RegExp(`^${key}:[ \\t]*(.*)$`, 'm'))?.[1]?.trim();
  if (!raw) return undefined;
  if (raw.startsWith('"')) return JSON.parse(raw);
  if (raw.startsWith("'")) return raw.slice(1, -1).replaceAll("''", "'");
  return raw;
}

/** Tutti i capitoli non-bozza. `slug` è il nome del file senza .mdx. */
export function readChapters() {
  return ['it', 'en'].flatMap((lang) =>
    readdirSync(new URL(`${lang}/`, CHAPTERS))
      .filter((file) => /\.mdx?$/.test(file))
      .sort()
      .map((file) => {
        const source = readFileSync(new URL(`${lang}/${file}`, CHAPTERS), 'utf8');
        const fm = source.split(/^---\s*$/m)[1] ?? '';
        const chapter = {
          lang,
          slug: file.replace(/\.mdx?$/, ''),
          number: field(fm, 'number'),
          title: field(fm, 'title'),
          translationKey: field(fm, 'translationKey'),
          draft: field(fm, 'draft') === 'true',
        };
        if (!chapter.number || !chapter.title || !chapter.translationKey) {
          throw new Error(`Frontmatter incompleto: ${lang}/${file}`);
        }
        return chapter;
      })
      .filter((chapter) => !chapter.draft),
  );
}

/** Gli articoli del blog. Di norma solo quelli usciti; `all` include
    bozze e date future (la card social si prepara prima di pubblicare). */
export function readPosts({ all = false } = {}) {
  return ['it', 'en'].flatMap((lang) => {
    const dir = new URL(`${lang}/`, BLOG);
    return (existsSync(dir) ? readdirSync(dir) : [])
      .filter((file) => /\.mdx?$/.test(file))
      .sort()
      .map((file) => {
        const fm = readFileSync(new URL(file, dir), 'utf8').split(/^---\s*$/m)[1] ?? '';
        const post = {
          lang,
          slug: file.replace(/\.mdx?$/, ''),
          title: field(fm, 'title'),
          topic: field(fm, 'topic'),
          translationKey: field(fm, 'translationKey'),
          pubDate: field(fm, 'pubDate'),
          updatedDate: field(fm, 'updatedDate'),
          draft: field(fm, 'draft') !== 'false',
        };
        if (!post.title || !post.translationKey || !post.topic || !post.pubDate) {
          throw new Error(`Frontmatter incompleto: blog/${lang}/${file}`);
        }
        return post;
      })
      .filter((post) => all || isPublic(post));
  });
}
