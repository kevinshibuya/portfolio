# Contrast

The AA audit of version 4, recomputed as a unit on 2026-12-10. The tokens live in the TOKENS block of `src/index.css`, and the shader's colours in `src/utils/palette.ts`.

**Standing rule.** A palette or token change ships with this file recomputed as a unit, across every affected text and background pair. A change to the paint's colours or to the hero's type re-measures the hero, because the hero's figures below come from a measurement, not a formula.

**Method.** WCAG 2 contrast from relative luminance. A translucent colour is first composited over its ground and rounded to whole 8-bit channels, as a browser paints it: muted is black at 62 % over cream (`#5F5D5A`) or over the chip (`#5A5854`), and cream at 62 % over black (`#9A9792`).

## Solid pairs

| Pair | Where | Ratio | Need | Verdict |
| --- | --- | --- | --- | --- |
| black `#000000` on cream `#F9F4EC` | text on the light ground | 19.18 | 4.5 | pass |
| cream on black | text in a dark section | 19.18 | 4.5 | pass |
| muted on cream | secondary text on the light ground | 5.99 | 4.5 | pass |
| muted on the chip `#EDE8DE` | secondary text on a chip | 5.81 | 4.5 | pass |
| black on the chip | `.chip`, the header's links once the page has moved, the pressed language | 17.20 | 4.5 | pass |
| muted on black | secondary text in a dark section | 7.22 | 4.5 | pass |
| orange `#D94300` on black | arrows, marks and focus rings in a dark section | 4.75 | 3.0 (non-text) | pass |
| orange on cream | arrows, marks and focus rings on the light ground | 4.04 | 3.0 (non-text) | pass |
| orange on the chip | a focus ring on a chip | 3.62 | 3.0 (non-text) | pass |
| white on orange | `::selection` | 4.42 | 4.5 | **fails by 0.08** |

Orange on cream fails AA for body text, which is why orange is never text at rest. It shows as text only in passing: the 240 ms flash of a rolling link, and a numeral cut as a paint window before its paint arrives. A painted numeral shows the paint's own colours and has no measurement on record.

The chip is a tonal step against cream, 1.12, and carries no meaning by its edge alone.

## The loader

| Pair | Where | Ratio | Need | Verdict |
| --- | --- | --- | --- | --- |
| `#F5F2EC` on the loader's ink `#0B0E14` | the two corner labels, 13 px at weight 400 (`index.html`) | 17.29 | 4.5 | pass |

## The hero

The name and the role line are cream on the moving paint, with nothing between them. PR #55 records the hero's contrast as 4.74, 4.98 and 4.98 over 28 frames, measured on the same source in a working folder outside this repository on 2026-11-14. Each clears 4.5. The figures belong to the paint and the type as they shipped in version 4, so a change to either re-measures them.

## The closing

The type on the closing's paint has no measurement on record.

## How the figures were computed

```js
// WCAG 2 contrast. A colour with alpha is composited over its ground and rounded to 8 bits first.
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const over = ([r, g, b], a, [R, G, B]) => [r * a + R * (1 - a), g * a + G * (1 - a), b * a + B * (1 - a)].map(Math.round)
const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }
const L = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
const ratio = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
```
