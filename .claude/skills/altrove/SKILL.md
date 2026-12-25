---
name: altrove
description: Use when designing, building, restyling or reviewing how a UI component behaves, moves, reads or fails, even if the user only says it feels off, janky, slow or annoying. Gives opinionated, honesty-first rules with exact values (milliseconds, scale, easing), accessible by default. Covers buttons, loading/skeleton/optimistic states, empty and error states, dialogs, confirmations, undo, toasts, forms and inputs, toggles, menus, command palettes, tabs, cards, dividers, search, filters, calendars and dates, timelines, drag and drop, gestures, scroll effects, number display, micro-typography, long-form reading, editorial grids, quotations, footnotes and side notes, tables of contents, breadcrumbs, editorial images and lightboxes, logout and session timeout, plus prefers-reduced-motion and dark patterns. Not for backend or business logic, build or type errors, brand identity, choosing palettes or fonts, chart selection, or copywriting with no interface behavior involved.
---

# Altrove · UX principles

A distilled, opinionated body of UX and motion-design principles, for any framework or language. They describe what makes an interface *quietly* good.

Italian lines in quotes are verbatim from *Altrove*, the book these rules were distilled from (altrove.dev). They are quotations, not a language setting: write to the user in the user's language.

## The founding principle: invisible UX

> *"Tutto quello che succede senza che l'utente se ne accorga è la vera potenza della UX."*
> Everything that happens without the user noticing is the real power of UX.

