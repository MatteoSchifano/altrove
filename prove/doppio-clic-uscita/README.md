# Motion 15: dove finisce il secondo clic mentre la finestra esce

Una lista di messaggi, una finestra di conferma davanti e due gesti ravvicinati su «Elimina». Lo script guarda chi riceve il secondo, con Motion 14.14.0 e 15.0.3, su sei finestre costruite in modo diverso:

- **radice:** uno sfondo animato con il pannello dentro;
- **due figli:** sfondo e pannello, ognuno figlio diretto di `AnimatePresence`;
- **frammento:** sfondo e pannello fratelli, dentro un `Fragment`;
- **schermo:** come *radice*, più un riquadro trasparente che resta fino a `onExitComplete` (rimedio);
- **nativo:** un `<dialog>` aperto con `showModal()` (rimedio);
- **no cancel:** come *nativo*, senza intercettare Esc.

Servono Node 22 o più recente e [agent-browser](https://github.com/vercel-labs/agent-browser) con il suo Chrome.

```bash
npm install
npm run prova                 # circa cinque minuti
node prova.mjs --elenco       # dice cosa farebbe, senza aprire niente
```

Il browser è senza finestra e apre solo una pagina locale (porta 4331, si cambia con `PORTA`). Clic e tasti arrivano a quella pagina, non al sistema, e «Elimina» non elimina niente: scrive una riga in un diario.

**Le controprove.** Dopo 600 ms la finestra non c'è più, e il secondo clic deve arrivare alla lista con tutte e due le versioni. Un clic solo deve eliminare una volta.

**Cosa non dice.** I clic li fa un programma, sempre nello stesso punto. Safari, Firefox, il tocco e le librerie di componenti che usano Motion non sono provati.

L'uscita della prova del 23 dicembre 2026 è in [`risultato.txt`](./risultato.txt).
