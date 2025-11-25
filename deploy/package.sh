#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST_DIR="$ROOT_DIR/dist"
PACKAGE_NAME="tarotyx-installation"
PACKAGE_DIR="$DIST_DIR/$PACKAGE_NAME"

rm -rf "$PACKAGE_DIR"
mkdir -p "$PACKAGE_DIR"

# Risorse principali
cp "$ROOT_DIR/docker-compose.yml" "$PACKAGE_DIR/"
cp "$ROOT_DIR/.env.example" "$PACKAGE_DIR/"

# Configurazioni
mkdir -p "$PACKAGE_DIR/deploy/nginx/conf.d" "$PACKAGE_DIR/deploy/centrifugo" "$PACKAGE_DIR/deploy/livekit"
cp "$ROOT_DIR/deploy/nginx/conf.d/tarotyx.conf" "$PACKAGE_DIR/deploy/nginx/conf.d/"
cp "$ROOT_DIR/deploy/centrifugo/config.json" "$PACKAGE_DIR/deploy/centrifugo/"
cp "$ROOT_DIR/deploy/livekit/livekit.yaml" "$PACKAGE_DIR/deploy/livekit/"

# Documentazione
mkdir -p "$PACKAGE_DIR/docs"
cp "$ROOT_DIR/docs/tarotyx-blueprint.md" "$PACKAGE_DIR/docs/"

cat > "$PACKAGE_DIR/README-INSTALL.md" <<'README'
# Pacchetto di installazione Tarotyx

## Passaggi rapidi
1. Copia il contenuto in una cartella sul server.
2. Crea il file `.env` partendo da `.env.example` e aggiorna domini/chiavi/password.
3. Avvia i servizi:
   ```bash
   docker compose up -d
   ```
4. (Opzionale) Esegui migrazioni/seed nell'app Laravel:
   ```bash
   docker compose exec app php artisan migrate --seed
   ```

## Servizi inclusi
- App Laravel/PHP 8.3
- Nginx reverse proxy
- MariaDB, Redis
- Centrifugo (WebSocket), LiveKit (RTC), Rocket.Chat, LibreTranslate

Consulta `docs/tarotyx-blueprint.md` per i dettagli architetturali.
README

mkdir -p "$DIST_DIR"
tar -C "$DIST_DIR" -czf "$DIST_DIR/$PACKAGE_NAME.tar.gz" "$PACKAGE_NAME"

echo "Pacchetto generato: $DIST_DIR/$PACKAGE_NAME.tar.gz"
