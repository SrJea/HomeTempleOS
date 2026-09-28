#!/bin/sh
# Arranca como root solo para ajustar permisos del volumen y después baja a un usuario sin privilegios.
# PUID/PGID permiten usar el mismo usuario que el de la carpeta compartida del NAS/servidor.
set -e
PUID="${PUID:-1000}"
PGID="${PGID:-1000}"
mkdir -p /data
if [ "$(id -u)" = "0" ]; then
  if [ "$(stat -c %u /data)" != "$PUID" ] || [ "$(stat -c %g /data)" != "$PGID" ]; then
    echo "Ajustando permisos de /data a $PUID:$PGID..."
    chown -R "$PUID:$PGID" /data
  fi
  exec setpriv --reuid="$PUID" --regid="$PGID" --clear-groups env HOME=/data "$@"
fi
exec "$@"
