# Política de ramas y revisión · BiblioTech

## Ramas

| Rama | Para qué | Quién escribe |
|---|---|---|
| `main` | Versión en producción. Cada merge se despliega en Render (cd.yml). | Solo por pull request desde `develop` (o `hotfix/*`) |
| `develop` | Integración de lo terminado. | Solo por pull request desde `feature/*` o `fix/*` |
| `feature/<tema>` | Una funcionalidad o pieza del pipeline. Nace de `develop`. | Su autor |
| `fix/<tema>` | Corrección detectada en CI o en revisión. Nace de `develop`. | Su autor |
| `hotfix/<tema>` | Error urgente en producción. Nace de `main` y vuelve a `main` y `develop`. | Su autor |

Nombres en minúsculas y con guiones: `feature/contenedores`, `fix/osv-tomcat`.

## Protección de `main` (Settings → Branches)

- Requiere pull request antes de integrar; no se permite push directo ni force push.
- Requiere 1 aprobación y descarta aprobaciones viejas si llegan commits nuevos.
- Requiere que pasen los checks de `CI`: *Backend · mvn verify + JaCoCo*, *Frontend · lint, pruebas y build*, *Seguridad · dependencias del backend* y *SonarCloud · quality gate*.
- Requiere que la rama esté actualizada con `main` antes de integrar.

`develop` tiene la misma regla de checks, sin exigir aprobación.

## Commits

Formato corto tipo *Conventional Commits*: `feat:`, `fix:`, `ci:`, `cd:`, `build:`, `docs:`, `perf:`, `test:`.

## Criterios para aprobar un pull request

1. **CI en verde**: los cuatro checks pasan. Un PR rojo no se revisa.
2. **Alcance**: el PR hace una sola cosa y su descripción dice qué cambia y cómo se probó.
3. **Sin secretos**: no hay claves, tokens ni `.env` en el diff; las credenciales van en GitHub Secrets o en Render.
4. **Cobertura**: no baja del 80 % (JaCoCo) ni aparecen *issues* nuevos de severidad alta en SonarCloud.
5. **Contenedores**: si cambia un Dockerfile o el Compose, el revisor comprueba `docker compose up -d --build` y `docker compose ps`.
6. **Comentarios resueltos**: cada comentario del revisor se responde con un commit o con una explicación antes de aprobar.

## Versiones

Versionado semántico. Al integrar `develop` en `main` para una entrega se crea la etiqueta `vX.Y.Z`; cd.yml publica las imágenes con esa versión.
