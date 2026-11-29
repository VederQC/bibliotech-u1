# syntax=docker/dockerfile:1
# ---------- Etapa 1: build ----------
# Node solo para compilar Angular; node_modules no llega a la imagen final.
FROM node:24-alpine AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npx ng build --configuration production

# ---------- Etapa 2: runtime ----------
# Nginx sirve los archivos estáticos y reenvía /api/ al backend.
# La plantilla se completa al arrancar con las variables PORT y BACKEND_URL:
#   Compose -> BACKEND_URL=http://backend:8080   ·   Render -> https://<backend>.onrender.com
FROM nginx:1.27-alpine
ENV PORT=80 \
    BACKEND_URL=http://backend:8080
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /src/dist/bibliotech-v2fe/browser/ /usr/share/nginx/html/
EXPOSE 80
HEALTHCHECK --interval=15s --timeout=3s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT}/" > /dev/null || exit 1
