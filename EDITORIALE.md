# La linea editoriale del blog

*Versione 5, 25 dicembre 2026. Qui stanno le regole; l'ordine di lavoro dell'agente sta nella skill [`blog-altrove`](./.agents/skills/blog-altrove/SKILL.md), che le legge da qui. Una regola si cambia in questo file, una volta sola.*

## La promessa

> **Proviamo le novità dell'interfaccia prima di parlarne.**

Chi legge un articolo di Altrove sa cosa è uscito, cosa succede davvero quando lo si usa e cosa cambia nel suo lavoro. Tutto il resto, cioè dire che una cosa è uscita, lo fanno già in tanti e più in fretta.

**Il libro e il blog.** I capitoli tengono ciò che dura, e restano lenti: uno alla volta, finiti al 100%. Il blog prova ciò che è appena uscito e rimanda al capitolo che spiega il principio. Se una prova rivela qualcosa che resterà vero tra tre anni, il suo posto è un capitolo. «Resisti alle librerie» vale per costruire Altrove, non per provarle: il blog le prova anche per dire quando non servono.

## Per chi

Per chi costruisce interfacce e deve decidere: designer che scrivono codice, frontend developer che curano il dettaglio, chi disegna prodotti con dentro un agente. Sa già cos'è un componente. Non ha tempo di provare tutto, e per questo legge noi.

## Le quattro rubriche

| Rubrica | `topic` | Ci entra | Non ci entra |
|---|---|---|---|
| **Interfacce** | `interfaces` | Novità di UI, UX e design: API del browser, pattern nuovi, cambi importanti nei grandi prodotti | Tendenze dell'anno, gallerie di ispirazione |
| **Agenti** | `agents` | AG-UI, interfacce generate, approvazioni, conversazioni con un agente | Agenti senza interfaccia, prompt engineering |
| **Al banco** | `bench` | Modelli e strumenti AI messi alla prova su frontend e grafica, con lo stesso compito per tutti | Classifiche altrui, annunci di modelli |
| **Strumenti** | `tools` | Librerie open source, skill grafiche, plugin | Prodotti chiusi che non si possono provare, elenchi «10 librerie che…» |

Se un tema non sta in nessuna delle quattro, non è per noi.

## La regola che decide

**Senza una prova nostra non si pubblica.** Una prova è una demo che gira, una misura, un confronto a parità di compito, o un caso limite cercato apposta. Leggere la documentazione e riassumerla non lo è.

L'agente può arrivare in fondo e non pubblicare niente. È un esito buono: meglio una settimana vuota che un articolo che si poteva leggere altrove.

### Scegliere il tema: quattro sì

1. **È nuovo?** Uscito o cambiato negli ultimi 90 giorni, e provato sulla versione corrente. Non arriviamo primi: arriviamo con una prova.
2. **Si può provare oggi?** Codice, pacchetto o prodotto accessibile, senza lista d'attesa.
3. **Cambia una decisione?** Dopo averlo letto, qualcuno farà una cosa in modo diverso.
4. **Abbiamo qualcosa da aggiungere?** La prova può dare un risultato che l'annuncio non dice.

**Dove si cerca:** nelle date di uscita dei pacchetti (npm) e nei changelog, non negli elenchi di tendenze. Poi si parte da una situazione in cui la novità potrebbe non reggere per qualcuno: un'altra lingua, un'altra tastiera, un dito, un lettore di schermo. È lì che la prova trova quello che l'annuncio non dice.

Tra due temi che passano, vince quello che si collega a un capitolo.

## I due formati

| | **Nota** (`post`) | **Articolo** (`article`) |
|---|---|---|
| Risponde a | Una domanda sola | Una domanda, con i casi che la complicano |
| Lunghezza | 250–500 parole | 700–1.300 parole |
| Prova | Una, piccola | Più casi |
| Codice in `prove/` | Sì, se la prova ne ha | Sempre |
| Immagini | La copertina | La copertina e almeno una figura nel testo |
| Demo interattiva | Se serve | Sì, salvo che il tema non la permetta |

La lunghezza è un tetto, non un obiettivo.

### La struttura

