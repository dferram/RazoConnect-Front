#!/usr/bin/env bash
set -euo pipefail

# Resolve the root even when invoked from another directory.
PROJECT_ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd -- "$PROJECT_ROOT"

# Only disposable artifacts. Never traverse .git, uploads or backups.
rm -rf -- .cache .npm node_modules/.cache coverage .nyc_output .jest
rm -f -- .eslintcache
echo "Cachés locales y cobertura eliminadas."
