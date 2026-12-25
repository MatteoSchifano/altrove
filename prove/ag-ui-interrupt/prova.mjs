/* Agente finto (nessun modello) + client vero @ag-ui/client: cosa succede
   quando un run si ferma ad aspettare una risposta. Vedi README.md. */
import http from 'node:http';
import { HttpAgent, buildResumeArray, isInterruptExpired } from '@ag-ui/client';
import { readFileSync } from 'node:fs';
const v = (p) => JSON.parse(readFileSync(`node_modules/${p}/package.json`)).version;

let hits = [], next;
const server = http.createServer((req, res) => {
  let b = ''; req.on('data', (c) => (b += c)).on('end', () => {
    const input = JSON.parse(b); hits.push(input);
    res.writeHead(200, { 'content-type': 'text/event-stream' });
    const send = (e) => res.write(`data: ${JSON.stringify(e)}\n\n`);
    send({ type: 'RUN_STARTED', threadId: input.threadId, runId: input.runId });
    const outcome = next?.(input) ?? { type: 'success' };
    if (outcome.type === 'interrupt') for (const i of outcome.interrupts) {
      send({ type: 'TOOL_CALL_START', toolCallId: i.toolCallId, toolCallName: 'sendEmail' });
      send({ type: 'TOOL_CALL_ARGS', toolCallId: i.toolCallId, delta: '{"to":"a@example.com"}' });
      send({ type: 'TOOL_CALL_END', toolCallId: i.toolCallId });
    }
    send({ type: 'RUN_FINISHED', threadId: input.threadId, runId: input.runId, outcome });
    res.end();
  });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;
const schema = { type: 'object', properties: { approved: { type: 'boolean' } }, required: ['approved'] };
const intr = (id, extra = {}) => ({ id, reason: 'tool_call', toolCallId: `tc-${id}`, message: `Invio ${id}?`, responseSchema: schema, ...extra });
const pause = async (...interrupts) => {
  next = () => ({ type: 'interrupt', interrupts });
  const a = new HttpAgent({ url, threadId: 't-' + Math.random().toString(36).slice(2) });
  a.messages = [{ id: 'u1', role: 'user', content: 'Manda la mail' }];
  await a.runAgent(); next = undefined; hits = []; return a;
};
const attempt = async (name, fn) => {
  let out; try { await fn(); out = 'OK'; } catch (e) { out = `${e.name}: ${e.message}`; }
  console.log(`\n[${name}]\n  esito: ${out}\n  richieste arrivate al server: ${hits.length}${hits[0]?.resume ? '\n  resume: ' + JSON.stringify(hits[0].resume) : ''}`);
};
console.log('node', process.version, '| @ag-ui/client', v('@ag-ui/client'), '| @ag-ui/core', v('@ag-ui/core'));
let a;
a = await pause(intr('1')); console.log('\npendingInterrupts dopo la pausa:', a.pendingInterrupts.length);
await attempt('nuovo messaggio con interrupt aperto', () => { a.addMessage({ id: 'u2', role: 'user', content: 'Anzi, che ore sono?' }); return a.runAgent(); });
console.log('  il messaggio resta nella cronologia locale:', a.messages.some((m) => m.id === 'u2'));
a = await pause(intr('1'));
await attempt('nuovo messaggio e annullamento nello stesso run', () => { a.addMessage({ id: 'u2', role: 'user', content: 'Anzi, che ore sono?' }); return a.runAgent({ resume: [{ interruptId: '1', status: 'cancelled' }] }); });
console.log('  ultimo messaggio arrivato al server:', hits[0]?.messages.at(-1)?.content);
a = await pause(intr('1'), intr('2'));
await attempt('due interrupt, una risposta sola', () => a.runAgent({ resume: [{ interruptId: '1', status: 'resolved', payload: { approved: true } }] }));
await attempt('buildResumeArray con una risposta sola', async () => buildResumeArray(a.pendingInterrupts, { 1: { status: 'resolved', payload: { approved: true } } }));
await attempt('due interrupt, approva uno e annulla l’altro', () => a.runAgent({ resume: buildResumeArray(a.pendingInterrupts, { 1: { status: 'resolved', payload: { approved: true } }, 2: { status: 'cancelled' } }) }));
const past = new Date(Date.now() + 300).toISOString();
a = await pause(intr('1', { expiresAt: past })); await new Promise((r) => setTimeout(r, 400));
console.log('\nisInterruptExpired:', isInterruptExpired(a.pendingInterrupts[0]));
await attempt('scaduto, risposta "approva"', () => a.runAgent({ resume: [{ interruptId: '1', status: 'resolved', payload: { approved: true } }] }));
await attempt('scaduto, rifiuto { approved: false }', () => a.runAgent({ resume: [{ interruptId: '1', status: 'resolved', payload: { approved: false } }] }));
await attempt('scaduto, annulla', () => a.runAgent({ resume: [{ interruptId: '1', status: 'cancelled' }] }));
a = await pause(intr('1'));
await attempt('risposta che non rispetta responseSchema', () => a.runAgent({ resume: [{ interruptId: '1', status: 'resolved', payload: { approved: 'forse' } }] }));
a = await pause(intr('1'));
const reloaded = new HttpAgent({ url, threadId: a.threadId, initialMessages: a.messages });
console.log('\npendingInterrupts dopo un ricaricamento (nuovo HttpAgent, stesso thread):', reloaded.pendingInterrupts.length);
await attempt('dopo il ricaricamento, nuovo messaggio senza resume', () => reloaded.runAgent());
const saved = JSON.parse(JSON.stringify(a.pendingInterrupts));
const restored = new HttpAgent({ url, threadId: a.threadId, initialMessages: a.messages });
restored.pendingInterrupts = saved; hits = [];
await attempt('dopo il ricaricamento, pendingInterrupts ripristinati a mano', () => restored.runAgent());
server.close();
