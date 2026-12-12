---
title: Toolkit
summary: The skills, connectors, and tools I reach for, and what each one is for.
order: 8
---

A directory entry is a pointer, not an installation. Install a skill or connect a server only when the task needs it.

## Design direction and critique

- My own `srihith` skills come first: `design-page`, `critique`, `detell`, and `verify-design` follow this guide, and where another skill disagrees with it, the guide wins.
- [Impeccable](ref:impeccable) is an optional second opinion. Its rolls (bolder, quieter, re-roll) and its audit pass are useful when a direction needs pushing.
- [Hallmark](ref:hallmark) is for a targeted audit when I name it. It is not a second competing process.
- [Frontend Design](ref:frontend-design) gives a baseline for distinctive type and aesthetic direction.
- [Emil Kowalski's UI skills](ref:emil-skills) cover motion and feel: finding animation opportunities, animating with purpose, mobile-native polish, Apple-style interaction.
- [Taste Skill](ref:taste-skill) is an anti-slop checklist for frontend work.

## Planning and process

- [Grilling](ref:grilling) is how every design job starts: numbered questions with recommended answers.
- [Matt Pocock's skills](ref:mattpocock-skills) cover spec, tickets, implementation, handoff, and diagnosing bugs when the work outgrows one session.
- [Stop Slop](ref:stop-slop) removes AI writing patterns from prose and UI copy. Pair it with a sample of my writing when matching my voice.

## Seeing the real page

- [Firefox DevTools MCP](ref:firefox-devtools-mcp) handles headless checks: console, network, screenshots, computed styles.
- [Playwright MCP](ref:playwright-mcp) and [Chrome DevTools MCP](ref:chrome-devtools-mcp) do the same job for scripted flows and other engines.
- [Agentation](ref:agentation) and [React Grab](ref:react-grab) point an agent at an exact element instead of describing it.

## Making original assets

- [Affinity](ref:affinity) is where original vector and raster work gets made, by hand or through its MCP connector, from real artifacts.
- [Penpot](ref:penpot) is the open design tool with an MCP workflow.
- [Squoosh](ref:squoosh) and [OKLCH Color Picker](ref:oklch) are for the last mile: image weight and colour that holds across themes.
- [Wayback Machine](ref:wayback-machine) archives every external link before it goes into published writing.

## Finding references

- [TOOOLS.design MCP](ref:toools-mcp) and [A1 Gallery MCP](ref:a1-mcp) search inspiration from inside an agent session.
- [Are.na](ref:arena), [Brutalist Websites](ref:brutalist-websites), and [Fonts In Use](ref:fonts-in-use) are where I look for things that do not look like everything else.
- [Teenage Engineering](ref:teenage-engineering) shows how far function and character can be pushed together.

## This directory as a tool

- **Skills.** The `srihith` plugin at [12g3nd/skills](https://github.com/12g3nd/skills) packages this guide as skills for Claude Code and Codex.
- **MCP server.** `https://mcp.jarabana.com/mcp` exposes search, the guide, briefs, and the tells checker to any MCP client.
- **CLI.** `npx github:12g3nd/design tells <path>` runs the tells checker on a project.
