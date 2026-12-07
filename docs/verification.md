# First-version verification

Checked 2026-12-07.

- Catalogue validation: 95 entries across seven categories, unique IDs and canonical URLs, primary-source fields, valid preview paths.
- Four focused automated checks pass: unsafe URLs, duplicates, preview traversal, and script serialization.
- Static build succeeds without installing packages.
- Desktop browser: searched typography (16 results), opened Impeccable, selected it, copied a complete Markdown pack, filtered Websites to SaaS (Linear and Stripe), changed appearance and layout, sorted A–Z, and exercised a no-results query.
- Narrow-screen browser: actual application inside a 390 × 844 CSS-pixel iframe. Verified navigation, category browsing, tools, and a detail dialog. This is a viewport layout check, not testing on a physical iPhone.
- Fixed keyboard focus after filter changes, related-reference navigation, and removing the last selected reference. Darkened small secondary text.
- Website/script errors: none observed from the application in the inspected browser log. Browser-extension log errors are outside the site.
- 17 authentic preview images are stored locally; 11 websites and six specific UI examples. Other entries use text previews.

## Deployment state

At this checkpoint, the site is built and locally previewed. GitHub repository creation, Pages activation, and custom-domain verification remain pending. No successful public deployment is claimed.
