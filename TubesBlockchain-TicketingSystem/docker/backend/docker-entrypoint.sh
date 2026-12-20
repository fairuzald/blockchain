#!/bin/sh
set -e

echo "Waiting for database to be ready..."
until pg_isready -h ticketing-postgres -p 5432 -U postgres; do
  echo "Waiting for postgres..."
  sleep 2
done

echo "Running database migrations..."
bun run db:migrate

echo "Migrations complete!"
echo "Starting backend server..."
exec bun run dev
