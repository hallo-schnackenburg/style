# style

Shared look of the Schnackenburg apps. Rules and decisions: `DESIGN.md` (new, HeroUI-based tokens and components, the page header); `STYLE.md` is the older text and is replaced as the apps are migrated.

**Migration:** `tokens.css` and `components.css` use the new names (`--foreground`, `--border`, `.button--primary`, `.chip`, `.page-head` …). `id` is migrated. `photos`, `news`, `calendar` still hold copies of the old files: do not run `bin/sync` in them before their own CSS and markup are migrated. `check.js` still measures against the old rules.

Shared look of the Schnackenburg apps. Visual reference: `index.html` (`style/bin/serve`, then http://localhost:4010).

    bin/serve                            serves this folder on :4010
    bin/sync ../photos/assets/shared     copy tokens, components and fonts into an app
    bin/sync --icons-only <dir>          only the favicons (for an app with a style of its own)
    icons/                               favicons of the apps, green (site) and grey (`-dev`, test deployments); `ruby icons/generate.rb` writes the SVGs
    check.js                             `styleCheck()` / `styleCheckPages(urls)` measure pages in the browser (see STYLE.md)

## Workers that send their own pages

`bin/inline ../id/src/shared-style.ts` writes tokens and components as a TypeScript string (without the font file). Run it after every change to `style/`, like `bin/sync`.

## Favicons

`icons/<app>.svg` for the site, `icons/<app>-dev.svg` for test deployments (the apps pick it when `NOINDEX=1`). The 180 px PNGs next to them (home screen, browsers without SVG icons) are made of the SVGs with resvg: `npm i @resvg/resvg-js`, then render each SVG with `fitTo: { mode: 'width', value: 180 }`. Run `bin/sync` in the apps after a change.

The sign-in service has no assets folder: `icons/generate.rb` also writes its two icons into `id/src/icons.ts` (the Worker sends them at `/icon.svg`, grey unless `ENVIRONMENT` is `production`). `id` has no PNG.
