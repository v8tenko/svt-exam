FROM node:24-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
ARG APP_BASE=/
RUN npm run build -- --base="${APP_BASE}"

FROM node:24-alpine

WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev

COPY src ./src
COPY db ./db
COPY scripts ./scripts
COPY --from=build /app/dist ./dist

USER node
EXPOSE 3000

CMD ["node", "src/server.js"]
