# Adding a reference

Add or update an entry in `data/resources.json`. Keep its stable ID even if the title changes. Check the collection for the URL and close alternatives first; an existing entry can gain an additional link or searchable alias.

## Entry example

```json
{
  "id": "example-reference",
  "title": "Example reference",
  "url": "https://example.com/",
  "category": "websites",
  "subcategory": "Personal",
  "description": "A concise explanation of what this reference contains.",
  "note": "A specific detail worth studying, without inventing a personal endorsement.",
  "tags": ["Typography", "Navigation"],
  "added": "2026-12-07",
  "verified": "2026-12-07",
  "sourceUrl": "https://example.com/",
  "origin": "research"
}
```

The example is a schema illustration, not an entry to add to the live catalogue.

## Fields

| Field | Required | Guidance |
| --- | --- | --- |
| `id` | Yes | Unique, stable, lowercase kebab-case |
| `title` | Yes | Name as shown by its creator |
| `url` | Except for local entries | Public HTTPS destination for external references |
| `category` | Yes | `websites`, `ui`, `skills`, `mcp`, `tools`, `assets`, `learning`, `playbooks`, `principles`, `free-tools`, `visual-library`, or `provenance` |
| `subcategory` | Yes | A practical label, such as SaaS, Personal, Tables, Typography, or Motion |
| `description` | Yes | One short factual sentence |
| `tags` | Yes | A small array of useful search terms; can be empty |
| `added` | Yes | Date added to this collection, `YYYY-MM-DD` |
| `sourceUrl` | Except for local entries | Primary source. Use `null` on a Visual Library entry when the original source is unknown |
| `note` | No | What to study or when it may help |
| `verified` | No | Date the source was actually inspected |
| `license` | For free tools | Distinguish free proprietary software from open-source software by license |
| `steps` | For playbooks and principles | Ordered checklist or ways to try the principle |
| `brief` | For playbooks | A starter brief with placeholders the reader can fill in |
| `aesthetics` | For visual library entries | One to three named aesthetics, such as `Cybercore`, `Y2K futurism`, or `City pop`. Reuse a name already in the catalogue before adding a new one; they become the Aesthetic filter |
| `usage` | For skills | `{ "install": "…", "use": "…", "does": ["…"], "bestFor": "…" }`. Take the install command from the skill's own README, and check it still works |
| `relatedIds` | No | Stable IDs of catalogue references to show in the entry and reference pack |
| `cost` | No | `Free`, `Freemium`, `Mixed`, or `Paid`; avoid volatile quotas |
| `compatibility` | No | Relevant platforms/agents, as an array |
| `aliases` | No | Alternative search terms that need not become visible categories |
| `featured` | No | Boolean used for directory ordering, not a personal endorsement |
| `origin` | No | `bookmark`, `research`, or `contributed` for a Visual Library image supplied by the contributor |
| `provenance` | For contributed images | Attribution, disclosed edits, and any uncertainty about the original |
| `links` | No | Array of `{ "label": "Documentation", "url": "https://…" }` |

## Editorial decisions

Use original project pages or documentation when possible. Keep one useful entry per destination. Prefer concrete wording such as “Compare accessible table patterns across design systems” over promotional claims such as “The ultimate design tool.” Record a limitation when it affects how the reference can be used.

Website type is usually enough for the first browsing filter. Avoid forcing every site into a specific aesthetic. UI references should name the task or part of the interface: onboarding, filters, tables, navigation, forms, or empty states.

For a new personal skill, link the real repository or skill source after it exists. A directory entry does not install it. Do not add an empty “coming soon” entry or fabricate a skill to fill a category.

## Optional previews

Use an actual screenshot or a creator-provided preview that can appropriately be included. Store the image under `public/assets/previews/` and record its source. Do not fabricate a screenshot or pull private account data into a public preview.

Add an entry in `data/preview-manifest.json` keyed by the resource ID:

```json
{
  "example-reference": {
    "preview": "assets/previews/example-reference.webp",
    "previewAlt": "The example website's main page, showing its navigation and article layout.",
    "previewCredit": "Example website, screenshot of its public interface.",
    "sourceUrl": "https://example.com/",
    "captured": "2026-12-07"
  }
}
```

Use meaningful alt text and a modestly sized WebP, PNG, JPEG, or AVIF. The build checks that the image file exists. Then run `npm run thumbs` (it needs `ffmpeg`) to make the small copy that the stage and cards load; `npm run check` fails when one is missing. Previews with a source link appear automatically in Visual Library. For a `visual-library` entry, the gallery filter uses the resource’s `subcategory`. For a verified repost with an unknown original source, use the repost URL in the resource’s `url` and the preview manifest’s `sourceUrl`. Set the resource’s `sourceUrl` to `null` and omit `previewCredit` when the creator is unknown. Preview source and the capture date, when known, appear separately from the reference’s research date in generated data. Retain any applicable third-party attribution and license files.

For a contributed image without an external page, omit the resource’s `url` and the preview manifest’s `sourceUrl`. Record any known or possible modifications in `provenance`. If the original is unknown, set the resource’s `sourceUrl` to `null`. Include `previewCredit` when the creator, contributor’s role, or supplied attribution is known.

## Finish

```sh
npm run check
npm run build
```

Inspect the added entry in the relevant category and in search. Check its destination and preview. Commit the source data and any new assets together; generated files in `dist/` can be rebuilt.
