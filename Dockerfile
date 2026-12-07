# 1) build the vue app
FROM node:26-alpine AS client
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# 2) run the api, which also serves the built frontend
FROM node:26-alpine
ENV NODE_ENV=production \
    PORT=3000 \
    DB_PATH=/data/notes.db

WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci --omit=dev
COPY server/src ./src
COPY --from=client /app/client/dist /app/client/dist

RUN mkdir /data && chown node:node /data
USER node
VOLUME /data

EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost:3000/api/health || exit 1
CMD ["node", "src/index.js"]
