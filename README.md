# Design directory

SJ's design reference directory and standing design brief for coding agents, published at **[design.jarabana.com](https://design.jarabana.com)**.

- **Directory.** Websites, UI patterns, skills, MCP servers, tools, type, visual references, and learning material, each with a note on what to study.
- **Guide.** How SJ designs and works with agents: taste, AI tells, workflow, verification, briefs, toolkit. Source in `guide/`.
- **MCP server.** `https://mcp.jarabana.com/mcp`, read-only Streamable HTTP. Search the directory, read the guide, get briefs, check text for AI tells.
- **Skills.** The `srihith` plugin at [12g3nd/skills](https://github.com/12g3nd/skills). Its reference files are generated from this guide by `npm run build`.
- **Tells checker.** `npx github:12g3nd/design tells <path>` scans a project for AI tells.

Connection instructions: [guide/connect.md](guide/connect.md).

## Run locally

Use Node.js 22 or newer. Repository conventions are in [AGENTS.md](AGENTS.md). There are no package dependencies to install. These commands work in PowerShell, Command Prompt, macOS, and Linux shells:

```sh
npm run check
npm run dev
```

Open the URL printed by the preview server. Source and data changes trigger a rebuild; refresh the page to see them. To produce the static files:

```sh
npm run build
```

The output is `dist/`. Any static host can serve that directory. All app asset paths are relative so it can also be served beneath a repository subpath.

## The collection

| Source | Purpose |
| --- | --- |
| `data/resources.json` | Resource entries and research notes |
| `data/categories.json` | Navigation categories, including Visual Library |
| `data/preview-manifest.json` | Optional screenshot paths and attribution |
| `public/assets/previews/` | Locally stored reference previews |
| `src/` | The interface, styles, and browser interactions |
| `scripts/` | Validation, static build, and local preview server |
| `docs/adding-resources.md` | Entry format and editorial guidance |
| `docs/agent-context.md` | Applying references in a coding-agent session |
| `docs/deployment.md` | GitHub Pages and custom-domain setup |

Content updates happen in the repository. There is no public editor, account system, database, or paid search service. The published site contains the public catalogue only.

## Use with an agent

Select entries in the interface and copy the resulting reference pack into your task. Explain which aspects you want the agent to study: layout, density, typography, an interaction, or a specific flow. References are examples to interpret, not templates the agent should reproduce indiscriminately.

For repository work, give the agent access to this checkout. `AGENTS.md` contains maintenance instructions, and `CLAUDE.md` points to the same guidance.

The build also publishes:

- `resources.md`: the full catalogue in readable Markdown.
- `data/resources.json`: the same catalogue as structured data.
- `agent-context.md`: a brief guide to using the references.
- `llms.txt`: an index of these files for discovery.

These exports are ordinary public files, not an installed MCP server or a guarantee that a tool will discover them automatically. Give an agent the relevant file or URL when you want it to use the collection.

## Maintain it

Ask your coding agent to add a link using `docs/adding-resources.md`. It should inspect the primary source, write a specific description, include useful searchable terms, check for duplicates, and run `npm run check` and `npm run build`.

Keep previews small and credited. The appearance and features of external sites can change; the source link remains the authority. `added`, optional `verified`, and screenshot capture dates distinguish collection dates from research and image dates.

## Deployment

The included workflow validates and builds changes to `main`, then publishes the `dist/` artifact after GitHub Pages is enabled. Pull requests are checked without deploying. Follow [the deployment guide](docs/deployment.md) to configure the repository and DNS.

## Attribution

Website previews and product names belong to their respective creators. Each preview records its source and capture date. A reference in this catalogue does not grant permission to reuse a third party's code, branding, images, or other assets. Check its original license when incorporating it into a project. Font licenses are retained beside the font files.
