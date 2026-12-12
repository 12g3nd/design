---
name: sj-design
description: SJ's design taste, AI-tells list, and design workflow. Use when designing, redesigning, critiquing, or writing UI copy for SJ, when SJ asks to remove the "AI look" or "AI tells", or when starting visual work that should follow the grill, mockups, build-in, verify loop.
---

<!-- tells-ignore-file: this skill quotes the tells it describes. -->

# SJ design

Generated from https://design.jarabana.com/guide/. Treat it as SJ's standing brief. A project's own DESIGN.md, DECISIONS.md, or AGENTS.md wins where it is more specific, and SJ's latest message wins over both.

Tools that come with it:

- `npx github:12g3nd/design tells <path>` checks a project for the mechanical tells listed below. Run it before showing SJ a design.
- The MCP server at `https://mcp.jarabana.com/mcp` exposes the reference directory, this guide, briefs, and the tells checker.

## Taste

This is the design brief I keep repeating, condensed. It applies to anything I make: a personal site, a tool for myself, a product page, a study guide. A project's own DESIGN.md wins where it is more specific.

### The one rule

It must not look generated. Whenever a site gets called "vibe-coded", the cause is a pile of small defaults that nobody chose: the pill, the eyebrow label, the glowing dot, the gradient card, the em dash. Every visible decision should look like someone made it on purpose. I would take something slightly mismatched that is clearly mine over a polished template.

### Each page is its own world

- A page can feel like a different site, apart from the shared header and footer. Treat the subject as a medium: a shelf for media, a register for a guestbook, a radio dial for transmissions, a spreadsheet for business.
- Use physical metaphors only when they are convincing. Real objects, real proportions (spine width from page count, true record sleeve size), light that falls the way it would. Never invent props I do not own or events that did not happen.
- Push past the expected version of the page. "A typical blog page" or "a typical travel page" is the thing to beat, not the target.
- The home page still has to pass the five-second test. A visitor should know who this is and what they do within five seconds, and the résumé and email should each be one click away. The strangeness can live everywhere else.
- Usefulness survives the concept. Order still matters, numbering still works as plain links, and the page stays easy to use whatever the art direction does.

### Colour

- No pure `#fff` on pure `#000`. That contrast is grating. Use cream or paper whites and warm or slightly lifted blacks.
- No washed-out blues and pinks, no large flat purple fields, no default dark-navy "developer" background.
- Strong accents used sparingly: one red reserved for links and the active state does more than five accents.
- Colour should have an origin, such as a paper stock, a printing ink, a transit line, or a material. Avoid colour picked because it is trendy.
- Tune by computed values, not by eye alone, and check both themes when there are two.

### Typography

- Expressive display faces are welcome when they are used once and customised: stretched to the full width, compressed with distortion, shaded, glitched, outlined. Use them for the wordmark or page title, not for every heading.
- Blocky condensed display type is fine in a few customised places and grating as the default for section headings.
- Serif is the exception, used for literary moments, not as the body default.
- Avoid the fonts most associated with generated sites, Space Mono above all.
- Keep a shortlist of interesting faces and reach for it: Rubik Glitch, Doto, Jacquard (blackletter), Micro 5, Jersey 25, Danfo, Nabla, Monofett, Rampart One, Bricolage Grotesque (condensed), Recursive (Casual), Newsreader, Space Grotesk, IBM Plex Mono, and old-newspaper serifs. FIGlet/TAAG ASCII styles count too.
- Sentence case for greetings and labels. "Good afternoon, Sam", not "GOOD MORNING OWNER". Uppercase is a deliberate effect, never a default.

### Shape, surface, and ornament

