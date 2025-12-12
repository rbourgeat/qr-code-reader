# qr-code-reader

## Run

```bash
docker compose up -d
```

## Reverse Proxy / Subpath Configuration

If you are hosting this application behind a reverse proxy (like Nginx, Traefik, or Apache) under a specific subpath (e.g., `http://your-domain.com/qr`), you need to define the `URL_PREFIX` environment variable in your `compose.yml`.

This ensures that all assets (CSS, JS) and API calls map correctly to the subpath.

**Example:** host under `/qr`:

```
services:
  qr-decoder
    # ... existing config ...
    environment:
      - FLASK_ENV=production
      - URL_PREFIX=/qr  # <--- Add your subpath here
```
