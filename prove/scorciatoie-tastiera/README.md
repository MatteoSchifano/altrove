# TanStack Hotkeys: quali scorciatoie partono dalla tua tastiera

Un piccolo programma apre una finestra WebKit propria e invisibile, ci preme ogni tasto che scrive un segno, con ogni combinazione di ⌘, ⌥ e ⇧, e chiede a `@tanstack/hotkeys` quali scorciatoie riconosce. I caratteri li decide macOS, con la disposizione attiva in quel momento.

Servono un Mac, Node e gli strumenti da riga di comando di Xcode (`xcode-select --install`).

```bash
npm install
npm run prova
```

**Q non viene mai premuta insieme a ⌘.** Se la pagina non usa una combinazione, WebKit la passa ai menu di macOS, e ⇧⌘Q chiede il logout del Mac. La prima versione della prova la premeva, e il logout partiva davvero. Per leggere cosa verrà premuto senza premere niente:

```bash
swiftc -o /tmp/premi-tasti premi.swift && /tmp/premi-tasti --elenco
```

Per provare le scorciatoie della tua app cambia la lista in testa a [`pagina.js`](./pagina.js). Per un'altra disposizione, selezionala nel menu Tastiera di macOS e rilancia.

**Cosa non dice.** I menu del browser qui non ci sono: Safari e Chrome possono prendersi alcune combinazioni prima della pagina. Il motore è WebKit, quello di Safari; Chrome e Firefox non sono provati.

L'uscita della prova del 23 dicembre 2026, su macOS 26.6 con la disposizione italiana (`com.apple.keylayout.Italian-Pro`), è in [`risultato.txt`](./risultato.txt).
