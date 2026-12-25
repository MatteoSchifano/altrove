# Altrove · Interaction patterns

Concrete, per-interaction heuristics. Numbers are deliberate — they carry a rationale, not a guess. Quoted Italian lines are verbatim from the book. The rules that hold everywhere (confirm, undo or hold; colour; keyboard twins) are in `SKILL.md`.

**Contents.** Each name starts a `## ` heading below. Read only the sections you need.

- **Actions and feedback:** Buttons · Waiting · Empty & error states · Toasts · Endings & farewell
- **Choices and input:** Dialogs & confirmations · Inputs · Toggles · Menus · Search · Calendar & dates
- **Structure and navigation:** Tabs · Cards · Dividers · Indexing & navigation · Timeline
- **Movement and touch:** Scroll · Drag & drop · Gestures
- **Numbers, text and images:** Numbers · Micro-typography · Long-form · Editorial grid · Quotation · Marginalia · Editorial images

## Buttons — *a small physical contract between finger and screen*

A button feels tactile through three things, in order: a **credible surface** (a shadow that suggests lift), a **reaction to touch** (*"non un altro colore, ma meno spazio"*: it compresses), and an **honest return** (not instant = fake, not slow = broken).

- Press = **scale 0.97, not 0.95**. *"Il primo sembra «premuto», il secondo «rotto»."* Down in **60ms**, back in **180ms**; animate `transform`/`box-shadow` by name, never `transition: all`. The action fires on release, so sliding off cancels.
- Async: prefer the button **becoming** the action over a spinner inside it. `idle → loading → done`; morph `inline-size` ~280ms; *trace* the check via `stroke-dashoffset`, don't pop it in. Announce it in a `role="status"` *beside* the button, not inside.
- Magnetic pull: displacement ≈ **0.3** of the cursor's distance from the button's **rest** centre — more is sticky, less is imperceptible. The real trick is the **halo**. Isolated CTAs only.
- Tooltip that *grows* from the trigger (`transform-origin` at the edge, scale 0.6→1): hover with ~280ms delay, keyboard focus shows immediately. Use `:focus-visible`, not `:focus-within`, or a click leaves it open after the pointer has gone. The real label lives in `aria-label`.
- Centre an icon by its **drawn shape**, not its `viewBox`: a path that sits off-centre in the box looks off-centre in the button.

## Waiting — *treat waiting as a shape, not a void*

> *"Le interfacce migliori trattano l'attesa come una forma, non come un vuoto."*

- **Skeletons** mirror the shape of the content to come (round avatar, last line at ~60% width), shimmer via `background-position`. You can't know the duration in advance: **wait ~400ms before drawing one** (by eye, not measured).
- **Optimistic UI** trusts the network. Commit instantly; if it fails, play the rollback over **~500ms** (a small desaturated shake, no blocking alert) and say what failed in text, in a `role="status"` region. Under 200ms is unreadable; over 1s looks broken. Never ignore a press in flight: keep `wanted` and `confirmed` apart, then send the last intent or roll back to `confirmed`.
- **Not optimistic when it's consequential** (maintenance mode, payments, permissions). Show a pending state: the old value stays, the control is `aria-disabled="true"` (never `disabled`, which drops focus), "Turning on…" is announced in a `role="status"` outside it, repeat presses do nothing. Change it only when the server confirms (check `res.ok`); on failure keep the old value and say why in `role="alert"`. Send the value you want (`{ enabled: true }`), never a bare "toggle", so a retry is safe.
- **Spinner shame**: a 200ms spinner is *"cattiveria gratuita"*. Below the **400ms threshold of decency** show nothing: `setTimeout` reveals it, the resolving promise cancels it. Once shown, keep it **at least 500ms**, or the flash only moves.
- **Blur-up images (LQIP)**: the fixed aspect-ratio is what gives **zero CLS**; the tiny asset (e.g. 16×10px, `blur(18px)`, `scale(1.06)` to hide edges) only fills the emptiness. Never lazy-load the first large image: `fetchpriority="high"`, in the HTML.
- **Silent retry**: retry small failures quietly, but only requests that are safe to repeat; use backoff with jitter; bother the user only when attempts run out, with a message that stays and a Retry. *"La macchina si occupa dei piccoli inciampi; l'utente decide solo quando è veramente il caso."*
- **Reserve the space** for messages, results and later states, so no control moves under the pointer: stack the states in one grid cell (`visibility: hidden` on the absent ones) or set a `min-block-size`.

## Empty & error states — *the empty is not an absence, it's a moment of speech*

> *"Il vuoto non è un'assenza. È un momento di parola."*

