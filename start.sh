#!/bin/sh
set -e

echo "==> Running Prisma DB Push to PostgreSQL..."
npx prisma db push --skip-generate

echo "==> Starting NikahLink Monolith Server..."
exec node dist-server/server/src/index.js

