FROM node:24-slim

WORKDIR /app
RUN chown node:node /app
USER node

COPY --chown=node:node package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY --chown=node:node . .

EXPOSE 3333

CMD ["node_modules/.bin/tsx", "watch", "src/server.ts"]
