#!/usr/bin/env bash
set -euo pipefail

echo "Starting LiveCRM backend on Railway..."

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR/backend"

if ! command -v npm >/dev/null 2>&1; then
  echo "npm was not found in PATH."
  exit 1
fi

if [ ! -d dist ]; then
  echo "Backend build artifacts were not found."
  echo "Configure Railway build command as: cd backend && npm install && npm run build"
  exit 1
fi

exec npm run start:prod
