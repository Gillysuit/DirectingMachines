#!/usr/bin/env bash
#
# Escalates the comment-shape warnings to errors, but only on files this
# branch touches. The Shopify scaffold predates the rule, so it stays a warning
# repo-wide: new and edited files meet the bar and the debt can only shrink.
# With no base ref to diff against (shallow CI checkout), it skips.
set -euo pipefail

resolve_base() {
  local ref
  for ref in "${1:-}" "origin/${GITHUB_BASE_REF:-}" origin/main main; do
    [ -n "$ref" ] || continue
    if git rev-parse --verify --quiet "${ref}^{commit}" >/dev/null 2>&1; then
      echo "$ref"
      return 0
    fi
  done
  return 1
}

if ! base=$(resolve_base "${1:-}"); then
  echo "lint-comments: no base ref to diff against, skipping"
  exit 0
fi

files=$(
  {
    git diff --name-only --diff-filter=ACM "$base...HEAD" -- '*.ts' '*.tsx' '*.js' 2>/dev/null || true
    git diff --name-only --diff-filter=ACM HEAD -- '*.ts' '*.tsx' '*.js' 2>/dev/null || true
    git ls-files --others --exclude-standard -- '*.ts' '*.tsx' '*.js' 2>/dev/null || true
  } | sort -u | while read -r f; do
    if [ -n "$f" ] && [ -f "$f" ]; then echo "$f"; fi
  done
)

if [ -z "$files" ]; then
  echo "lint-comments: no changed source files (base $base)"
  exit 0
fi

echo "lint-comments: checking $(echo "$files" | wc -l | tr -d ' ') file(s) against $base"
echo "$files" | xargs npx oxlint --deny-warnings
