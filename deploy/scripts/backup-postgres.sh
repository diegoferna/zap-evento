#!/usr/bin/env bash
set -euo pipefail

TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
BACKUP_DIR="/opt/zap-evento/backups"
RETENTION_DAYS=14

mkdir -p "$BACKUP_DIR"

docker compose -f /opt/zap-evento/docker-compose.yml exec -T postgres \
  pg_dump -U postgres -d zap_evento > "$BACKUP_DIR/zap_evento_$TIMESTAMP.sql"

find "$BACKUP_DIR" -type f -name "*.sql" -mtime +"$RETENTION_DAYS" -delete
