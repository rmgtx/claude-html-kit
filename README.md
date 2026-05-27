# claude-html-kit

Two [Claude Code](https://claude.com/claude-code) slash commands that turn Claude's
answers into **self-contained, good-looking HTML** instead of walls of chat text:

- **`/to-html`** — re-render Claude's last response as a polished, single-file HTML
  artifact (plan, spec, report, review, design, or tool) and open it in your browser.
- **`/decide`** — generate an interactive HTML **decision sheet** for the choices Claude
  needs from you. You click through it, hit *Copy answers as prompt*, paste back, and
  Claude proceeds with your decisions.

Both share one design system (`to-html-base.css`) so every artifact looks consistent —
restrained neutral palette, single accent, system fonts, light mode. No CDNs, no build
step, no dependencies. Every file works offline by double-clicking it.

> **Origin:** the HTML-first approach is adapted from Thariq Shihipar's
> [*"Using Claude Code: The Unreasonable Effectiveness of HTML"*](https://claude.com/blog/using-claude-code-the-unreasonable-effectiveness-of-html).

![license: MIT](https://img.shields.io/badge/license-MIT-blue)

---

## Why this is useful

Chat is a bad medium for two things Claude produces constantly:

1. **Artifacts you'll revisit** — a plan, a spec, a report. They scroll away, lose
   formatting, and are painful to share. `/to-html` snapshots them into a real file you
   can open, search, print, or send to a teammate.
2. **Decisions Claude needs from you** — when Claude asks 5 questions in chat, answering
   them is slow and error-prone. `/decide` turns those into a clean form with
   recommended defaults pre-selected, so you can often just skim and click *Copy*.

Both produce files that are **self-contained** (CSS and JS inlined), **mobile-responsive**,
and **token-driven** — change one CSS file and every future artifact updates.

---

## What each command does

### `/to-html`

Re-renders the **immediately preceding** assistant response as an HTML artifact.

```
/to-html
/to-html as a spec
/to-html call it venue-finder-rework
```

- Classifies the content (plan / spec / report / review / design / tool) or takes a hint
  from your arguments.
- Writes to `docs/artifacts/YYYY-MM/<type>/<slug>.html` inside your repo (or `/tmp/` if
  you're not in one), then runs `open` on it.
- Inlines the shared design system, renders tables/code/callouts faithfully, and draws
  clean inline **SVG diagrams** for pipelines and architectures (see
  `assets/to-html-svg-patterns.md`).

### `/decide`

Produces an interactive decision sheet, opens it, and **waits** for your answers.

```
/decide                        # convert the questions Claude just asked into a form
/decide the checkout redesign  # draft the decisions needed for a topic
```

Every question card has:

- **Recommended option** pre-selected and marked with a `✦ Recommended` pill — there's
  always a default, so you can move fast.
- A **🔍 Sub-agent deep dive** option — pick it to have Claude investigate that specific
  item before deciding.
- A **free-text** escape hatch — say something back instead of picking a canned option.
- **Reload-safe persistence** — answers auto-save to `localStorage`, so you won't lose
  work if you refresh.

Hit *Copy answers as prompt*, paste the block back into Claude, and it continues with
your decisions — no re-asking.

---

## Repository layout

```
claude-html-kit/
├── commands/
│   ├── to-html.md                 # the /to-html slash command
│   └── decide.md                  # the /decide slash command
├── assets/
│   ├── to-html-base.css           # the design system (inlined into every artifact)
│   ├── to-html-svg-patterns.md    # reusable inline-SVG diagram patterns + anti-patterns
│   ├── to-html-recipes.md         # how to define per-project artifact layouts
│   └── to-html-response-layer.js  # shared "copy answers as prompt" + persistence JS
├── docs/
│   └── CLAUDE-md-snippet.md       # spec sections to paste into your ~/.claude/CLAUDE.md
├── install.sh                     # copies everything into ~/.claude and wires up CLAUDE.md
├── LICENSE
└── README.md
```

---

## Install

### Option A — script (recommended)

```bash
git clone https://github.com/rmgtx/claude-html-kit.git
cd claude-html-kit
./install.sh
```

The script copies the commands into `~/.claude/commands/`, the assets into
`~/.claude/assets/`, backs up anything it would overwrite (`<file>.bak`), and offers to
append the required spec snippet to your `~/.claude/CLAUDE.md`. Re-running it is safe.

> Respects `$CLAUDE_CONFIG_DIR` if you've moved your Claude config elsewhere.

### Option B — manual

```bash
mkdir -p ~/.claude/commands ~/.claude/assets
cp commands/*.md   ~/.claude/commands/
cp assets/*        ~/.claude/assets/
```

Then paste the contents of [`docs/CLAUDE-md-snippet.md`](docs/CLAUDE-md-snippet.md) (minus
the leading comment) into your `~/.claude/CLAUDE.md`.

After installing, **start a new Claude Code session** so it picks up the new commands.

---

## Important: the CLAUDE.md dependency

Both commands reference spec sections — **"HTML-first deliverables"** and
**"Decision-sheet HTML"** — that must live in your `~/.claude/CLAUDE.md`. Without them,
Claude will follow the command files but won't have the conventions they point to
(artifact paths, the required decision-card controls, the answer-envelope format).

`install.sh` can append these for you, or copy them from
[`docs/CLAUDE-md-snippet.md`](docs/CLAUDE-md-snippet.md). This is a one-time setup step.

---

## Customizing the look

The design system is one file: `~/.claude/assets/to-html-base.css`. To change taste
across **every** future artifact, edit its `:root` tokens (`--accent`, `--font-sans`,
the neutral ramp, spacing, radius).

For a **per-project** accent, drop a `:root { --accent: #...; }` block into a project-local
`.claude/to-html-overrides.css` — it's layered *after* the baseline. Override tokens, not
hex literals, so changes flow through cleanly.

Projects can also define **recipes** (`.claude/to-html-recipes.md`) that give specific
kinds of reports a fixed layout — see `assets/to-html-recipes.md` for the authoring guide
and a worked example.

---

## Requirements

- [Claude Code](https://claude.com/claude-code)
- macOS for the auto-`open` step (on Linux/Windows the file is written; open it yourself,
  or swap `open` for `xdg-start`/`start` in the command files).

---

## License

MIT — see [LICENSE](LICENSE). The HTML-first approach is credited to Thariq Shihipar (see
Origin note above).
