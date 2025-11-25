# Tarotyx Marketplace Blueprint (Laravel + Docker)

Questa bozza definisce un'architettura operativa per un marketplace di consulenze (ruoli Admin, Consulente, Cliente) basato su Laravel 11, MariaDB e servizi containerizzati per voce/video/chat. È pensata per essere subito eseguibile con LiveKit + TextBee come impostazioni predefinite, lasciando la possibilità di sostituire i provider (Kamailio, Rocket.Chat, Jitsi, jambonz, ecc.) tramite variabili d'ambiente.

## Stack e principi
- **Framework**: Laravel 11 (PHP 8.3, Artisan, Horizon per queue/cron, Sanctum per sessioni/API, Telescope facoltativo per debug).
- **DB**: MariaDB 10.11+ (UTF8MB4, InnoDB).
- **Cache/Queue**: Redis 7 (sessioni opzionali, cache, code, broadcasting Centrifugo).
- **Web server**: Nginx + PHP-FPM in container dedicato.
- **Realtime**: Centrifugo per eventi app; LiveKit (default) per audio/video; Rocket.Chat opzionale per chat full; jambonz/FreeSWITCH + Kamailio + coturn per voce/SIP; LibreTranslate per traduzioni; TextBee per SMS.
- **Build**: Vite + Tailwind (UI 4.0, bordi arrotondati, design responsive).
- **Auth/RBAC**: Ruoli `admin`, `consultant`, `client` gestiti via policies e middleware; email/SMS verification, CAPTCHA.
- **Pagamenti**: Wallet con ricariche, bonus, pacchetti crediti/abbonamenti, commissioni configurabili; provider Stripe/PayPal pluggable.

## Docker (docker-compose esempio)
Il repo ora include un `docker-compose.yml` funzionante con i servizi core (app PHP/Nginx, MariaDB, Redis, Centrifugo, LiveKit, Rocket.Chat, LibreTranslate) e i file di configurazione di base in `deploy/`.

### Pacchetto di installazione
- Esegui `./deploy/package.sh` per generare `dist/tarotyx-installation.tar.gz`, che contiene `docker-compose.yml`, `.env.example`, le configurazioni in `deploy/` e il blueprint.
- Copia ed estrai l'archivio sul server, crea il file `.env` partendo da `.env.example`, poi avvia lo stack con `docker compose up -d`.
- Il pacchetto **non** include il sorgente Laravel né il binario `artisan`: monta il tuo progetto nell'app container (`./` → `/var/www/html`) oppure sostituisci l'immagine `ghcr.io/tarotyx/php-app:latest` con una build che contenga il codice.

```yaml
version: "3.9"
services:
  app:
    image: ghcr.io/tarotyx/php-app:latest
    env_file: .env
    depends_on: [db, redis]
    volumes:
      - ./:/var/www/html
    ports:
      - "8000:8000" # php artisan serve (dev) o nginx interno
    networks: [tarotyx]

  nginx:
    image: nginx:1.27-alpine
    volumes:
      - ./deploy/nginx/conf.d:/etc/nginx/conf.d
      - ./:/var/www/html
    depends_on: [app]
    ports:
      - "80:80"
      - "443:443"
    networks: [tarotyx]

  db:
    image: mariadb:10.11
    environment:
      MARIADB_DATABASE: tarotyx
      MARIADB_USER: tarotyx
      MARIADB_PASSWORD: ${DB_PASSWORD}
      MARIADB_ROOT_PASSWORD: ${DB_ROOT_PASSWORD}
    volumes:
      - db_data:/var/lib/mysql
    networks: [tarotyx]

  redis:
    image: redis:7-alpine
    command: redis-server --requirepass ${REDIS_PASSWORD}
    networks: [tarotyx]

  centrifugo:
    image: centrifugo/centrifugo:v5
    env_file: .env
    command: centrifugo --config /centrifugo/config.json
    volumes:
      - ./deploy/centrifugo/config.json:/centrifugo/config.json
    ports:
      - "8001:8001"
    networks: [tarotyx]

  livekit:
    image: livekit/livekit-server:v1.7
    command: --config /etc/livekit.yaml
    volumes:
      - ./deploy/livekit/livekit.yaml:/etc/livekit.yaml
    ports:
      - "7880:7880" # HTTP
      - "7881:7881" # WS
      - "7882:7882/udp" # RTP
    networks: [tarotyx]

  rocket:
    image: registry.rocket.chat/rocketchat/rocket.chat:6
    environment:
      MONGO_URL: mongodb://mongo:27017/rocketchat
    depends_on: [mongo]
    networks: [tarotyx]

  mongo:
    image: mongo:6
    volumes:
      - mongo_data:/data/db
    networks: [tarotyx]

  libretranslate:
    image: libretranslate/libretranslate:latest
    ports:
      - "5010:5000"
    networks: [tarotyx]

  textbee-proxy:
    image: curlimages/curl:8
    # placeholder per healthcheck/sidecar di invio sms via TextBee API
    networks: [tarotyx]

volumes:
  db_data:
  mongo_data:

networks:
  tarotyx:
```

