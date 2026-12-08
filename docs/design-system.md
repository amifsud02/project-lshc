# Design system

One set of tokens and primitives shared by every page. New UI is built with **Tailwind + shadcn** (`components/ui`), reading the club tokens below. Existing CSS modules and `ui.css` primitives are migrated as each page is redesigned.

| File | What it holds |
| --- | --- |
| `app/(app)/globals.css` → `@theme static` | The Tailwind theme: core club colours (`ink`, `club`, `canvas`, `paper`, `rule`), the type scale (`--text-xs` … `--text-5xl`, `--text-md`, `--text-section`), the four breakpoints and `--ease-out`. These generate Tailwind classes (`bg-club`, `text-ink`, `text-section`, `md:`) and are also read as `var(--…)` from CSS. |
| `app/(app)/styles/tokens.css` | Everything else on `:root`: secondary colours, text and line colours, status colours, focus rings, heading style, spacing, shadows, control heights, layout widths. |
| `app/(app)/styles/ui.css` | Reusable classes: buttons, fields, checks, choice cards, cards, alerts, badges, headings, steps. |

Why the split: Tailwind's theme layer loads after the tokens, so a name defined in both places is always won by Tailwind. Any name Tailwind also uses (font sizes, easing, breakpoints, colours you want as classes) must be defined once, in `@theme static`.

A living reference renders every primitive at `/styleguide` (not indexed, not linked from the nav).

## Rules

- **Read colours from tokens.** Use `var(--color-club)` (or `bg-club` in Tailwind), never `#01296f`. This applies to CSS modules too. Note `--color-accent` is shadcn's pale grey, not the club navy. For white text or icons on dark or photo backgrounds use `var(--color-white)`.
- **Font sizes come from the scale.** `var(--text-xs)` … `var(--text-5xl)` (12, 14, 16, 18, 20, 24, 30, 36, 48px) plus `--text-md` (15.5px). Nothing below 12px.
- **Breakpoints:** 640, 768, 1024 and 1280px (`sm`, `md`, `lg`, `xl`). Use only these in new media queries.
- **Layout:** sections sit in `.parent` (max `--container-max`, side gutter `--container-gutter`). When overriding its padding, set `paddingTop`/`paddingBottom` only so the gutter stays and edges line up.
- **Compose, don't fork.** A page stylesheet (`shop.css`, `auth.css`, `account.css`, `nursery.css`) holds only what is specific to that page. If you need a button, field or alert, use the primitive.
- **Forms are friendly.** Sentence-case 14px labels, 48px rounded white inputs, a navy focus ring, hints and errors under the field, and an `(optional)` marker via `.field__optional` rather than asterisks.
- **Headings are uppercase: it is the club style.** Every uppercase heading uses `--heading-weight` (800), `--heading-tracking` (0.02em) and `--heading-leading`. Section titles use `.title` or `font-size: var(--text-section)` (20px on phones, 24px on desktop). Body copy, buttons and form labels stay in sentence case.
- **Accessibility basics:** text at least 12px and 4.5:1 contrast; icon-only links and buttons need an `aria-label`; touch targets at least 44px; never hide scrollbars on the page itself; anything that moves on its own needs a pause control and must respect `prefers-reduced-motion`.
- **Legacy variables** (`--accent-color`, `--secondary-color`, `--shop-*`) still resolve but should not be used in new code.

## Primitives at a glance

| Need | Class |
| --- | --- |
| Button | `.btn`, with `.btn--ghost`, `.btn--light`, `.btn--sm`, `.btn--block`; `.btn-text` for a link-styled button |
| Field | `.field` > `.field__label` + `.field__input` / `.field__select` / `.field__textarea`, then `.field__hint` or `.field__error`; `.field--wide` spans a `.form-grid` |
| Two-column form | `.form-grid`; vertical stack `.form-stack` |
| Checkbox or radio row | `.check`, grouped in `.check-group` (`--inline` for a row) |
| Radio card with detail | `.choice` > `.choice__option` (`--selected`, `--disabled`) > `.choice__body` > `.choice__title`, `.choice__meta`, `.choice__price`, `.choice__lines` |
| Card | `.card`, with `.card--raised`, `.card--dashed`, `.card--inset`, `.card--tight`, `.card--roomy` |
| Message | `.alert`, with `.alert--info`, `.alert--ok`, `.alert--error` |
| Status pill | `.badge`, with `.badge--ok`, `--warn`, `--bad`, `--muted`, `--accent`; add `.badge--dot` for a leading dot |
| Kicker / title / section | `.eyebrow`, `.heading` (`--lg`), `.section-title`, `.lead`, `.prose` |
| Numbered form step | `.step-head` > `.step-head__num` + `.step-head__title` + `.step-head__desc` |
| Label/value rows | `dl.rows` > `div` > `dt` + `dd`, with `.rows__total` |
| Other | `.divider`, `.spinner`, `.link`, `.input-wrap` + `.input-wrap__action` |

## Adding something new

1. Check `/styleguide` first. If a primitive already covers it, use it.
2. If the need is site-wide, add it to `ui.css` and render it on the style guide.
3. If it is one page's concern, put it in that page's stylesheet and build it from tokens.
