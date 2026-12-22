> Superseded step by step by `DESIGN.md` (tokens, sizes, page header). Where they disagree, `DESIGN.md` wins.

# Style of the Schnackenburg apps

One look for everything people see: photos, me, id, later the editor. The look lives in this folder: `tokens.css` (colour, type, shape), `components.css` (header, pills, buttons, panels, rows, facts, dialog, skeletons) and `fonts/`. `index.html` is the visual reference (`style/bin/serve`, then http://localhost:4010).

Consumers get a copy: `style/bin/sync <app>/assets/shared`, imported by the app's own stylesheet (`@import url('shared/tokens.css')`, `@import url('shared/components.css')`). Never edit the copies; change it here, sync, check.

## Principles

- Quiet by default, one loud thing per page: the title, or the amber button. Everything else recedes.
- Minimalist. Function is clear from context and precision, not from explanatory text. No help text unless asked for.
- Sans-serif only (Inter). No serif headings. No thick dashed lines.
- Pictures are the content: no frames, no shadows on them, rounded corners only.
- Businesslike German, no chatty phrasing. Gender with the colon (Bürgermeister:in). A middot has a space on both sides (`Dezember 2026 · 4 Fotos`).

## Tokens

Use the variables, never literal values. Colours: `--text`, `--muted`, `--line`, `--bg`, `--ground` (light grey behind white panels), `--surface` (panels, dialogs), `--tile` (skeletons), `--accent` (links), `--action`/`--on-action` (amber, the main action only), `--danger`. Dark mode (dusk blue) is defined in `tokens.css`; every new colour needs a dark value.

Shape: `--radius` 14px (pictures, inputs), `--radius-small` 10px (frames of text while it is edited), `--radius-panel` 28px, `--radius-dialog` 22px, `--radius-pill` for everything button-like. `--gap` 6px between pictures, `--edge` 12px between panels and the window.

Type: Inter variable with optical size. Titles weight 600, letter-spacing -0.02em, tight line height; the page title is large (`.title`, up to 3.4rem; upload page up to 4.6rem). Body 17px/1.6. Second tone of a headline: `color-mix(--text 65%)` (contrast 4.5:1 is the floor).

## Components

- **Header**: site name left (`.site-name`), account right. Its left edge is the left edge of the content below. On full-window pages (picture page) the header takes the panels' edge (`--edge`).
- **Pill** (`.pill`): outline, leads somewhere (album, person).
- **Back** (`.back`): a plain muted link without frame, no side padding, so its text sits on the content edge. It names where the person came from, not where the picture belongs.
- **Button** (`.button`, `.button.block`): amber, one per page, full width on the upload page. **Danger** (`.danger`): outline in red, never filled.
- **Panel** (`.panel`): white, very round, on the light grey ground; used for the picture page. Content pages stay white.
- **Rows** (`.rows`): pictures in their own proportions, justified rows like a photo stream; `--r` is width / height.
- **Facts** (`.facts`): label left, value right, first lines of both on one baseline. Values that lead somewhere are pills.
- **Inline editing** (`textarea.edit`): sits exactly where plain text would (its frame hangs outside the column) and shows the frame only on hover and focus; auto-growing; saves on change; Return ends the field.
- **Dialog** (`dialog.confirm`): one style. Text centered, the answer that goes on is the big amber button on top (`Ja, entfernen`), the way out is a quiet text button below (`Nein`). In the DOM: cancel first, ok second. No native confirm/alert.
- **Warten** (one concept for every app; the editor has the same pieces in its own colours). Every action is one of three kinds:
  1. *At once*: the result is predictable (save, move, delete, rename, comment, propose). It shows at once; the server works afterwards, which only the activity in the header (editor) shows. A failure shows at the thing and in the header, with "Nochmal".
  2. *At the thing*: the person waits for a result but can go on working (accept, update, merge, chat answer, Hübschen, uploads). No dialog: the thing gets the running bar (`.working`: 2 px, half the strength of the colour, 1.8 s, kept quiet on purpose), its button keeps its text and gets a spinner (`aria-busy="true"`); what can be counted gets `progress.bar` with "n von m".
  3. *Blocking*: only where going on would be wrong (start of the app, saving before leaving). The dialog names the step and closes as soon as that one step is done.
  Times: nothing in the first 300 ms (built into the pieces); from 2 s the step is in the header activity; from 10 s steps or real progress, and "Abbrechen" where possible. Something that appeared stays at least 400 ms. Done shows at the thing itself (a short glow), not as a message.
  Spinners only in a busy button and in the header activity. No "Einen Moment ...", no greyed dialog that waits for a server.
- **Skeletons**: while content of a known shape loads, grey pulsing shapes stand in its place (`.skeleton`, `.line`, `.rows li::before`). Counts are remembered from the last visit.

## Layout rules

- Labels are top-aligned in forms; in label/value rows the first lines share a baseline.
- Whitespace: sections 1.2–1.6rem apart, panels `--edge` apart; check the rhythm at 390, 800 and 1600 px.
- Mobile first: nothing sticks out sideways, tap targets at least 32px high, full-width actions.
- Keyboard and mouse both complete every action alone. Focus is always visible.

## Before reporting a UI change

1. Measure: load `style/check.js` on the page (`http://localhost:4001/__style/check.js` from the dev server of `photos`, or paste it) and run `await styleCheckPages([...urls])`. Every page is loaded fresh in a frame of 390, 800 and 1600 px and measured; an empty result is the floor, not the goal. Rules: `overflow`, `cut-off`, `baseline`, `edge`, `tap-target`, `contrast`, `shape`, `size`, `layout-shift`, `off-token-colour`, `off-token-radius`, `type-scale`, `label-top`.
   - Layout shifts only show in a visible window and on a fresh load: after changing the width of the window, reload before measuring.
   - Pages of another origin (the sign-in service has a CSP) are measured from a dump of their HTML on the dev server of `photos`.
2. Look at screenshots at the same widths, including the loading state (skeleton) and the empty state.
3. Open every dialog and popup that the change touches.
4. A new or changed component goes into `index.html` (the style guide), with its extreme cases in the section "Grenzfälle": very long text, text without spaces, empty, many. The guide is at http://localhost:4001/__style/ (dev server of `photos`) or `style/bin/serve` (:4010).

- **Text field** (`input.field`): large size like `.button.block`, pill-shaped, a frame in the same grey as the pill's.
