/* Apre la pagina in un Chrome senza finestra, preme «Elimina» due volte e
   scrive chi ha ricevuto il secondo gesto. Con --elenco dice cosa farebbe,
   senza aprire niente. Tutto resta nella pagina: nessun tasto o clic arriva
   al sistema. */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';

const VERSIONI = { 14: 'motion-14', 15: 'motion' };
const STRUTTURE = ['radice', 'due figli', 'frammento', 'schermo', 'nativo', 'no cancel'];
const GESTI = [
  { nome: 'secondo clic dopo 100 ms', tipo: 'clic', pausa: 100 },
  { nome: 'secondo clic dopo 200 ms', tipo: 'clic', pausa: 200 },
  { nome: 'secondo clic dopo 600 ms', tipo: 'clic', pausa: 600 },
  { nome: 'secondo Invio dopo 100 ms', tipo: 'invio', pausa: 100 },
  { nome: 'un clic solo', tipo: 'clic', pausa: null },
  { nome: 'Esc', tipo: 'esc', pausa: null, solo: ['nativo', 'no cancel'] }, // le altre finestre qui non lo ascoltano
];
const gestiDi = (s) => GESTI.filter((g) => (g.solo ? g.solo.includes(s) : s !== 'no cancel'));
const VOLTE = 5;
const PORTA = Number(process.env.PORTA ?? 4331);

if (process.argv.includes('--elenco')) {
  for (const v of Object.keys(VERSIONI)) for (const s of STRUTTURE) for (const g of gestiDi(s))
    console.log(`Motion ${v}, ${s}: clic su «Elimina…», ${g.tipo} con il fuoco su «Elimina», ${g.pausa === null ? 'poi niente' : `${g.pausa} ms, ${g.tipo} nello stesso punto`} (${VOLTE} volte)`);
  process.exit(0);
}

const { build } = await import('esbuild');
const versione = (p) => JSON.parse(readFileSync(new URL(`node_modules/${p}/package.json`, import.meta.url))).version;
const pacchi = {};
for (const [v, pacchetto] of Object.entries(VERSIONI)) {
  const r = await build({
    entryPoints: [new URL('pagina.jsx', import.meta.url).pathname], bundle: true, write: false, format: 'iife', jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"production"' }, alias: { 'motion/react': `${pacchetto}/react` },
  });
  pacchi[v] = r.outputFiles[0].text;
}
const server = createServer((req, res) => {
  const js = req.url.match(/^\/(\d+)\.js$/)?.[1];
  res.setHeader('content-type', js ? 'text/javascript' : 'text/html; charset=utf-8');
  const v = new URL(req.url, 'http://x').searchParams.get('v');
  res.end(js ? pacchi[js] : `<!doctype html><meta charset="utf-8"><title>prova</title><style>body{margin:0}</style><div id="root"></div><script src="/${v}.js"></script>`);
});
await new Promise((ok) => {
  server.once('error', (e) => { console.error(`La porta ${PORTA} non va (${e.code}). Scegline un'altra con PORTA=…`); process.exit(1); });
  server.listen(PORTA, '127.0.0.1', ok);
});

const SESSIONE = `prova-doppio-clic-${process.pid}`;
const ab = (...a) => execFileSync('agent-browser', ['--session', SESSIONE, ...a], { encoding: 'utf8' }).trim();
ab('open', 'about:blank');

/* I due gesti partono da qui e non da riga di comando, per tenere la pausa precisa. */
const ws = new WebSocket(ab('get', 'cdp-url'));
await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
let n = 0; const attese = new Map();
ws.onmessage = ({ data }) => { const m = JSON.parse(data); if (attese.has(m.id)) { attese.get(m.id)(m); attese.delete(m.id); } };
let sessionId;
const cdp = (method, params = {}) => new Promise((ok, no) => {
  const id = ++n; attese.set(id, (m) => (m.error ? no(new Error(`${method}: ${m.error.message}`)) : ok(m.result)));
  ws.send(JSON.stringify({ id, method, params, sessionId }));
});
const { targetInfos } = await cdp('Target.getTargets');
({ sessionId } = await cdp('Target.attachToTarget', { targetId: targetInfos.find((t) => t.type === 'page').targetId, flatten: true }));
await cdp('Emulation.setDeviceMetricsOverride', { width: 1000, height: 600, deviceScaleFactor: 1, mobile: false });
const { product } = await cdp('Browser.getVersion').catch(() => ({ product: 'Chrome' }));

