# Typography audit

The pre-existing audit had already increased mobile headings by approximately 20 percent. The four proposals reuse that corrected scale as their baseline; they do not apply another multiplier.

| Role | Mobile baseline | Desktop baseline | Notes |
| --- | --- | --- | --- |
| Primary page title | 2.25-2.75rem | 3-4.75rem by composition | Wrapped normally; no viewport-width font scaling |
| Homepage section heading | 1.75-2rem | 2-3rem | Kept proportional to each design's content density |
| Repeated item title | 1.125-1.35rem | 1.125-1.5rem | Stable cards and ruled rows prevent layout shift |
| Body copy | 1rem minimum | 1rem minimum | 1.6-1.8 line-height by reading context |
| Metadata and labels | 0.75-0.9rem | 0.75-0.9rem | Uppercase is reserved for short labels; letter spacing is zero |

Academic Classic uses Georgia-style serif headings with a system sans body. Visual AI Lab is bold system sans. Editorial Research uses Charter/Georgia-style editorial serif with sans metadata. MultiCOG Hybrid uses system sans with monospace metadata accents.

Checks run at 1440 x 900, 1024 x 768, 768 x 1024, 390 x 844, and 320 x 568. Headings wrap without clipping, text does not overlap adjacent controls, navigation targets are approximately 44 pixels, and meaningful body copy is never reduced below 16 pixels.
