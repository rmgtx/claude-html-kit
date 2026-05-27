# /to-html — Inline SVG Patterns

Reach for inline SVG only when prose, code blocks, or tables don't make the shape of the thing clear. SVG is for **structural clarity**, never decoration.

All patterns below reference classes/tokens defined in `~/.claude/assets/to-html-base.css` (`svg.diagram`, `.stroke`, `.accent`, `.accent-fill`, `.fill-soft`, `.label-muted`). Use those classes instead of hard-coded hex — palette changes flow through automatically.

---

## When to use inline SVG

- **Processes with 3+ distinct stages** (form → validation → event creation) — use the *horizontal pipeline* pattern below.
- **System architectures with 5+ interconnected nodes** (Client ↔ API ↔ Database) — use the *node-and-edge* pattern.
- **Before/after schema or state transitions** (row state lifecycle: blank → processing → live) — use the *state transition* pattern.
- **Hierarchical relationships** (org → team → member) that a tree or grouped layout clarifies more than nested bullets.
- **Timeline / scheduling patterns** (cron jobs with 15-min offsets, overlapping windows) that need visual time alignment.

If prose with `<code>` blocks suffices, use that instead. If a table or checklist works, prefer those for scannability. Reserve SVG for shapes that genuinely benefit from spatial layout.

---

## Pattern 1: Horizontal pipeline (linear sequence)

**Use for:** multi-stage processes with hand-offs (ingest → validate → create → publish). The final stage uses `.accent-fill` to highlight the terminal output.

```html
<svg class="diagram" viewBox="0 0 800 120" preserveAspectRatio="xMidYMid meet">
  <title>Form submission pipeline</title>
  <rect class="fill-soft" x="20"  y="30" width="140" height="60" rx="6"/>
  <text x="90"  y="62" text-anchor="middle">Ingest</text>

  <rect class="fill-soft" x="200" y="30" width="140" height="60" rx="6"/>
  <text x="270" y="62" text-anchor="middle">Validate</text>

  <rect class="fill-soft" x="380" y="30" width="140" height="60" rx="6"/>
  <text x="450" y="62" text-anchor="middle">Create</text>

  <rect class="accent-fill" x="560" y="30" width="140" height="60" rx="6"/>
  <text x="630" y="62" text-anchor="middle">Publish</text>

  <path class="stroke" d="M 160 60 L 200 60"/>
  <path class="stroke" d="M 340 60 L 380 60"/>
  <path class="stroke" d="M 520 60 L 560 60"/>
</svg>
```

**Don't:** force circular flows or complex branching into this shape — use the node-and-edge pattern instead.

---

## Pattern 2: Node-and-edge system map

**Use for:** systems with bidirectional reads/writes or multi-service architectures. Solid arrows = primary flow; soft (`.stroke-soft`) arrows = secondary / reverse.

```html
<svg class="diagram" viewBox="0 0 600 200" preserveAspectRatio="xMidYMid meet">
  <title>Data architecture</title>
  <circle class="fill-soft" cx="100" cy="80" r="40"/>
  <text x="100" y="85" text-anchor="middle" class="label-muted">Client</text>

  <circle class="fill-soft" cx="300" cy="80" r="40"/>
  <text x="300" y="85" text-anchor="middle" class="label-muted">API</text>

  <circle class="fill-soft" cx="500" cy="80" r="40"/>
  <text x="500" y="85" text-anchor="middle" class="label-muted">Database</text>

  <path class="stroke" d="M 140 80 L 256 80"/>
  <polygon points="266,80 256,75 256,85" fill="currentColor"/>

  <path class="stroke" d="M 340 80 L 456 80"/>
  <polygon points="466,80 456,75 456,85" fill="currentColor"/>

  <path class="stroke-soft" d="M 456 100 L 344 100"/>
</svg>
```

**Don't:** label every edge — use a small legend or accompanying prose paragraph to explain flow direction. Edge labels crowd the diagram fast.

---

## Pattern 3: State transition (before / after)

**Use for:** how a record changes state (empty → processing → live) or compare two schema versions side-by-side. The "after" panel uses `.accent-fill` to mark the resulting state.

