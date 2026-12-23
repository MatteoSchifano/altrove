# Altrove · Interaction patterns

Concrete, per-interaction heuristics. Numbers are deliberate — they carry a rationale, not a guess. Quoted Italian lines are verbatim from the book. The rules that hold everywhere (confirm, undo or hold; colour; keyboard twins) are in `SKILL.md`.

**Contents.** Each name starts a `## ` heading below. Read only the sections you need.

- **Actions and feedback:** Buttons · Waiting · Empty & error states · Toasts · Endings & farewell
- **Choices and input:** Dialogs & confirmations · Inputs · Toggles · Menus · Search · Calendar & dates
- **Structure and navigation:** Tabs · Cards · Dividers · Indexing & navigation · Timeline
- **Movement and touch:** Scroll · Drag & drop · Gestures
- **Numbers, text and images:** Numbers · Micro-typography · Long-form · Editorial grid · Quotation · Marginalia · Editorial images

## Buttons — *a small physical contract between finger and screen*

A button feels tactile through three things, in order: a **credible surface** (a shadow that suggests lift — never flat, never floating), a **reaction to touch** (*"non un altro colore, ma meno spazio"* — not another color, but less space; it compresses), and an **honest return** (not instant = fake, not slow = broken).

- Press = **scale 0.97, not 0.95**. *"Il primo sembra «premuto», il secondo «rotto»."* Animate `transform`/`box-shadow`, ~180ms, and name the properties: never `transition: all`.
- Async: prefer the button **becoming** the action over a spinner inside it. `idle → loading → done`; morph `inline-size` ~280ms; *trace* the check via `stroke-dasharray` rather than popping it in. (See `honesty.md`.)
- Magnetic pull (to draw attention to an isolated CTA): displacement ≈ **0.4** of cursor distance — more is sticky, less is imperceptible. The real trick is the **halo**, not the movement. Works only on isolated elements; a grid of magnetic buttons is noise.
- Tooltip that *grows* from the trigger (`transform-origin` at the edge, scale 0.6→1): hover with ~280ms delay, focus shows immediately; the real label lives in `aria-label`.

## Waiting — *treat waiting as a shape, not a void*

> *"Le interfacce migliori trattano l'attesa come una forma, non come un vuoto."*

- **Skeletons** mirror the shape of the content to come (round avatar, last line at ~60% width), shimmer via `background-position`. Below **400ms don't show one at all**.
- **Optimistic UI** trusts the network (it almost always says yes). Commit instantly; if it fails, play the rollback over **~500ms** (a small desaturated shake, no blocking alert) and say what failed in text, in a `role="status"` region. A rollback under 200ms is unreadable; over 1s it looks like a broken machine.
- **Not optimistic when it's consequential** (maintenance mode, payments, permissions). Show a pending state: the old value stays, `aria-busy="true"`, a "Turning on…" text, repeat presses ignored. Change it only when the server confirms (check `res.ok`); on failure keep the old value and say why in `role="alert"`. Send the value you want (`{ enabled: true }`), never a bare "toggle", so a retry is safe.
- **Spinner shame**: a spinner shown for 200ms is *"cattiveria gratuita"* (gratuitous cruelty). Below the **400ms threshold of decency** show nothing: `setTimeout` reveals it, the resolving promise cancels it.
- **Blur-up images (LQIP)**: fix the aspect-ratio to prevent layout shift, render a tiny (e.g. 16×10px) asset with `filter: blur(18px)` and `scale(1.06)` to hide edges → **zero CLS**.
- **Silent retry**: retry small failures quietly, but only requests that are safe to repeat; bother the user only when all attempts are exhausted. *"La macchina si occupa dei piccoli inciampi; l'utente decide solo quando è veramente il caso."*

## Empty & error states — *the empty is not an absence, it's a moment of speech*

> *"Il vuoto non è un'assenza. È un momento di parola."*

