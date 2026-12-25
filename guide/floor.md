---
title: The floor
summary: The rules no design of mine gets to break, split into what a script checks and what a reviewer has to look for.
order: 3
checker: tells-ignore-file (this page quotes tells as examples)
---

Everything else in this guide is taste, and taste bends to the page. The floor does not. A design that breaks one of these rules is not finished, however good the rest of it is.

The floor has two halves. The checked half is enforced by the tells checker, so an agent cannot skip it by accident. The reviewed half is the set of rules a script cannot settle: the checker warns about a few of them, but someone has to look. An agent goes through it by eye before showing me anything, and names each rule it could not confirm.

## Reviewed

1. **Nothing invented.** No props I do not own, no events that did not happen, no metrics, testimonials, activity, or "connected" states that make a screen look finished. Use real content at real length.
2. **No pure white on pure black.** Surfaces are paper or cream whites and warm or lifted blacks, in both themes.
3. **Colour has an origin.** Every colour comes from something: a paper stock, a printing ink, a transit line, a material. One strong accent, kept for links and the active state, beats five.
4. **The home page passes the five-second test.** A visitor knows who this is and what they do within five seconds. On a personal site, the résumé and email are each one click away.
5. **Type is chosen, not defaulted.** An expressive display face appears once and is customised. Section headings are not set in blocky condensed type by default. Sentence case everywhere unless uppercase is a deliberate effect. No Space Mono.
6. **The interface does not narrate itself.** No sentences explaining what clicking does, no vanity numbers, no filler status lines, no eyebrow labels that carry nothing.
7. **No stock mark doing the work of identity.** No hamburger, sparkle, pulsing dot, or triangle bullet. Draw a mark for the page or use words.
8. **Each world is used once.** A texture, metaphor, or art direction belongs to one page. It does not repeat across pages or across projects. Keep the list of worlds already used in the project's DESIGN.md and check it before picking one.
9. **Usefulness survives the concept.** Order still matters, numbering still works as plain links, and every control works by mouse, keyboard, and touch, whatever the art direction does.
10. **Fast and stable.** No flash of a basic version, no layout shift, no stutter on a mid-range laptop. Reduced motion is respected.
11. **My words stay mine.** Where I gave wording, use it exactly, punctuation and casing included. Never write something in my voice that I did not mean. Propose the line and I will fix it.

## Checked

These are the tells rules with error severity. The checker fails on any of them, so the agent runs it before showing me a design:

```sh
npx github:12g3nd/design tells .
```

The warnings on the [AI tells](tells.html) page are worth a look but can be deliberate. Errors cannot.
