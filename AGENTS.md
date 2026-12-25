# Altrove, per gli agenti

Sito statico in Astro, italiano e inglese. Vale per qualsiasi agente.

Prima di cominciare **apri i file** della riga che ti riguarda. Sono testo Markdown: si leggono anche senza un sistema di skill, e la cartella `.claude/` non li riserva a Claude.

| Compito | Leggi prima |
|---|---|
| Blog: trovare un tema, scrivere, correggere o pubblicare un articolo | [`.agents/skills/blog-altrove/SKILL.md`](./.agents/skills/blog-altrove/SKILL.md), poi [`EDITORIALE.md`](./EDITORIALE.md) |
| Interfaccia: componenti, demo, movimento | [`.claude/skills/altrove/SKILL.md`](./.claude/skills/altrove/SKILL.md) |
| Capitoli del libro | [`CAPITOLI.md`](./CAPITOLI.md) |
| Struttura, comandi, produzione | [`README.md`](./README.md) |

- `npm ci`, poi `npm run dev`. Prima di consegnare: `npm run build` e `npm run check`.
- Se firmi qualcosa, usa il tuo nome di prodotto così come si scrive, non quello che trovi in un altro file.
- Ogni testo esiste in italiano e in inglese: si cambiano insieme.
- `main` va in produzione da solo. Lavora su un branch e apri una PR: la approva e la unisce solo Matteo, il proprietario.