- An empty state's quality is its **voice** (tone, rhythm, the next gesture it offers), not its illustration.
- Microcopy carries the weight: *"Nessun segnalibro, **per ora**."* — *"«Per ora» è la parolina che cambia tutto — promette un futuro, non lo impone."*
- A search with no results is *"un fallimento dell'interfaccia, non dell'utente"* — propose a correction. A tiny Levenshtein is enough, with tolerance scaled to length: 0 edits up to 2 letters, 1 up to 5, 2 above.
- Put errors **inside the card, not above the user**. Headline in `role="alert"` if the error blocks, else `role="status"`; technical details in a native `<details>`, no live region.
- A 404 repeats back the address it couldn't find, then offers a way on. It must really answer **404**, not 200.
- **Permission pre-prompt:** the why, then the ask. Design the browser's own *no* too: what's missing, without blame, where to reopen the permission, another way on. "Not now" is a web choice: Apple wants a single button.

## Dialogs & confirmations — *an interruption should behave like a guest*

> *"C'è una cattiveria silenziosa nei dialog mal fatti."*

- Use native `<dialog>.showModal()` — inert page behind, Escape, top layer and focus return for free. **Backdrop dismiss is not included:** opt in with `closedby="any"`, only when closing loses nothing. Where `closedBy` is unsupported, and only there, add a click handler that also checks the `pointerdown` began on the backdrop, or a text selection released outside closes it.
- Enter **220ms** / exit **160ms**; under reduced motion it opens at once.
- **First decide if you need one:** *Confirm, undo or hold?* in `SKILL.md`. A modal "are you sure?" thrown at every action is *"un atto di violenza"*.
- **Destructive confirm**: the machine works to say *no for you*. `autofocus` on Cancel, so a reflexive Enter cancels; Esc cancels; **blindfold the backdrop** (clicking it neither confirms nor closes). Deleting takes a deliberate move to the other button.
- **Inline / in-place confirm** for a small object in view: the control becomes the question, red only on the verb *"Sì, elimina"*, focus on Cancel, Esc cancels, auto-cancel after 4s (in a button) or 5s (in a list row), **paused while hovered or keyboard-focused**; in a row, no timer at all when opened by keyboard or assistive tech. Ignore "Yes" for the first **500ms**: a double click must not ask and confirm.
- **Bottom sheet** on narrow screens: slide-up ~320ms, swipe-down dismiss threshold ~60px; centered dialog ≥640px.
- **Nested dialogs**: stack them, never close one to open the next. With `showModal()` the ones behind are inert and focus returns to each opener; only in-page panels need manual `inert` and a focus stack. *"Fatta male, è il modo più rapido di perdere fiducia."*
- **Non-modal popover**: Popover API (top layer: no `overflow` clips it) + CSS Anchor Positioning. No focus trap: Tab past the end carries on into the page, Shift+Tab from the first returns to the trigger, both close it. Use `popover="manual"` when an outside click and Esc mean different things (apply / cancel). Keep `aria-expanded` in sync.

## Scroll — *go with the user's gesture, don't chase the thumb*

