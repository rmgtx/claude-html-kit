---
description: Produce an interactive HTML decision sheet for many decisions or multivariate choices; user fills it in and pastes answers back
argument-hint: [optional: topic to draft decisions for, e.g. "the checkout redesign"]
---

> **Origin:** the "custom editing interfaces" pattern from Thariq Shihipar, *"Using Claude Code: The Unreasonable Effectiveness of HTML"* — https://claude.com/blog/using-claude-code-the-unreasonable-effectiveness-of-html

Produce a self-contained HTML decision sheet at `docs/artifacts/<YYYY-MM>/decisions/decision-sheet-YYYY-MM-DD-<slug>.html`, open it in the user's browser, then **stop and wait** for the user to paste the answers before doing any further work.

User steering (optional): `$ARGUMENTS`

## Mode selection

- **Convert mode** (`$ARGUMENTS` is empty): Use the immediately preceding assistant response as the source. Extract every question / decision the assistant was asking and render each as a form field. If the prior turn used `AskUserQuestion`, lift the question text, option labels, descriptions, and previews into the form.
- **Generate mode** (`$ARGUMENTS` is a topic, e.g. "the checkout redesign"): Draft the set of decisions you'd need answered to make progress on that topic. Use prior conversation context to inform what to ask. Target 5–12 questions; fewer should use `AskUserQuestion`, more should be split into multiple sheets.

If mode is ambiguous, ask one short clarifying question — but only once, then proceed.

## File location and naming

- Folder: `docs/artifacts/<YYYY-MM>/decisions/` where `<YYYY-MM>` is the current year-month, e.g. `docs/artifacts/2026-05/decisions/` (create if missing). If not inside a git repo at all, use `/tmp/` (no time-bucket needed there).
- Filename: `decision-sheet-YYYY-MM-DD-<slug>.html`. Slug is 2–4 kebab-case words capturing the topic.

## HTML structure

Required sections, in order:

### 1. Header

- Topic as `<h1>`.
- Context block (2–4 lines): what's being decided and why. Plain English, decisions+consequences style — not a technical brief.
- Small caption with filename + ISO date.

### 2. Question cards (one per decision)

- Numbered Q1, Q2, …
- Question text as the card's heading.
- Optional 1-line helper beneath the heading explaining stakes/tradeoffs.
- Appropriate form control:

  | Need | Control |
  |---|---|
  | Single choice from a discrete set | radio buttons |
  | Multiple choices from a set | checkboxes |
  | Long list of discrete options | `<select>` |
  | Numeric within a range | `<input type="range">` with a live-updating value label, OR `<input type="number">` if exact value matters |
  | Short free-text | `<input type="text">` |
  | Longer free-text | `<textarea rows="3">` |
  | File path / URL | `<input type="text">` with a placeholder showing the expected shape |

- For radio/checkbox options where tradeoffs matter, render each option as a sub-card with the option label and a 1-line consequence underneath.
- Each control needs a `data-question` attribute containing the canonical question text — the copy button reads this to assemble the envelope.

### 3. Sticky footer

- One button: `Copy answers as prompt`.
- On click: builds the answer envelope (format below) and calls `navigator.clipboard.writeText(...)`. Shows a brief "Copied — paste into Claude" confirmation toast.
- Fallback: if clipboard write fails (HTTP context, permissions denied), reveal a `<textarea>` containing the payload for manual selection.

## Answer envelope (mandatory format)

The clipboard payload MUST start with `DECISION SHEET ANSWERS` on its own line, followed by `source: <filename>`, a blank line, then Q/A pairs. Example:

```
DECISION SHEET ANSWERS
source: decision-sheet-2026-05-20-pipeline-recipe-config.html

Q1: Which storage backend?
A1: Postgres

Q2: Retention (months)?
A2: 18

Q3: Notify on incident?
A3: yes — Slack only

Q4: Tags to apply
A4: high-priority, billing, customer-facing

Q5: Notes
A5: revisit after Q2 pricing changes
```

Rules for the payload:

- One Q/A pair per question. Question text on the `Q` line matches what's rendered in the form exactly.
- Multi-select checkboxes → comma-separated values on the `A` line (or `— none —` if nothing checked).
- Free-text empty → `— blank —`.
- Range / numeric → the value as-is (no units; units belong in the question text).
- No commentary in the payload, no trailing whitespace.

## Visual style

- **Inline the design baseline (MANDATORY).** Read `~/.claude/assets/to-html-base.css` and paste its contents verbatim at the top of the sheet's `<style>` block. Decision-sheet-specific styles go BELOW that block in the same `<style>` tag.
- Self-contained: no external CDN/JS deps, no Google Fonts (base.css uses system stacks).
- Mobile-responsive: single column on phones, comfortable thumb targets, sticky footer that doesn't cover the last question.
- Each question gets its own card (`.card` from base.css) with breathing room. Helper text muted, selected option in accent color via the `.opt:has(input:checked)` pattern.
- **Mark the recommended option** on every radio set: prepend a `✦ Recommended` pill (`.badge.recommended` class), pre-select it, render it first within its option group. Never present a question without a default pick. See the canonical spec in `~/.claude/CLAUDE.md` → Decision-sheet HTML → Required controls.
- Project override: to give a project its own character, override `--accent` (and optionally `--font-sans`) in a `:root { ... }` block AFTER the base CSS. Keep neutrals and semantic tokens stock.

## Steps

1. Decide mode (convert vs generate).
2. Draft the question set. Sanity-check before writing: each question is a real decision (not informational), the option sets are distinct, helper text adds context the option labels don't already convey.
3. `mkdir -p docs/artifacts/YYYY-MM/decisions/` and write the HTML file.
4. Run `open <path>` (macOS) to launch the default browser.
5. Print one short confirmation line: `→ docs/artifacts/YYYY-MM/decisions/<filename> — paste answers when ready`.
6. **Stop and wait.** Do not proceed with downstream work until the user pastes a message starting with `DECISION SHEET ANSWERS`.

## When the user pastes the answer envelope

- Treat the Q/A pairs as authoritative. Do not re-ask any of them or seek confirmation on the choices.
- If an answer is `— blank —` or appears empty, pick a sensible default and surface the choice in your next response so the user can override.
- If the user has annotated an answer before pasting (e.g. extra commentary on A3), respect their edit verbatim.
- Proceed with the original work using the answers.

## Don'ts

- Don't ask the user to confirm individual decisions in chat after they've answered the sheet. The sheet is the final word.
- Don't proceed with downstream work using placeholder answers — wait for the real paste.
- Don't include more than one Copy button. The textarea fallback only appears if the clipboard write fails.
- Don't omit the `DECISION SHEET ANSWERS` envelope header. That envelope is how Claude recognizes the paste as authoritative.
- Don't generate decision sheets for fewer than 5 questions when the auto-trigger fires — use `AskUserQuestion` instead. (The `/decide` slash command does override this; user-invoked is always honored.)
- Don't redeclare design tokens already in `~/.claude/assets/to-html-base.css`. Override only — and only when truly needed.
- Don't present any radio/option set without a `✦ Recommended` pill on one option.
