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

# Run seed (only if database is empty)
echo "🌱 Seeding database..."
npx prisma db seed || echo "Seeding skipped (may already exist)"

# Start the application
echo "🎉 Starting application..."
exec node dist/main.js
