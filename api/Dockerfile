FROM node:20-alpine

# better-sqlite3 requiere compilación
RUN apk add --no-cache python3 make g++

WORKDIR /app
COPY package.json ./
RUN npm install --production
COPY server.js ./
# Copiar public opcionalmente (dev). En despliegue usamos Nginx para estáticos.
# COPY ../public ./public

# Datos persistentes (SQLite)
VOLUME ["/app/data"]

ENV PORT=3000
EXPOSE 3000
CMD ["npm","start"]
