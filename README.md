# Conecta por colores (Click & Flow)

Juego de conectar pares por color con niveles, pausa entre niveles, seeds para retos y ranking persistente.

## Levantar con Docker Compose
```bash
docker compose up --build -d
# Abre http://localhost:8080
```
Los datos (SQLite) se guardan en `api/data/`.

## Estructura
- `public/` — Frontend estático (index.html y assets).
- `api/` — Backend Node/Express con SQLite.
- `nginx/` — Configuración de Nginx para servir estáticos y proxy `/api`.
- `docker-compose.yml` — Orquestación.

## Compartir retos
Usa el botón **Compartir reto** o agrega en la URL:
`?seed=MISEED&pairs=K`

## Pausa entre niveles
Al completar un nivel aparece un overlay con **Continuar** para el siguiente.

## Variables/puertos
- Web en `http://localhost:8080` (puerto configurable en compose).
- API expuesta sólo dentro de la red de Docker.
