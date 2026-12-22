# Install Frontend Design Skill: Give Every Interface a Design Thesis (Cross-Agent Guide)

Copy the `frontend-design/` folder into your coding agent's skills directory.

## 1. Google Antigravity

- **Project-scoped (recommended)**: place `frontend-design/` at `.agents/skills/frontend-design/` in your repository root (verified against Antigravity CLI 1.5.21 and built-in `agy-customizations/SKILL.md`).
- **Global (machine-wide)**: place `frontend-design/` at `~/.gemini/config/skills/frontend-design/` (documented in built-in `agy-customizations/SKILL.md`; machine-global reload not live-tested in this build).

## 2. Claude Code

- **Project-scoped**: place `frontend-design/` at `.claude/skills/frontend-design/` (docs: https://code.claude.com/docs/en/skills).
- **Global**: place `frontend-design/` at `~/.claude/skills/frontend-design/` (docs: https://code.claude.com/docs/en/skills).

## 3. OpenAI Codex / Cursor (Not Locally Live-Tested)

- **OpenAI Codex**: place `frontend-design/` at `.agents/skills/frontend-design/` (docs: https://developers.openai.com/codex/skills; not locally live-tested by this package).
- **Cursor**: reference `frontend-design/SKILL.md` from `.cursor/rules/` or `AGENTS.md` (not locally live-tested; confirm discovery path in Cursor docs: https://docs.cursor.com/context/rules).

## 4. Verify Installation (Read-Only)

Run `scripts/verify.sh` using the directory where you installed `frontend-design`:

```bash
# Antigravity / Codex project install:
bash .agents/skills/frontend-design/scripts/verify.sh

# Antigravity global install:
bash ~/.gemini/config/skills/frontend-design/scripts/verify.sh

# Claude Code project install:
bash .claude/skills/frontend-design/scripts/verify.sh

# Claude Code global install:
bash ~/.claude/skills/frontend-design/scripts/verify.sh
```
