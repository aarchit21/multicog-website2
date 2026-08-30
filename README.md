# MultiCOG website design presentation

This branch builds one review hub and four complete MultiCOG website proposals from a single Hugo content tree:

- `design-1`: Academic Classic
- `design-2`: Visual AI Lab
- `design-3`: Editorial Research
- `design-4`: MultiCOG Hybrid

All review outputs default to `noindex`. The supplied research-lab image is identified as an illustration; the campus image is institutional context. Placeholder people and the placeholder agency remain recoverable as draft content but are excluded from normal builds and search.

## Local setup

The bootstrap script installs pinned Node 22.19.0 and Hugo Extended 0.165.0 releases into the ignored `.tools/` directory after verifying their published checksums.

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\bootstrap-tools.ps1
$env:Path = (Resolve-Path '.\.tools\node').Path + ';' + $env:Path
.\.tools\node\npm.cmd ci
```

## Build and review

```powershell
.\.tools\node\npm.cmd run build:all
.\.tools\node\npm.cmd run preview:all
```

Open `http://localhost:4173/multicog-website/`. The four sites are available at `/design-1/` through `/design-4/`.

Additional commands:

```powershell
.\.tools\node\npm.cmd run preview:design -- design-2
.\.tools\node\npm.cmd run screenshots:update
.\.tools\node\npm.cmd run validate
```

`build:all` cleans and assembles `dist/`, including the review hub and all four prefixed Hugo outputs. `screenshots:update` captures genuine browser thumbnails into `presentation/screenshots/` and a wider QA set into ignored `artifacts/screenshots/`.

## Selecting a design

The content and relationships require no migration. Set the chosen configuration's `presentationMode` to `false` and `noindex` to `false` after approval, then build that variant as the production root. Review controls, presentation prefixes, and comparison indexing are configuration-driven.

The active workflow builds and validates pull requests. Deployment is disabled unless a maintainer explicitly runs the workflow with the `deploy` input enabled. The former automatic workflow is retained as inactive documentation in `docs/legacy/`.

See `docs/architecture-decision.md`, `docs/design-matrix.md`, `docs/image-audit.md`, `docs/typography-audit.md`, and `docs/validation-report.md` for implementation and QA details.
