#!/bin/sh
set -eu

cd /var/www/html

export APP_URL="${APP_URL:-${RENDER_EXTERNAL_URL:-http://localhost:10000}}"

mkdir -p storage/app/public storage/framework/cache storage/framework/sessions storage/framework/views bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache

if [ "${RUN_MIGRATIONS_ON_STARTUP:-true}" = "true" ]; then
    php artisan migrate --force
fi

php artisan storage:link

if [ "${SEED_MARKETPLACE_INVENTORY:-true}" = "true" ]; then
    php artisan db:seed --class=Database\\Seeders\\MarketplaceInventorySeeder --force
fi

if [ -n "${ADMIN_EMAIL:-}" ] && [ -n "${ADMIN_PASSWORD:-}" ]; then
    php artisan db:seed --class=Database\\Seeders\\AdminUserSeeder --force
fi

php artisan config:cache
php artisan route:cache
php artisan view:cache

exec "$@"
