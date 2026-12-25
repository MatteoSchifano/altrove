/* Controlla ciò che di un articolo si può verificare senza leggerlo.
   Uso, dalla radice del repo:  node …/controlla.mjs <translationKey> [--senza-rete]
   ERRORE = da sistemare. AVVISO = da guardare e decidere. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const { positionals: [chiave], values } = parseArgs({ allowPositionals: true, options: { 'senza-rete': { type: 'boolean' } } });
if (!chiave) { console.error('Manca la translationKey.'); process.exit(2); }

let errori = 0;
const errore = (m) => { errori++; console.log(`ERRORE  ${m}`); };
const avviso = (m) => console.log(`AVVISO  ${m}`);

const leggi = (lang) => {
  const dir = join('src/content/blog', lang);
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.mdx'))) {
    const testo = readFileSync(join(dir, f), 'utf8');
    const [, fm, corpo] = testo.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
    if (fm && new RegExp(`^translationKey: ["']?${chiave}["']?\\s*$`, 'm').test(fm)) return { lang, slug: f.replace(/\.mdx$/, ''), fm, corpo };
  }
};
const post = ['it', 'en'].map((l) => leggi(l) ?? (errore(`${l}: nessun articolo con questa translationKey`), null)).filter(Boolean);
if (post.length < 2) process.exit(1);

const campo = (p, nome) => p.fm.match(new RegExp(`^\\s*${nome}: (.*)$`, 'm'))?.[1].replace(/\s+#.*$/, '').replace(/^(["'])(.*)\1$/, '$2');
/* Il testo che si legge: senza codice, import, tag e indirizzi. */
const prosa = (c) => c.replace(/```[\s\S]*?```/g, '').replace(/^import .*$/gm, '').replace(/<[^>]+>/g, ' ').replace(/\]\([^)]*\)/g, ']');
const VIETATE = {
  it: ['rivoluzionari', 'game changer', 'potente', 'potenti', 'imperdibil', 'nel mondo di oggi', 'scopriamo insieme', 'in conclusione', 'ho provato', 'abbiamo provato', 'attualmente'],
  en: ['revolutionary', 'game changer', 'game-changer', 'powerful', 'must-have', 'in today’s world', "in today's world", 'let’s explore', "let's explore", 'in conclusion', 'i tested', 'we tested', 'seamless', 'delve'],
};
const ASSOLUTI = { it: /(?<!\p{L})(mai|nessun[oa]?|sempre|ogni|tutt[iaeo])(?!\p{L})/giu, en: /\b(never|nobody|no one|always|every|all|none)\b/gi };
const LIMITI = { post: [250, 500], article: [700, 1300] };

