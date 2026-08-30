# Validation report

## Automated coverage

- Final production result: four 44-page Hugo builds, 121 generated HTML documents crawled successfully, and 37 Playwright checks passed.
- Final assembled output: 271 files and approximately 14.4 MiB, including the review hub, promoted screenshots, and four complete sites.
- Production build beneath `/multicog-website/`, including four prefixed Hugo outputs.
- Static crawl of generated HTML, internal resources, canonical URLs, feeds, sitemaps, robots metadata, and variant URL boundaries.
- Publication filter restoration, counts, empty states, author links, search, relationships, and route-preserving design switching.
- Desktop and four distinct mobile navigation patterns, including Escape, outside click, focus trapping/return, link closure, and scroll locking where applicable.
- Browser console errors, horizontal overflow, responsive heading and image containment, keyboard focus, accessible names, and automated Axe checks.
- Viewports: 1440 x 900, 1024 x 768, 768 x 1024, 390 x 844, and 320 x 568.

Full captures are written to ignored `artifacts/screenshots/` (22 PNG files in the final run). The four genuine browser homepage captures promoted into the hub live in `presentation/screenshots/` and total approximately 3.59 MiB.

## Content constraints

- The lab hero is explicitly illustrative.
- The campus photograph is institutional context.
- Unconfirmed people and the placeholder agency remain drafts.
- Demo placeholders remain visibly unavailable and have no fake links.
- Social destinations and unsupported profile claims remain absent pending approval.

## Release state

The active workflow validates pull requests and uploads a review artifact. A Pages deployment can run only through the explicit manual `deploy` input. Nothing was pushed, deployed, or used to change repository Pages settings during implementation.
