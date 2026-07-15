#!/bin/sh
set -e

echo "Applying database migrations..."
if [ -d prisma/migrations ]; then
  npx prisma migrate deploy
else
  npx prisma db push --accept-data-loss
fi

echo "Starting application..."
exec npx next start -p 3000 -H 0.0.0.0