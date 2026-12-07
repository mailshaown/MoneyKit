# Payoff Toolbox reviewed static release

The GitHub Pages build first runs the existing Next export and the authority-page generator. `publish-reviewed-site.mjs` then applies the approved navigation, accessibility, icon, motion, glossary, and workspace presentation, while preserving the 70 established URLs and their generated SEO metadata. Seven new public hubs are linked and added to the sitemap. The workspace route is intentionally noindex.

`reviewed-pages.json.gz` is an asset-deduplicated set of reviewed HTML source templates. Decompress it with `gzip -dc` to inspect the route-to-block table. The listed blocks concatenate in order to form each template. The normal GitHub Pages build emits real independent HTML documents, not the offline preview iframe. Original tile artwork comes from the existing build assets.

Report previews and PDF downloads use the live calculator state in the visitor's browser. The separate report model, print styles, and PDF writer are in this folder. Run `npm run build:pages` to check published routes, metadata, and PDF generation for all 36 calculators.

The issue form stays disabled until a verified public Formspree form endpoint is set in `contact.json`. Configure the notification recipient privately with the provider, never in this repository. Verify inbox delivery with a fictional report after setup.
