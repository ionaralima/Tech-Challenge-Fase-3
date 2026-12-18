# Etapa 1: build da interface (o build falha sem VITE_API_URL).
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG VITE_API_URL
ARG VITE_API_MOCK=false
ENV VITE_API_URL=$VITE_API_URL VITE_API_MOCK=$VITE_API_MOCK
RUN npm run build

# Etapa 2: arquivos estáticos servidos pelo nginx, com fallback de SPA.
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK CMD wget -qO- http://localhost/ >/dev/null || exit 1
