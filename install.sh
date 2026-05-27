#!/usr/bin/env bash
#
# claude-html-kit installer
# Copies the /to-html and /decide commands and their shared assets into your
# Claude Code config directory (~/.claude), and offers to append the required
# spec snippet to your ~/.claude/CLAUDE.md.
#
# Usage:
#   ./install.sh
#
# Safe to re-run. Existing files are backed up to <file>.bak before overwrite.

set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CLAUDE_DIR="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
COMMANDS_DIR="$CLAUDE_DIR/commands"
ASSETS_DIR="$CLAUDE_DIR/assets"

echo "claude-html-kit installer"
echo "  source: $REPO_DIR"
echo "  target: $CLAUDE_DIR"
echo

mkdir -p "$COMMANDS_DIR" "$ASSETS_DIR"

backup_and_copy() {
  local src="$1" dest="$2"
  if [ -f "$dest" ]; then
    cp "$dest" "$dest.bak"
    echo "  backed up existing $(basename "$dest") -> $(basename "$dest").bak"
  fi
  cp "$src" "$dest"
  echo "  installed $(basename "$dest")"
}

echo "Commands -> $COMMANDS_DIR"
backup_and_copy "$REPO_DIR/commands/to-html.md" "$COMMANDS_DIR/to-html.md"
backup_and_copy "$REPO_DIR/commands/decide.md" "$COMMANDS_DIR/decide.md"
echo

echo "Assets -> $ASSETS_DIR"
for f in to-html-base.css to-html-svg-patterns.md to-html-recipes.md to-html-response-layer.js; do
  backup_and_copy "$REPO_DIR/assets/$f" "$ASSETS_DIR/$f"
done
echo

CLAUDE_MD="$CLAUDE_DIR/CLAUDE.md"
SNIPPET="$REPO_DIR/docs/CLAUDE-md-snippet.md"
MARKER="## HTML-first deliverables"

if [ -f "$CLAUDE_MD" ] && grep -qF "$MARKER" "$CLAUDE_MD"; then
  echo "CLAUDE.md already contains the HTML-first spec section — skipping."
else
  echo "The commands reference spec sections that must live in your ~/.claude/CLAUDE.md."
  read -r -p "Append the spec snippet to $CLAUDE_MD now? [y/N] " reply
  if [[ "$reply" =~ ^[Yy]$ ]]; then
    # Strip the leading HTML comment block from the snippet before appending.
    {
      printf '\n\n'
      sed '/^<!--/,/^-->/d' "$SNIPPET"
    } >> "$CLAUDE_MD"
    echo "  appended spec snippet to CLAUDE.md"
  else
    echo "  skipped. Paste $SNIPPET into your CLAUDE.md manually when ready."
  fi
fi

echo
echo "Done. Restart Claude Code (or start a new session) and try:"
echo "  /to-html"
echo "  /decide <topic>"