```html
<svg class="diagram" viewBox="0 0 400 180" preserveAspectRatio="xMidYMid meet">
  <title>Row state lifecycle</title>
  <g>
    <rect class="fill-soft" x="10" y="30" width="160" height="120" rx="8"/>
    <text x="90" y="50" text-anchor="middle" font-weight="600">Blank (before)</text>
    <text x="90" y="75"  class="label-muted" text-anchor="middle">AA · (empty)</text>
    <text x="90" y="95"  class="label-muted" text-anchor="middle">AB · (empty)</text>
    <text x="90" y="115" class="label-muted" text-anchor="middle">AC · (empty)</text>
  </g>

  <path class="stroke" d="M 180 90 L 216 90"/>
  <polygon points="226,90 216,85 216,95" fill="currentColor"/>

  <g>
    <rect class="accent-fill" x="230" y="30" width="160" height="120" rx="8"/>
    <text x="310" y="50" text-anchor="middle" font-weight="600">Live (after)</text>
    <text x="310" y="75"  class="label-muted" text-anchor="middle">AA · 2026-05-25T08:00Z</text>
    <text x="310" y="95"  class="label-muted" text-anchor="middle">AB · TT URL</text>
    <text x="310" y="115" class="label-muted" text-anchor="middle">AD · ORD-0142</text>
  </g>
</svg>
```

**Don't:** nest more than 3 states in one diagram. For longer lifecycles, switch to a multi-row layout or a horizontal pipeline (Pattern 1).

---

## Accessibility & size

Every `<svg class="diagram">` must include a `<title>` element as its first child — screen readers announce it. Cap viewBox at `1200 × 600` and ~40 elements per diagram. Responsive sizing comes free via `preserveAspectRatio="xMidYMid meet"` + the base CSS rule `svg.diagram { max-width: 100%; height: auto; }`.

**ViewBox padding:** leave ≥20px below the lowest `text` baseline and ≥16px past the rightmost label. SVG `y` on `<text>` is the baseline — a label at `y="282"` in a `280`-tall viewBox is clipped.

**Node budget:** if a diagram needs more than ~8 boxes in one row, split into two rows (stacked pipeline) or two separate diagrams. Do not squeeze 14 steps into one 1100px row.

---

## Anti-patterns (common /to-html failures)

| Mistake | Symptom | Fix |
|---|---|---|
| `min-width: 600px` (or larger) on `svg.diagram` inside `.diagram-wrap` | Entire 1100px canvas squeezed into 600px CSS width → ~6px effective type | Use `width: 100%; min-width: 0` on the SVG; let `overflow-x: auto` on the wrap handle pinch-zoom scroll only when the viewBox is genuinely wide |
| 14+ nodes in one horizontal row | Labels truncate (`--source=cron`), boxes overlap | Two-row layout or break into Pattern 1 + prose table |
| Long legend text inside the SVG (watchdog names, flag lists) | Clipped past viewBox edge; illegible when scaled | HTML `<ul class="diagram-legend">` under the SVG, or a callout — reserve SVG for boxes and arrows only |
| Bezier arrows crossing multiple lanes | Spaghetti, unreadable on retina or print | Orthogonal paths only (`M x y L x y` with right angles); max 1 diagonal per diagram |
| 50–100 `<circle>` dots for “every 15 min” cadence | Moiré / muddy at display scale | Single `rect` tint strip + caption (“every 15 min”) |
| Copy-paste diagram CSS without inlining `to-html-base.css` first | Classes like `.fill-soft` exist but colors drift from artifact tokens | Inline base CSS verbatim, then overrides, then artifact rules — never hand-roll parallel `.stroke` rules |
| `viewBox` width ≫ content with labels anchored far right | Excess whitespace or clipped right edge | Size viewBox to content + padding; audit with `getBBox()` mentally (rightmost x + label width) |

When `/to-html` sources a dense audit (pipeline maps, cron timelines), **prefer HTML tables or step lists for detail** and keep SVG as the 30-second spatial overview only.

**Paint order (layering):** use three groups in this order — `<g class="diagram-lanes">` (band backgrounds only, not full-width lines through nodes) → `<g class="diagram-edges">` (all connectors) → `<g class="diagram-nodes">` (rects + text). Never draw horizontal arrows at the vertical center of a row of boxes; route through the gutter above or below the row (e.g. LIVE fan-out at `y = boxBottom + 2`).
