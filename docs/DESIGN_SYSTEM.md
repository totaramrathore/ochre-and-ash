# Design System

Adapted from the supplied **Blockskit Interior Design** theme reference —
its visual language, not its markup. The palette, type, and component shapes
were kept intact when the site moved from an interior-design studio to the
Ochre & Ash art gallery; only content and terminology changed. All tokens live in
`client/src/index.css` as Tailwind v4 `@theme` variables.

## Palette

| Token | Value | Use |
|---|---|---|
| `--color-heading` | `#3e3226` | Headings, primary text |
| `--color-body` | `#58524a` | Body copy |
| `--color-muted` | `#8a8177` | Secondary/meta text |
| `--color-brass` | `#c9a15c` | Primary accent, buttons, active states |
| `--color-brass-dark` | `#9c7a3f` | Accent hover/text-on-light |
| `--color-charcoal` | `#23262b` | Hero and footer dark sections |
| `--color-surface` | `#f7f5f0` | Alternating section backgrounds |
| `--color-canvas` | `#fffdf9` | Page background |
| `--color-border` | `#e6e0d4` | Hairlines, card borders |

Derived from the source theme's own warm-neutral + gold-accent palette
(`#403225` / `#CAA05B` / `#30373E` in the original `theme.json`), adjusted
slightly for contrast and consistency across a larger surface of UI.

## Typography

- **Display / headings**: [Fraunces](https://fonts.google.com/specimen/Fraunces) —
  a warm, editorial serif chosen deliberately over the source theme's
  all-Inter type system, to give the brand a distinct, magazine-like voice
  appropriate to a fine-art gallery rather than a generic SaaS
  product feel.
- **Body / UI**: Inter — matches the source theme's own body font, kept for
  legibility in dense UI (forms, tables, admin screens).

## Layout patterns carried over from the reference

- Pill-shaped primary buttons, outlined secondary buttons (from the
  theme's hero CTA treatment).
- A tracked-caps eyebrow badge above the hero headline (the theme's
  "TRUSTED DESIGN PARTNER" pattern) — used once, at the hero, not
  repeated above every section.
- Numbered/stat blocks reserved for genuinely sequential or quantitative
  content (the hero's stat row), not used as decoration on commissions or
  other non-sequential content.
- Generous section padding (`py-16`–`py-24`), a 6xl (1152px) content
  max-width, and rounded-2xl/3xl image and card corners throughout.

## Deliberate departures from AI-generic defaults

- No bluish-purple gradient default palette — grounded in the source
  theme's warm espresso/brass/charcoal.
- No default sans-serif-everywhere type system — a serif display face
  gives headings a distinct identity.
- Eyebrow labels are used sparingly (per-section, only where the source
  design used them), not stacked above every section as decoration.

## Art-domain additions (built on the same tokens)

- **Artwork cards** use a portrait `4:5` image ratio (paintings and prints are
  rarely landscape) with a pill availability badge (Available / Sold / Not for
  sale) and the price beneath the medium and year.
- **Artist cards** are square, centred, and text-light so the portrait leads.
- **Collection cards** use the same `16:10` ratio as journal cards.
- The artwork detail page is image-first: a large main image with a thumbnail
  strip, then a compact facts grid (medium, style, dimensions, year), then the
  description, so the piece is never crowded out by UI.
- Availability is never communicated by colour alone: every badge carries a
  text label.
