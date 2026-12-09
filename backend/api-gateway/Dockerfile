FROM php:8.4-apache

# PHP and dependencies
RUN apt-get update && apt-get install -y \
    libzip-dev \
    unzip \
    git \
    curl \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Apache mod_rewrite + headers + reqtimeout
RUN a2enmod rewrite headers reqtimeout

# ─── PHP upload limits (для gateway-proxy — те же, что у music-service) ─
RUN { \
        echo "upload_max_filesize = 64M"; \
        echo "post_max_size = 80M"; \
        echo "memory_limit = 256M"; \
        echo "max_execution_time = 300"; \
        echo "max_input_time = 300"; \
        echo "opcache.enable = 1"; \
        echo "opcache.validate_timestamps = 0"; \
        echo "opcache.memory_consumption = 128"; \
        echo "opcache.max_accelerated_files = 20000"; \
    } > /usr/local/etc/php/conf.d/app.ini

# Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

COPY . /var/www/html

RUN chown -R www-data:www-data /var/www/html \
    && chmod -R 755 /var/www/html/storage \
    && chmod -R 755 /var/www/html/bootstrap/cache

# Apache vhost
COPY .docker/vhost.conf /etc/apache2/sites-available/000-default.conf

WORKDIR /var/www/html

EXPOSE 80