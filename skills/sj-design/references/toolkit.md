# Toolkit

A directory entry is a pointer, not an installation. Install a skill or connect a server only when the task needs it.

## Design direction and critique

- [Impeccable](https://impeccable.style/) is the primary design engine. Use its rolls (bolder, quieter, re-roll) to show directions, and its critique and audit passes before shipping.
- [Hallmark](https://www.usehallmark.com/) is for targeted critique and audits, or for building a new page that has to look designed. Use it alongside Impeccable, not as a second competing process.
- [Frontend Design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) gives a baseline for distinctive type and aesthetic direction.
- [Emil Kowalski's UI skills](https://aiforui.dev/skills) cover motion and feel: finding animation opportunities, animating with purpose, mobile-native polish, Apple-style interaction.
- [Taste Skill](https://github.com/Leonxlnx/taste-skill) is an anti-slop checklist for frontend work.

## Planning and process

- [Grilling](https://github.com/mattpocock/skills/tree/main/skills/productivity/grilling) is how every design job starts: numbered questions with recommended answers.
- [Matt Pocock's skills](https://github.com/mattpocock/skills) cover spec, tickets, implementation, handoff, and diagnosing bugs when the work outgrows one session.
- [Stop Slop](https://github.com/hardikpandya/stop-slop) removes AI writing patterns from prose and UI copy. Pair it with a sample of my writing when matching my voice.

## Seeing the real page

- [Firefox DevTools MCP](https://github.com/mozilla/firefox-mcp) handles headless checks: console, network, screenshots, computed styles.
- [Playwright MCP](https://github.com/microsoft/playwright-mcp) and [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp) do the same job for scripted flows and other engines.
- [Agentation](https://www.agentation.com/) and [React Grab](https://www.react-grab.com/) point an agent at an exact element instead of describing it.

## Making original assets

- [Affinity](https://www.affinity.studio/) is where original vector and raster work gets made, by hand or through its MCP connector, from real artifacts.
- [Penpot](https://penpot.app/ai/ai-workflows) is the open design tool with an MCP workflow.
- [Squoosh](https://squoosh.app/) and [OKLCH Color Picker](https://oklch.com/) are for the last mile: image weight and colour that holds across themes.
- [Wayback Machine](https://web.archive.org/) archives every external link before it goes into published writing.

## Finding references

- [TOOOLS.design MCP](https://www.toools.design/mcp) and [A1 Gallery MCP](https://www.a1.gallery/mcp) search inspiration from inside an agent session.
- [Are.na](https://www.are.na/), [Brutalist Websites](https://brutalistwebsites.com/), and [Fonts In Use](https://fontsinuse.com/) are where I look for things that do not look like everything else.
- [Teenage Engineering](https://teenage.engineering/) shows how far function and character can be pushed together.

## This directory as a tool

- **Skill.** `sj-design` packages this guide for Claude Code and Codex. Download it from [skill/SKILL.md](https://design.jarabana.com/skill/SKILL.md).
- **MCP server.** `https://mcp.jarabana.com/mcp` exposes search, the guide, briefs, and the tells checker to any MCP client.
- **CLI.** `npx github:12g3nd/design tells <path>` runs the tells checker on a project.
