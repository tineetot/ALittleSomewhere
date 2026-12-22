#!/usr/bin/env bash
# Read-only structural verification script for frontend-design.
# Checks: bounded YAML frontmatter (opening+closing ---), kebab-case name,
# non-empty description, local markdown links in SKILL.md, and required LICENSE/NOTICE presence and non-emptiness.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
SKILL_FILE="$SKILL_DIR/SKILL.md"
REQUIRE_LICENSE=1

if [ ! -f "$SKILL_FILE" ]; then
  echo "FAIL: Missing $SKILL_FILE" >&2
  exit 1
fi

# 1. Extract strictly bounded YAML frontmatter (must open on L1 and close on ---)
FM="$(awk 'NR==1{if($0!="---") exit 2; next} /^---$/{found=1; exit 0} {print} END{if(!found) exit 3}' "$SKILL_FILE" 2>/dev/null)" || {
  echo "FAIL: SKILL.md must start with --- and have a closing --- frontmatter fence." >&2
  exit 1
}

# 2. Validate kebab-case name strictly inside frontmatter
if ! printf '%s\n' "$FM" | grep -qE '^name:[[:space:]]*("?)[a-z0-9][a-z0-9-]+("?)[[:space:]]*$' &&    ! printf '%s\n' "$FM" | grep -qE "^name:[[:space:]]*'?[a-z0-9][a-z0-9-]+'?[[:space:]]*$"; then
  echo "FAIL: Frontmatter missing valid kebab-case name:" >&2
  exit 1
fi

# 3. Validate description exists strictly inside frontmatter
if ! printf '%s\n' "$FM" | grep -qE '^description:[[:space:]]*.+'; then
  echo "FAIL: Frontmatter missing description:" >&2
  exit 1
fi

# 4. Verify local markdown reference/script/example links resolve inside SKILL_DIR
BROKEN=0
while IFS= read -r target; do
  [ -z "$target" ] && continue
  CLEAN="${target#./}"
  CLEAN="${CLEAN%%#*}"
  if [ ! -e "$SKILL_DIR/$CLEAN" ]; then
    echo "FAIL: Broken local link in SKILL.md -> $target" >&2
    BROKEN=$((BROKEN + 1))
  fi
done < <(grep -oE '\]\(\./(references|examples|scripts)/[^)]+\)' "$SKILL_FILE" 2>/dev/null | sed -E 's/^\]\(//; s/\)$//' | sort -u || true)

if [ "$BROKEN" -gt 0 ]; then
  exit 1
fi

# 5. License/Notice presence & non-emptiness check
FOUND_LIC=0
for lic in "$SKILL_DIR/LICENSE" "$SKILL_DIR/LICENSE.txt" "$SKILL_DIR/NOTICE.md"; do
  if [ -f "$lic" ]; then
    if [ ! -s "$lic" ]; then
      echo "FAIL: Empty license/notice file: $lic" >&2
      exit 1
    fi
    FOUND_LIC=1
  fi
done
if [ "$REQUIRE_LICENSE" -eq 1 ] && [ "$FOUND_LIC" -eq 0 ]; then
  echo "FAIL: Required LICENSE or NOTICE file missing under $SKILL_DIR" >&2
  exit 1
fi

echo "PASS: $(basename "$SKILL_DIR") frontmatter, local links, and package integrity verified ($SKILL_FILE)."
