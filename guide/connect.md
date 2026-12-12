---
title: Connect an agent
summary: Add the MCP server, install the skills, or run the checker from any project.
order: 9
---

Three ways to put this directory in front of an agent. They all read the same source, so pick whichever fits the tool.

## MCP server

The server is read-only and needs no key. It speaks Streamable HTTP at:

```text
https://mcp.jarabana.com/mcp
```

Claude Code:

```sh
claude mcp add --transport http --scope user design https://mcp.jarabana.com/mcp
```

Codex, in `~/.codex/config.toml`:

```toml
[mcp_servers.design]
url = "https://mcp.jarabana.com/mcp"
```

Claude.ai and other clients that accept a remote connector URL can use the same address.

### Tools

- `search_references` finds directory entries by words, category, or cost.
- `get_reference` returns one entry with its notes and links.
- `reference_pack` turns a few entry IDs into a markdown pack for a brief.
- `list_categories` lists what the directory covers.
- `get_guide` returns a guide page, or the list of pages.
- `get_brief` returns one of the reusable briefs.
- `check_tells` scans text, HTML, or CSS for AI tells and returns each finding with a fix.

The guide pages are also exposed as resources, and the briefs as prompts.

## Skills

The `srihith` plugin turns this guide into skills an agent can run: set up a project, design a page, critique it, remove the tells, verify it, and ask how I would decide. Each skill carries the guide pages it needs as reference files. In Claude Code:

```text
/plugin marketplace add 12g3nd/skills
/plugin install srihith@12g3nd
```

Then run `/srihith:set-up-design` once in a project. For Codex and other agents, see the [skills README](https://github.com/12g3nd/skills).

## Tells checker

```sh
npx github:12g3nd/design tells .
```

It walks the project, skips dependencies and build output, and prints each finding with its file, line, and rule. Add `--json` for machine output, `--errors-only` to skip warnings, and `--ignore <text>` to skip matching paths. A `tells-ignore` comment silences one line when a tell is deliberate.

The checker exits with status 1 when it finds errors, so it can run in CI.
