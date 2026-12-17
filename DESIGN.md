# Design rules

Checkable rules for every Schnackenburg UI (`id`, `photos`, `me`, `news`, `calendar`, the editor). Each rule names its source. Where a rule and `STYLE.md` disagree, this file wins; `STYLE.md` is replaced step by step as the apps are migrated.

Precedence: HeroUI for components and tokens; GOV.UK and Primer for the page header and the back link; own decisions where neither says anything (marked *own*). The visual reference is the concept board "UI-Konzept Schnackenburg" (artifact), which holds these values.

## 1. Principles

1. Small gaps connect, large gaps separate. Rank through size and tone, never through equal gaps. *own*
2. One primary action per view. *own* (GOV.UK: one start/primary button per page)
3. Quiet by default; the accent colour appears only on the primary action. *own*
4. No explanatory text in the UI. Context and precision carry the meaning. *own*
5. Lists have no divider lines between rows. A line appears only where it separates two areas of different meaning (e.g. above the facts of a picture). *own*
6. The layout does not move after the page has appeared; late data fills existing areas. *own*
7. Sans-serif only; no thick or dashed lines. *own*

## 2. Tokens

Three layers (Primer: primitives, then semantic, then component tokens). Names follow HeroUI's variables.

**Primitives**

| name | value | origin |
|---|---|---|
| ink-900 | #1c1f22 | own |
| gray-600 | #5f6870 | own |
| gray-200 | #dde2e6 | own |
| gray-150 | #ececea | own |
| gray-100 | #f4f4f2 | own |
| green-500 | #94b539 | town logo |
| brick-500 | #c36640 | town logo (primitive only, not used by a semantic token) |
| navy-700 | #30365c | town logo |
| slate-500 | #566082 | town logo |
| red-600 | #b14434 | website ("Kein Fährbetrieb") |

**Semantic**

| token | value | use |
|---|---|---|
| background | gray-100 | page ground |
| surface | #fff | cards, dialogs, fields on the ground |
| foreground | ink-900 | text |
| muted | gray-600 | secondary text, meta |
| border | gray-200 | frames of outline elements |
| default | gray-150 | secondary buttons, filled fields on a surface, tab track |
| accent / accent-foreground | green-500 / #121a04 | the primary action only |
| danger / danger-foreground | red-600 / #fff | destructive action |
| danger-soft | #f6e9e7 | destructive action outside a dialog |
| link | navy-700 | links, always underlined |

Contrast (checked): accent-foreground on accent 7.6:1; danger-foreground on danger 5.6:1; danger on surface 5.6:1, on background 5.1:1. The accent fill against surface/background is only 2.1–2.4:1: the primary button is recognised by its text and size, not by the fill alone. Dark mode values are not derived yet.

**Radius** (HeroUI, base 8): sm 4, md 6, lg 8, xl 12, 2xl 16, 3xl 24. Buttons, tabs, chips: pill. Fields: xl (12). Card and dialog: 3xl (24, HeroUI `card` and `modal`). Pictures and tiles keep `--radius` (14) until the board decides otherwise.

**Spacing** (HeroUI: unit 4): space-1…7 = 4, 8, 12, 16, 24, 32, 48.

**Type**: Inter (variable, optical size). Scale 44 / 32 / 17 / 15 / 14 (concept board); page title 32/600 with tight tracking (-0.02em), body 17.

## 3. Components (HeroUI sizes sm / md / lg)

Two value sets, switched at 768 px (HeroUI `md` breakpoint): touch (below) and desktop (from 768). The editor needs no density mode; it is simply desktop.

| | sm | md | lg |
|---|---|---|---|
| Button, touch | 36 | 40 | 44 |
| Button, desktop | 32 | 36 | 40 |
| Field | 40 touch, 36 desktop | | |
| Tab | 32 | | |
| Chip | 24 | | |

Defaults: md. Main action of a form and the confirming button of a dialog: lg. Row actions, filters, the editor's toolbar: sm. Minimum target size 32.

**Button variants** (HeroUI): primary (accent), secondary (default fill), outline (border), ghost (no frame, muted text), danger-soft (destructive outside a dialog), danger (filled, only in the confirming dialog). Our former "tertiary" is `ghost`, our former outline pill is `outline`. Text 14/500 (primary 600).

**Fields** (HeroUI Input): rounded rectangle, radius 12, padding 12 horizontally, text 16 below 640 px and 14 from there (HeroUI `text-base sm:text-sm`; 16 prevents zoom on phones). Variant primary: white, border and soft shadow, on the ground. Variant secondary: `default` fill, no shadow, on a surface. Error: danger border and danger text below. Rule: actions are pills, inputs are rounded rectangles; a field is never a pill. *own*, from HeroUI.

**Tabs** (HeroUI segmented): grey capsule (`default`, radius 20, padding 4) holding 32-high pill tabs; the selected tab is a white pill with a light shadow.

**Card / panel**: surface, radius 24, no shadow. Padding 24 *own* (HeroUI: 16).

**Dialog**: surface, radius 24, width 23rem (HeroUI `sm`: 24rem), backdrop dimmed and blurred. The answer that goes on is a full-width lg button on top (danger when destructive, text "Ja, <action>"), the way out is a ghost button below ("Nein"). *own*, shape from HeroUI modal.

**Focus**: one 2 px ring in `foreground`, offset 2, shown for keyboard focus only. Everything is operable by keyboard alone and by mouse alone. *own*

## 4. Page header

Anatomy from GOV.UK (back link at the top of the page, before the main content) and Primer PageHeader (on narrow viewports the parent link replaces the back button).

1. Top group: site name "Schnackenburg" on the first line; below it, 8 px apart, the back link "← Zurück" (or "← <parent page>"). The back link is on the second line on every page, including full-window pages like the photo view (consistency beats per-page optimising). *own*
2. The page title belongs to the content and starts 32 px (space-6) below the top group.
3. Title to count or meta line: 8. Meta line to the content: 32.
4. Signed-in person (right of the site name) shares the first line.
5. The back link is a plain link with the arrow "←", no frame, muted text, minimum target 32 high.

Single documented exception: on full-window pages (photo view) the gap between the header and the picture is 12 px (`--edge`).

## 5. Review checklist

A change to a UI is checked against these before it is reported, at 390 px and at desktop width, with the pictures looked at, not only the code:

- Header anatomy and gaps as in section 4; nothing between site name and back link.
- Exactly one accent button in the view; its size is lg in forms.
- Sizes only from the table; no custom heights.
- Fields are rounded rectangles of radius 12; buttons and tabs are pills.
- Colours only from the semantic tokens; no literal hex values in components.
- No divider lines between list rows.
- No explanatory text; labels top-aligned; middots with a space on both sides.
- No layout shift once the page has appeared.
- Text contrast 4.5:1, tap targets 32 or more, visible focus.

## 6. Sources

- HeroUI v3 styles (components, variables): https://github.com/heroui-inc/heroui, `packages/styles` (button, input, tabs, card, modal, `themes/default/variables.css`); docs https://www.heroui.com
- GitHub Primer: https://primer.style (foundations, token naming, PageHeader)
- GOV.UK Design System, Back link: https://design-system.service.gov.uk/components/back-link/