- An empty state's quality is its **voice** (tone, rhythm, the next gesture it offers), not its illustration.
- Microcopy carries the weight: *"Nessun segnalibro, **per ora**."* — *"«Per ora» è la parolina che cambia tutto — promette un futuro, non lo impone."* ("For now" promises a future.)
- A search with no results is *"un fallimento dell'interfaccia, non dell'utente"* — propose a correction (a tiny Levenshtein is enough; the value is in the *expectation* of help).
- Put errors **inside the card, not above the user**. If the error blocks, headline in `role="alert"`, details `polite`; otherwise all of it is `polite`.
- A 404 repeats back the address it couldn't find, then offers a way on.

## Dialogs & confirmations — *an interruption should behave like a guest*

> *"C'è una cattiveria silenziosa nei dialog mal fatti."*

- Use native `<dialog>.showModal()` — inert page behind, Escape, top layer and focus return for free. **Backdrop dismiss is not included:** opt in with `closedby="any"` (plus a click handler where unsupported), and only when closing loses nothing.
- Enter **220ms** / exit **160ms**; under reduced motion it opens at once, but it still opens.
- **First decide if you need one:** *Confirm, undo or hold?* in `SKILL.md`. A modal "are you sure?" thrown at every action is *"un atto di violenza"*.
- **Destructive confirm**: the machine works to say *no for you*. `autofocus` on Cancel, so a reflexive Enter cancels; Esc cancels; **blindfold the backdrop** (clicking it neither confirms nor closes). Deleting takes a deliberate move to the other button, where Enter and Space work as usual.
- **Inline / in-place confirm** for a small object in view: the control becomes the question, red only on the verb *"Sì, elimina"*, focus on Cancel, Esc cancels, auto-cancel after 4s (in a button) or 5s (in a list row). No timer when it was opened by keyboard or assistive tech.
- **Bottom sheet** on narrow screens: slide-up ~320ms, swipe-down dismiss threshold ~60px; centered dialog ≥640px.
- **Nested dialogs**: stack them, never close one to open the next. With `showModal()` the ones behind are inert and focus returns to each opener; only in-page panels need manual `inert` and a focus stack. *"Fatta male, è il modo più rapido di perdere fiducia."*
- **Non-modal popover**: Popover API + CSS Anchor Positioning; soft focus trap (Tab exits after the last element); keep `aria-expanded` always in sync.

## Scroll — *go with the user's gesture, don't chase the thumb*

