# Image architecture and audit

## Source ownership

| Source | Intrinsic size | Ownership and use |
| --- | --- | --- |
| `assets/media/research-hero.png` | 2816 x 1536 | Shared supplied lab illustration. Used in research heroes with explicit illustrative language; never presented as a record of group membership. |
| `assets/media/campus-photo.jpg` | 701 x 438 | Shared supplied BITS Pilani campus photograph. Used as institutional imagery. |
| `assets/media/bits-pilani-logo.jpg` | 250 x 200 | Existing approved institutional mark, aspect-preserving and linked to the official institute site. |
| `content/authors/pratik-narang/avatar.jpg` | 204 x 192 | Confirmed profile page resource. |
| `content/project/*/featured.png` | 1536 x 1024 each | Project-owned page resources. |
| `content/publication/praxis/featured.png` | 1536 x 1024 | Publication-owned scientific figure. |

Each source exists once and is reused by every variant. Placeholder portraits remain recoverable but are never emitted because their content pages are drafts.

## Processing behavior

`layouts/partials/responsive-image.html` accepts either a page resource or a shared asset. Raster sources receive WebP candidates at requested widths only when the source is large enough; nothing is upscaled. The partial supports fit or crop behavior, `srcset`, `sizes`, explicit intrinsic dimensions, alt text, eager/lazy loading, and fetch priority. SVG input passes through without raster conversion.

Scientific figures use contain behavior rather than destructive crops. Publication detail pages link the displayed figure to its full-resolution source so visual evidence can be inspected. Decorative and illustrative treatments do not receive misleading descriptive captions.

## Transfer policy

- The main hero is the only image eligible for `fetchpriority="high"`.
- Below-fold project, publication, campus, and portrait imagery is lazy-loaded.
- Generated WebP candidates are shared through Hugo's resource cache rather than copied per design.
- CSS aspect ratios stabilize all fixed-format media before loading.
- The BITS mark remains uncropped with `object-contain` and explicit dimensions.
- Open Graph metadata uses a 1200-pixel WebP rather than publishing the 7.7 MB hero source.
- Project bundles set `build.publishResources: false`; generated display variants are emitted, but unused full-resolution project originals are not.

Output byte sizes are build-dependent because Hugo hashes transformed resources. The generated files are validated for existence and internal-prefix correctness on every `npm run validate:static` run.
