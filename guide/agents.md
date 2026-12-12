---
title: Working with agents
summary: The rules I use for Claude Code, Codex, and other agents on real projects.
order: 4
---

These rules come from running several agents across long projects. Their purpose is fewer surprises, less re-explaining, and no lost work.

## The repository is the memory

- Committed specifications, decision logs, status documents, tests, and Git history are authoritative. Chat history explains intent but is not evidence.
- Start every session by inspecting the current tree, branch, and working changes. Assume a handoff summary may be partly stale and verify it.
- When code conflicts with a binding design document, the code is wrong.
- Record remaining work in the project's existing source of truth. Do not start a competing plan file.

## Bounded phases and gates

- Large work is split into phases or stages with an explicit gate: what is in, what is out, and the check that closes it. Stop at the gate.
- Order risky pieces first and prove them independently before building the UI on top.
- Discovery is separate from implementation. "Do not modify anything yet" means read-only.
- Locked decisions stay locked. If evidence contradicts the plan materially, stop and report it rather than deciding silently.

## Do not make me say "go"

Once a plan is approved, carry it through implementation, verification, and the agreed commit points without checking in after every step. Ask again only when the scope or the consequences change. Parallelise independent reads. Use an independent review or audit agent for big batches instead of asking me to approve each step.

## Handoffs

When work moves to another agent or a cheaper model, write a handoff that can run without new decisions. It should name:

- the repository, branch, and commit to start from, and the files to read first, in order
- what is done and must not be redone, and the exact tasks remaining
- the gate check that ends the session, and where to stop
- known traps, such as "check surface colours by computed style, not by eye"
- how to report back

Recommend the model and effort level for the handoff. Mechanical execution of a precise plan rarely needs the most expensive setting.

## Honesty about state

- Never claim a deploy, connection, or live test worked without evidence. Distinguish mocks, browser previews, native-app checks, and live integrations.
- Do not explain away a capture that looks wrong.
- After two failed attempts at the same problem, stop and report what you ruled out. Do not keep trying.
- Degrade honestly: if something cannot be known, show it as unknown instead of guessing.

## Protect what cannot be regenerated

- Back up live data (guestbook entries, visitor counts, notes, ratings) before any migration, and never reset it.
- Preserve unrelated local changes. Never force-push or rewrite shared history without asking.
- Keep secrets out of commits, logs, URLs, and public pages. Ignore local-only tools and private assets.
- Before anything goes public, sweep it for anything revealing.

## My environment

- Windows, PowerShell 5.1: no `&&` chaining in the commands you give me. One command per code block.
- Personal projects deploy to subdomains of jarabana.com through Cloudflare or GitHub Pages.
- Desktop tools should behave like native apps: a pinned or tray icon that opens on click and closes on a second click, starts with Windows, and shows the latest build.
- Browser work happens in Firefox.
