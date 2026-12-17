# BizNepal Store: design system

The storefront sells tea, textiles, crafts and pantry goods made in Nepal. The design
should feel like a well-run Nepali shop: clean, bright and trustworthy, with one clear
local signature instead of decoration everywhere.

## Why the old look was replaced

The first version used cream, terracotta and a serif headline. That combination is now
the default look of many generated sites, so it said nothing about Nepal or this shop.
The new palette takes its colours from things customers already know: forest green,
the crimson of dhaka cloth and the orange-yellow of sayapatri (marigold) garlands.

## Colour

All colours are Tailwind tokens in `src/app/globals.css` (`@theme`). Use the token
name (`bg-forest`, `text-stone`), never a raw hex value in a component.

| Token | Hex | Use |
| --- | --- | --- |
| `snow` | #fafbf8 | Page background |
| `mist` | #eef2ec | Quiet panels, hover states |
| `white` | #ffffff | Cards and inputs |
| `forest` | #163a2f | Primary buttons, links, headings, footer |
| `dhaka` | #a3292b | Sale prices, errors, the weave band |
| `marigold` | #e3a21a | Small highlights only (badges, footer headings, logo sun) |
| `ink` | #1b211e | Body text |
| `stone` | #5a625d | Secondary text |
| `line` | #dde2db | Borders |

Checked contrast (WCAG AA needs 4.5:1 for normal text):

- `stone` on `snow`: 6.05:1. `stone` on `mist`: 5.55:1.
- `dhaka` on `white`: 7.22:1. `dhaka` on `dhaka-soft`: 5.85:1.
- `white` on `forest`: 12.5:1. `marigold` on `forest`: 5.62:1.

Never use `marigold` for text on a light background: it fails contrast there.

## Type

- **Bricolage Grotesque** (`font-heading`) for headings and prices. Bold, tight letter
  spacing, sentence case.
- **Instrument Sans** (`font-sans`) for everything else. Base size 16px, line height 1.6.
- No all-caps labels and no eyebrow text above headings. A heading says what the
  section is.
- Keep paragraphs under about 70 characters wide (`max-w-prose` or `max-w-xl`).

## Shape and space

- Radius: `rounded-control` (8px) for buttons and inputs, `rounded-card` (12px) for
  cards and product art, `rounded-pill` for chips and the search box.
- One shadow, `shadow-lift`, used only for things that float (hero price tags, menus).
- Spacing follows Tailwind's 4px scale. Sections are separated by `py-12` to `py-16`.
- Page width: `Container` (max 1280px; side padding 16px on phones, 24px on tablets, 32px on desktop).

## The signature: the dhaka band

`@utility dhaka-band` draws an 8px strip of woven dhaka pattern. It appears in exactly
two places: the top edge of the header and the top edge of the footer. Do not add it
anywhere else. One memorable element works better than many.

## Layout

- Mobile first: every page is designed at 390px wide, then widened.
- Header: logo, search, account links; a category row on desktop and a menu button on
  phones.
- Product grids: 2 columns on phones, 3 on tablets, 4 on desktop.
- Left-aligned text everywhere except empty states.

## Accessibility rules

- Every page has one `h1`, a "Skip to content" link and `main id="main"`.
- Visible keyboard focus on every interactive element (`focus-visible` outline).
- Prices on sale say "Now" and "Was" to screen readers.
- The mobile menu sets `aria-expanded`, closes on Escape and on link click.
- Animations respect `prefers-reduced-motion`.

## Writing

Plain, specific words from the customer's point of view: "Shop all products", not
"Explore". Buttons say what happens. Empty states say what to do next.