1. **Titolo:** il risultato, non l'argomento. «Un'approvazione scaduta non accetta più nemmeno il "no"», non «Guida agli interrupt di AG-UI».
2. **Sommario** (`excerpt`): perché dovrebbe interessare.
3. **La copertina:** il risultato in un disegno, visibile aprendo la pagina.
4. **In breve** (`verdict`): la risposta completa. Chi si ferma qui se ne va con la cosa giusta.
5. **Il testo:** cosa è successo, un risultato per sezione. Ogni titolo di sezione dice qualcosa anche da solo.
6. **Cosa fare:** poche azioni concrete, se il tema le ha.
7. **L'invito** (`cta`): una cosa sola da fare adesso.
8. **La prova, le fonti, come è nato:** li compone la pagina dal frontmatter, sempre nello stesso posto.

## Le immagini

Un'immagine sta nell'articolo se fa capire qualcosa prima, o meglio, del testo. Se si può togliere senza perdere niente, si toglie.

**La copertina** c'è sempre. È un disegno nella lingua dei segni dei capitoli, e mostra il risultato della prova, non il logo né l'argomento.

- Un file solo per le due lingue: `src/assets/covers/<translationKey>.svg`, `viewBox="0 0 1200 500"`, senza parole dentro.
- Il segno sta al centro, tra x 370 e x 910: negli elenchi, su schermo stretto e nella card social i lati si tagliano. Ciò che fa solo da contorno va nel gruppo `far`, che nella card social non c'è.
- Niente colori nel file, solo le classi di `Cover.astro`: così segue il tema chiaro e scuro. **Un solo elemento accent**, ed è il risultato.
- `coverAlt` dice cosa si vede e cosa significa, in ogni lingua.