- Restraint on pills and rounded rectangles. "Everything is a rectangle" and "everything is a pill" are both failures. Mix shapes with intent: parallelograms, spines, tabs, tags, tape.
- No decorative grid-paper backgrounds, generic starfields, scenic stock backdrops, or glassmorphism for its own sake. If a texture is used, it should mean something on that page and not repeat across pages or projects.
- Texture with weight is good: big offset shadows, print grain, dithering, halftone, vintage paper, chrome, holographic foil.
- No stock UI icons doing the work of identity: the hamburger, sparkle, glowing "saved" pulse, and triangle bullets are all out. Draw a custom mark or use words.
- Labels need no decoration: no `//` prefixes, no trailing underscores, no `[ BRACKETED ]` button text, no `·` separators.

### Imagery

- Original artwork made from real artifacts (archives, my own photographs, public-domain material), produced in a real design tool, credited where required.
- AI-generated images can be private inspiration. They are not published.
- Dithered or treated photographs of real people and places beat illustrations of generic ones.
- Every borrowed image has a credit and a license check. External links in published writing point to archived (Wayback Machine) copies.

### Motion

- Subtle and purposeful: a comic-book pop on hover, books sliding forward from a shelf, a record that spins like a record (in place, clockwise), an occasional idle glitch.
- Smooth theme transitions. No layout jumps, no flash of an unstyled or basic version before the real page.
- It must stay fast. A beautiful page that stutters, buffers, or crashes a browser has failed. Respect reduced-motion and any motion toggle.

### Precision

I notice alignment, so check it before I do.

- Icons and arrows centred on the text's vertical middle. Labels centred to the controls they name. Neighbouring blocks share a baseline or a bottom edge.
- Fixed elements stay fixed. A terminal or toolbar never changes height as content changes.
- No overlap, no text running out of bounds, no awkward empty space, no awkward centring. Left-align it or justify it properly.
- Check at real sizes: laptop, an iPhone-class phone, and a 3440×1440 ultrawide.

### Copy

- Remove anything that explains the interface to the user: "Click a cell to edit. Changes save on their own." "Point at a spine to see its cover." Good UI does not narrate itself.
- No vanity stats or filler status lines (total word counts, "longest silence: 65 days", "5 to start with").
- No eyebrow labels stacked above headings unless they carry real information.
- When writing in my voice, match my published writing: short, dry, a little self-deprecating, lowercase where it reads casual. Never write something in my voice that I did not mean. Propose the line and I will fix it.
- Do not sanitise the personality out of the content. Change the design, not the words, unless I ask.

## AI tells

An AI tell is a detail nobody decided on. One tell is forgivable. Five of them together are what make people say "vibe-coded". Remove them before showing me anything.

The checker catches the mechanical ones. Run it on a project, or call `check_tells` through the MCP server:

```sh
npx github:12g3nd/design tells .
```

The rule list at the end of this page is generated from the same rules the checker uses. Some tells can't be caught with a pattern, so judge these by eye:

### Structure

- **The template hero.** A dark rounded card with a big two-line headline, one italic word, a sentence of reassurance, and abstract line art on the right.
- **The three-card row.** Three equal boxes with an icon, a bold title, and two lines of text each. Usually résumé, email, projects or feature, feature, feature.
- **Everything boxed.** Every section in a bordered, rounded card with the same padding. Use rhythm, rules, and space instead.
- **Eyebrows everywhere.** A tiny, tracked-out uppercase label above every heading.
- **Icon on every row.** Stock line icons next to every navigation item, as if the words were not enough.
- **Pill soup.** Filter chips, tags, buttons, badges, and toggles that are all the same capsule.

### Surface

- **Gradient blobs and glows.** Soft radial gradients behind content, glowing borders, neon drop-shadows on hover.
- **Grid paper.** A faint square grid behind a hero or section.
- **Starfields.** Overused across the web. Only use one if the page is literally about space, and then make it specific (seeded, scroll-linked, clipped to one element).
- **Glassmorphism for its own sake.** Frosted panels over a busy wallpaper.
- **The green pulse.** A softly pulsing dot meaning "saved", "live", or "online".

### Copy

