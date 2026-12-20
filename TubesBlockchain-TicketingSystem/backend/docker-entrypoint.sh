#!/bin/sh
set -e

echo "Waiting for database to be ready..."
until pg_isready -h ticketing-postgres -p 5432 -U postgres; do
  echo "Waiting for postgres..."
  sleep 2
done

echo "Running database migrations..."
# Use drizzle-kit push for development - it's idempotent and won't fail on existing types
# For production, use proper migrations with drizzle-kit migrate
if [ "$NODE_ENV" = "production" ]; then
  bun run db:migrate || echo "Migration failed or already applied, continuing..."
else
  # Push is safer for development as it handles existing schemas gracefully
  bun run db:push || echo "Push failed, trying migrate..."
  bun run db:migrate || echo "Migration already applied or failed, continuing..."
fi

echo "Applying analytics triggers..."
bash /app/scripts/apply-triggers.sh || echo "Triggers already applied or failed, continuing..."

echo "Migrations complete!"
echo "Starting backend server..."
exec bun run dev
