# Altrove · Motion as a craft

Motion is measured in **milliseconds with a rationale**, never "by feel". A few named curves and durations beat curves invented in the moment.

## The laws

1. **Things leave faster than they enter.** Entrance ≈ **220ms**, exit ≈ **160ms**. This is a convention, not physics: whoever opens still has to work out what is in front of them, whoever closes has already decided. Those values are for dialogs, menus and popovers; larger surfaces take longer (a bottom sheet ~320ms), but the exit is always the shorter one.
2. **Animate once; never re-animate.** Animate an element when it first appears, then leave it alone; when data updates, only the *new* items move. Use `IntersectionObserver` + `unobserve`, not a re-firing trigger.
3. **Out, never in-out, for arrivals.** Entrances and count-ups start fast and arrive calm (`ease-out`). In-out reads as mechanical for something that should feel like it's settling.
4. **Stagger is meaning.** ~40–90ms between items reads as "these arrived together"; longer reads as a **celebration**. Pick the length on purpose.

## The four "feels" (a reusable taxonomy)

Name your motion by intent, not by raw spring numbers. One stable feel per intent:

| Feel | Use for | Character |
|---|---|---|
| **subtle** | micro-feedback (hover, press) | almost no overshoot |
| **gentle** | the default for most transitions | natural, calm |
| **snappy** | UI controls that act | snaps, then settles |
| **expressive** | micro-celebrations | slight, earned overshoot |

Concrete spring values that embody these (tune to taste, but keep them named and few — don't build a spring inline per component):
`subtle` stiffness 220 / damping 28 / mass 0.8 · `gentle` 170 / 22 / 0.9 · `snappy` 380 / 28 / 0.7 · `expressive` 260 / 18 / 0.8. Keep the mass: at the usual default of 1, `snappy` and `expressive` overshoot visibly more.

## Easing & duration vocabulary

Name your curves; never scatter `cubic-bezier(...)` literals across components.

```
out-soft    cubic-bezier(0.22, 1, 0.36, 1)     default for every transition
out-snug    cubic-bezier(0.34, 1.06, 0.64, 1)  slight overshoot
out-snappy  cubic-bezier(0.16, 1.3, 0.4, 1)    decisive overshoot
in-out      cubic-bezier(0.65, 0, 0.35, 1)     symmetric
in          cubic-bezier(0.55, 0, 1, 0.45)     exit / off-screen
```

Durations: instant 100ms · exit 160ms · fast 180ms · enter 220ms · normal 280ms · slow 480ms · slower 720ms.

## `prefers-reduced-motion` is binary

Not a "softer" or "slower" version — **off**. The discipline:

- Deliver **the same final state without the journey**. Reducing motion never hides state or removes the end result; it removes the *path* to it. Check what still moves: a backdrop pinned while the text scrolls is still parallax.
- In practice, skip the tween, or collapse **one-shot** transitions to **1ms** where code waits for `transitionend`/`animationend`. **Loops get `animation: none`, never 1ms**: an infinite 1ms loop is a strobe. Leave functional countdowns out of any blanket collapse (see below). *"Non si rallenta un'animazione, la si toglie."*
- Overlays, dialogs, reveals must all still work and reach their resolved state.
- For JS-driven **decorative** effects, set the final state, then skip the motion. A bare early return leaves the counter at 0 or the content hidden:

```js
function play(el) {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
  if (reduce) { showFinalState(el); return; } // same end state, no motion
  animateIn(el);
}
```

## CSS vs JS

- **Simple states** (hover, press, focus, enter/leave on 1–2 properties) → CSS transition with a named curve + duration. Lighter, no JS.
- **Physics, gestures, cursor/scroll-linked values, sequences** → a real animation engine (spring physics). Prefer `animation-timeline: scroll()` for scroll-linked work — zero JS, and on the compositor where the engine allows it (Safari only from 26.4). Not for one-time reveals: `view()` rewinds on the way back.
- Either way, the reduced-motion fallback is mandatory, and every effect cleans up its listeners on teardown.

## Indicators, reflow, haptics, progress and gestures

- **An indicator slides, it does not acrobat.** A position indicator (tab underline, segmented pill, range thumb) moves to its new place and **stops** — no bounce, no overshoot. Re-wrapping text doesn't animate at all: it reads as a *jerk*, not a transition.
- **FLIP for reflow.** When items reorder (drag list, kanban): measure **F**irst, apply the **L**ast layout, **I**nvert with a transform, then **P**lay it to zero. It runs on `transform` (compositor). Under reduced motion the item just appears in its new place.
- **Visual haptics = squash, tiny and earned.** A switch arriving in its detent can squash for an instant (the *expressive* feel) to sell the physical "clack". It is pure decoration, so under reduced motion it's **gone**.
- **The one reduced-motion exception: functional progress.** Reduced motion removes *decorative* motion, never *state*. A hold-to-confirm ring, an undo countdown bar, a session-expiry timer — these are **information about how much is left**, so they keep running under `prefers-reduced-motion` (a countdown may move in 1s steps instead of gliding). The test: if the moving thing answers "how far along am I?", it stays; if it answers "look at me", it goes.
- **Gestures follow the finger 1:1, then settle with a named curve.** During a swipe/drag the element tracks the pointer exactly up to the commit threshold (no easing — easing on a direct-manipulation gesture feels broken); past it, or against a limit, it may resist. Only the *release* (snap-back or commit) uses a curve, ~280ms.
