#!/bin/sh
set -e

# Run migrations
npx prisma migrate deploy

# Run migrations
npx prisma db seed

# Start the application
exec npm start