- Reading progress bar: animate `transform: scaleX()` with `animation-timeline: scroll(root)` for the page, or a named `scroll-timeline` for an inner scroller (`scroll(self)` does nothing: the bar isn't the scroller). The bar runs on the compositor with **zero JS**; add a passive-listener fallback behind `@supports`. A printed percentage does need JS: `tabular-nums` and a reserved width.
- **Animate once**: `IntersectionObserver` (threshold ~18%) then `unobserve`; stagger ~40ms. *"Le pagine che ri-animano a ogni passaggio sembrano nervose; quelle che animano una volta sembrano abitate."*
- **Parallax** = *"atmosfera, non spettacolo"*: small amplitudes, under 20px over the whole scroll (e.g. far −3px, middle −8px, near −18px: farther = slower, real physics). *"L'occhio l'apprezza, lo stomaco no."*
- **Scrollytelling in discrete steps**, not continuous scrub: scrub is invisible to keyboard / screen-reader / zoom users — *"non c'è «metà strada» semantica fra «seme» e «albero»"*. Cross-fade between steps, don't morph.
- A floating ToC that gives way: on a narrow screen it disappears — *"non si trasforma in un hamburger, non chiede attenzione: cede lo spazio al testo"*.

## Numbers — *digits are read together, not as text*

- `tabular-nums` **anywhere a number changes or is compared in a column**; proportional figures only in running prose.
- **Count-up** on first reveal only: ~900ms, **ease-out** (out, never in-out — *"partire veloci, arrivare in calma"*), stagger ~80ms, formatted with `Intl.NumberFormat`.
- **Signed delta**: **sign, arrow, color — in that order**. Communicating change with color alone is *"un peccato di pigrizia"*, and an accessibility failure. The positive gets a *"+"*; zero is *"±0,0%"*.
- **Localize** with `Intl.NumberFormat`/`DateTimeFormat` — *"non inventarsi formattazioni «universali» che universali non sono"* (yen has no decimals).
- **Compact notation** *"non è una semplificazione povera, è una traduzione"*. Let `Intl.NumberFormat(locale, { notation: 'compact' })` write it ("1,2 Mln" in Italian, "1.2M" in English) — never for balances, codes or IDs; the designer chooses it, *"non l'utente"*.
- **Live ticker**: update on a steady period (e.g. 2s), flash the change ~280ms then go calm, a pulse dot on the same period, and a **pause** button — *"l'utente che vuole guardare un valore fermo ne ha diritto"*.

## Inputs — *is the user a guest, or an interrogated suspect?*

- A real `<label>` (`for`/`id`), **above the field, not inside it**: *"un placeholder che si comporta da label scompare proprio quando l'utente comincia a scrivere"*. The placeholder is an example. Focus = the accent border **plus** a solid 2px ring set 2px off the field, drawn with `outline` so it survives forced colours. Check it reaches 3:1: a translucent glow (~40%) does not.
- **Patient validation**: validating while typing is offensive. Use CSS-only `:user-invalid` (waits for blur/submit) — *"la validazione gentile non è permissiva: è solo a tempo debito"*. Error in `role=status` polite; on submit, focus the first invalid field.
- **Stepper**: support type, click, and arrow keys; `tabular-nums`; `inputmode=numeric` + `type=text` + `pattern` (`type=number` has too many quirks). **Clamp on blur, not while typing** — *"ti lascia finire la frase"*.
- **Password reveal** (`aria-pressed`) removes most blind typing errors; a readable strength heuristic, not zxcvbn; `autocomplete="new-password"` on sign-up and password change, `current-password` on login.
- **Respect autofill**: exact tokens (`given-name`, `street-address`, `address-level2`…); a faint `:autofill` accent tint says *"questo è stato riempito dal browser, controllalo se vuoi"* (an inset `box-shadow` at ~8%: browsers lock the autofill `background-color`).
- **Textarea**: `field-sizing: content` (one CSS line replaces the `scrollHeight` JS dance), growing to a cap; an amber counter at 80%, red at the limit — the counter *"è solo un feedback visivo, non un guardiano"*.

## Micro-typography — *almost everything in an interface is text; its flaws are invisible one by one, heavy all together*

- **Smart punctuation is language-aware.** Curl the marks the keyboard fakes: `...`→`…`, `--`→en dash `–`, `---`→em dash `—`, apostrophe between letters→`’` (U+2019). Double quotes alternate open/close, and the glyph changes with the language — `«»` in Italian, `“”` in English. Never touch code, URLs or input that must round-trip. *"Fingere che sia universale è il primo errore."* `hanging-punctuation: first last` keeps the left edge optically straight (Safari-only; degrades cleanly).
- **`text-wrap: balance` for titles, `text-wrap: pretty` for body.** Default wrapping is *greedy* — it dumps leftovers onto the last line, leaving an **orphan** (title) / **widow** (paragraph). `balance` evens short blocks (capped at 6 lines in Chromium, 10 in Firefox), `pretty` fixes the paragraph's last lines (no Firefox yet; it wraps normally). **Don't animate re-wrapping** — it reads as a jerk.
- **OpenType features must actually exist in the font — verify, don't trust the docs.** Read the GSUB/GPOS tags of the exact file you ship (e.g. with fontTools): stylistic sets (`ss*`/`cv*`) and small caps are often missing, and web subsets strip features. Setting a missing one is a silent no-op. Prefer the standardized `font-variant-*` properties (`diagonal-fractions`, `tabular-nums`) over raw `font-feature-settings` tags. Never lean on browser-synthesized small-caps/bold. *"Non promettere quello che il materiale sottostante non può dare — e controllare il materiale."*
- **Weight is a function of size, not an absolute.** With a variable font, any `font-weight` on the axis works (`font-variation-settings` would silently override it): larger text wants **lighter** weight, smaller text wants **heavier**, to keep the "typographic colour" even (e.g. title 380 / body 460 / caption 540, not a flat 500).
- **The measure (line length) lives in `ch`, not px.** `1ch` = width of the font's "0", so the measure scales with the type. But a `ch` is **not** a character: letters average narrower than "0", and `64ch` holds about 70–90 of them, depending on the font. **Comfortable zone ≈ 45–75 characters**: start near `max-inline-size: 50ch`, count a real line, adjust per font. Tie leading to measure (longer line → more line-height). Out-of-range is a **sober grey advice, not an alarm red** — the right measure is a range, not a law.
- **Honest hyphenation & justification.** Justify only *with* `hyphens: auto`, else the browser stretches spaces into white "rivers" on narrow columns. The common bug: **`hyphens: auto` does nothing without a correct `lang` attribute** (no dictionary, silent no-op). Default to **ragged right** — clean spaces beat forced justification.

## Toggles — *two positions, not two states*

> *"Un bottone si preme e torna. Uno switch si impegna in una posizione e ci resta."*

- **Switch = `<button role="switch" aria-checked>`, not a restyled checkbox.** A switch takes effect **immediately** (wifi on *now*, no Save button); a checkbox is a **deferred** choice applied on submit. The tag tells the truth about which gesture it is — the screen reader says "switch, on" vs "checkbox, checked".
- A switch has two **positions**, not two states: the thumb travels a real distance (~180ms; under reduced motion it's just there). **Colour is the second signal** — position + a status word is the first (colour never alone).
- **Segmented control ≠ on/off.** It's a single choice among a few equals — use native `<input type=radio>` in a `<fieldset>` (arrow keys, single selection and form value for free); add only a sliding pill. The form must say *how many roads* there are.
- **Custom checkbox: `appearance: none` on the *clothing*, never the semantics.** Keep the real `<input>` (made invisible, not removed) → keyboard, focus, form, and indeterminate for free. The check **draws in** (`stroke-dashoffset`). `indeterminate` is a DOM property (not an HTML attribute); the parent's state is *derived* from its children, not set by hand.
- **Visual haptics:** the thumb may arrive with a tiny squash that sells the physical *detent*; gone under reduced motion (see `motion.md`).
- **A switch that waits for a server:** low stakes → optimistic, with a visible rollback. Consequential → pending first (after the hold, if there is one), and `aria-checked` flips only when the server confirms (recipe in *Waiting*).
- **Guarded toggle = friction on purpose**, only for the switches that *Confirm, undo or hold?* in `SKILL.md` sends here. Hold ~**700ms** while a ring closes; release early and it doesn't flip. Guard **only the dangerous direction** (maintenance ON needs the hold; OFF takes one press, though it too waits for the server). The ring is *functional* → it survives reduced motion; commit from a JS timer, not `animationend`, so a blanket 1ms override can't complete it.
- **The hold is never the only way** (WCAG 2.1.1: no keystroke may depend on timing). Space or Enter held for the same time works too: `preventDefault` on keydown and keyup, ignore `event.repeat`, cancel on keyup and blur. Anything shorter, a tap, a brief key press, or the plain click that screen readers, switch access and voice control send, doesn't flip the switch: it opens an inline confirm with no timer. Ignore the click that ends a completed hold. Print "hold to turn on" and tie it with `aria-describedby`.

## Toasts — *inform without interrupting*

- Coexisting toasts signal **priority through icon + sign + label + lifetime**, never colour alone; none of them snatches focus.
- **Undo over "are you sure"**, whenever the action can truly be reversed: act now and offer an honest countdown — friction *behind* the action, not in front. A bar that really empties: **~5s** when the item is easy to find or redo, **~10s** otherwise. Pause it on hover and focus, and keep a second way back (trash, archive, history): a short timer is never the only route. If the row that held focus disappears, move focus to the next row, or to Undo when none is left.
- **Duration is a question, not a number:** *persist* (`role="alert"`, manual close) what blocks; *auto-dismiss* (`role="status"`) what merely reassures.
- **Position is information:** a confirmation near the action that caused it, global/system status in a stable shared spot; never cover active content; consistency removes the hunt.
- `role="status"`/polite **explains**; `role="alert"`/assertive **interrupts** — *"la stessa differenza di registro fra urlare e spiegare"*; raise the voice only when it's worth the interruption.
- **Announce through a live region that is already in the DOM** (an empty `role="status"` or `role="alert"`); write the message into it when the toast appears. Keep the Undo button outside that region, in the visible toast.

## Menus — *offer a choice without hiding the context*

- **Anchor the menu to its trigger** (Popover API + CSS Anchor Positioning) so opening never moves the eye off context; `@supports` fallback where unsupported.
- A **context menu** born at the click must clamp/flip to stay fully in the viewport; the keyboard `contextmenu` (menu key / Shift+F10) is the path most people forget.
- **Listbox:** `aria-activedescendant` lets the highlight differ from DOM focus; **typeahead** is the gesture people actually use in long lists; selection signals via check + weight, not colour.
- **Split button:** the most likely action immediate, variants behind the arrow; `aria-haspopup`/`aria-expanded` belong to the **arrow only**, never the primary action.
- **Command palette (⌘K):** a native `<dialog>` hands you the focus trap for free; it's an *accelerator* that must mirror a visible menu, and stays honest even when zero commands match.

## Tabs — *change context without disorienting*

- A tab switches content **panels** — distinct from a segmented control that picks a *value*. Full ARIA tabs: `role=tablist/tab/tabpanel`, arrows + Home/End, **roving tabindex**.
- The indicator **flows** (FLIP via measured custom props): one underline sliding, not four flickering — and the panel content **never replays its entrance**.
- Inline counts need `tabular-nums` **and** a reserved `min-inline-size`, so the row doesn't jump when a digit is added; zero is **muted, not a fake badge**; carry the count in `aria-label`.
- **Overflow must be declared:** scroll-snap + edge fades that appear *only* when there's genuinely more; keep the active tab in view (`scrollIntoView`, hard-jump under reduced motion).
- Swapping panels at once is fine. A View Transitions cross-fade is only wrapping: the swap works without it, and under reduced motion its keyframes are off.

## Cards — *a card is a hierarchy, not a box*

- Image as a **CSS-gradient placeholder with fixed `aspect-ratio`** so the real photo never shifts layout; hover is a *derived* whole-card state via `:has(.link:hover)`, not glued to one part.
- **Stat card reports, doesn't celebrate:** count up once (see *Numbers*); a decline shows `▼` before colour; reduced motion shows the final value at once.
- **Full-card click** via stretched-link (`::after` overlay), not a card wrapped in an `<a>`; sub-actions raised on `z-index` to stay clickable and keyboard-reachable. The overlay blocks text selection too: raise the text worth copying (`position: relative; z-index: 1`), knowing a click there no longer opens the card.
- **Expandable card grows in place** (no modal): `<button aria-expanded>` + honest height via `grid-template-rows: 0fr→1fr`. A 0fr row is invisible but still focusable: put `inert` on the panel while closed. Reduced motion opens without animating.
- **Card stack:** depth via an OKLCH `color-mix` shadow; fans out on hover/`:focus-within` so the focused card is never buried; every card a real link in reading order.

## Dividers — *silence: drawn, or simply allowed to happen*

- **Dress the native `<hr>`, never replace it with a mute `<div>`** — the ugly default is cosmetic, the semantics are not.
- A **labeled divider** ("or") is a real `role="separator"`; repeat the word in its `aria-label`, because text inside a separator doesn't name it. The side lines are decoration.
- A **vertical separator** is `role="separator"` + `aria-orientation="vertical"`; the *inset* (a thread that doesn't touch the edges) is what makes it separate rather than cut.
- The divider is a **quantity of silence, not a line**: full-bleed vs prose-width are two gestures of the same `<hr>`, and white space alone often separates best.

## Long-form — *keep company with a ten-minute reader*

- The active ToC entry is the section you're **actually reading** (IntersectionObserver, a reading line at ~35%), not the topmost one; `aria-current="location"`; on a narrow screen the space goes to the text, not the index.
- Reading progress (recipe in *Scroll*) is **state, not a journey** → reduced motion removes nothing.
- **Footnote popover:** read the aside without leaving the paragraph (Popover API + anchor); Esc/light-dismiss; focus restored to the reference that opened it.
- **Back-to-top earns its place:** hidden (and out of the tab order) until a ~35% threshold; enters ~220ms, leaves faster.
- **Reading bookmark = position, not progress:** save *where* you stopped (`localStorage`), **offer** to resume (don't hijack scroll), and admit plainly when the browser denies storage — never fake a completion %.

## Editorial grid — *elegant before it's beautiful*

- **Name your grid lines** instead of counting them; the grid overlay is scaffolding for the designer (`aria-hidden`), never content for the reader.
- `subgrid` lets each paragraph-plus-note row inherit the parent's columns, so notes line up without hand-set widths; keep the `<aside>` **after** its paragraph in DOM order (screen-reader reads it in place); collapse it *under* on narrow widths.
- A break reads as intention only when it occupies a **precise grid line**; a pull quote that merely echoes body text is `aria-hidden` decoration, not a second reading.
- **Full-bleed is "out and then back in":** prose must return to its reading measure; a gradient placeholder reserves the figure's shape so nothing reflows.

## Quotation — *giving the floor to someone else*

- **A pull quote isn't a real quotation** — it's the page quoting itself: no attribution, no `<blockquote>`; the opening mark **hangs** to keep the text edge optically straight.
- `<blockquote>` wraps only the spoken words; attribution lives outside in `<figcaption>`; `<cite>` is for the **work's title**, never the speaker's name.
- Inline quotes are `<q>` — it **auto-nests** the marks for the language of the *surrounding* text (Italian «… “…” …», English “… ‘…’ …”). Set the right `lang` and declare the pair in CSS `quotes` on that block; typing the marks by hand is the silent bug.
- **Drop cap is progressive enhancement:** `initial-letter` where supported, a `::first-letter` float as universal fallback; keep the enlarged letter inside the text so screen readers read the whole word.
- **Original + translation** needs the correct `lang` on each block (pronunciation, hyphenation, language-aware marks); a toggle swaps only visual hierarchy (scale + opacity), never the content.

## Marginalia — *talk to your reader without breaking the thread*

- Where a note lives depends on the **container's** width (`@container`), not the window's: wide → margin, narrow → inline popover (`<button aria-expanded>`); never hidden behind a gesture.
- Aside tone must be legible **without colour**: icon + text label + border sign (colour is the third, redundant channel); semantics match the tone (`role="note"`, `<blockquote>`, `<pre>`).
- **Highlight-to-note** (Selection API) is a shortcut, never the only path: an always-present keyboard button does the same; `aria-live` announces; anchor the note to the *element*, not a fragile text range.
- **Footnote vs sidenote is a content decision** (note length + available space), not taste; a footnote is a real anchor link with a back-link.
- `<details>/<summary>` gives announced state, free keyboard, and find-in-page for free; JS only **reflects** the native `toggle` event, never reinvents the state.

## Indexing & navigation — *a site that finds its way inside itself*

- The index highlights the section you're **actually reading** (scroll-spy + `aria-current`); *expanding* is the user's choice, *highlighting* is a consequence of scroll.
- A long breadcrumb keeps the **root and the leaf** and collapses the middle behind an expandable `…`; never amputate depth (hidden levels stay in the DOM); the current page is `aria-current="page"`, not a link.
- **The honest preview of a text is the text itself in miniature** (typography that stays true and themed), not a screenshot that fakes content and ages.
- A filter must filter **truthfully**: excluded items go `hidden` (out of tab order / SR), an "N of M" line reports instead of silently emptying, counts in `tabular-nums`.
- "You are here" never lives in **motion alone**: text + position + colour + `aria-current`.

## Editorial images — *information, or breath*

- Moving a caption (below / beside / overlay) is a **layout** decision, never a markup one: the `<figure>`/`<figcaption>` stays constant; overlay text needs a **designed scrim**, not hoped-for contrast.
- **Focus means dimming the rest, not deleting it:** the active item is marked by size + border + word + `aria-current`; neighbours dim (`opacity`/`filter`) but stay keyboard-reachable via a roving tabindex.
- **Lightbox grows the image you touched** (View Transitions morph), degrades to a measured fade where unsupported, opens instantly under reduced motion, and always restores focus to the trigger.
- **"Hidden from the eyes" must never mean "hidden from accessibility":** a hover caption stays in the DOM and reappears on `:focus-within` + an explicit `aria-expanded` button (the only path that works on touch).
- Annotations belong on real `<button>` hot-spots (labelled, Tab/Enter/Space, touch-safe), **not** hover tooltips on a `<div>`; one popover open at a time, Esc returns focus to its point.

## Drag & drop — *how do you hold an object in flight?* (accessibility is the theme)

- **DnD is inaccessible by *choice*, not nature:** every drag has a full keyboard path **and** `aria-live` announcements (pick-up / move / drop).
- A **drop *indicator*** (a line *between* items) tells a truth a highlight can't: you're slotting *between* two positions, not landing *on* one.
- A **ghost element** (scale + opacity under the pointer) plus a faded **placeholder** makes the object read as *carried*, not teleported.
- Keyboard reorder: an explicit **Space-to-grab** mode disambiguates the arrows; Esc cancels; narrate over non-colour channels.
- Reflow with **FLIP, guarded by `matchMedia`** (no transition under reduced motion); `touch-action: none` on the **handle only**; use Pointer Events with capture, not the HTML5 drag image.

## Search — *what happens between each keystroke?*

- **Debounce (~250ms)** so you don't query per letter, and no loader under **400ms**; a **monotonic token** (a poor man's `AbortController`) drops out-of-order **stale** responses (aborting the old request is a bonus) — the only rule that guarantees the screen ends on *the last thing you typed*, not the last thing the network returned.
- Highlight **why** a result matched with semantic `<mark>` (not colour), built from **DOM text nodes** — never string-concatenated HTML, so the query can never become markup.
- **Group results by type** with a fixed order, dropping empty groups; each is a `role="group"` whose `aria-label` names the type; the visible heading is `aria-hidden`, never a fake option.
- **No-results is a door, not a wall:** a real "did you mean…?" button **only** when something is genuinely close (1–2 edits); honest silence — never an invented suggestion — when nothing is.
- Full **ARIA combobox**: `aria-activedescendant` keeps DOM focus in the input while the highlight travels; ↑/↓/Home/End/Enter/Esc; the first relevant result is pre-highlighted, but while a new request is pending Enter must not open a result of the old query; results count via `aria-live`.
- **Four silences, four messages:** an empty query (recent items or nothing, no request); a **failed request** (say so, keep the query, offer Retry — never "no results"); no match for the text (the door above); no match **because of a filter** ("Nothing between these dates" + "Clear dates").
- Filters live outside the listbox; changing one re-runs the query under the same token.

## Calendar & dates — *ask for a date without hating the browser*

- **A date-range filter is usually two native inputs**: `<input type="date">` labelled From and To in a `<fieldset>`. Both ends inclusive, either may be empty, a "Clear dates" button, and the time zone that bounds the day. If From is after To, say so inline: don't swap them silently. Draw a calendar only when availability or per-day data must be seen.
- A calendar is a **grid**: honour the keyboard people already know (arrows / PageUp-Down / Home-End), roving tabindex, `role=grid/gridcell`, `aria-current="date"`; let **`Intl`** supply every localized month and weekday.
- On a calendar a **range is two gestures**, not one: always tell the user which one they're in (a second click before the first may just reorder them); mark endpoints on two channels (fill **and** shape), never colour alone.
- "in 3 days" is the friendly shortcut, but it **lies by omission** — keep the absolute date **printed** nearby, or one tap/focus away. `<time datetime>` is for machines and `title` only a mouse extra: neither counts alone. `Intl.RelativeTimeFormat` for the relative part.
- **A time without its zone is a lie:** show the zone explicitly (`Intl.DateTimeFormat` with `timeZone` + `timeZoneName`).
- A smart input ("tomorrow" / "next Friday" / "+3 days") matters less than **admitting when it doesn't understand** — a silent wrong guess is a trap.
- **Never `new Date()`/`Date.now()` at build/SSR** for dynamic values (it goes stale) — do date math in the client script.

## Timeline — *time as a visual object, not a table*

- A vertical spine + `<ol>` makes **sequence** a thing the eye reads before the dates; compute relative labels client-side so they can't go stale.
- A step is a **place, not a percentage**: the current step is ring + check glyph + bold label + `aria-current="step"` — state that survives without colour and without sight.
- **CSS Grid *is* a temporal grid** (`grid-column: start / end`): bar length literally equals duration, zero libraries; a visually-hidden span speaks each span for screen readers.
- A slow ~2.4s **"breath"** on only the freshest items says "still warm"; under reduced motion the pulse is **removed entirely** while a static `•` + "recent" carries the state — information never rides on motion alone.
- A real `<input type="range">` makes time **scrubbable** with free keyboard/touch; `aria-valuetext` is the moment's *meaning* ("Sep 16, build green"), not the mute "3 of 5".

## Gestures — *touched, not clicked* — a gesture is an accelerator, not a gate

- **Every gesture has a visible button / keyboard equivalent**, and gestures + key handlers are **scoped to the component** (no global `window` scroll or key hijack).
- **Swipe-to-dismiss** follows the finger 1:1, resists past the threshold, and returns if insufficient; the button does the identical thing and **moves focus** (e.g. to "Restore") so nobody is orphaned.
- **Pull-to-refresh:** `overscroll-behavior: contain` + arm the JS pull **only at `scrollTop === 0`**. There, also `preventDefault()` the downward `touchmove` in a non-passive listener, or touch browsers cancel the pointer stream. Never seize the page scroll.
- **Vim keys** (j/k/h/l) ride on top of standard roving-tabindex arrows, bound to the **list** (not `window`), with a focus-triggered hint — a hidden shortcut isn't a shortcut.
- `?` opens the shortcut sheet from the component's **own** keydown (suppressed inside text fields), not `document`; show it in a native `<dialog>`.
- **`inert` is correctness, not decoration:** one attribute removes focus, pointer events, and ARIA visibility together from a covered backdrop.

## Endings & farewell — *how do you let a user go?*

- **A guard, not a cage:** confirm leaving **only** when there's unsaved work to lose; an empty "are you sure?" just trains people to click through. Attach `beforeunload` at the first unsaved change and remove it once saved; it shows the browser's own text and isn't reliable on mobile, so autosave drafts too.
- At a three-way exit fork, put **default focus on the safe action** (Save) and set the destructive one aside; Esc cancels, never destroys.
- A **session timeout should reassure, not threaten:** a gentle `aria-live` countdown and a "Stay signed in" that extends without penalty, with at least 20 seconds to press it (WCAG 2.2.1).
- **Leaving is legitimate:** logout is a warm send-off, the door left open, not an error screen.
- **No pre-emptive "are you sure?"** for what can be reversed: act instantly and offer undo, with the window described in *Toasts*. Undo puts the item back exactly where it was.
