# Tracker Studio — imagen autónoma (Node + ffmpeg + Whisper local opcional).
#   docker compose up -d        (ver docker-compose.yml)
#   docker build --build-arg WITH_WHISPER=false -t tracker-studio .   → imagen ligera sin Whisper local
FROM node:20-bookworm-slim

ARG WITH_WHISPER=true

RUN apt-get update \
 && apt-get install -y --no-install-recommends ffmpeg ca-certificates tini \
      $( [ "$WITH_WHISPER" = "true" ] && echo "python3 python3-venv" ) \
 && rm -rf /var/lib/apt/lists/*

# Whisper local en un venv propio (los modelos se descargan a /data/.cache la primera vez).
RUN if [ "$WITH_WHISPER" = "true" ]; then \
      python3 -m venv /opt/whisper \
   && /opt/whisper/bin/pip install --no-cache-dir faster-whisper ; \
    fi

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force
COPY server.js ./
COPY lib ./lib
COPY public ./public
COPY scripts ./scripts
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh && mkdir -p /data && chown node:node /data

ENV NODE_ENV=production \
    PORT=4747 \
    TRACKER_HOME=/data \
    TRACKER_WHISPER_ENV=/opt/whisper \
    HF_HOME=/data/.cache/huggingface \
    PYTHONUNBUFFERED=1

VOLUME ["/data"]
EXPOSE 4747
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||4747)+'/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

ENTRYPOINT ["tini", "--", "entrypoint.sh"]
CMD ["node", "server.js"]
