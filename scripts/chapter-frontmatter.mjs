/* Lettura minima del frontmatter dei capitoli, per chi gira fuori da
   Astro (astro.config per la sitemap, generate-og per le immagini), dove
   `getCollection` non esiste. Legge solo campi scalari su una riga. */
import { readFileSync, readdirSync } from 'node:fs';

const CHAPTERS = new URL('../src/content/chapters/', import.meta.url);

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
