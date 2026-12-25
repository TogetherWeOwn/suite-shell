#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
unset GIT_DIR GIT_WORK_TREE GIT_COMMON_DIR GIT_INDEX_FILE

case "${#}:${1:-}" in
  1:workflow-tests)
    node --test .github/scripts/*.test.cjs
    ;;
  *)
    echo "usage: agent-check.sh workflow-tests" >&2
    exit 64
    ;;
esac
