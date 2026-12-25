/* ─────────────────────────────────────────────────────────────
   check-chapters — il cancello meccanico dei capitoli.

   Controlla ciò che l'occhio salta: che italiano e inglese abbiano la
   stessa struttura, che ogni demo riceva la sua lingua, che le fonti
   siano le stesse nelle due versioni, e che le citazioni italiane
   della skill esistano ancora nel libro.

     node scripts/check-chapters.mjs          struttura
     node scripts/check-chapters.mjs --links  anche le URL, in rete
     node scripts/check-chapters.mjs 09 10    solo alcuni capitoli
   ───────────────────────────────────────────────────────────── */
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const args = process.argv.slice(2);
const only = args.filter((a) => /^\d\d$/.test(a));
const problems = [];
const problem = (where, what) => problems.push(`${where}: ${what}`);

const load = (lang) =>
  Object.fromEntries(
    readdirSync(new URL(`src/content/chapters/${lang}/`, root))
      .filter((f) => f.endsWith('.mdx'))
      .map((f) => [f.slice(0, 2), { path: `src/content/chapters/${lang}/${f}`, lang }]),
  );

function parse({ path, lang }) {
  const source = read(path);
  const fences = [...source.matchAll(/^```(\w*)/gm)].filter((_, i) => i % 2 === 0).map((m) => m[1]);
  const prose = source.replace(/^```[\s\S]*?^```/gm, '');
  return {
    path,
    lang,
    source,
    fences,
    fenceCount: [...source.matchAll(/^```/gm)].length,
    headings: [...prose.matchAll(/^(#{2,3}) /gm)].map((m) => m[1].length).join(''),
    demos: [...prose.matchAll(/<Demo .*?\btag="([^"]+)"/g)].map((m) => m[1]),
    sources: [...prose.matchAll(/\burl:\s*["']([^"']+)["']/g)].map((m) => m[1]),
    links: [...prose.matchAll(/\]\((https?:[^)\s]+)\)/g)].map((m) => m[1]),
    internal: [...prose.matchAll(/\]\((\/[^)\s]*)\)/g)].map((m) => m[1]),
    imports: [...prose.matchAll(/^import (\w+) from '([^']+)';/gm)].map((m) => [m[1], m[2]]),
    minutes: source.match(/^readMinutes: (\d+)$/m)?.[1],
  };
}

const it = load('it');
const en = load('en');
const urls = new Map();
const slugs = new Set(
  [...Object.values(it), ...Object.values(en)].map(({ path, lang }) => {
    const slug = path.split('/').at(-1).replace('.mdx', '');
    return `${lang === 'it' ? '' : '/en'}/chapters/${slug}/`;
  }),
);

for (const number of Object.keys(it)) {
  if (only.length && !only.includes(number)) continue;
  if (!en[number]) { problem(number, 'manca la versione inglese'); continue; }
  const a = parse(it[number]);
  const b = parse(en[number]);

  for (const key of ['headings', 'demos', 'fences', 'sources', 'links', 'minutes']) {
    const [x, y] = [a[key], b[key]].map((v) => JSON.stringify(v ?? null));
    if (x !== y) problem(number, `${key} diversi fra IT ed EN\n    it ${x}\n    en ${y}`);
  }

  for (const c of [a, b]) {
    const where = `${number}/${c.lang}`;
    if (c.fenceCount % 2) problem(where, 'blocco di codice non chiuso');
    if (c.demos.length < 4 || c.demos.length > 6) problem(where, `${c.demos.length} demo (4–6)`);
    if (new Set(c.sources).size !== c.sources.length) problem(where, 'fonte ripetuta');
    if (!c.sources.length) problem(where, 'nessuna fonte');
    for (const [name, from] of c.imports) {
      const file = new URL(from, new URL(c.path, root));
      if (!existsSync(file)) problem(where, `import inesistente ${from}`);
      const uses = c.source.match(new RegExp(`<${name}[\\s/>]`, 'g')) ?? [];
      if (!uses.length) problem(where, `import inutilizzato ${name}`);
      if (c.lang === 'en' && name !== 'Demo') {
        const tags = c.source.match(new RegExp(`<${name}(?:\\s[^>]*?)?/?>`, 'g')) ?? [];
        if (!tags.every((t) => t.includes('locale="en"'))) problem(where, `${name} senza locale="en"`);
      }
    }
    for (const href of c.internal) {
      if (href.startsWith('/chapters/') || href.startsWith('/en/')) {
        if (!slugs.has(href.split('#')[0])) problem(where, `link interno rotto ${href}`);
        if (href.startsWith('/en/') !== (c.lang === 'en')) problem(where, `link nella lingua sbagliata ${href}`);
      }
    }
    for (const url of [...c.sources, ...c.links]) urls.set(url, [...(urls.get(url) ?? []), where]);
  }
}

/* Le citazioni in corsivo e virgolette della skill sono letterali: se il
   libro cambia, devono cambiare anche loro. Si confrontano senza segni. */
if (!only.length) {
  const flat = (s) => s.toLowerCase().normalize('NFKC').replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const book = flat([...Object.values(it)].map(({ path }) => read(path)).join(' ') + read('MISSION.md'));
  const dir = '.claude/skills/altrove/';
  for (const file of readdirSync(new URL(dir, root)).filter((f) => f.endsWith('.md'))) {
    for (const [, quote] of read(dir + file).matchAll(/\*"([^"]+)"\*/g)) {
      if (!book.includes(flat(quote))) problem(`skill/${file}`, `citazione non più nel libro: ${quote}`);
    }
  }
}

if (args.includes('--links')) {
  const check = async (url) => {
    try {
      const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 (link check)' } });
      return res.status;
    } catch (e) { return e.name; }
  };
  const queue = [...urls.keys()];
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let url = queue.shift(); url; url = queue.shift()) {
      const status = await check(url);
      if (status !== 200) problem([...new Set(urls.get(url))].join(' '), `${status} ${url}`);
    }
  }));
  console.log(`${urls.size} URL controllate`);
}

console.log(problems.length ? problems.join('\n') : 'Capitoli in ordine.');
process.exitCode = problems.length ? 1 : 0;
