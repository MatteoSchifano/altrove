/* Una casella di posta con una finestra di conferma davanti.
   ?s=<struttura> sceglie come è costruita la finestra. "motion/react" è
   la 14 o la 15: lo decide prova.mjs quando prepara il file. */
import { Fragment, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';

const struttura = new URLSearchParams(location.search).get('s');
const dissolvi = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } };
const sfondo = { position: 'fixed', inset: 0, background: 'rgb(0 0 0 / .4)' };
const centro = { position: 'fixed', top: '50%', left: '50%', translate: '-50% -50%', width: 360, padding: 24, background: '#fff' };

/* Il diario: cosa è successo, e se la finestra c'era ancora. */
window.diario = [];
const segna = (cosa) => window.diario.push(cosa);
window.uscitaInCorso = () => !!document.querySelector('[data-finestra]');
window.premuti = [];
addEventListener('pointerdown', (e) => {
  const chi = e.target.closest('[data-chi]')?.dataset.chi ?? e.target.localName;
  window.premuti.push({ t: e.timeStamp, chi, uscita: window.uscitaInCorso() });
}, true);

function Contenuto({ conferma, chiudi }) {
  return (
    <>
      <p>Eliminare il messaggio?</p>
      <button data-chi="annulla" onClick={chiudi}>Annulla</button>{' '}
      <button data-chi="elimina" id="elimina" autoFocus onClick={conferma}>Elimina</button>
    </>
  );
}

/* Il <dialog> del browser, aperto con showModal: finché è aperto, la pagina dietro è ferma. */
function Nativo({ children, chiudi }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <motion.dialog ref={ref} {...dissolvi} data-finestra data-chi="finestra" onCancel={chiudi && ((e) => { e.preventDefault(); chiudi(); })}>
      {children}
    </motion.dialog>
  );
}

function App() {
  const [aperta, setAperta] = useState(false);
  const [schermo, setSchermo] = useState(false);
  const chiudi = () => setAperta(false);
  const apri = () => { setAperta(true); setSchermo(true); };
  const conferma = () => { segna('elimina'); chiudi(); };
  const c = <Contenuto conferma={conferma} chiudi={chiudi} />;

  const finestre = {
    /* Uno sfondo animato, con il pannello dentro. */
    radice: aperta && <motion.div key="f" {...dissolvi} style={sfondo} data-finestra data-chi="sfondo"><div style={centro} data-chi="pannello">{c}</div></motion.div>,
    /* Sfondo e pannello, ognuno figlio diretto di AnimatePresence. */
    'due figli': [
      aperta && <motion.div key="s" {...dissolvi} style={sfondo} data-finestra data-chi="sfondo" />,
      aperta && <motion.div key="p" {...dissolvi} style={centro} data-finestra data-chi="pannello">{c}</motion.div>,
    ],
    /* Sfondo e pannello fratelli, dentro un solo figlio. */
    frammento: aperta && (
      <Fragment key="f">
        <motion.div {...dissolvi} style={sfondo} data-finestra data-chi="sfondo" />
        <motion.div {...dissolvi} style={centro} data-finestra data-chi="pannello">{c}</motion.div>
      </Fragment>
    ),
    nativo: aperta && <Nativo key="f" chiudi={chiudi}>{c}</Nativo>,
    /* Lo stesso, senza intercettare Esc. */
    'no cancel': aperta && <Nativo key="f">{c}</Nativo>,
  };
  finestre.schermo = finestre.radice;

  return (
    <>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {Array.from({ length: 12 }, (_, i) => (
          <li key={i}>
            <button data-chi="messaggio" style={{ width: '100%', height: 50 }} onClick={() => segna('apre un messaggio')}>Messaggio {i + 1}</button>
          </li>
        ))}
      </ul>
      <button id="apri" style={{ position: 'fixed', top: 0, right: 0 }} onClick={apri}>Elimina…</button>
      {struttura === 'schermo' && schermo && <div data-chi="schermo" style={{ position: 'fixed', inset: 0 }} />}
      <AnimatePresence onExitComplete={() => setSchermo(false)}>{finestre[struttura]}</AnimatePresence>
    </>
  );
}

flushSync(() => createRoot(document.getElementById('root')).render(<App />));
