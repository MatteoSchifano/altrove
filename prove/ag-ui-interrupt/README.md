# AG-UI 1.0: cosa succede quando un run si ferma

Un server HTTP locale finge di essere un agente (nessun modello, nessuna rete) e parla con il client ufficiale `@ag-ui/client`. Lo script prova le risposte che un'interfaccia può dare a un interrupt e conta quante richieste arrivano davvero al server.

```bash
npm install
npm run prova
```

L'agente finto accetta tutto: «OK» vuol dire che il client ha spedito, non che un agente vero avrebbe accettato.

L'uscita della prova del 23 dicembre 2026 è in [`risultato.txt`](./risultato.txt).
