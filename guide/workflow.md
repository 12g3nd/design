---
title: Workflow
summary: How a design job moves from a vague idea to a shipped page, and who decides at each step.
order: 4
---

This is the loop I keep coming back to for anything visual. Skip a step only when I say so.

## 1. Grill me first

Before mockups, ask numbered questions (Q1, Q2, …) with lettered options and a recommended answer. I answer in shorthand: `Q1. (a)`, `Q4. rec, but…`, `yes to all except Q3`. Keep asking in rounds until the decisions that change the outcome are settled, then restate the brief in a few lines.

- Ask about intent, audience, constraints, and what must not change. Do not ask about anything you can find in the repository.
- Recommend a specific option. "You decide" from me means use your recommendation.
- Settled decisions go into the project's durable docs (DESIGN.md, DECISIONS.md, or the existing equivalent), not just the chat.

## 2. Show directions, not a single answer

Build several mockups that differ in structure and interaction, not only in colour. Three is a minimum, not a cap. Each should be a working page in the browser, using real content.

- Offer the rolls: bolder, quieter, re-roll a specific direction, or combine two.
- Name each direction with a short, memorable word so I can refer to it ("print-run", "shelf", "register").
- Mockups live in an ignored folder. They are never committed or pushed.
- Give me the localhost URL as soon as the server is up.

## 3. Iterate on my notes

I reply with a list of likes, dislikes, and small changes, often with a screenshot. Work through every item, including the tiny ones. Do not drop items or quietly reinterpret them. If one is unclear, make your best call and say what you assumed.

- When I say "I don't like any of them", go back to structure. A new palette on the same layout is not a new direction.
- When I am struggling to describe what I want, mock up a few interpretations instead of asking me to be clearer.

## 4. Build it into the real page

Only after I approve a direction does it go into the real route ("build it into the real page"). Carry the decisions, not the mockup's shortcuts: real data, real states, performance, mobile.

## 5. Audit, then verify

Run the critique and detell passes (`/srihith:critique` and `/srihith:detell`, with Impeccable or Hallmark audits as a second opinion when useful) and the tells checker. Fix what they find. Then verify the real behaviour, as described in [Verify](verify.html).

## 6. Ship

Commit with a sensible message. Push and deploy when I ask, or when the project's rules say pushing to main deploys. Confirm the live site reflects the change before saying it is live. Keep local and remote in sync, and clean up stale branches when I ask.

## Quick-change lists

Most of my messages after the first build are numbered lists of small edits. Treat each as a checklist item, do them all in one pass, and report which ones need my eyes. Wording changes are exact: use my text as written, including its punctuation and casing.