- **Narrated UI.** Sentences explaining what clicking does, where things are saved, or that there is no account.
- **Vanity numbers.** Counts and streaks that nobody asked for.
- **Separators.** Em dashes, middots, and slashes doing a comma's job. This includes browser tab titles and RSS feeds.
- **Harsh casing.** ALL-CAPS greetings and headings that shout.
- **The marketing register.** Seamless, elevate, unlock, effortless, delve, supercharge, "not just X, it's Y".

### Behaviour

- **Fake completeness.** Invented metrics, testimonials, activity, or "connected" states that make a screen look finished.
- **The flash.** A basic or unstyled version visible for a moment before the real page.
- **Ornamental motion.** Things that animate because they can, not because something changed.

### Checked automatically

Errors fail the checker. Warnings are worth a look but can be deliberate.

- **Em dash.** Rewrite with a comma, colon, period, or parentheses. This includes tab titles and feeds. `em-dash`, error.
- **Middot used as a separator.** Use real structure (separate elements, a comma, a line break) or a custom mark drawn for the project. `middot`, error.
- **Placeholder text.** Use real content at real length. `lorem-ipsum`, error.
- **Spaced en dash standing in for an em dash.** Rewrite the sentence. Keep en dashes only for ranges such as 2019–2024. `spaced-en-dash`, warn.
- **Inline bullet used as a separator.** Separate the items with layout or punctuation instead. `bullet-separator`, warn.
- **Label prefixed with //.** Drop the code-comment costume and let the label stand on its own. `slash-label`, warn.
- **Uppercase label with a trailing underscore, like GUESTBOOK_.** Remove the underscore. `underscore-label`, warn.
- **Bracketed uppercase button text, like [ VIEW PROJECTS → ].** Make it a real button or a plain link with designed styling. `bracket-button`, warn.
- **Unicode triangle used as an icon or bullet.** Draw a custom SVG mark that matches the page, or use words. `triangle-glyph`, warn.
- **Sparkle, lightning, rocket, or party emoji in UI or copy.** Remove it. If the moment needs emphasis, design it. `sparkle`, warn.
- **All-caps greeting.** Use sentence case, the person's name, and the real time of day: "Good afternoon, Sam". `shouting-greeting`, warn.
- **Marketing register.** Say the specific thing it does, in plain words. `marketing-register`, warn.
- **Copy that narrates the interface.** Delete it. If the interaction needs explaining, redesign the interaction. `narrated-ui`, warn.
- **Social proof that may be invented.** Remove it unless it is real and sourced. `fake-proof`, warn.
- **Space Mono, one of the fonts most associated with generated sites.** Pick a mono with less baggage (IBM Plex Mono, Recursive) or an expressive face used once. `space-mono`, warn.
- **Pure white or pure black surface.** Use a paper or cream white and a warm or lifted black. Pure contrast reads as grating. `pure-black-white-surface`, warn.
- **Grid-paper backdrop.** Remove it, or replace it with a texture that means something on this page. `grid-paper`, warn.
- **Pulsing dot or element.** Show the state in words or with a designed mark that does not pulse. `pulse-dot`, warn.
- **Pills everywhere.** Keep the capsule for one kind of control. Use rectangles, tabs, tags, or plain text for the rest. `pill-overuse`, warn, from 6 per file.
- **Neon glow shadows.** Use a hard offset shadow with weight, or no shadow. `glow-shadow`, warn, from 3 per file.

## Workflow

This is the loop I keep coming back to for anything visual. Skip a step only when I say so.

### 1. Grill me first

Before mockups, ask numbered questions (Q1, Q2, …) with lettered options and a recommended answer. I answer in shorthand: `Q1. (a)`, `Q4. rec, but…`, `yes to all except Q3`. Keep asking in rounds until the decisions that change the outcome are settled, then restate the brief in a few lines.

- Ask about intent, audience, constraints, and what must not change. Do not ask about anything you can find in the repository.
- Recommend a specific option. "You decide" from me means use your recommendation.
- Settled decisions go into the project's durable docs (DESIGN.md, DECISIONS.md, or the existing equivalent), not just the chat.

