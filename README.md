# style

Shared look of the Schnackenburg apps. Rules and decisions: `STYLE.md`. Visual reference: `index.html` (`style/bin/serve`, then http://localhost:4010).

    bin/serve                            serves this folder on :4010
    bin/sync ../photos/assets/shared     copy tokens, components and fonts into an app
    check.js                             `styleCheck()` / `styleCheckPages(urls)` measure pages in the browser (see STYLE.md)

## Workers that send their own pages

`bin/inline ../id/src/shared-style.ts` writes tokens and components as a TypeScript string (without the font file). Run it after every change to `style/`, like `bin/sync`.
