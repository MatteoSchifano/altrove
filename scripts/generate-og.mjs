/* ─────────────────────────────────────────────────────────────
   scripts/generate-og.mjs

   Genera le card 1200×630 per Open Graph e Twitter Card:
     public/og-default.png            home e pagine italiane
     public/og-default-en.png         home e pagine inglesi
     public/og/<it|en>/<slug>.png     una per capitolo
     public/og/blog/<it|en>/<slug>.png  una per articolo, bozze comprese

   Eseguibile via `npm run og`. Non fa parte del build: i PNG vanno
   committati, e rigenerati quando cambia un titolo.

   Stack: satori (HTML/JSX-like → SVG) + resvg (SVG → PNG).
   Font: Epilogue WOFF (già installato come dependency).
   ───────────────────────────────────────────────────────────── */

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { readChapters, readPosts } from './chapter-frontmatter.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

/* sharp arriva come dipendenza opzionale di Astro: se c'è, riduce i
   PNG a palette (circa un terzo del peso); se manca, restano interi. */
const sharp = await import('sharp').then((m) => m.default).catch(() => null);

/* satori non supporta WOFF2 (zlib+brotli) ma supporta WOFF (zlib).
   Usiamo @fontsource/epilogue (non-variable) che fornisce file .woff. */
const fonts = await Promise.all(
  [
    [400, 'normal'],
    [500, 'normal'],
    [400, 'italic'],
  ].map(async ([weight, style]) => ({
    name: 'Epilogue',
    weight,
    style,
    data: await readFile(
      resolve(
        ROOT,
        `node_modules/@fontsource/epilogue/files/epilogue-latin-${weight}-${style}.woff`,
      ),
    ),
  })),
);

const COPY = {
  it: {
    headline: 'Un playground a capitoli su UX, motion e tipografia.',
    quote: '«La UX migliore lascia l’utente essere altrove — perché lei lavora per lui.»',
    chapter: 'Capitolo',
    signature: 'Capitolo dopo capitolo.',
    blog: 'Provato qui.',
    topics: { interfaces: 'Interfacce', agents: 'Agenti', bench: 'Al banco', tools: 'Strumenti' },
  },
  en: {
    headline: 'A playground in chapters on UX, motion and typography.',
    quote: '“The best UX lets the user be elsewhere — because the interface is doing the work.”',
    chapter: 'Chapter',
    signature: 'Chapter by chapter.',
    blog: 'Tested here.',
    topics: { interfaces: 'Interfaces', agents: 'Agents', bench: 'On the bench', tools: 'Tools' },
  },
};

const el = (style, children) => ({ type: 'div', props: { style, children } });

/** Telaio comune: wordmark in alto, firma in basso, `body` al centro. */
function card(lang, body, signature = COPY[lang].signature) {
  return el(
    {
      width: '1200px',
      height: '630px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '72px 88px',
      background: 'linear-gradient(135deg, #fafaf9 0%, #f0ede8 100%)',
      fontFamily: 'Epilogue',
      color: '#1a1916',
    },
    [
      el({ display: 'flex', alignItems: 'center', gap: '20px' }, [
        el({
          width: '18px',
          height: '18px',
          borderRadius: '50%',
          background: '#c0734d',
          boxShadow: '0 0 0 8px rgba(192, 115, 77, 0.18)',
        }),
        el({ fontSize: '32px', fontWeight: 500, letterSpacing: '-0.01em' }, 'Altrove'),
      ]),
      el({ display: 'flex', flexDirection: 'column', gap: '36px' }, body),
      el(
        {
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '22px',
          color: '#6b6760',
          letterSpacing: '0.02em',
        },
        [el({}, 'altrove.dev'), el({}, signature)],
      ),
    ],
  );
}

const headline = (text, fontSize, maxWidth) =>
  el(
    {
      fontSize: `${fontSize}px`,
      fontWeight: 500,
      lineHeight: 1.1,
      letterSpacing: '-0.035em',
      maxWidth: `${maxWidth}px`,
      textWrap: 'balance',
      whiteSpace: 'pre-wrap',
    },
    text,
  );

