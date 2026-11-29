FROM php:8.4-apache

# install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
        build-essential \
        pkg-config \
        libssl-dev \
        libcurl4-openssl-dev \
        libzip-dev \
        libonig-dev \
        libicu-dev \
        unzip \
        curl \
        git \
    && rm -rf /var/lib/apt/lists/* \
    && docker-php-ext-install -j$(nproc) \
        zip \
        mbstring \
        intl \
        opcache \
        bcmath

# install MongoDb
RUN curl -fsSL https://github.com/mongodb/mongo-php-driver/releases/download/1.21.0/mongodb-1.21.0.tgz \
        | tar xz -C /tmp \
    && cd /tmp/mongodb-1.21.0 \
    && phpize \
    && ./configure \
    && make -j$(nproc) \
    && make install \
    && docker-php-ext-enable mongodb \
    && cd / \
    && rm -rf /tmp/mongodb-1.21.0

# enable mod_rewrite for Apache
RUN a2enmod rewrite headers

RUN { \
        echo "upload_max_filesize = 64M"; \
        echo "post_max_size = 64M"; \
        echo "memory_limit = 256M"; \
        echo "max_execution_time = 120"; \
        echo "max_input_time = 120"; \
        echo "opcache.enable = 1"; \
        echo "opcache.validate_timestamps = 0"; \
        echo "opcache.memory_consumption = 128"; \
        echo "opcache.max_accelerated_files = 20000"; \
    } > /usr/local/etc/php/conf.d/app.ini

# install Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# copy application files
COPY . /var/www/html

RUN composer install \
        --no-dev \
        --no-interaction \
        --no-progress \
        --prefer-dist \
        --optimize-autoloader \
    && composer clear-cache

RUN mkdir -p \
        storage/app/public/music \
        storage/app/public/covers \
        storage/framework/cache/data \
        storage/framework/sessions \
        storage/framework/views \
        storage/logs \
        bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache \
    && chmod -R ug+rwX storage bootstrap/cache

RUN php artisan storage:link || true

# configure Apache vhost
COPY .docker/vhost.conf /etc/apache2/sites-available/000-default.conf

EXPOSE 80