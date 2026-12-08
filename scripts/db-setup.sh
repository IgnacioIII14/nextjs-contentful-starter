#!/usr/bin/env bash
# Creates and migrates the D1 database.
#   ./scripts/db-setup.sh local    → local SQLite used by `npm run preview`
#   ./scripts/db-setup.sh remote   → production database in Cloudflare
set -euo pipefail
TARGET="${1:-local}"
DB_NAME="quintanorte-db"

if [ "$TARGET" = "remote" ]; then
  if grep -q '00000000-0000-0000-0000-000000000000' wrangler.toml; then
    echo "→ Creating D1 database '$DB_NAME' in Cloudflare…"
    npx wrangler d1 create "$DB_NAME"
    echo ""
    echo "⚠️  Copy the database_id above into wrangler.toml, then run this script again."
    exit 0
  fi
  npx wrangler d1 migrations apply "$DB_NAME" --remote
else
  npx wrangler d1 migrations apply "$DB_NAME" --local
fi
echo "✓ D1 '$DB_NAME' ready ($TARGET)"
