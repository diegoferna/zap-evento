# Zap Evento

Sistema web para organização de eventos sociais compartilháveis via WhatsApp.

## Stack

- Frontend: React + TypeScript + Vite + TailwindCSS + DaisyUI + React Query
- Backend: Fastify + TypeScript + Zod + Drizzle + Socket.IO
- Banco: PostgreSQL
- Infra: Docker, Docker Compose, Nginx, Let's Encrypt

## Estrutura

- `backend`: API, domínio, validações, realtime e migrações
- `frontend`: SPA pública mobile-first
- `deploy`: Nginx e scripts de provisionamento/backup

## Setup local

1. Copie variáveis:
   - `backend/.env.example` -> `backend/.env`
   - `frontend/.env.example` -> `frontend/.env`
2. Ajuste `DATABASE_URL` para seu Postgres local.
3. Backend:
   - `cd backend`
   - `npm install`
   - `npm run db:migrate`
   - `npm run dev`
4. Frontend:
   - `cd frontend`
   - `npm install`
   - `npm run dev`

## Rodando com Docker Compose

1. Copie `.env.production.example` para `.env` na raiz e ajuste valores.
2. Copie também para `backend/.env`.
3. Execute:
   - `docker compose up -d --build`
4. Healthcheck:
   - `GET http://localhost/api/v1/health` (via proxy)

## API principal

- `POST /api/v1/events`
- `GET /api/v1/events/:slug`
- `POST /api/v1/events/:slug/participate`
- `PUT /api/v1/participations/:editToken`
- `GET /api/v1/events/:slug/participants`
- `GET /api/v1/health`

## Realtime

- Namespace: `/events`
- Sala: `event:{slug}`
- Eventos:
  - `participation:created`
  - `participation:updated`
  - `event:stats_updated`

## Deploy produção (VPS Ubuntu)

1. Provisionar servidor:
   - `bash deploy/scripts/provision-ubuntu.sh`
2. Clonar projeto em `/opt/zap-evento`.
3. Configurar `.env` de produção.
4. Configurar DNS:
   - `app.seudominio.com` -> IP VPS
   - `api.seudominio.com` -> IP VPS
5. Gerar certificados:
   - `sudo certbot certonly --webroot -w /var/www/certbot -d app.seudominio.com -d api.seudominio.com`
6. Subir serviços:
   - `docker compose up -d --build`
7. Renovação SSL:
   - `sudo certbot renew --dry-run`

## Backup PostgreSQL

- Script: `deploy/scripts/backup-postgres.sh`
- Exemplo crontab diário:
  - `0 3 * * * /bin/bash /opt/zap-evento/deploy/scripts/backup-postgres.sh`
- Retenção padrão: 14 dias

## Monitoramento e operação

- `docker compose ps` para status
- `docker compose logs -f backend` para investigação de API
- Restart policy já configurada: `unless-stopped`
- Recomendado: Uptime Kuma externo monitorando:
  - `https://app.seudominio.com`
  - `https://api.seudominio.com/api/v1/health`

## Troubleshooting

- WebSocket não conecta:
  - validar bloco `location /socket.io/` no Nginx
  - confirmar `VITE_WS_URL` apontando para `https://api.seudominio.com`
- Erro CORS:
  - revisar `CORS_ORIGIN` no backend
- Upload falha:
  - validar `UPLOAD_ALLOWED_MIME` e `UPLOAD_MAX_MB`
