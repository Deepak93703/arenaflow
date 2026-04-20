# -------------- STAGE 1: Build React Frontend --------------
FROM node:18 AS frontend-build
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm install
COPY frontend/ ./
# We don't need a host prefix in prod since Nginx handles relative routing perfectly
RUN npm run build

# -------------- STAGE 2: Build Laravel Backend --------------
FROM node:18 AS build-stage
# Using full PHP 8.2 FPM image (Cloud Run standard is 8.0+)
# We will just use the official php web server container
FROM php:8.1-fpm-alpine

# Install PHP extensions and Nginx
RUN apk add --no-cache nginx wget \
    postgresql-dev \
    libzip-dev \
    sqlite-dev \
    zip \
    unzip \
    && docker-php-ext-install pdo pdo_sqlite pdo_pgsql pdo_mysql zip

# Install Composer
RUN curl -sS https://getcomposer.org/installer | php -- --install-dir=/usr/local/bin --filename=composer

# Set working directory
WORKDIR /var/www/html

# Copy backend files
COPY backend/ .

# Install dependencies
RUN composer install --no-dev --optimize-autoloader --no-interaction

# Setup SQLite database for ephemeral Cloud Run execution
RUN touch database/database.sqlite
RUN cp .env.example .env
RUN sed -i 's/DB_CONNECTION=mysql/DB_CONNECTION=sqlite/g' .env
RUN sed -i 's/DB_DATABASE=arenaflow/DB_DATABASE=\/var\/www\/html\/database\/database.sqlite/g' .env
RUN sed -i 's/APP_ENV=local/APP_ENV=production/g' .env
RUN sed -i 's/APP_DEBUG=true/APP_DEBUG=false/g' .env

# Generate Key and run migrations + seeding
RUN php artisan key:generate
RUN php artisan migrate --force
RUN php artisan db:seed --force

# Copy React build over into Laravel's public directory
COPY --from=frontend-build /app/frontend/dist /var/www/html/public

# Setup Nginx configuration
COPY nginx.conf /etc/nginx/http.d/default.conf

# Fix permissions
RUN chown -R www-data:www-data /var/www/html \
    && chmod -R 775 /var/www/html/storage \
    && chmod -R 775 /var/www/html/bootstrap/cache \
    && chmod -R 775 /var/www/html/database

# Start Nginx and PHP-FPM
# Expose port (Cloud Run defaults to 8080)
EXPOSE 8080

CMD php-fpm -D && nginx -g 'daemon off;'