### File operativi inclusi
- `docker-compose.yml` con i servizi preconfigurati.
- `.env.example` con le variabili principali (DB/Redis/Centrifugo/LiveKit/SMS/SMTP/pagamenti).
- `deploy/nginx/conf.d/tarotyx.conf` per il proxy Nginx verso app, Centrifugo e LiveKit.
- `deploy/centrifugo/config.json` con chiavi HMAC/API placeholder.
- `deploy/livekit/livekit.yaml` con API key/secret e TURN attivo (da adattare ai tuoi domini/IP).

### Nginx proxy (edge)
- `tarotyx.com` → `nginx` (PHP app) su HTTP/HTTPS.
- `ws.tarotyx.com` → Centrifugo (WS per eventi app/billing timer).
- `rtc.tarotyx.com:7888` → LiveKit (WS + TURN esterno se coturn).
- `meet.tarotyx.com` → Jitsi opzionale.
- `chat.tarotyx.com` → Rocket.Chat opzionale.
- `api.tarotyx.com` → jambonz/FreeSWITCH per IVR/SIP.
- `voice1.tarotyx.com` → Kamailio per SIP.
- `turn.tarotyx.com` → coturn.

## Env base (.env esempio)
```env
APP_NAME=Tarotyx
APP_ENV=production
APP_DEBUG=false
APP_URL=https://tarotyx.com
APP_KEY=base64:GENERATE_ME
SESSION_DRIVER=file
DB_CONNECTION=mysql
DB_HOST=db
DB_PORT=3306
DB_DATABASE=tarotyx
DB_USERNAME=tarotyx
DB_PASSWORD=CHANGE_ME
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=CHANGE_ME
CACHE_DRIVER=redis
QUEUE_CONNECTION=redis
BROADCAST_DRIVER=centrifugo
CENTRIFUGO_API_URL=http://centrifugo:8001/api
CENTRIFUGO_API_KEY=CHANGE_ME
CENTRIFUGO_TOKEN_HMAC_SECRET_KEY=CHANGE_ME
LIVEKIT_URL=wss://rtc.tarotyx.com
LIVEKIT_API_KEY=CHANGE_ME
LIVEKIT_API_SECRET=CHANGE_ME
WS_URL=wss://ws.tarotyx.com
WS_PUBLISH_URL=http://app:8000/api
WS_SECRET=CHANGE_ME
LIBRE_TRANSLATE_URL=http://libretranslate:5000
TEXTBEE_API_URL=https://api.textbee.dev/api/v1
TEXTBEE_API_KEY=CHANGE_ME
TEXTBEE_DEVICE_ID=CHANGE_ME
SMS_SENDER=TAROTYX
MAIL_MAILER=smtp
MAIL_HOST=karmarando.com
MAIL_PORT=465
MAIL_USERNAME=admin@tarotyx.com
MAIL_PASSWORD=CHANGE_ME
MAIL_ENCRYPTION=ssl
SMTP_ALLOW_SELF_SIGNED=true
PAYMENT_PROVIDER=Test
STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=
PAYPAL_CLIENT_ID=
PAYPAL_CLIENT_SECRET=
```

## Dominio funzionale
- **Auth & Onboarding**
  - Registrazione cliente: nome, cognome, email, mobile (SMS opt-in), verifica email + SMS, CAPTCHA, recovery password.
  - Richiesta "Diventa consulente": upload KYC (documento + allegati da impostazioni), scelta categorie, stato onboarding (pending/review/approved/rejected) con audit log.
  - RBAC: middleware `role:admin|consultant|client`; admin può impersonare.
- **Profilo**
  - Campi pubblici filtrati (nickname, bio, avatar, categorie, rating); campi sensibili (email, telefono, sito) solo per admin.
  - i18n (Laravel localization) per UI/SEO.
- **Wallet & Billing**
  - Saldo in crediti; bonus di benvenuto; ricariche singole (pacchetti) o abbonamenti ricorrenti.
  - Tariffazione a minuto per voce/video/chat configurabile per consulente/categoria; timer live via Centrifugo.
  - Commissioni (percentuale piattaforma + IVA) calcolate in job asincroni; storici ed export CSV/PDF.
- **Sessioni consulenza**
  - Stati: requested → accepted/pending → live → paused → completed/declined/expired.
  - Chat: LiveKit chat o Rocket.Chat; filtri anti data-leak (mascheramento email/telefono/URL).
  - Audio/Video: LiveKit di default; fallback SIP via jambonz/Kamailio; TURN coturn.
  - Timer consumo crediti: detratto ogni minuto; alert a soglia saldo basso; chiusura automatica se saldo insufficiente.
- **Blog/CMS**
  - Pagine Home/Come funziona/Chi siamo/Contatti/Wiki; editor WYSIWYG; media upload; SEO meta.
  - Menu/Header/Footer editabili da admin; logo/favicon upload.