- Reading progress bar: animate `transform: scaleX()` with `animation-timeline: scroll(root)` for the page, or a named `scroll-timeline` for an inner scroller (`scroll(self)` does nothing: the bar isn't the scroller). The bar needs **zero JS** and, where the engine allows it (Safari only from 26.4), runs on the compositor; passive-listener fallback behind `@supports`. A printed percentage does need JS: `tabular-nums` and a reserved width.
- **Animate once**: `IntersectionObserver` (~18% of the element) then `unobserve`; stagger ~40ms among items entering together. Visible by default: only the running script hides them. *"Le pagine che ri-animano a ogni passaggio sembrano nervose; quelle che animano una volta sembrano abitate."*
- **Parallax** = *"atmosfera, non spettacolo"*: backdrops drift under 20px relative to the window over the whole scroll (by eye: far −3px, middle −8px, near −18px). Under reduced motion also unpin the layers, so they scroll with the text. *"L'occhio l'apprezza, lo stomaco no."*
- **Scrollytelling in discrete steps**, not continuous scrub: scrub is invisible to keyboard / screen-reader / zoom users — *"non c'è «metà strada» semantica fra «seme» e «albero»"*. Cross-fade between steps, don't morph.
- A floating ToC that gives way: on a narrow screen it disappears — *"non si trasforma in un hamburger, non chiede attenzione: cede lo spazio al testo"*. Entries stay native `<a href="#id">` with CSS `scroll-behavior`, no click handler.

## Numbers — *digits are read together, not as text*

- `tabular-nums` **anywhere a number changes or is compared in a column**; proportional figures only in running prose.
- **Count-up** on first reveal only: ~900ms, **ease-out** (out, never in-out — *"partire veloci, arrivare in calma"*), stagger ~80ms, formatted with `Intl.NumberFormat` (`useGrouping: 'always'`: Italian drops the dot below five digits). The HTML holds the true value; zero appears only as each card enters. Never on a figure people act on.
- **Signed delta**: **arrow, sign, color — in that order**. Color alone is *"un peccato di pigrizia"*, and an accessibility failure. The positive gets a *"+"*; zero is *"0,0%"* with "unchanged" beside it (± reads as a tolerance). Mix the hue with the text ink, not the accent; green for up only where growth is good.
- **Localize** with `Intl.NumberFormat`/`DateTimeFormat` — *"non inventarsi formattazioni «universali» che universali non sono"* (yen has no decimals).
- **Compact notation** *"non è una semplificazione povera, è una traduzione"*. Let `Intl.NumberFormat(locale, { notation: 'compact' })` write it, and never parse the string: it changes with the locale data. Never for balances, codes or IDs; the designer chooses it, *"non l'utente"*.
- **Live ticker**: update on a steady period (e.g. 2s), flash the change ~280ms then go calm, a pulse dot on the same period, and a **pause** button that also stops the dot; resuming jumps to the current value — *"l'utente che vuole guardare un valore fermo ne ha diritto"*.

## Inputs — *is the user a guest, or an interrogated suspect?*

- A real `<label>` (`for`/`id`), **above the field, not inside it**: *"un placeholder che si comporta da label scompare proprio quando l'utente comincia a scrivere"*. The placeholder is an example. Focus = the accent border **plus** a solid 2px ring set 2px off the field, drawn with `outline` so it survives forced colours. Check it reaches 3:1: a translucent glow (~40%) does not.
- **Patient validation**: never validate a first entry while typing. Take the timing from `:user-invalid` (waits for a finished change or a submit, then re-checks live) — *"la validazione gentile non è permissiva: è solo a tempo debito"*. A script writes the message into an always-present, empty `role=status` and sets `aria-invalid` and `aria-describedby` only while the error exists. On submit, focus the first invalid field; in a long form add an error summary.
- **Stepper**: support type, click, and arrow keys; `tabular-nums`; `inputmode=numeric` + `type=text` + `pattern`, not `type=number`. **Clamp on blur, not while typing** — *"ti lascia finire la frase"* — and say so. Never strip characters: a pasted "1.5" must not become 15; ask for a whole number.
- **Password reveal** (`aria-pressed`) helps catch blind typing errors. Strength = the length left after removing common words, sequences and repeats, never character classes; keep the minimum (15 if it's the only factor) visible; the real blocklist is on the server. `autocomplete="new-password"` on sign-up and password change, `current-password` on login.
- **Respect autofill**: exact tokens (`given-name`, `address-line1`, `address-level2`…; `street-address` only on a textarea); no numeric keypad on postal codes; field text ≥16px, or iOS zooms; a faint `:autofill` accent tint says *"questo è stato riempito dal browser, controllalo se vuoi"* (inset `box-shadow` at ~8%: the `background-color` is locked).
- **Textarea**: `field-sizing: content` growing to a cap; no `maxlength` (it silently cuts pasted text): amber counter at 80%, past the limit red with how many over — the counter *"è solo un feedback visivo, non un guardiano"*.

## Micro-typography — *almost everything in an interface is text; its flaws are invisible one by one, heavy all together*

- **Smart punctuation is language-aware.** Curl the marks the keyboard fakes: `...`→`…`, `--`→en dash `–`, `---`→em dash `—`, apostrophe after a letter or before a digit→`’` (l’ora, po’, ’90), leaving inch marks (15") straight. Double quotes alternate open/close, and the glyph changes with the language — `“”` in English, `«»` or `“”` in Italian by house style. Never touch code, URLs or input that must round-trip. *"Fingere che sia universale è il primo errore."* `hanging-punctuation: first last` keeps the left edge optically straight (Safari-only; degrades cleanly).
- **`text-wrap: balance` for titles, `text-wrap: pretty` for body.** Default wrapping is *greedy* — it dumps leftovers onto the last line, often a lone last word. `balance` evens short blocks (capped at 6 lines in Chromium, 10 in Firefox). `pretty` is up to the engine: Chrome tends the last lines, Safari the whole paragraph, Firefox (end of 2026) ignores it. **Don't animate re-wrapping** — it reads as a jerk.
- **OpenType features must actually exist in the font — verify, don't trust the docs.** Read the GSUB/GPOS tags of the file you ship (e.g. with fontTools): stylistic sets and small caps are often missing, web subsets strip features, and setting a missing one is a silent no-op. Prefer `font-variant-*` over raw `font-feature-settings` tags. Put `diagonal-fractions` on the fraction alone, or the whole 1 in `1 1/2` shrinks too. Never lean on browser-synthesized small-caps/bold. *"Non promettere quello che il materiale sottostante non può dare — e controllare il materiale."*
- **Weight is a function of size, not an absolute.** With a variable font, any `font-weight` on the axis works (`font-variation-settings` would silently override it): larger text wants **lighter** weight, smaller text wants **heavier**, for an even "typographic colour" (e.g. title 380 / body 460 / caption 540, not a flat 500).
- **The measure (line length) lives in `ch`, not px.** `1ch` = width of the font's "0", so the measure scales with the type. But a `ch` is **not** a character: letters average narrower than "0", and `64ch` holds about 70–75 of them in the book's font. **Comfortable zone ≈ 45–75 characters** (a convention, not a law): start near `max-inline-size: 50ch`, count a real line, adjust per font. Tie leading to measure (longer line → more line-height). Out-of-range is a **sober grey advice, not an alarm red**.
- **Honest hyphenation & justification.** Justify only *with* `hyphens: auto`, else the browser stretches spaces into white "rivers" on narrow columns. **`hyphens: auto` does nothing without a correct `lang`**, on the element or an ancestor, and a browser dictionary for it (silent no-op). Default to **ragged right**.

## Toggles — *two positions, not two states*

> *"Un bottone si preme e torna. Uno switch si impegna in una posizione e ci resta."*

- **Switch = `<button role="switch" aria-checked>`** while the native `<input type="checkbox" switch>` (in the HTML standard since November 2026) works only in Safari. By convention a switch acts **immediately** (no Save button) and a checkbox on submit; the semantics don't enforce it.
- A switch has two **positions**, not two states: the thumb travels a real distance (~280ms). Position + a status word come first, **colour is the second signal**.
- **Segmented control ≠ on/off.** It's a single choice among a few equals — use native `<input type=radio>` in a `<fieldset>` (arrow keys, at most one selection and form value for free; preselect one so there is always one); add only a sliding pill. The form must say *how many roads* there are.
- **Custom checkbox: draw a box *beside* the real `<input>`, never instead of it.** Hide the input visually, don't remove it → keyboard, focus, form, and indeterminate for free. The check **draws in** (`stroke-dashoffset`). `indeterminate` is a DOM property (not an HTML attribute); derive the parent's state from its children.
- **A switch that waits for a server:** low stakes → optimistic, with a visible rollback. Consequential → pending first (after the hold, if there is one), and `aria-checked` flips only when the server confirms (recipe in *Waiting*).
- **Guarded toggle = friction on purpose**, only for the switches that *Confirm, undo or hold?* in `SKILL.md` sends here. Hold ~**700ms** while a ring closes. Guard **only the dangerous direction** (maintenance ON needs the hold; OFF takes one press, though it too waits for the server). The ring survives reduced motion; commit from a JS timer, not `animationend`, so a blanket 1ms override can't complete it.
- **The hold is never the only way** (WCAG 2.1.1: no keystroke may depend on timing). Space or Enter held for the same time works too: `preventDefault` on keydown and keyup, ignore `event.repeat`, cancel on keyup and blur. Anything shorter (a tap, a brief key press, the plain click that screen readers, switch and voice control send) doesn't flip it: it opens an inline confirm with no timer, deaf for the first **500ms**; Esc disarms. Primary button only; on touch `pointerleave` never fires, so check the finger is still on the control. Ignore the click that ends a completed hold. Print "hold to turn on" and tie it with `aria-describedby`.
- **Forced colours** erase backgrounds and shadows: redraw track, thumb and selected segment with system colours (`ButtonText`, `Highlight`).

## Toasts — *inform without interrupting*

- **First ask if it needs a toast:** if the cause is still on screen, write the message beside it. Keep toasts for what has no place left (a removed row, a background job).
- Coexisting toasts signal **priority through icon + sign + label + lifetime**, never colour alone; none of them snatches focus.
- **Undo over "are you sure"**, whenever the action is truly reversible: act now and show a bar that really empties: **~5s** when the item is easy to find or redo, **~10s** otherwise. Pause it on hover and keyboard focus (`:focus-visible`, and not when a click moved the focus there: it can still match if the keyboard was used before), and keep a second way back (trash, archive, history). If Undo or Restore appears under the pointer, ignore the second click of a double click (`event.detail > 1`; keyboard clicks are 0). If the row that held focus disappears, move focus to the next row, or to Undo when none is left.
- **Duration is a question, not a number:** *persist* (`role="alert"`, manual close) what blocks; *auto-dismiss* (`role="status"`) what merely reassures.
- **Position is information:** a confirmation near the action that caused it, global/system status in a stable shared spot; never cover active content; be consistent.
- `role="status"`/polite **explains**; `role="alert"`/assertive **asks to interrupt** (the screen reader decides, so the text must hold up late) — *"la stessa differenza di registro fra urlare e spiegare"*.
- **Announce through a live region that is already in the DOM** (an empty `role="status"` or `role="alert"`); write the message into it when the toast appears; never hide the region with the toast. No extra `aria-live` on `role="alert"`: VoiceOver on iOS may read it twice. Keep Undo outside that region.
- **Over an open modal a toast is visible but inert**, whatever its `z-index`: hold it until the dialog closes, or write the message inside the dialog.

## Menus — *offer a choice without hiding the context*

- **Anchor the menu to its trigger** (Popover API + CSS Anchor Positioning) so the eye stays in context; `@supports` fallback. It can still open off screen: declare `position-try-fallbacks: flip-block`.
- A **context menu** born at the click must clamp/flip to stay fully in the viewport; handle the keyboard path (menu key / Shift+F10), and add a visible ⋯ button: Safari on iPhone never fires `contextmenu`.
- **Listbox:** `aria-activedescendant` lets the highlight differ from DOM focus; add **typeahead** (APG advice, above all in long lists; a repeated letter cycles the matches); selection signals via check + weight, not colour.
- **Split button:** the most likely action immediate, variants behind the arrow; `aria-haspopup`/`aria-expanded` belong to the **arrow only**, never the primary action.
- **Command palette (⌘K):** a native `<dialog>` makes the page behind inert for free; it's an *accelerator* that must mirror a visible menu, and says so when nothing matches.
- **Submenu:** first try to remove it. If it stays, one level only: keep it open while the pointer is in the triangle towards its two near corners, switch at once outside it or after a **300ms** dwell inside; → enters, ←/Esc go back, no delay; on narrow screens it replaces the first level, with Back.

## Tabs — *change context without disorienting*

- A tab switches content **panels** — distinct from a segmented control that picks a *value*. Full ARIA tabs: `role=tablist/tab/tabpanel`, arrows + Home/End, **roving tabindex**.
- The indicator **flows** (measure the active tab, write two custom props, transition them): one underline sliding, and the panel content **never replays its entrance**.
- Inline counts need `tabular-nums` **and** a reserved `min-inline-size`, so the row doesn't jump when a digit is added; zero is **muted, not a fake badge**; carry the count in `aria-label`.
- **Overflow must be declared:** scroll-snap + edge fades that appear *only* when there's genuinely more; keep the active tab in view (`focus({ preventScroll: true })`, then `scrollIntoView({ inline: 'start' })` with `scroll-padding-inline` clearing the fade; hard-jump under reduced motion).
- A View Transitions cross-fade is only wrapping: start it on the panel, never on `document`, which swallows clicks while it runs; where missing, or under reduced motion, just swap.
- **Arrows open the panel only if it's already on the page.** If it must load, activate manually: arrows move focus, Enter/Space opens, with different marks for focus and selection. Ignore arrows with a modifier held: Alt+← is Back.

## Cards — *a card is a hierarchy, not a box*

- Image as a **CSS-gradient placeholder with fixed `aspect-ratio`** so the photo never shifts layout. The whole card reacts as one: with a stretched link a plain `:hover` on the card is enough; draw the ring with `:has(.link:focus-visible)` (`:focus-within` lights on clicks too).
- **Stat card reports, doesn't celebrate:** count up once (see *Numbers*); a decline shows `▼` before colour.
- **Full-card click** via stretched-link (`::after` overlay), not a card wrapped in an `<a>`; sub-actions raised on `z-index` to stay clickable and keyboard-reachable, after the title in the DOM, each naming its item ("Share March report"). The overlay blocks text selection too: raise the text worth copying (`z-index: 1`); a click there no longer opens the card.
- **Expandable card grows in place** (no modal): `<button aria-expanded>` + honest height via `grid-template-rows: 0fr→1fr`. A 0fr row is invisible but still focusable: put `inert` or `visibility: hidden` on the panel while closed.
- **Card stack:** depth via scale, offset and order (same shadow on all); fans out on hover/`:focus-within`, by a step taken from the card's height, so the focused card is never buried; every card a real link in reading order.

## Dividers — *silence: drawn, or simply allowed to happen*

- **Dress the native `<hr>`, never replace it with a mute `<div>`.** Draw a `border`, not a 1px background, which forced colours erase.
- A **labeled divider** ("or") is a real `role="separator"`; repeat the word in its `aria-label`, because text inside a separator doesn't name it. The lines are decoration.
- A **vertical separator** is `role="separator"` + `aria-orientation="vertical"`; keep it *inset* from the edges, so it separates rather than cuts.
- The divider is a **quantity of silence, not a line**: full-bleed vs prose-width are two gestures of the same `<hr>`, and white space alone often separates best: what counts is the ratio of space *between* groups to space *inside* them, not the pixels.

## Long-form — *keep company with a ten-minute reader*

- The active ToC entry is the **last section whose start has passed a reading line** (~35% from the top; IntersectionObserver on the band above it), not the one with the largest visible share, which fails on very long sections; at the bottom, light the last; `aria-current="location"`; on a narrow screen the space goes to the text, not the index.
- Reading progress (see *Scroll*) is **state**: reduced motion removes nothing.
- **Footnote popover:** read the aside without leaving the paragraph (Popover API + anchor). Esc and X return focus to the reference; an outside click doesn't.
- **Back-to-top earns its place:** hidden (and out of the tab order) until ~35% of scroll (by eye, in a short window); enters ~220ms, leaves faster.
- **Reading bookmark = position, not progress:** save *where* you stopped as **paragraph + fraction, not pixels** (`localStorage`); autosave never overwrites a mark placed by hand; **offer** to resume (don't hijack scroll), and admit plainly when a write fails — never fake a completion %.

## Editorial grid — *elegant before it's beautiful*

- **Name your grid lines by role** (`title-start`, `full`) instead of counting them: `col-9` is still a number; the grid overlay is scaffolding for the designer (`aria-hidden`), drawn above the blocks.
- `subgrid` is *needed* only when a track depends on someone else's content (cards with uneven titles); for notes it just keeps the measure in one place. Align a note with `align-items: first baseline`; keep the `<aside>` **after** its paragraph in DOM order; collapse it *under* on narrow widths.
- A break reads as intention only when it occupies a **precise grid line**.
- **Full-bleed is "out and then back in":** prose must return to its reading measure; a placeholder reserves the figure's shape.
- **Baseline grid:** every height is a whole number of lines (`1rlh`); snap a free-height figure with `block-size: round(up, <height>, 1rlh)`.

## Quotation — *giving the floor to someone else*

- **A pull quote isn't a real quotation** — it's the page quoting itself, word for word: no attribution, no `<blockquote>`, `aria-hidden` as a duplicate; the opening mark **hangs**.
- `<blockquote>` wraps only the spoken words; attribution lives outside in `<figcaption>`; `<cite>` is for the **work's title**, never the speaker's name. Check the wording at the source, name the translator, link the source visibly (nobody sees the `cite` attribute).
- Inline quotes are `<q>` — it **auto-nests** the marks for the language of the *surrounding* text (Italian «… “…” …», English “… ‘…’ …”). The silent bug is a missing or wrong `lang`; with it, `quotes: auto` picks the pair. Typed marks are just as correct, never both, and survive copying, which CSS marks may not.
- **Drop cap is progressive enhancement:** `initial-letter` where supported, a `::first-letter` float as universal fallback; keep the enlarged letter inside the text so it stays one word in the DOM.
- **Original + translation** needs the correct `lang` on each block (pronunciation, hyphenation, language-aware marks); a toggle swaps only visual hierarchy (scale + opacity), never the content.

## Marginalia — *talk to your reader without breaking the thread*

- Where a note lives depends on the **container's** width (`@container`), not the window's: wide → margin, always visible (no `aria-expanded`; the reference moves focus to the note); narrow → inline disclosure (`<button aria-expanded>` or `<details>`), open when scripting is off.
- Aside tone must be legible **without colour**: icon + text label + border sign; semantics match the tone (`role="note"`, `<blockquote>`, `<pre>`).
- **Highlight-to-note** (Selection API) is an extra, never the only path: an always-visible button creates the note; selecting alone creates nothing. Focus the note's field, never a delete button; `aria-live` announces. If the text can change, anchor by **quotation** (exact words + ~16 characters either side), not position; if the passage is gone or ambiguous, say so.
- **Footnote vs sidenote is a content decision** (note length + available space), not taste; a footnote is a real anchor link with a back-link, a visible sidenote needs none. Stack close sidenotes (`float` + `clear`): absolutely positioned, they overlap.
- `<details>/<summary>` gives a real state (usually announced, not everywhere), free keyboard and find-in-page in most browsers, with no JS. Keep the summary label constant.

## Indexing & navigation — *a site that finds its way inside itself*

- The index highlights the section you're **actually reading** (scroll-spy + `aria-current`); *expanding* is the user's choice, *highlighting* is a consequence of scroll. If the current section is in a chapter the user closed, mark the chapter's row; never reopen it.
- A long breadcrumb keeps the **root and the leaf** and folds the middle, never amputates it: the `…` is a button with a fixed name that counts what it holds ("2 intermediate levels"), while `aria-expanded` carries the state. The current page is `aria-current="page"`, not a link. Skip breadcrumbs on flat or linear sites.
- **The honest preview of a text is the text itself in miniature**, not a screenshot that ages.
- A filter must filter **truthfully**: excluded items go `hidden` (out of tab order / SR), an "N of M with that tag" line reports instead of silently emptying, counts in `tabular-nums`.
- "You are here" never lives in **motion alone**: text + position + colour + `aria-current`.

## Editorial images — *information, or breath*

- Moving a caption (below / beside / overlay) is a **layout** decision, never a markup one: the `<figure>`/`<figcaption>` stays constant; overlay text needs a **designed scrim**, not hoped-for contrast: solid behind the words (black at ~0.65 or more), fading only above the first line.
- **Focus means dimming the rest, not deleting it:** the active item is marked by size + border + word + `aria-current`; neighbours dim (`opacity`/`filter`) but stay keyboard-reachable via a roving tabindex.
- **Lightbox grows the image you touched** (View Transitions morph), degrades to a measured fade where unsupported, opens instantly under reduced motion, and always restores focus to the trigger.
- **"Hidden from the eyes" must never mean "hidden from accessibility":** a hover caption stays exposed to assistive tech and reappears on hover, on keyboard focus, and with a button that pins it (the only path that works on touch). The label says what a press does (show / keep open / hide), with no `aria-expanded`; Esc dismisses.
- Annotations belong on real, labelled `<button>` hot-spots, **not** hover tooltips on a `<div>`; one popover open at a time, Esc returns focus to its point, tabbing away closes it.

## Drag & drop — *how do you hold an object in flight?* (accessibility is the theme)

- **DnD is inaccessible by *choice*, not nature:** every drag has a full keyboard path, a **single-pointer path without dragging** (WCAG 2.5.7; keys alone don't satisfy it: a tap, or a "Move" button with up / down / top / bottom / position n) and `aria-live` announcements of the outcome.
- A **drop *indicator*** (a line *between* items) tells a truth a highlight can't: you're slotting *between* two positions, not landing *on* one.
- A **ghost element** (scale + opacity under the pointer) plus a faded **placeholder** makes the object read as *carried*, not teleported.
- Keyboard reorder: an explicit **Space-to-grab** mode disambiguates the arrows; Esc cancels; narrate over non-colour channels. Screen readers keep the arrows in browse mode: offer buttons too.
- **Only a release commits:** `pointercancel` and Esc restore the origin; ignore a second pointer.
- Reflow with **FLIP, guarded by `matchMedia`** (no transition under reduced motion); `touch-action: none` on the **handle only**; use Pointer Events with capture, not the HTML5 drag image.

## Search — *what happens between each keystroke?*

- **Debounce (~250ms)** so you don't query per letter, and no loader under **400ms** (once shown, ≥500ms); a **monotonic token**, advanced on *every keystroke* and not when the debounce fires, drops out-of-order **stale** responses (aborting is a bonus), so the screen ends on *the last thing you typed*.
- Highlight **why** a result matched with semantic `<mark>` (not colour), built from **DOM text nodes**, never concatenated HTML.
- **Group results by type** with a fixed order, dropping empty groups; in a real combobox each is a `role="group"` with an `aria-label` and an `aria-hidden` heading; results only read are lists named by their heading (`aria-labelledby`).
- **No-results is a door, not a wall:** a real "did you mean…?" button **only** when something is genuinely close (1–2 edits scaled to length, two swapped letters counting as one), announced too; honest silence — never an invented suggestion — when nothing is.
- Full **ARIA combobox**: `aria-activedescendant` keeps DOM focus in the input while the highlight travels; ↑/↓/Home/End/Enter/Esc; the first relevant result is pre-highlighted (not in an open search: there Enter belongs to the typed phrase), but while a new request is pending Enter must not open a result of the old query; results count via `aria-live`.
- **Four silences, four messages:** an empty query (recent items or nothing, no request); a **failed request** (say so, keep the query, offer Retry — never "no results"); no match for the text (the door above); no match **because of a filter** ("Nothing between these dates" + "Clear dates").
- Filters live outside the listbox; changing one re-runs the query under the same token.

## Calendar & dates — *ask for a date without hating the browser*

- **A date-range filter is usually two native inputs**: `<input type="date">` labelled From and To in a `<fieldset>`. Both ends inclusive, either may be empty, a "Clear dates" button, and the time zone that bounds the day. If From is after To, say so inline: don't swap them silently. Draw a calendar only when availability or per-day data must be seen. For a date people know by heart (birth) use three text fields.
- A calendar is a **grid**: honour the APG date-picker keyboard (arrows / PageUp-Down for the month, with Shift for the year / Home-End for the week), roving tabindex, `role=grid/gridcell`, `aria-current="date"`; let **`Intl`** supply every localized month and weekday.
- On a calendar a **range is two gestures**, not one: always tell the user which one they're in (a second click before the first may just reorder them); mark endpoints on two channels (solid fill **and** the bar that starts and ends there), the unconfirmed end with a dashed outline.
- "in 3 days" is the friendly shortcut, but it **lies by omission** — keep the absolute date **printed** nearby, or one tap/focus away. Neither `<time datetime>` (for machines) nor `title` (mouse only) counts alone. Use `Intl.RelativeTimeFormat`.
- **A time without its zone is a lie:** show the zone explicitly (`Intl.DateTimeFormat` with `timeZone` + `timeZoneName`), and name the place: an offset (GMT-4) is not a zone. Store a future appointment as local time + zone, not only a UTC instant; a birthday carries no zone. Around a clock change a local time can be missing or happen twice: ask.
- A smart input ("tomorrow" / "next Friday" / "+3 days") matters less than **admitting when it doesn't understand** — a silent wrong guess is a trap. Two readings ("next Friday") → show both dates; say "not understood" only on Enter, blur or after ~1s idle.
- **Never `new Date()`/`Date.now()` at build/SSR** for dynamic values: do date math in the client script.

## Timeline — *time as a visual object, not a table*

- A vertical spine + `<ol>` makes **sequence** visible; only the dates say which way it runs. Compute relative labels client-side from the reader's real clock, with the absolute date beside them.
- A step is a **place, not a percentage**: the current step is ring + bold label + `aria-current="step"`; done steps carry a check, and done/pending a visually hidden word.
- **CSS Grid *is* a temporal grid** (`grid-column: start / end`): bar length literally equals duration; a visually-hidden sentence says each span.
- A slow ~2.4s **"breath"** on only the freshest items, twice on entering view and then still (under 5s, WCAG 2.2.2), says "still warm"; under reduced motion the pulse is **removed entirely** while a static `•` + "recent" carries the state.
- A real `<input type="range">` makes time **scrubbable** with free keyboard/touch; `aria-valuetext` is the moment's *meaning* ("Sep 16, build green"), not the mute raw value ("2").
- Even spacing shows order, proportional spacing shows elapsed time: choose knowingly, and write long gaps as text.

## Gestures — *touched, not clicked* — a gesture is an accelerator, not a gate

- **Every gesture has a visible button / keyboard equivalent**, and gestures + key handlers are **scoped to the component** (no global `window` scroll or key hijack).
- **Swipe-to-dismiss** follows the finger 1:1, resists past the threshold, and returns if insufficient; `pointercancel` or a second finger puts it back, never commits; the button does the same and **moves focus** (e.g. to "Restore").
- **Pull-to-refresh:** `overscroll-behavior: contain` + arm the JS pull **only at `scrollTop === 0`**. There, also `preventDefault()` the downward `touchmove` in a non-passive listener, or touch browsers cancel the pointer stream. Never seize the page scroll.
- **Vim keys** (j/k/h/l) ride on top of standard roving-tabindex arrows, bound to the **list** (not `window`), with a hint on focus.
- `?` opens the shortcut sheet from the component's **own** keydown (suppressed inside text fields), not `document`; show it in a native `<dialog>`.
- **`inert` is correctness, not decoration:** one attribute removes focus, pointer events, and ARIA visibility together from a covered backdrop.

## Endings & farewell — *how do you let a user go?*

- **A guard, not a cage:** confirm leaving **only** when there's unsaved work to lose. Attach `beforeunload` at the first unsaved change and remove it once saved; it shows the browser's own text and isn't reliable on mobile, so autosave drafts too.
- At a three-way exit fork, put **default focus on the safe action** (Save) and set the destructive one aside; Esc cancels, never destroys.
- A **session timeout should reassure, not threaten:** a gentle visible countdown, computed from a deadline and announced once, politely, and a "Stay signed in" that extends without penalty, with at least 20 seconds to press it (WCAG 2.2.1), better two minutes.
- **Leaving is legitimate:** logout is a warm send-off, not an error screen. Say visibly that they are signed out.
- **No pre-emptive "are you sure?"** for what can be reversed: act and offer undo (window in *Toasts*). Undo puts the item back exactly where it was. If focus moves to the next button, ignore Enter while `event.repeat`.