const pausa = (ms) => new Promise((ok) => setTimeout(ok, ms));
const valuta = async (expression) => {
  const r = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  return r.result.value;
};
const quando = async (expression) => { for (let i = 0; i < 200; i++) { if (await valuta(expression)) return; await pausa(20); } throw new Error(`mai vero: ${expression}`); };
const clic = async ({ x, y }, clickCount = 1) => {
  const base = { x, y, button: 'left', clickCount };
  await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', ...base });
  await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', ...base });
};
const tasto = async (k) => {
  await cdp('Input.dispatchKeyEvent', { type: 'keyDown', ...k });
  await cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...k, text: undefined });
};
const invio = () => tasto({ key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' });
const esc = () => tasto({ key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
const centro = (sel) => valuta(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } })()`);

async function giro(v, s, g) {
  await cdp('Page.navigate', { url: `http://127.0.0.1:${PORTA}/?v=${v}&s=${encodeURIComponent(s)}` });
  await quando(`location.search.includes('v=${v}&') && new URLSearchParams(location.search).get('s') === '${s}' && !!document.querySelector('#apri')`);
  await valuta(`document.querySelector('#apri').focus()`);
  await clic(await centro('#apri'));
  await quando(`!!document.querySelector('#elimina')`);
  await pausa(500); // l'ingresso è finito
  const dove = await centro('#elimina');
  await valuta(`diario.length = premuti.length = 0; document.querySelector('#elimina').focus()`);
  const gesto = (c) => ({ clic: () => clic(dove, c), invio, esc })[g.tipo]();
  await gesto(1);
  if (g.pausa !== null) { await pausa(g.pausa); await gesto(2); }
  /* Il <dialog> ha uno sfondo suo, ::backdrop: segue la dissolvenza? */
  let sfumatura = '';
  if (['nativo', 'no cancel'].includes(s) && g.pausa === null) {
    await pausa(120);
    const o = await valuta(`(() => { const d = document.querySelector('dialog'); return d?.open && [getComputedStyle(d).opacity, getComputedStyle(d, '::backdrop').opacity].map(Number) })()`);
    sfumatura = o ? ` | durante l'uscita: finestra ${o[0] < 1 ? 'in dissolvenza' : 'piena'}, ::backdrop ${o[1] < 1 ? 'in dissolvenza' : 'pieno'}` : ' | chiusa subito, senza dissolvenza';
  }
  await pausa(700);
  const { diario, premuti, fuoco, resta } = await valuta(`({ diario, premuti, fuoco: document.activeElement.id || document.activeElement.localName, resta: uscitaInCorso() })`);
  const secondo = premuti[1];
  return {
    esito: `${diario.join(' + ') || 'niente'}${secondo ? ` | il secondo colpisce: ${secondo.chi}${secondo.uscita ? '' : ' (finestra già tolta)'}` : ''}${sfumatura}`,
    fuoco: resta ? 'nessuno, per React la finestra è ancora aperta' : fuoco,
    pausa: secondo && secondo.t - premuti[0].t,
  };
}

console.log(`motion ${versione('motion')} e ${versione('motion-14')}, react ${versione('react')}, ${product}, Node ${process.version}`);
console.log(`Ogni caso ${VOLTE} volte. Uscita: opacità, durata predefinita di Motion.\n`);
let peggiore = 0;
try {
  for (const s of STRUTTURE) for (const g of gestiDi(s)) for (const v of Object.keys(VERSIONI)) {
    const conta = new Map();
    for (let i = 0; i < VOLTE; i++) {
      const r = await giro(v, s, g);
      if (r.pausa) peggiore = Math.max(peggiore, r.pausa - g.pausa);
      const k = `${r.esito} | fuoco alla fine: ${r.fuoco}`;
      conta.set(k, (conta.get(k) ?? 0) + 1);
    }
    for (const [k, q] of conta) console.log(`${s.padEnd(10)} Motion ${v}  ${g.nome.padEnd(26)} ${q}/${VOLTE}  ${k}`);
  }
  console.log(`\nRitardo massimo sulla pausa chiesta fra i due clic: ${peggiore < 30 ? 'meno di 30 ms' : `${Math.round(peggiore)} ms`}`);
} finally { ws.close(); ab('close'); server.close(); server.closeAllConnections(); }
