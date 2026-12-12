---
title: AI tells
summary: The small defaults that make a page read as generated, and what to do instead.
order: 2
checker: tells-ignore-file (this page quotes tells as examples)
---

An AI tell is a detail nobody decided on. One tell is forgivable. Five of them together are what make people say "vibe-coded". Remove them before showing me anything.

The checker catches the mechanical ones. Run it on a project, or call `check_tells` through the MCP server:

```sh
npx github:12g3nd/design tells .
```

The rule list at the end of this page is generated from the same rules the checker uses. Some tells can't be caught with a pattern, so judge these by eye:

## Structure

- **The template hero.** A dark rounded card with a big two-line headline, one italic word, a sentence of reassurance, and abstract line art on the right.
- **The three-card row.** Three equal boxes with an icon, a bold title, and two lines of text each. Usually résumé, email, projects or feature, feature, feature.
- **Everything boxed.** Every section in a bordered, rounded card with the same padding. Use rhythm, rules, and space instead.
- **Eyebrows everywhere.** A tiny, tracked-out uppercase label above every heading.
- **Icon on every row.** Stock line icons next to every navigation item, as if the words were not enough.
- **Pill soup.** Filter chips, tags, buttons, badges, and toggles that are all the same capsule.

## Surface

- **Gradient blobs and glows.** Soft radial gradients behind content, glowing borders, neon drop-shadows on hover.
- **Grid paper.** A faint square grid behind a hero or section.
- **Starfields.** Overused across the web. Only use one if the page is literally about space, and then make it specific (seeded, scroll-linked, clipped to one element).
- **Glassmorphism for its own sake.** Frosted panels over a busy wallpaper.
- **The green pulse.** A softly pulsing dot meaning "saved", "live", or "online".

## Copy

- **Narrated UI.** Sentences explaining what clicking does, where things are saved, or that there is no account.
- **Vanity numbers.** Counts and streaks that nobody asked for.
- **Separators.** Em dashes, middots, and slashes doing a comma's job. This includes browser tab titles and RSS feeds.
- **Harsh casing.** ALL-CAPS greetings and headings that shout.
- **The marketing register.** Seamless, elevate, unlock, effortless, delve, supercharge, "not just X, it's Y".

## Behaviour

- **Fake completeness.** Invented metrics, testimonials, activity, or "connected" states that make a screen look finished.
- **The flash.** A basic or unstyled version visible for a moment before the real page.
- **Ornamental motion.** Things that animate because they can, not because something changed.