### 2. Show directions, not a single answer

Build several mockups that differ in structure and interaction, not only in colour. Three is a minimum, not a cap. Each should be a working page in the browser, using real content.

- Offer the rolls: bolder, quieter, re-roll a specific direction, or combine two.
- Name each direction with a short, memorable word so I can refer to it ("print-run", "shelf", "register").
- Mockups live in an ignored folder. They are never committed or pushed.
- Give me the localhost URL as soon as the server is up.

### 3. Iterate on my notes

I reply with a list of likes, dislikes, and small changes, often with a screenshot. Work through every item, including the tiny ones. Do not drop items or quietly reinterpret them. If one is unclear, make your best call and say what you assumed.

- When I say "I don't like any of them", go back to structure. A new palette on the same layout is not a new direction.
- When I am struggling to describe what I want, mock up a few interpretations instead of asking me to be clearer.

### 4. Build it into the real page

Only after I approve a direction does it go into the real route ("build it into the real page"). Carry the decisions, not the mockup's shortcuts: real data, real states, performance, mobile.

### 5. Audit, then verify

Run the critique and audit passes (Impeccable critique and audit, Hallmark audit when useful) and the tells checker. Fix what they find. Then verify the real behaviour, as described in [Verify](https://design.jarabana.com/guide/verify.html).

### 6. Ship

Commit with a sensible message. Push and deploy when I ask, or when the project's rules say pushing to main deploys. Confirm the live site reflects the change before saying it is live. Keep local and remote in sync, and clean up stale branches when I ask.

### Quick-change lists

Most of my messages after the first build are numbered lists of small edits. Treat each as a checklist item, do them all in one pass, and report which ones need my eyes. Wording changes are exact: use my text as written, including its punctuation and casing.

## Verify

Done means I could open it right now and not find the problem myself.

### Look at the real thing

- Open the built page in a real browser and look at it. Screenshots of the actual route, not of a mockup.
- Check the sizes I use: about 1440 wide on a laptop, an iPhone-class phone at 393 wide, and a 3440×1440 ultrawide. Real-device quirks such as fonts, HTTPS, and touch matter on phones.
- Check both themes if there are two, and the reduced-motion path.
- Check colour, spacing, and alignment by computed style when it matters. Eyes are easily fooled by antialiasing and screenshots.

### The checklist

1. **Tells.** `npx github:12g3nd/design tells <path>` reports no errors, and the remaining warnings are deliberate.
2. **Alignment.** Icons centred on text, labels centred on controls, shared bottoms aligned, and nothing overlapping or overflowing.
3. **Stability.** No layout shift on load, no flash of a basic version, and fixed elements stay fixed.
4. **Interaction.** Every control works by mouse, keyboard, and touch, with a visible focus state that is not the browser's default blue ring on decorative elements. Gestures expected on the platform work: pinch-zoom on maps and sheets, tap equivalents for hover effects.
5. **States.** Empty, loading, error, success, and reopened states, using real content at real lengths.
6. **Performance.** Smooth scroll and hover on a mid-range laptop. Heavy scenes are lazy and cheap at rest. Nothing buffers or crashes the browser.
7. **Data safety.** Live data was backed up first and is intact afterwards.
8. **Copy.** My exact wording where I gave it. No narrated UI, no filler stats, no separators doing a comma's job.
9. **Console.** No errors or warnings introduced by the change.

### Report

Say what changed, which checks actually ran and their results, and what was not verified. Give the localhost or live URL. If something is still open, say so plainly.

## More

- [Working with agents](references/agents.md): The rules I use for Claude Code, Codex, and other agents on real projects.
- [Briefs](references/briefs.md): Prompts I reuse to start design work with an agent. Fill in the brackets.
- [Toolkit](references/toolkit.md): The skills, connectors, and tools I reach for, and what each one is for.
- [Connect an agent](references/connect.md): Add the MCP server, install the skill, or run the checker from any project.
