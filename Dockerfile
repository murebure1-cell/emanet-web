# EMANET stranica za OctaDeploy (Docker): Node server za stranicu i /api.
# 1) paketi se instaliraju u posebnom koraku
FROM node:26-alpine3.25 AS paketi
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# 2) gotova slika: ažurirani sistemski paketi, bez npm/corepack/yarn, ne radi kao root
FROM node:26-alpine3.25
RUN apk upgrade --no-cache \
 && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
           /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack \
           /usr/local/bin/yarn /usr/local/bin/yarnpkg /opt/yarn-*
WORKDIR /app
ENV NODE_ENV=production
COPY --from=paketi --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node . .
USER node
EXPOSE 3000
CMD ["node", "server.js"]