The best interface works in silence while the user's mind is **elsewhere** (*altrove*). Craft is felt only in the negative — *"si nota l'assenza dell'attrito"* (you notice the absence of friction). A skeleton that appears only when the wait is real, a button that answers before the network, an image that already has shape — acts of respect for the user's time and attention. The interface *"lavora in silenzio, e disturba solo quando vale"* (works silently, and interrupts only when it's worth it).

## How to apply

**In both cases,** the project's own design tokens and conventions win over the numbers here, which are defaults for when nothing is defined. Honesty and accessibility are not defaults: they always apply.

**Building or changing UI**
1. Read only the sections of `patterns.md` that match (see *Where to look*). Add `motion.md` if anything moves, `honesty.md` if the UI states a number, a status or a consequence.
2. Say in one sentence why the interaction exists. If you can't, leave it out.
3. Start from the native element or platform API, check it against the browsers the project supports, and give newer features a fallback.
4. Build the unhappy states too: slow, empty, failed, undone.
5. Before finishing, check it by keyboard only, under `prefers-reduced-motion`, without relying on colour, and in a narrow container.

**Reviewing UI**
1. Read the code, and run the interface if you can. Don't edit unless asked.
2. Check in this order: semantics and keyboard; truth of every state, pending and failure included; friction matched to consequence; colour and reduced motion; timing and polish.
3. Report only what you can point to, worst consequence first, one entry per problem:

   `[blocker | major | polish] file:line — what the user experiences · the rule it breaks · the smallest fix (code if short)`

   *Blocker*: data loss, deception, or someone locked out. *Major*: confusion or a missing state. *Polish*: timing and finish.
4. Close with what is already right and should stay. If nothing fails, say so: don't invent findings to fill a list.

## Confirm, undo or hold?

One rule for every section. Take the first line that fits:

1. **Harmless, and can be repeated at will** (filter, sort, expand, close an empty draft) → just act. No question.
2. **It can be reversed, and no harm is done meanwhile** (archive, move, soft delete) → act at once and offer **undo**. If you can make an action reversible, do that instead of asking.
3. **A switch that hits other people or security the moment it flips** (maintenance on, 2FA off, backups off) → **hold** ~700ms, only in the dangerous direction. Reversible isn't enough here: the harm happens meanwhile.
4. **It cannot be undone, or others feel it before an undo could land** (publish, send, leave unsaved work) → **confirm**: inline when the object is small and in view, a dialog when the loss needs explaining.

Friction anywhere else, "to be safe", is a dark pattern.

## The principles

1. **Honesty over effect.** When forced to choose, tell the truth rather than impress. *"84% è 84%, non «99 per fare scena»"* — even sample data must not lie. A dashboard *"non celebra, riferisce"* (doesn't celebrate, reports). → `honesty.md`
2. **Don't fake freshness or completion.** No build-time `new Date()` for dynamic labels, no invented progress %, no "done" before the server agrees on anything consequential.
3. **`prefers-reduced-motion` is binary, not a "soft" version.** Don't slow the animation — remove it. Deliver **the same final state without the journey**. Reducing motion never hides state. → `motion.md`
4. **Animate once; never re-animate.** Reveal new items, leave seen ones alone.
5. **Things leave faster than they enter.** Motion is measured in **precise milliseconds with a rationale**, never "by feel". → `motion.md`
6. **Digits must not flinch.** `tabular-nums` wherever a number changes or is compared in a column — *"così passando da 11 a 18 non sussulta"*. Equal widths don't cover 9→10: there, reserve the space too (`min-inline-size: 2ch; text-align: end`).
7. **Native platform beats libraries.** `<dialog>`, Popover API, CSS Anchor Positioning, native radios and checkboxes, `<details>`, `<time>`, `inert`, `subgrid`, `:user-invalid`, `field-sizing`, `animation-timeline`, View Transitions, `Intl.*`, `autocomplete` tokens. Known well, the platform does almost everything, and brings keyboard, focus and ARIA with it.
8. **Change the clothing, never the semantics.** Restyle the native control, or draw beside it; never rebuild it from a `<div>` and lose keyboard, focus and form value.
9. **Accessibility is not negotiable.** Every gesture and drag has a keyboard and screen-reader twin, and a plain tap or click alternative: a gesture is an accelerator, not a gate. Match the voice to the stakes: `role="alert"` (assertive) only for the headline of something that blocks the user or a consequential action that failed; `role="status"` (polite) for details, confirmations and field errors.
10. **Colour is never the only channel.** Pair it with a sign, icon, text label, position or weight. Colour always comes last, as confirmation; for number deltas the order is arrow, sign, colour.
11. **A component answers to its *container's* width, not the window's** (`@container`): it may sit in a narrow column on a huge screen.
12. **Restraint with attention.** Attention is dosed, never an orchestra. The accent colour is the brand's voice — use it sparingly. The real button emerges *"ma non grida"* (without shouting).

## Quick reference (the recurring numbers)

| Rule | Value | Why |
|---|---|---|
| Button press scale | **0.97** (not 0.95) | 0.97 feels "pressed", 0.95 feels "broken" |
| Don't show a loader below | **400ms** ("soglia di pudore") | A spinner for 200ms is *"cattiveria gratuita"* |
| Once shown, a loader stays at least | **500ms** | Otherwise the flash only moves |
| Optimistic rollback lasts | **~500ms** | <200ms = unreadable, >1s = looks broken |
| Dialog enter / exit | **220ms / 160ms** | Things leave faster than they enter |
| In-button / inline confirm auto-cancel | **4s / 5s** | A window of intent; pauses on hover and keyboard focus, deaf to "Yes" for the first 500ms |
| Reveal stagger | **40–90ms** | Longer reads as "celebration" |
| Reveal-on-enter threshold | **~18% visible**, once | Then `unobserve`; never re-animate |
| Count-up | **900ms, ease-out** | Out, never in-out: start fast, arrive calm |
| Hold-to-confirm | **~700ms** | Deliberate physical intent for a consequential switch |
| Search debounce | **~250ms** | Wait for the fingers to pause, not per keystroke |
| Undo window | **~5s** easy to find or redo / **~10s** otherwise | Pause on hover and keyboard focus; never the only way back |
| Comfortable measure | **45–75 characters** (start near `50ch`) | A `ch` is wider than an average letter: count a real line |
| Back-to-top appears after | **~35% scroll** | By eye: a shortcut earns its place after enough scroll |
| Reduced motion | **one-shot → 1ms or none, loops → none** | Same final state, no journey — *functional progress and countdowns stay* |

## Where to look

Paths are relative to this skill's folder.

- **[patterns.md](patterns.md)** — concrete rules per component, 26 sections, one `## ` heading each, listed at the top. Long: don't read it whole. Search it for `^## `, then read from the heading you need to the next one, e.g. `sed -n '/^## Search/,/^## /p' patterns.md`. Some tasks need several: a filtered search is *Search*, *Calendar & dates* and *Indexing & navigation*; an async switch is *Toggles* and *Waiting*; a delete button is *Dialogs & confirmations* and *Toasts*.
- **[motion.md](motion.md)** — when anything moves: the timing laws, the four "feels", easing and durations, FLIP, reduced motion and its one exception.
- **[honesty.md](honesty.md)** — when the interface states a number, a status or a consequence, or when hunting dark patterns: a table of deceptive versus honest versions of the same component.
