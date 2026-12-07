FROM php:8.3-cli

# PostgreSQL driver for PDO
RUN apt-get update \
    && apt-get install -y --no-install-recommends libpq-dev \
    && docker-php-ext-install pdo_pgsql \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
EXPOSE 8000

# Built-in PHP server for development; public/index.php is the front controller.
CMD ["php", "-S", "0.0.0.0:8000", "-t", "public", "public/index.php"]
