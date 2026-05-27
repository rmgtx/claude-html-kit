# /to-html — Workflow Recipes (authoring guide + project-local pattern)

Recipes are project-specific layouts triggered by detection signals in the source response. When a recipe matches, it **overrides** generic classification — use the exact layout/folder/filename it specifies instead of falling through to `docs/<type>/...`.

## Where recipes live

`/to-html` looks for recipes in this order:

1. **Project-local (preferred):** `<repo-root>/.claude/to-html-recipes.md` — sits next to the project's other Claude config. Takes precedence when the cwd is inside a git repo with this file.
2. **Global fallback:** this file (`~/.claude/assets/to-html-recipes.md`) — currently a template / authoring guide, not a recipe source. Add cross-project shared recipes here only if a pattern genuinely emerges across multiple repos.

**Worked example** (drop something like this into your project's `.claude/to-html-recipes.md`):

```markdown
### Recipe: deploy-report

**Detection signals** (≥2):
- Headers `Deployed`, `Rolled back`, or `Failed`
- Mention of the script `deploy.sh` or a release tag like `v1.2.3`

**Folder + filename:** `docs/reports/deploy-report-YYYY-MM-DD-HHMM.html`

**Layout + behaviors:**
- Status banner first (green = clean, amber = partial, red = rollback)
- One card per service, color-coded by `var(--success)` / `var(--warning)` / `var(--danger)`
- Render skipped services as muted "0 — none" rows, never omit them
- Include a "Copy rollback command" button per failed service
```

## Authoring a recipe

Each recipe needs three sections:

### 1. Detection signals (≥ 2)

What in the source response indicates this recipe matches. Examples:
- Section headers (e.g. `Created`, `Updated`, `Failed`)
- Identifier format (e.g. `ORD-####`, `INC-####`)
- Mention of a specific script/command (e.g. `deploy.sh`)
- Domain-specific language ("deploy log", "release checklist", "incident")

The command requires **at least two distinct signals** to fire — single-signal recipes false-positive too easily.

### 2. Folder + filename pattern

Exactly where to write the artifact, with date/time placeholders. Conventional: `docs/reports/<recipe-slug>-YYYY-MM-DD[-HHMM].html`. Keep the slug stable across runs so cmd+F finds prior renders.

### 3. Layout + required behaviors

An ASCII sketch (or HTML snippet) showing the layout shape, then a bullet list of mandatory behaviors:
- **Section order** if the natural order isn't decision-priority
- **Color tokens** — always reference `var(--success)` / `var(--warning)` / etc. from the global base CSS (and any project overrides). Never hard-code hex.
- **Required widgets** (copy buttons, mailto links, countdown timers, sortable tables)
- **Empty-state handling** — render muted "0 — none" lines, never omit a group
- **Cross-system links** (spreadsheet rows, issue-tracker tickets, external dashboard URLs)

## Fallback

If no project-local recipes file exists and no recipe in either file matches, `/to-html` falls back to generic classification per `~/.claude/CLAUDE.md` → HTML-first deliverables (plan / spec / review / report / design / tool).
