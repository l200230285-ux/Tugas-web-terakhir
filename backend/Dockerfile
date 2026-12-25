FROM python:3.14-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    UV_LINK_MODE=copy \
    UV_PROJECT_ENVIRONMENT=/app/.venv

WORKDIR /app

# Dependensi sistem minimal untuk psycopg / PostgreSQL dan Pillow
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    libjpeg62-turbo-dev \
    zlib1g-dev \
    && rm -rf /var/lib/apt/lists/*

# Pasang uv
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

# Salin lockfile & manifest lebih dulu agar layer dependensi ter-cache
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project
# Salin kode backend
COPY . .

# Direktori statis & media (volume/storage akan menempel di runtime jika diperlukan)
RUN mkdir -p /app/staticfiles /app/media

EXPOSE 8000

CMD ["sh", "-c", "/app/.venv/bin/python manage.py migrate --noinput && /app/.venv/bin/python manage.py collectstatic --noinput && /app/.venv/bin/gunicorn config.wsgi:application --bind 0.0.0.0:${PORT:-8000} --workers 2"]