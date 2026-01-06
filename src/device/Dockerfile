FROM node:20-alpine AS base

WORKDIR /app

COPY package*.json ./
COPY tsconfig*.json ./
COPY nest-cli.json ./

RUN npm ci --legacy-peer-deps

COPY . .

FROM base AS build
RUN npm run build:device

FROM node:20-alpine AS production

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production --legacy-peer-deps && npm cache clean --force

COPY --from=build /app/dist ./dist

ENV NATS_URL=nats://nms_communication:4222
ENV MONGODB_URI=mongodb://root:password@nms_mongo:27017/nms?authSource=admin

CMD ["node", "dist/device/main.js"]

