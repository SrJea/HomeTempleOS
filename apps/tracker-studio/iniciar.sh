#!/usr/bin/env sh
cd "$(dirname "$0")"
[ -d node_modules ] || npm install --no-audit --no-fund
exec node server.js --open
