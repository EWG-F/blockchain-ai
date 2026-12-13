FROM node:20-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
RUN npm i -g serve@14

COPY --from=build /app/dist ./dist

ENV PORT=8000
EXPOSE 8000

CMD ["sh", "-c", "serve -s dist -l ${PORT}"]
