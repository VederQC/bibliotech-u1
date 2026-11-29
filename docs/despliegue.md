# Despliegue, secretos y perfiles · BiblioTech

## Dónde vive cada valor

| Valor | Dónde | En el repositorio |
|---|---|---|
| Clave de PostgreSQL local | `.env` (copia de `.env.example`) | No: `.env` está en `.gitignore` |
| Clave de PostgreSQL en la nube | La genera Render y la inyecta en `DB_PASSWORD` | No |
| `SONAR_TOKEN` | GitHub → Settings → Secrets and variables → Actions → *Secrets* | No |
| `RENDER_HOOK_BACKEND`, `RENDER_HOOK_FRONTEND` | GitHub *Secrets* (son URLs con una clave: quien las tenga puede desplegar) | No |
| `URL_BACKEND`, `URL_FRONTEND` | GitHub → *Variables* (no son secretas) | No |
| Token para publicar imágenes | `GITHUB_TOKEN` automático de Actions (`packages: write`) | No |

## Perfiles de Spring

| Perfil | Cuándo | Base de datos | Detalle |
|---|---|---|---|
| `dev` (por defecto) | `mvn spring-boot:run` en la PC | `localhost:5432` (`SPRING_DATASOURCE_*`) | `show-sql` y log DEBUG |
| `prod` | Contenedor (Compose y Render) | `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD` **sin valores por defecto** | sin trazas en errores, pool de 5 conexiones |
| pruebas | `mvn test` / `mvn verify` | H2 en memoria (`src/test/resources`) | no necesita PostgreSQL |

El Dockerfile del backend fija `SPRING_PROFILES_ACTIVE=prod`.

## Puesta en marcha en Render (una sola vez)

1. Tras el primer `CD` en `main`, en GitHub → perfil → *Packages* → `bibliotech-backend` y `bibliotech-frontend` → *Package settings* → **Change visibility → Public** (Render y el docente hacen `docker pull` sin credenciales).
2. Render → **New → Blueprint** → repositorio `VederQC/bibliotech-u1` → *Apply*. Crea `bibliotech-pg`, `bibliotech-api-vqc` y `bibliotech-web-vqc` según `render.yaml`.
3. Si Render asignó otra URL al backend, corrige `BACKEND_URL` en `bibliotech-web-vqc` → *Environment*.
4. En cada servicio → *Settings* → **Deploy Hook** → copiar y guardar en GitHub como `RENDER_HOOK_BACKEND` y `RENDER_HOOK_FRONTEND`.
5. GitHub → *Variables*: `URL_BACKEND=https://bibliotech-api-vqc.onrender.com` y `URL_FRONTEND=https://bibliotech-web-vqc.onrender.com`.
6. Desde ahí cada merge a `main` despliega solo (Actions → CD).

HTTPS: Render emite y renueva el certificado de `*.onrender.com`; el navegador solo habla con el frontend y Nginx reenvía `/api/` al backend por HTTPS.

Plan gratuito: los servicios se duermen tras 15 min sin uso (la primera visita tarda ~1 min) y la base gratuita caduca a los 30 días.