for (const p of post) {
  const dove = `${p.lang}/${p.slug}`;
  const formato = campo(p, 'format');
  const testo = prosa(p.corpo);
  const parole = testo.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  const [min, max] = LIMITI[formato] ?? [0, Infinity];
  console.log(`— ${dove}: ${formato}, ${parole} parole`);
  if (parole > max) errore(`${dove}: ${parole} parole, il tetto è ${max}`);
  if (parole < min) avviso(`${dove}: ${parole} parole, di solito almeno ${min}`);

  const tutto = `${p.fm.replace(/^sources:[\s\S]*?(?=^\w)/m, '')}\n${testo}`;
  for (const v of VIETATE[p.lang]) if (tutto.toLowerCase().includes(v)) errore(`${dove}: «${v}»`);
  if (/\p{L}!/u.test(testo)) errore(`${dove}: punto esclamativo`);
  if (/\p{Extended_Pictographic}/u.test(tutto)) errore(`${dove}: emoji`);
  if (/[⌘⇧⌥⌃]/.test(campo(p, 'title'))) errore(`${dove}: nel titolo i tasti si scrivono come si cercano (Cmd, Shift)`);
  if (!/\d/.test(campo(p, 'version') ?? '')) avviso(`${dove}: "tested.version" non dice una versione`);
  const assoluti = [...new Set([...`${campo(p, 'title')} ${campo(p, 'verdict')} ${testo.replace(/`[^`]*`/g, '')}`.matchAll(ASSOLUTI[p.lang])].map((m) => m[0].toLowerCase()))];
  if (assoluti.length) avviso(`${dove}: regge la prova? ${assoluti.join(', ')}`);
  if (formato === 'article' && !/<(Figure|Demo)[\s>]/.test(p.corpo)) errore(`${dove}: un articolo lungo ha almeno una figura o una demo`);
  if (campo(p, 'draft') === 'false' && !campo(p, 'reviewedOn')) errore(`${dove}: non è bozza, ma manca la rilettura di Matteo`);
  if (!existsSync(`public/og/blog/${p.lang}/${p.slug}.png`)) errore(`${dove}: manca la card social, lancia npm run og`);
}

/* La firma: la pagina dice ai lettori chi ha scritto. Copiarla da un altro articolo è facile. */
const firme = post.map((p) => campo(p, 'agent'));
if (firme.some((f) => !f || f === 'NOME-AGENTE')) errore('agent: manca il nome di chi ha provato e scritto (null se è una persona)');
else if (firme[0] !== firme[1]) errore(`agent diverso nelle due lingue: ${firme.join(' / ')}`);
else console.log(`Firma: ${firme[0] === 'null' ? 'una persona' : firme[0]}. Sei tu?`);

/* I numeri a cifre devono dire le stesse cose nelle due lingue. */
const numeri = (p) => new Set((`${campo(p, 'verdict')} ${campo(p, 'what')} ${campo(p, 'setup')} ${prosa(p.corpo)}`).replace(/(\d)[.,](?=\d{3}\b)/g, '$1').replace(/(\d),(\d)/g, '$1.$2').match(/\d+(?:\.\d+)*/g) ?? []);
const [a, b] = post.map(numeri);
const diversi = [...a.symmetricDifference(b)];
if (diversi.length) avviso(`numeri presenti in una lingua sola: ${diversi.join(', ')}`);

const cover = `src/assets/covers/${chiave}.svg`;
if (!existsSync(cover)) errore(`manca ${cover}`);
else {
  const svg = readFileSync(cover, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  if (!svg.includes('viewBox="0 0 1200 500"')) errore('copertina: viewBox diverso da 0 0 1200 500');
  if (/<text|<image|<style/.test(svg)) errore('copertina: niente testo, immagini o stili dentro');
  if (/(?:stroke|fill)="(?!none")|style=/.test(svg)) errore('copertina: niente colori, solo le classi di Cover.astro');
  const accent = [...svg.matchAll(/class="([^"]*)"/g)].filter(([, c]) => /\b(a|al)\b/.test(c)).length;
  if (accent === 0) errore('copertina: manca l’elemento accent');
  if (accent > 1) avviso(`copertina: ${accent} forme accent. Va bene solo se sono un oggetto solo`);
}

const codice = campo(post[0], 'code');
if (codice) for (const f of ['README.md', 'risultato.txt', 'package.json', 'package-lock.json']) if (!existsSync(join(codice, f))) (f.startsWith('package') ? avviso : errore)(`${codice}: manca ${f}`);
if (!codice && campo(post[0], 'format') === 'article') errore('un articolo lungo ha il codice della prova in prove/');

if (!values['senza-rete']) {
  const url = [...post[0].fm.matchAll(/^\s+url: ["']?([^"'\s]+)/gm)].map((m) => m[1]);
  await Promise.all(url.map(async (u) => {
    try {
      const r = await fetch(u, { redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'Mozilla/5.0 (controllo link)' } });
      if (r.status === 404 || r.status === 410) errore(`fonte ${r.status}: ${u}`);
      else if (!r.ok) avviso(`fonte ${r.status}, aprila a mano: ${u}`);
    } catch (e) { avviso(`fonte non raggiunta (${e.name}): ${u}`); }
  }));
}
console.log(errori ? `\n${errori} errori` : '\nNessun errore');
process.exit(errori ? 1 : 0);
