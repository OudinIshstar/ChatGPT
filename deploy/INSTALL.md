# Tarotyx Installation Bundle

Questo progetto include una distribuzione "chiavi in mano" per avviare rapidamente tutti i servizi richiesti (Laravel/PHP, Nginx, MariaDB, Redis, Centrifugo, LiveKit, Rocket.Chat, LibreTranslate, TextBee proxy). Usa i file preconfigurati e lo script di packaging per ottenere un archivio pronto da distribuire.

## Contenuto della distribuzione
- `docker-compose.yml`: orchestrazione completa dei servizi.
- `.env.example`: variabili d'ambiente precompilate (copialo in `.env` e adatta i valori sensibili).
- `deploy/nginx/conf.d/tarotyx.conf`: virtual host Nginx per l'app.
- `deploy/centrifugo/config.json`: configurazione di Centrifugo (HMAC/API key).
- `deploy/livekit/livekit.yaml`: configurazione LiveKit con TURN di esempio.
- `docs/tarotyx-blueprint.md`: blueprint funzionale e architetturale.

## Prerequisiti
- Docker e Docker Compose installati sulla macchina di destinazione.
- Porte libere: 80/443 per Nginx, 8000 (app), 8001 (Centrifugo), 7880-7882 (LiveKit), 3000 (Rocket.Chat), 5010 (LibreTranslate), 27017 (Mongo), 6379 (Redis), 3306 (MariaDB).

## Preparazione locale
1. Copia il repository o scarica il pacchetto (vedi sezione successiva).
2. Crea il file `.env` partendo da `.env.example`:
   ```bash
   cp .env.example .env
   # modifica le variabili sensibili (password, chiavi API, domini TLS)
   ```
3. Se usi domini pubblici, configura i record DNS per i sottodomini `ws`, `rtc`, `chat` e `api` (come da blueprint) e carica i certificati TLS (puoi montarli in `deploy/nginx/conf.d`).

## Creazione del pacchetto di installazione
Genera un archivio compresso contenente tutti i file necessari:
```bash
./deploy/package.sh
```
Lo script produce `dist/tarotyx-installation.tar.gz` con la seguente struttura:
- `docker-compose.yml`
- `.env.example`
- `deploy/` (config Nginx, Centrifugo, LiveKit)
- `docs/tarotyx-blueprint.md`
- `README-INSTALL.md` (istruzioni rapide incluse nel pacchetto)

## Installazione dal pacchetto
1. Trasferisci `tarotyx-installation.tar.gz` sul server (via SSH/SFTP).
2. Estrai l'archivio:
   ```bash
   tar -xzf tarotyx-installation.tar.gz
   cd tarotyx-installation
   cp .env.example .env
   ```
3. Personalizza `.env` con credenziali e domini reali.
4. Avvia i servizi:
   ```bash
   docker compose up -d
   ```
5. Esegui le migrazioni e seed (se l'immagine app le espone) entrando nel container app:
   ```bash
   docker compose exec app php artisan migrate --seed
   ```

## Cosa manca nel pacchetto
- **Codice Laravel/Artisan**: il pacchetto contiene solo infrastruttura (compose + config). Non include il codice sorgente Laravel né l'eseguibile `artisan`. Devi fornire tu il progetto Laravel (copiandolo nella stessa cartella del compose) oppure sostituire l'immagine `ghcr.io/tarotyx/php-app:latest` con una tua build che contenga l'applicativo.
- **Dipendenze PHP/Node**: installale nel progetto Laravel (`composer install`, `npm install && npm run build`) prima di creare l'immagine o di montare il volume del codice nell'app container.
- **Seed iniziali**: migrazioni e seeder devono essere presenti nel tuo progetto Laravel; esegui `php artisan migrate --seed` dopo aver montato il codice o aggiornato l'immagine.

## Manutenzione
- Per aggiornare le configurazioni, rigenera il pacchetto con `./deploy/package.sh`.
- Per spegnere lo stack: `docker compose down`.
- Per azzerare i dati locali (db, mongo): `docker compose down -v`.
