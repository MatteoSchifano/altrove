/* ─────────────────────────────────────────────────────────────
   /llms.txt — l'indice del libro per gli agenti.

   Generato al build dalla content collection, con lo stesso
   cancello di rilascio degli RSS: elenca solo i capitoli usciti,
   in entrambe le lingue.
   ───────────────────────────────────────────────────────────── */

import type { APIContext } from 'astro';
import { AUTHOR } from '../data/author';
import { getReleasedChapters } from '../lib/chapters';
import { getPosts, postHref } from '../lib/blog';
import { localizedPath, type Locale } from '../lib/i18n';

/* Stesso comando mostrato in home (SkillInstall.astro). */
const SKILL_COMMAND = 'npx skills add MatteoSchifano/altrove';

export async function GET(context: APIContext) {
  const url = (path: string) => new URL(path, context.site).href;

  const list = async (lang: Locale) => {
    const chapters = await getReleasedChapters((data) => data.lang === lang);
    return chapters
      .sort((a, b) => Number(a.data.number) - Number(b.data.number))
      .map((c) => {
        const slug = c.id.slice(lang.length + 1);
        const excerpt = c.data.excerpt.replace(/\s+/g, ' ').trim();
        const href = url(localizedPath(`/chapters/${slug}/`, lang));
        return `- [${c.data.number} — ${c.data.title}](${href}): ${excerpt}`;
      })
      .join('\n');
  };

  const posts = [...(await getPosts('it')), ...(await getPosts('en'))];
  const blog = posts.length === 0 ? '' : `
## Blog

Novità provate qui, con codice e fonti · What's new, tested here, with code and sources:

${posts.map((p) => `- [${p.data.title}](${url(postHref(p))}) (${p.data.lang}, ${p.data.pubDate}): ${p.data.verdict}`).join('\n')}
`;

  const body = `# Altrove

> Un playground a capitoli su UX, motion design e tipografia.
> La UX migliore lascia l'utente essere altrove con la mente,
> perché l'interfaccia lavora per lui.

Altrove è un laboratorio personale in cui ogni capitolo è un esperimento
finito — un pattern di interazione, una famiglia di componenti, una
domanda sull'esperienza utente con la sua risposta articolata. Costruito
con Astro 6, CSS nativo (no Tailwind), Motion e View Transitions.

Autore · Author: [${AUTHOR.name}](${AUTHOR.url})

## Capitoli (italiano)

${await list('it')}

## Chapters (english)

${await list('en')}
${blog}
## Skill

I principi del libro, installabili in un agente · The book's principles, installable in an agent:

\`${SKILL_COMMAND}\`

## Optional

- [RSS feed (italiano)](${url('/rss.xml')})
- [RSS feed (english)](${url('/en/rss.xml')})
- [Sitemap](${url('/sitemap-index.xml')})
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
