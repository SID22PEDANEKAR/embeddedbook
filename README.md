# A multi-volume embedded systems encyclopedia

This repository now contains a static GitHub Pages site under `docs/` that acts as a technical encyclopedia for evaluation and development boards (vintage and modern). The site loads structured board data from `docs/data/boards.json` and attempts to fetch board images in real time from Wikipedia/Wikimedia Commons using public APIs.

Live site (after GitHub Pages is enabled for this repo):
https://SID22PEDANEKAR.github.io/embeddedbook/

How it works
- The site is static HTML/CSS/JS located in `docs/` (GitHub Pages will serve this path).
- Add or edit entries in `docs/data/boards.json` to expand the encyclopedia.
- Images are fetched at runtime from Wikipedia/Wikimedia using JavaScript; this is best-effort and falls back to a placeholder if no image is found.

Next steps and suggestions
- Add more detailed per-board pages (one HTML per board or a client-side router).
- Add citations and links to datasheets and reference manuals in each JSON entry.
- Add a sitemap or JSON-LD for better discoverability.

If you'd like, I can:
- Add per-board detail pages and automated datasheet link generation.
- Create a GitHub Actions workflow to validate board JSON and build a static bundle.
