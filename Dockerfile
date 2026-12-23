FROM node:20-alpine

LABEL io.modelcontextprotocol.server.name="store.instantcore/wholesale-marketplace"

WORKDIR /app

ENV NODE_ENV=production

COPY --chown=node:node package*.json ./
COPY --chown=node:node bin/ ./bin/

RUN chmod 755 /app/bin/cli.js

USER node

ENTRYPOINT ["node", "/app/bin/cli.js"]