const defaultCard = (lang) =>
  card(lang, [
    headline(COPY[lang].headline, 68, 940),
    el(
      {
        fontSize: '27px',
        fontStyle: 'italic',
        lineHeight: 1.45,
        color: '#6b6760',
        maxWidth: '800px',
      },
      COPY[lang].quote,
    ),
  ]);

/* Tipografia del titolo:
   - apostrofo tipografico, e la parola che lo contiene unita alla
     seguente (satori misura le parole prima del kerning e lascerebbe
     dopo «L’arte» uno spazio troppo largo);
   - un composto iniziale come «Type-as-you-go» va a capo dopo, mai
     su un trattino. */
const typeset = (title) =>
  title
    .replaceAll("'", '’')
    .replace(/(’\S*) /g, '$1\u00a0')
    .replace(/^(\S+-\S+-\S+) /, '$1\n');

const chapterCard = ({ lang, number, title }) =>
  card(lang, [
    el(
      { fontSize: '30px', letterSpacing: '0.02em', color: '#94502f' },
      `${COPY[lang].chapter} ${number}`,
    ),
    /* I titoli brevi stanno su una riga, i lunghi vanno su due. */
    headline(typeset(title), 92, 960),
  ]);

/* La copertina dell'articolo, ritagliata sul segno e colorata con la
   palette chiara di queste card (sul sito i colori li dà Cover.astro). */
const COVER_CSS = `.k,.p,.on,.al{stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.k{stroke:#1a1916}.dash{stroke:#8f8a82;stroke-dasharray:7 9}.p{fill:#fff;stroke:#1a1916}
.s{fill:#c9c4bc}.far{display:none}.i{fill:#1a1916}.a{fill:#d9614f}.al{stroke:#d9614f;stroke-width:5}.on{stroke:#1a1916}`;
async function cover(translationKey) {
  const file = resolve(ROOT, `src/assets/covers/${translationKey}.svg`);
  const svg = (await readFile(file, 'utf8'))
    .replace(/viewBox="[^"]*"/, 'viewBox="370 40 540 420"')
    .replace(/(<svg[^>]*>)/, `$1<style>${COVER_CSS}</style>`);
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 720 } }).render().asPng();
  return `data:image/png;base64,${Buffer.from(png).toString('base64')}`;
}

/* I titoli del blog dicono la notizia: più lunghi, quindi più piccoli,
   e con il disegno accanto. */
const postCard = async ({ lang, topic, title, translationKey }) =>
  card(
    lang,
    [
      el({ fontSize: '30px', letterSpacing: '0.02em', color: '#94502f' }, `Blog · ${COPY[lang].topics[topic]}`),
      el({ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }, [
        headline(typeset(title), 50, 610),
        { type: 'img', props: { src: await cover(translationKey), width: 386, height: 300 } },
      ]),
    ],
    COPY[lang].blog,
  );

async function render(markup, path) {
  const svg = await satori(markup, { width: 1200, height: 630, fonts });
  let png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
  if (sharp) {
    png = await sharp(png).png({ palette: true, compressionLevel: 9, effort: 10 }).toBuffer();
  }
  const out = resolve(ROOT, 'public', path);
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, png);
  return png.length;
}

const jobs = [
  ['og-default.png', defaultCard('it')],
  ['og-default-en.png', defaultCard('en')],
  ...readChapters().map((c) => [`og/${c.lang}/${c.slug}.png`, chapterCard(c)]),
  ...readPosts({ all: true }).map((p) => [`og/blog/${p.lang}/${p.slug}.png`, postCard(p)]),
];

let total = 0;
for (const [path, markup] of jobs) total += await render(await markup, path);

console.log(`✓ Generate ${jobs.length} immagini OG (${(total / 1024).toFixed(0)} KB in tutto)`);
