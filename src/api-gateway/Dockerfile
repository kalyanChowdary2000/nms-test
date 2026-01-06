FROM node:20-alpine AS base

WORKDIR /app

COPY package*.json ./
COPY tsconfig*.json ./
COPY nest-cli.json ./

RUN npm ci --legacy-peer-deps

COPY . .

FROM base AS build
RUN npm run build:api-gateway

FROM node:20-alpine AS production

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production --legacy-peer-deps && npm cache clean --force

COPY --from=build /app/dist ./dist

EXPOSE 3000

ENV PORT=3000
ENV NATS_URL=nats://nms_communication:4222
ENV FRONTEND_URL=http://localhost:3001

CMD ["node", "dist/api-gateway/main.js"]

