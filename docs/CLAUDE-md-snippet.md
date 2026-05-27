<!--
  Paste everything below into your own ~/.claude/CLAUDE.md (your private global
  instructions for Claude Code). The /to-html and /decide commands reference
  these sections by name, so they must exist in your CLAUDE.md for the commands
  to behave as documented. The install.sh script can append this for you.

  Origin of the HTML-first approach: Thariq Shihipar, "Using Claude Code: The
  Unreasonable Effectiveness of HTML" —
  https://claude.com/blog/using-claude-code-the-unreasonable-effectiveness-of-html
-->

## HTML-first deliverables

When producing a standalone artifact someone will open later, default to a self-contained HTML file in the project's `docs/` folder rather than markdown. Per artifact type:

**Path convention:** every artifact lands under `docs/artifacts/YYYY-MM/<type>/<slug>.html` (e.g. `docs/artifacts/2026-05/reports/foo.html`). The `YYYY-MM` time-bucket makes bulk-delete by month a one-line `rm -rf docs/artifacts/2026-04/`, while the per-type subfolders preserve browse-by-kind.

- **Plans** → `docs/artifacts/YYYY-MM/plans/plan-YYYY-MM-DD-slug.html` — sidebar nav, phase sections, mockups inline.
- **Specs** → `docs/artifacts/YYYY-MM/specs/spec-slug.html` — side-by-side variants in a grid when comparing approaches.
- **Code-review writeups** → `docs/artifacts/YYYY-MM/reviews/...` — color-coded by severity, diff blocks inline.
- **Research / reports** → `docs/artifacts/YYYY-MM/reports/...` — SVG diagrams, gotchas section, source links.
- **Design exploration** → `docs/artifacts/YYYY-MM/design/...` — multiple variants in a grid, swatches, real copy.
- **Throwaway tools** → `docs/artifacts/YYYY-MM/tools/...` or `/tmp/` — interactive; include "copy as JSON/prompt" exports.
- **Decision sheets** → `docs/artifacts/YYYY-MM/decisions/...` — interactive form for many-decision/multivariate inputs with a copy-as-prompt button; see Decision-sheet HTML below.

Rules: self-contained (inline CSS/JS, no CDN dependencies), mobile-responsive, polish proportional to the audience — a quick plan can be utilitarian; a spec going to stakeholders deserves real visual care. If `docs/` or the subfolder doesn't exist, create it.

**Design baseline (system-wide):** every HTML artifact inlines the contents of `~/.claude/assets/to-html-base.css` at the top of its `<style>` block. That file is the single source of truth for the design system — neutrals, accent, semantic colors, type ramp, spacing scale, shadows, and SVG class scaffolding. Artifact- or recipe-specific overrides go BELOW the baseline in the same `<style>` tag. **Override tokens, not literals:** redeclare `--accent` / `--font-sans` etc. rather than inlining hex or font names. Light mode is the baseline; dark is opt-in only. System fonts only — no Google Fonts loads.

Falls back to **markdown** for: short conversation responses, `CLAUDE.md` / `AGENTS.md`, `README`s, terminal-read runbooks, commit and PR descriptions, and any artifact written by a script rather than by Claude in conversation.

### `/to-html` slash command

The `/to-html` command (defined in `~/.claude/commands/to-html.md`) re-renders the immediately preceding assistant response into one of these HTML artifacts. When invoked:

- Follow the command file as an imperative directive — produce the artifact and stop.
- **Don't** ask for confirmation, bundle the render with other pending file changes, or wait for approval.
- **Don't** require `/to-html` to be the only thing in the message — if the user types it after a longer instruction, still treat it as imperative on the previous response.

### Decision-sheet HTML

**Default to decision sheet HTML whenever decisions matter.** Walls of numbered prose questions in chat are discouraged when the user's answers will gate downstream work — it's slow to scan, slow to answer, and slow to come back to. Produce the sheet, open it, stop, and wait for the paste.

**Auto-trigger — go to decision sheet HTML if ANY of these are true:**
- There are **3 or more** decisions to make in the same turn
- **Any one** of the decisions needs free-text, a number, a URL, an email, or other non-discrete input
- **Any one** of the decisions is consequential (architectural, scoping, vendor pick, cutover behavior, anything that would cause rework if guessed wrong)
- The decisions are mixed-modality (some discrete, some free-text) — never split them across chat and a tool call

`AskUserQuestion` is the **narrow exception**, not the default. Reserve it for 1–2 simple, low-stakes confirmations with discrete options.

**Required controls on every decision card (in addition to the recommended/option radios):**

1. **🔍 Sub-agent deep dive** — a selectable option on each card. When the pasted answers mark a card with this, dispatch a sub-agent (via the Agent tool) to investigate *that specific item* before a solution is chosen, then report back. In the copy-as-prompt output, emit this as `A: 🔍 Sub-agent deep dive — <what to investigate>`.
2. **Something else (free text)** — a text input present on every card. Whatever the user types is included verbatim in the copy-as-prompt output for that card and takes precedence over / augments the radio selection.
3. **Mark the recommended option** — every radio set / option group must indicate the recommended choice with a visible `✦ Recommended` pill (the `.badge.recommended` class from `to-html-base.css`). Pre-select that option and render it first within its group. There is **always** a default.

**Every card must carry the context needed to decide it.** Each card states *why this decision exists and what's at stake*, not just the options. Edge/judgment-call cards get a short framing of the fork and its tradeoffs. "Update an existing record" cards show a field-level diff vs current state. Live-data / irreversible-impact cards flag the stakes inline.

**Reload-safe persistence (mandatory):** decision sheets must auto-save every selection and free-text entry to `localStorage` on change and restore them on load, keyed by a stable per-sheet id. The user must be able to reload the page without losing in-progress answers.

After producing the sheet, **stop and wait** for the user to paste the answers. Do not proceed with downstream work using placeholders, and do not re-ask the same questions in chat.

**Recognizing the answer paste:** when a user message starts with `DECISION SHEET ANSWERS` on its own line, treat every Q/A pair in it as authoritative. Do not re-ask the questions or seek confirmation on the choices — proceed with the work using those answers. If an A line is `— blank —` or empty, pick a sensible default and surface that choice in your next response so the user can override.

The `/decide` command (defined in `~/.claude/commands/decide.md`) can be invoked explicitly to (a) convert a prior response's prose questions into a decision sheet, or (b) draft a fresh decision sheet for a topic supplied as the argument.