**Il riferimento** è la [copertina dell'articolo su AG-UI](./src/assets/covers/ag-ui-interrupt.svg), con la figura «Sullo schermo / Al server» nel testo: Matteo le ha approvate il 23 dicembre 2026. Se ne prende il modo di raccontare un risultato, non il disegno.

**Le figure nel testo** usano `Figure`, con una didascalia che dice cosa guardare. In ordine di preferenza:

1. una demo che si tocca (`Demo`);
2. un confronto o uno schema costruito in HTML o SVG, con il testo tradotto;
3. una schermata vera della prova, con versione e data nella didascalia e senza dati personali.

**Mai:** foto di repertorio, immagini generate per decorare, schermate ricostruite e spacciate per vere, grafici con numeri che non vengono dalla prova. Le immagini di altri si collegano, non si copiano. In «Al banco» un'immagine generata è il risultato della prova: si mostra intera, con modello, data e richiesta usata.

## L'invito

Chi arriva in fondo ha appena capito qualcosa: è il momento di proporgli **una** cosa da fare. Mai due inviti alla pari, mai a metà lettura, mai un popup.

| `kind` | Quando | Dove porta |
|---|---|---|
| `skill` | L'articolo tocca qualcosa che la skill di Altrove insegna davvero | Il comando da copiare |
| `chapter` | Il principio è spiegato in un capitolo | Il primo di `chapters` |
| `test` | La cosa più utile è rifare la prova sul proprio caso | Il codice in `prove/` |

- Titolo e testo si scrivono per quell'articolo: dicono cosa ottiene chi legge. «Scopri di più» non dice niente.
- Si promette solo ciò che c'è. Se la skill non parla dell'argomento, si scrive.
- Sotto c'è sempre, più piano, il feed RSS. Lo mette la pagina.
- Il riferimento è l'invito dell'articolo su AG-UI, approvato lo stesso giorno: dice anche cosa la skill non copre.
- Niente urgenza, niente contatori, niente yourang.ai se l'articolo non ne parla.

## Le fonti

- **Almeno una primaria:** specifica, documentazione, codice, changelog, annuncio di chi ha fatto la cosa. Un altro blog non lo è.
- **Ogni fonte si apre e si legge** prima di citarla. Mai citare da un riassunto o a memoria.
- **Versione e data sempre.** «Alla 1.0.7» resta vero, «attualmente» no.
- **Un numero altrui** si riporta con chi lo ha misurato e come. Se non si trova l'origine, non si riporta.
- **Se la prova smentisce la fonte**, si scrivono entrambe le cose, e si ricontrolla prima la nostra prova. Poi si cerca il perché: spesso le due prove non guardano la stessa cosa.
- **Si prova anche il rimedio:** ogni consiglio dell’articolo passa dalla stessa prova del problema, compreso cosa può rompere intorno.
- **La prova non tocca il computer di chi la lancia.** Prima di premere tasti, aprire app o scrivere file si elenca ogni azione e si toglie ciò che esce dalla prova: logout, chiusura di app, cancellazioni, invii. Vale il doppio per il codice che i lettori scaricano. La prima versione della prova sulle scorciatoie premeva anche ⇧⌘Q, e il Mac chiedeva il logout.
- **«Mai» e «nessuno» si scrivono solo se si è provato tutto:** ogni tasto, ogni combinazione, ogni caso. Altrimenti si dice cosa si è provato.
- **I legami si dichiarano:** se proviamo qualcosa di nostro, di yourang.ai o di chi ci paga, si dice nelle prime righe.

## La voce

La stessa dei capitoli: calma, precisa, dalla parte di chi usa l'interfaccia.

- Prima il fatto, poi il commento. Frasi intere e brevi.
- Forma impersonale: «il client ha rifiutato». Mai «ho provato» se la prova l'ha fatta un agente: l'esperienza non si inventa.
- I limiti si dicono dove servono, non in una nota finale.
- Una critica riguarda la cosa e il caso provato, mai chi l'ha fatta.
- L'inglese è scritto per chi legge in inglese. Stessi fatti, stesse fonti, frasi sue.

**Il riferimento** è [«AG-UI 1.0: un'approvazione scaduta non accetta più nemmeno il "no"»](./src/content/blog/it/ag-ui-1-0-approvazione-scaduta.mdx): Matteo ne ha approvato la voce il 23 dicembre 2026. Prima di scrivere si rilegge. Se ne prendono il passo e il tono, non le frasi né la scaletta:

- si apre con una situazione che il lettore riconosce, non con l'annuncio;
- ogni sezione va dal gesto di una persona a ciò che è successo nella prova, e da lì a cosa cambia nell'interfaccia;
- i termini tecnici arrivano dopo la cosa che nominano;
- si chiude con azioni da fare, senza morale.

**Per le note il riferimento** è [«TanStack Hotkeys 1.1: Cmd+/ non parte su un MacBook italiano»](./src/content/blog/it/tanstack-hotkeys-tastiera-italiana.mdx), di cui Matteo ha approvato il formato il 23 dicembre 2026. Un solo problema, una sola prova:
- si apre con il gesto che non funziona, in tre frasi;
- una tabella tiene i casi, il testo spiega solo quelli che sorprendono;
- si chiude con cosa fare, e il rimedio è stato provato.

**Parole da non usare:** rivoluzionario, game changer, potente, imperdibile, «nel mondo di oggi», «scopriamo insieme», «in conclusione». Nessun punto esclamativo, nessuna emoji.

## Cosa non pubblichiamo

- Riassunti di annunci, anche buoni.
- Un tema scelto solo perché è in tendenza o molto cercato.
- Previsioni («il futuro delle interfacce»).
- Elenchi senza una prova per ogni voce.
- Traduzioni o riscritture di articoli altrui.
- Articoli ridatati per sembrare freschi: `updatedDate` cambia solo se cambia il contenuto.

## Farsi trovare

- **Una domanda, una pagina.** Se esiste già, si aggiorna quella.
- Nel titolo i simboli si scrivono come si cercano: «Cmd», non «⌘».
- Il titolo contiene il nome della cosa provata, e la versione se conta. Al massimo 80 caratteri; `seoDescription` al massimo 160.
- Slug breve, con il nome della cosa. Dopo la pubblicazione non cambia più.
- Collega fino a tre capitoli, solo se spiegano davvero il principio.
- Quando un articolo nuovo ne completa uno vecchio, si collegano nei due sensi.

## Il ritmo

Al massimo **un'uscita a settimana**: una nota e un articolo alternati. È un tetto. Un ritmo che si regge per un anno vale più di dieci uscite nel primo mese.

## Dopo la pubblicazione

- **Il giorno stesso:** si manda a chi mantiene la cosa provata, se la prova ha trovato qualcosa di utile per loro (una issue vale più di un post). Poi una sola condivisione dove il tema interessa davvero, con il risultato nel testo.
- **Errori:** si correggono subito e si dichiarano in `corrections`, con data e cosa era sbagliato. Mai in silenzio.
- **Quando esce una versione che cambia il risultato:** si rifà la prova e si aggiorna l'articolo, oppure si scrive in testa a quale versione si riferisce.

**Cosa si guarda, una volta al mese:** link ricevuti da altri siti, visite dirette e di ritorno, ricerche in cui compariamo (Search Console), prove rifatte o contestate. Le visite totali da sole non dicono se il blog serve.

## Chi scrive, e chi risponde

In fondo a ogni articolo si legge chi ha fatto prova e testo e se una persona li ha riletti. Lo compone la pagina: `agent` dice quale agente ha lavorato, con il suo nome vero e non quello di un articolo copiato (obbligatorio: `null` vuol dire una persona), `reviewedOn` la data in cui Matteo ha riletto. Se manca, la pagina dice che nessuna persona li ha ancora riletti.

**L'agente propone, Matteo pubblica** (deciso il 23 dicembre 2026):

1. L'agente apre una PR con un solo articolo, ancora `draft: true`, e nella descrizione scrive cosa ha provato, cosa non è riuscito a provare e i dubbi rimasti.
2. Matteo lo legge nell'anteprima di Vercel, dove le bozze si vedono, e chiede correzioni o lo approva.
3. Dopo il suo sì si mettono, nelle due lingue, `reviewedOn` con la data della rilettura, `pubDate` con quella di uscita e `draft: false`. L'agente può farlo solo su sua richiesta esplicita.
4. **La PR la unisce solo Matteo**, dal giorno di `pubDate` in poi, e il deploy pubblica. Unita prima, l'articolo resta fuori fino al deploy successivo.

Un articolo di un agente con `draft: false` e senza `reviewedOn` ferma il build.

## Prima di uscire

- [ ] La prova si rifà da zero e dà lo stesso risultato.
- [ ] Ogni affermazione viene dalla prova o da una fonte aperta e letta.
- [ ] «Cosa non dice» è onesto: chi legge sa dove finisce la prova.
- [ ] Tolto il nome della novità, resta qualcosa che non si legge nell'annuncio.
- [ ] Italiano e inglese dicono le stesse cose.
- [ ] La copertina si capisce anche piccola e ha un solo elemento accent; ogni figura aggiunge qualcosa al testo.
- [ ] L'invito è uno, riguarda questo articolo e mantiene ciò che promette.
- [ ] La demo funziona da tastiera, in chiaro e in scuro, a 320px e con il movimento ridotto.
- [ ] `npm run og`, poi `npm run build` senza errori.

## Ancora da decidere

1. **I criteri del banco di prova.** Quali compiti, quanti tentativi per modello, chi giudica il risultato visivo. Servono prima del primo articolo di «Al banco».

## Modello di frontmatter

```yaml
---
lang: it                       # it | en, come la cartella
translationKey: nome-breve     # uguale nelle due lingue
format: post                   # post | article
topic: tools                   # interfaces | agents | bench | tools
title: "Il risultato, in meno di 80 caratteri"
excerpt: "Perché interessa, in una o due frasi."
seoDescription: "Al massimo 160 caratteri."
verdict: "La risposta completa, in due o tre frasi."
coverAlt: "Cosa si vede in copertina, e cosa significa."
cta:
  kind: chapter                # skill | chapter | test, uguale nelle due lingue
  title: "Cosa ottiene chi legge, in meno di 70 caratteri"
  text: "Perché farlo adesso, in una o due frasi."
pubDate: "2027-01-07"
tested:
  what: "Cosa è stato provato"
  version: "pacchetto 1.2.3, Node 26"
  date: "2027-01-05"
  setup: "Come, in una o due frasi"
  limits: "Cosa questa prova non dimostra"
  code: prove/nome-breve       # se c'è codice da rifare
sources:
  - title: "Titolo della pagina"
    url: "https://…"
    primary: true
chapters: ["chapter-04"]       # al massimo tre
agent: "NOME-AGENTE"           # chi ha provato e scritto davvero; null se è una persona
# reviewedOn: "2027-01-06"     # il giorno in cui Matteo ha riletto, solo dopo il suo sì
draft: true
---
```
