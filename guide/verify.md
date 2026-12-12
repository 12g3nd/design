---
title: Verify
summary: What has to be true before a design change counts as done.
order: 5
---

Done means I could open it right now and not find the problem myself.

## Look at the real thing

- Open the built page in a real browser and look at it. Screenshots of the actual route, not of a mockup.
- Check the sizes I use: about 1440 wide on a laptop, an iPhone-class phone at 393 wide, and a 3440×1440 ultrawide. Real-device quirks such as fonts, HTTPS, and touch matter on phones.
- Check both themes if there are two, and the reduced-motion path.
- Check colour, spacing, and alignment by computed style when it matters. Eyes are easily fooled by antialiasing and screenshots.

## The checklist

1. **Tells.** `npx github:12g3nd/design tells <path>` reports no errors, and the remaining warnings are deliberate.
2. **Alignment.** Icons centred on text, labels centred on controls, shared bottoms aligned, and nothing overlapping or overflowing.
3. **Stability.** No layout shift on load, no flash of a basic version, and fixed elements stay fixed.
4. **Interaction.** Every control works by mouse, keyboard, and touch, with a visible focus state that is not the browser's default blue ring on decorative elements. Gestures expected on the platform work: pinch-zoom on maps and sheets, tap equivalents for hover effects.
5. **States.** Empty, loading, error, success, and reopened states, using real content at real lengths.
6. **Performance.** Smooth scroll and hover on a mid-range laptop. Heavy scenes are lazy and cheap at rest. Nothing buffers or crashes the browser.
7. **Data safety.** Live data was backed up first and is intact afterwards.
8. **Copy.** My exact wording where I gave it. No narrated UI, no filler stats, no separators doing a comma's job.
9. **Console.** No errors or warnings introduced by the change.

## Report

Say what changed, which checks actually ran and their results, and what was not verified. Give the localhost or live URL. If something is still open, say so plainly.
