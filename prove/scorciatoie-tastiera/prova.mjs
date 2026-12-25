/* Costruisce la pagina, compila il programma che preme i tasti, lo esegue
   e riassume: per ogni scorciatoia, quali combinazioni la fanno partire. */
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const qui = import.meta.dirname;
const dir = mkdtempSync(join(tmpdir(), 'scorciatoie-'));
try {
  const { outputFiles } = await build({ entryPoints: [join(qui, 'pagina.js')], bundle: true, write: false, define: { 'process.env.NODE_ENV': '"production"' } });
  const js = outputFiles[0].text.replaceAll('</script', '<\\/script');
  writeFileSync(join(dir, 'pagina.html'), `<!doctype html><meta charset="utf-8"><body><script>${js}</script>`);
  execFileSync('swiftc', ['-o', join(dir, 'premi-tasti'), join(qui, 'premi.swift')], { stdio: ['ignore', 'ignore', 'ignore'] });
  const righe = execFileSync(join(dir, 'premi-tasti'), [join(dir, 'pagina.html')], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
    .split('\n').filter((r) => r.startsWith('{')).map((r) => JSON.parse(r));

  const [{ layout, nome, ua, etichette }] = righe;
  const premuti = righe.filter((r) => r.tasto);
  const persi = premuti.filter((r) => !r.evento);
  /* Ogni tasto si chiama come il carattere che scrive da solo. */
  const base = Object.fromEntries(premuti.filter((r) => r.mod === '').map((r) => [r.tasto, r.tasto.startsWith('tastierino') ? r.tasto : r.evento?.key]));
  const dove = (r) => `${r.mod}${base[r.tasto]}`;

  console.log(`layout: ${layout} («${nome}»)\nmotore: ${ua}\ncombinazioni premute: ${premuti.length}, senza evento: ${persi.length}\n`);
  console.log('scorciatoia   etichetta  parte con');
  for (const s of Object.keys(etichette)) {
    const chi = premuti.filter((r) => r.evento?.fa.includes(s)).map(dove);
    console.log(`${s.padEnd(14)}${etichette[s].padEnd(11)}${chi.join('  ') || 'nessuna combinazione'}`);
  }
  console.log('\ncome si scrive il segno, e cosa riferisce il browser aggiungendo ⌘');
  for (const segno of ['/', '?', '[', ']', '`', '\\', ';', '=']) {
    const r = premuti.find((x) => x.evento?.key === segno && !x.mod.includes('⌘') && !x.tasto.startsWith('tastierino'));
    const conCmd = r && premuti.find((x) => x.tasto === r.tasto && x.mod === `${r.mod}⌘`);
    console.log(`${segno}  ${r ? dove(r).padEnd(5) : '—'}  → ${conCmd ? `${dove(conCmd)} riferisce «${conCmd.evento.key}»` : ''}`);
  }
  console.log('\nscorciatoie registrate');
  for (const r of righe.filter((x) => x.registrata)) console.log(`${r.registrata}: ${r.parte.length ? `parte ${r.parte.join(' e ')}` : 'non parte niente'}`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
