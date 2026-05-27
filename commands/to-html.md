---
description: Re-render the previous response as a self-contained HTML artifact in docs/ and open it in the browser
argument-hint: [optional: type or filename hint, e.g. "as a spec" or "call it venue-finder-rework"]
---

> **Origin:** adapted from Thariq Shihipar, *"Using Claude Code: The Unreasonable Effectiveness of HTML"* — https://claude.com/blog/using-claude-code-the-unreasonable-effectiveness-of-html

Take the **immediately preceding assistant response** and re-render it as a self-contained HTML file in this project's `docs/` folder, then open it in the browser. Follow the HTML-first conventions in `~/.claude/CLAUDE.md`.

User steering (optional): `$ARGUMENTS`

## Steps

1. **Find the source.** Use the most recent assistant turn before `/to-html` was invoked. If that turn included an `AskUserQuestion` call, treat the question text + option labels + descriptions + previews as part of the source — they're usually what the user wants rendered. If there is no prior assistant content, stop and tell the user.

2. **Classify the artifact type.** **First check `~/.claude/assets/to-html-recipes.md`** — if the source matches one of those workflow recipes, use that recipe and skip generic classification. Otherwise classify per the HTML-first deliverables section of `~/.claude/CLAUDE.md`. Every artifact lands under `docs/artifacts/<YYYY-MM>/<type>/` where `<YYYY-MM>` is the current year-month (e.g. `2026-05`):
   - **plan** → `docs/artifacts/YYYY-MM/plans/`
   - **spec** → `docs/artifacts/YYYY-MM/specs/`
   - **review** → `docs/artifacts/YYYY-MM/reviews/`
   - **report** → `docs/artifacts/YYYY-MM/reports/`
   - **design** → `docs/artifacts/YYYY-MM/design/`
   - **tool** → `docs/artifacts/YYYY-MM/tools/`

   `$ARGUMENTS` may override the type (e.g. "as a spec", "make it a report"). If classification is ambiguous and no hint was given, pick the closest fit and note the choice in your final one-line confirmation.

3. **Pick a filename.** Format: `<type>-YYYY-MM-DD-<slug>.html` for plans/specs/reviews/reports; `<slug>.html` for design/tools. Use today's date from the system context. If `$ARGUMENTS` supplies a slug ("call it foo-bar"), use that; otherwise derive a 2–4 word kebab-case slug from the response's subject.

