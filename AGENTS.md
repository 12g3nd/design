# design.jarabana.com

SJ's design directory, standing design brief, AI-tells checker, and MCP server. Static site, Node 22+, no dependencies.

## Commands

Use one command per line in PowerShell; it does not support `&&`.

```sh
npm run check      # catalogue, guide, skill freshness, tells self-check, unit tests
npm run build      # dist/ plus the skill references in ../skills
npm run test:mcp   # MCP worker against dist/ (run after build)
npm run dev        # local preview with rebuild on change
npm run tells -- <path>
npm run deploy:mcp # build, then wrangler deploy of mcp/ to mcp.jarabana.com
```

## Sources of truth

| Edit this | Not this |
| --- | --- |
| `guide/*.md` (frontmatter: title, summary, order) | `../skills/skills/design/*/references/`, `dist/guide/`, `data/guide.json` |
| `data/tells.json` (checker rules) | the generated rule list on the tells page |
| `data/resources.json`, `data/categories.json`, `data/preview-manifest.json` | `resources.md`, `dist/data/` |

The `srihith` skills live in a sibling checkout of `12g3nd/skills` (override with `SRIHITH_SKILLS_DIR`). `npm run build` writes each skill's `references/` from the guide, as listed in `SKILL_REFERENCES` in `scripts/guide.mjs`; `npm run check` fails when they are stale and skips the comparison when there is no checkout. The skills' procedures (`SKILL.md`) are written by hand in that repo.

## Rules

- Follow `docs/adding-resources.md` for catalogue entries: inspect the primary source, write a specific description, check duplicates, and only set `verified` after actually inspecting it.
- The repository must pass its own checker. No em dashes or middots in any source, UI text, title, or data. Guide pages that quote tells as examples carry `tells-ignore-file` in their frontmatter.
- The guide is public and de-personalized: rules and workflows only. No names of private people, coursework, family, credentials, or unreleased project details.
- Write guide prose in SJ's register: plain, specific, first person, no marketing words.
- Site mockups go in `mockups/`, which is ignored. Never commit or push them.
- Pushes to `main` deploy the site through GitHub Pages. Work on a branch until SJ approves.
- The MCP worker fetches content from the live site and falls back to the snapshot bundled at deploy time. Redeploy it after changing `mcp/src/` or `scripts/tells.mjs`.