- **Notifiche**
  - Email (SMTP) e SMS (TextBee) per verifiche, reminder appuntamenti, ricevute wallet.
  - Webhook: LiveKit (room events), Rocket.Chat (messages), jambonz (call events) → job di billing.
- **Console operativa**
  - Cliente: dashboard con credito, cronologia, avvio chat/voce/video, rating consulenza.
  - Consulente: dashboard guadagni, console risposte, gestione stato (online/occupato/offline), code richieste con limiti configurabili.
  - Admin: pannello impostazioni provider, catalogo categorie/pacchetti, moderazione contenuti e export.

## Modello dati essenziale (tabelle chiave)
- `users` (ruolo, stato verifica, onboarding step, kyc_status).
- `consultant_profiles` (bio, avatar, categorie, tariffa_per_minuto, max_sessions, pause_policy).
- `client_profiles` (bonus_claimed, marketing_optin).
- `categories` / `consultant_category` pivot.
- `wallets`, `wallet_transactions` (type: recharge, bonus, debit_session, commission, refund; riferimenti a sessione/pagamento).
- `packages` (crediti, prezzo, bonus, abbonamento_flag, rinnovo_periodo).
- `sessions` (client_id, consultant_id, channel: chat/audio/video, provider: livekit/rocket/jambonz, stato, started_at, ended_at, duration_seconds, rate_per_minute, debit_total).
- `session_events` (timer ticks, pause/resume, saldo_soglia, provider_event_id).
- `kyc_documents` (tipo, path, status, note).
- `reviews` (rating, commento, visibilità).
- `pages`, `menus`, `menu_items`, `blog_posts`, `blog_tags`.
- `notifications` (email/sms/webhook log, stato invio).

## Flussi critici
1. **Registrazione Cliente**
   - POST `/register` → crea utente + profilo + wallet con bonus opzionale.
   - Invio email + SMS verifiche; blocco azioni finché non verificate.
2. **Richiesta Consulente**
   - Form `diventa-consulente` con upload KYC (S3/minio) → record `kyc_documents` → notifica admin.
   - Admin approva → ruolo mutato a `consultant`, invio credenziali console.
3. **Avvio sessione**
   - Cliente sceglie consulente → crea `sessions` stato `requested` con canale (chat/audio/video) e provider (default livekit).
   - Consulente accetta → genera room/token LiveKit (o Rocket/jambonz) → pubblica evento Centrifugo per UI.
   - Timer job (Redis queue) detrae crediti a step; chiusura se saldo insufficiente; log eventi.
4. **Billing**
   - Al termine: calcolo commissione piattaforma, netto consulente, IVA; generazione estratto `wallet_transactions` e `payouts` (se previsto).
5. **CMS**
   - Admin edita pagine/menu/header/footer; upload logo/favicon salvati su storage pubblico (S3/minio o local in dev).

## Sicurezza e compliance
- Mascheramento automatico email/telefono/URL nei messaggi pubblici.
- Rate limiting login/otp/recover; reCAPTCHA/Turnstile.
- Audit log per azioni sensibili (approvazioni KYC, modifiche tariffe, payout).
- Backup DB + storage (cron) e monitoraggio (healthcheck container, Horizon dashboard protetta da IP/Basic Auth).
- CORS restrittivo, HTTPS obbligatorio, cookie SameSite=Lax, CSP per embed LiveKit/Jitsi.

## Roadmap implementativa (macro)
1. **Bootstrap Laravel**: setup Auth scaffolding, Breeze/Filament per admin UI, ruoli + policy + middleware.
2. **Dominio Wallet/Billing**: migrazioni per wallet/packages/sessions, servizi di tariffazione, eventi e job timer.
3. **Provider adapters**: LiveKit SDK PHP, webhook ingest; Rocket.Chat REST; TextBee SMS; LibreTranslate; opzionali jambonz/Kamailio/coturn.
4. **CMS/Blog**: seed pagine default (Home/Come funziona/Chi siamo/Contatti/Diventa consulente/Privacy/Cookies/Termini), builder menu e header/footer configurabili.
5. **Frontend**: layout responsive 4.0, header con logo uploadabile, CTA Login/Registrati, liste consulenti filtrabili, console consulente/cliente, dashboard admin.
6. **Testing/DevOps**: pipeline CI con PHPUnit/Pest, PHPStan, Pint; ambienti .env.example; compose per dev/prod, logging strutturato.

## File suggeriti da aggiungere
- `deploy/nginx/conf.d/tarotyx.conf` per i virtual host.
- `deploy/centrifugo/config.json` con chiavi HMAC.
- `deploy/livekit/livekit.yaml` con API key/secret e TURN.
- `config/services.php` esteso per LiveKit/TextBee/Rocket/LibreTranslate.
- Seeder per pagine default e pacchetti crediti/abbonamenti.

Questa blueprint funge da checklist tecnica per consegnare un pacchetto completo e operabile su aaPanel + Docker, mantenendo LiveKit e TextBee come default ma lasciando parametri aperti per provider alternativi.
