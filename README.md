# style

Shared look of the Schnackenburg apps. Rules and decisions: `DESIGN.md` (new, HeroUI-based tokens and components, the page header); `STYLE.md` is the older text and is replaced as the apps are migrated.

**Migration:** `tokens.css` and `components.css` use the new names (`--foreground`, `--border`, `.button--primary`, `.chip`, `.page-head` …). `id`, `photos`, `news` and `calendar` are migrated and hold copies of the current files. `check.js` still measures against the old rules.

Shared look of the Schnackenburg apps. Visual reference: `index.html` (`style/bin/serve`, then http://localhost:4010).

    bin/serve                            serves this folder on :4010
    bin/sync ../photos/assets/shared     copy tokens, components and fonts into an app
    bin/sync --icons-only <dir>          only the favicons (for an app with a style of its own)
    icons/                               favicons of the apps, a colour per environment (see below); `ruby icons/generate.rb` writes the SVGs
    check.js                             `styleCheck()` / `styleCheckPages(urls)` measure pages in the browser (see STYLE.md)

## Workers that send their own pages

`bin/inline ../id/src/shared-style.ts` writes tokens and components as a TypeScript string (without the font file). Run it after every change to `style/`, like `bin/sync`.

## Favicons

One per environment, so that the tabs can be told apart: `icons/<app>.svg` production (green), `<app>-dev.svg` dev (yellow), `<app>-staging.svg` staging (blue), `<app>-local.svg` the own machine (grey), `<app>-test.svg` test (red). The sites pick it by `ENVIRONMENT` (none: local; the build workflows set it), the editor by the mode of Vite (`app/.env*`). The 180 px PNGs next to them (home screen, browsers without SVG icons) are made of the SVGs with resvg: `npm i @resvg/resvg-js`, then render each SVG with `fitTo: { mode: 'width', value: 180 }`. Run `bin/sync` in the apps after a change.

The sign-in service has no assets folder: `icons/generate.rb` also writes its icons into `id/src/icons.ts` (the Worker sends them at `/icon.svg`, by its `ENVIRONMENT`). It also copies the icons of the editor into `editor/app/public/icons`. `id` and the editor have no PNG.