4. **Generate the HTML.** Requirements:
   - **Inline the design baseline (MANDATORY).** Inside the artifact's single `<style>` block, in this exact order:
     1. Paste the verbatim contents of `~/.claude/assets/to-html-base.css` (the global tokens + primitives).
     2. If `<repo-root>/.claude/to-html-overrides.css` exists, paste its contents next (the project's token shadows — accent, font, palette character).
     3. Artifact-specific styles go last.
     This is how every artifact stays visually consistent. Always reference tokens (`var(--success)`, `var(--font-sans)`, `var(--accent)` …) rather than re-declaring hex or font literals.
   - **Light mode only.** The base CSS is light. Do not emit dark-background artifacts unless `$ARGUMENTS` explicitly says "dark mode" — and even then, override only the neutral tokens, never the semantic ones.
   - **Self-contained.** Inline CSS, inline SVG, no external CDN/JS deps, no Google Fonts. The base CSS uses system font stacks; that is the system-wide standard. A project that genuinely needs a different typeface re-introduces it through its own `to-html-overrides.css` (CSS `@import` is the documented escape hatch) — never via `<link>` tags in the artifact.
   - **Mobile-responsive.** Usable on a phone.
   - **Polish proportional to audience.** Utilitarian for a quick plan; real visual care for a stakeholder-facing spec or report.
   - **Render faithfully.** Markdown tables, code blocks, lists, callouts, and `AskUserQuestion` option previews preserved as proper HTML. Don't drop information.
   - **Decision-supporting when comparing options.** Render the options as side-by-side cards or a grid with consequences/tradeoffs visible at a glance, not a vertical list.
   - **Mark the recommended option** on every radio set / option group: prepend a `✦ Recommended` pill (use the `.badge.recommended` class from base.css), pre-select that option, and render it first within its group. Never present options without a default pick. (Same principle applies to `AskUserQuestion` — `(Recommended)` suffix on the first option — and to options offered inline in prose — `Recommended:` prefix.)
   - **SVG diagrams (read the patterns file before generating).** Reach for SVG only for structural clarity — process flow, system map, before/after — never decoration. The full spec (three starter patterns + Anti-patterns table + paint-order rules + viewBox/node caps) lives in `~/.claude/assets/to-html-svg-patterns.md`. Critical non-negotiables (do not skip; full rules in the file):
     1. **Wrap every `<svg class="diagram">` in `<div class="diagram-wrap">`** — base.css styles it. Never set `min-width: 600px` (or anything `>0`) on `svg.diagram` — that's the failure mode that prompted these rules.
     2. **Three-group paint order:** `<g class="diagram-lanes">` (band backgrounds only) → `<g class="diagram-edges">` (all connectors) → `<g class="diagram-nodes">` (rects + text). Edges route through gutters, never through the vertical center of a row of boxes.
     3. **≤ 8 nodes per row.** Split a 14-step pipeline into two rows or two diagrams.
     4. **Long labels** (watchdog names, flag taxonomies, cron IDs) go in `<ul class="diagram-legend">` UNDER the SVG, not as `<text>` inside it. Base.css styles `.diagram-legend` too.
     5. **viewBox padding:** ≥20px below the lowest text baseline, ≥16px past the rightmost label. SVG `y` on `<text>` is the baseline — a label at `y="282"` in a 280-tall viewBox clips.
   - **Shared response-layer JS.** For any artifact carrying decision-sheet-style interactivity (qcards, copy-as-prompt), inline `~/.claude/assets/to-html-response-layer.js` verbatim in a `<script>` tag near `</body>`. Set `window.__TO_HTML__ = { filename, storageKey, payloadHeader }` in a small `<script>` block earlier in the document. The script's DOM contract is documented at the top of the JS file.
   - **Interactive response layer (MANDATORY, every artifact).** Every artifact must let the user answer back from the page itself. The canonical spec lives in `~/.claude/CLAUDE.md` → **Decision-sheet HTML** → "Required controls on every decision card". Implement exactly as documented there — do not re-spec it locally.

5. **Write and open.** `mkdir -p docs/artifacts/YYYY-MM/<type>/`, write the file, then run `open <path>` (macOS). Print one short confirmation line: `→ docs/artifacts/YYYY-MM/<type>/<filename>` (plus the inferred type if classification was ambiguous).

If you're not inside a git repo at all, write to `/tmp/` and `open` from there instead. (No need to time-bucket scratch files in `/tmp/`.)

## Workflow recipes

Workflow-specific layouts can be defined per-project at `<repo-root>/.claude/to-html-recipes.md` (preferred) or globally at `~/.claude/assets/to-html-recipes.md`. Project-local recipes take precedence. When a recipe matches its detection signals, it **overrides** generic classification — use the exact layout, folder, and filename pattern specified there. See `~/.claude/assets/to-html-recipes.md` for the authoring template and a worked example.

## SVG patterns

The complete SVG guidance — when to reach for SVG, three reusable starter shapes (horizontal pipeline, node-and-edge system map, state transition), the Anti-patterns table (rules learned from real `/to-html` failures), paint-order layering, viewBox/node-budget caps — lives in `~/.claude/assets/to-html-svg-patterns.md`. All patterns reference base CSS classes (`svg.diagram`, `.diagram-wrap`, `.diagram-legend`, `.stroke`, `.accent-fill`, `.label-muted`, …) so they inherit the token system automatically. **Recipes and HTML-emitting skills that embed diagrams must cite the patterns file by name and follow the Anti-patterns table — never re-spec the rules inline.**

## Don'ts

- Don't narrate the work at length. The artifact is the deliverable.
- Don't ask follow-up questions unless `$ARGUMENTS` directly contradicts the source content.
- Don't modify the previous response or claim to "update" it — produce a new file from it.
- Don't invoke heavyweight skills (`frontend-design`, etc.) unless the source is explicitly a design exploration and the user asked for full design treatment via `$ARGUMENTS`.
- Don't redeclare design tokens already in `~/.claude/assets/to-html-base.css`. Override only — and only when truly needed.
- Don't load Google Fonts. System fonts only, per the base CSS.
- Don't omit empty groups in a recipe — render them muted with a 0 count.
- Don't ship a static, read-only artifact. Every artifact must carry the **Interactive response layer** — see CLAUDE.md for the canonical spec.
- Don't present radio/option sets without marking the recommended pick.
