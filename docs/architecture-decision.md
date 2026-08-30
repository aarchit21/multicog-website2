# Architecture decision: shared Hugo content, four compositions

## Decision

Retain Hugo, Tailwind, Markdown, and vanilla JavaScript. A single content tree produces a presentation hub and four independently composed sites.

## Structure

- `hugo.yaml` defines shared metadata, menus, relationship data, and review defaults.
- `variants/design-*.yaml` merge variant identity, base URL, and presentation configuration into each build.
- `layouts/_default/` dispatches by `.Site.Params.variant`.
- `layouts/partials/variants/` owns four separate header, home, list, detail, and footer families.
- `layouts/partials/shared/` owns controls and behavior shared across visual systems.
- Page-bundle images stay with content; institutional and presentation imagery stays in `assets/media/`.
- `scripts/build-all.mjs` creates `dist/index.html` and `dist/design-1/` through `dist/design-4/`.

Hugo's permalink helpers generate navigation, canonical, RSS, sitemap, search, relationship, and review-switcher URLs. No template relies on a deployment-root string assembled by hand.

## Content policy

The three projects, three BirdEye papers, BirdEye collaboration, news, research relationships, and confirmed Prof. Pratik Narang profile share one source. Project displays expose only title, agency, duration, and separately labelled relationship links. Unconfirmed people and the agency placeholder have `draft: true`; unavailable demos are labelled as such and expose no invented URL or capability.

## Client behavior

One vanilla JavaScript module uses `data-*` hooks for navigation, publication filters, search, theme, and design switching. Publication state covers `q`, `year`, `venue`, `area`, and `author`. Switching designs retains the current route and only safe query parameters.

Tailwind utilities are used directly in templates. A single minified stylesheet scans every variant, presentation markup, and JavaScript state class; there is no component stylesheet reconstruction.

## Selection path

Choosing a final design changes configuration, not content. Disable `presentationMode`, set `noindex: false` after approval, and build the selected variant at the production base URL. The hub and review controls then disappear without template or Markdown migration.

## Alternatives rejected

Plain HTML would duplicate the content and relationship graph. Replacing Hugo would recreate image processing, feeds, sitemaps, metadata, and permalink behavior without a functional benefit. A client-side framework would add runtime cost to a static academic site whose interactions are small and deterministic.
