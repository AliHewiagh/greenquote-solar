#!/bin/sh
set -e

echo "🚀 Starting GreenQuote API..."

# Wait for database to be ready
echo "⏳ Waiting for database..."
while ! nc -z db 5432; do
  sleep 1
done
echo "✅ Database is ready"

# Run migrations
echo "📦 Running database migrations..."
npx prisma migrate deploy

# Run seed using compiled JS (ts-node not available in production)
echo "🌱 Seeding database..."
node dist/prisma/seed.js || echo "Seeding skipped (may already exist)"

# Start the application
echo "🎉 Starting application..."
exec node dist/src/main.js
