# Untuk deploy backend (Render/Railway/Fly). Dijalankan setelah skeleton Laravel + file proyek digabung.
FROM php:8.3-cli
RUN apt-get update && apt-get install -y git unzip libsqlite3-dev libzip-dev && docker-php-ext-install pdo_sqlite pdo_mysql zip
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
WORKDIR /app
COPY . .
RUN composer install --no-dev --optimize-autoloader --no-interaction
RUN touch database/database.sqlite
ENV APP_ENV=production APP_DEBUG=false
CMD php artisan migrate --force --seed && php artisan serve --host=0.0.0.0 --port=${PORT:-8000}
