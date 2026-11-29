# Estrategia de entrega · BiblioTech

## Elección: blue-green con verificación de salud

Cada despliegue levanta la versión nueva (*green*) junto a la que está atendiendo (*blue*). El tráfico solo cambia cuando la nueva responde `200` en su health check (`GET /api/libros` en el backend, `/` en el frontend). Si no llega a estar sana, *blue* sigue atendiendo y el despliegue se marca como fallido.

En Render esto ocurre en cada deploy de un servicio web: la instancia nueva arranca en paralelo y reemplaza a la anterior solo después de pasar el health check (*zero-downtime deploy*). `cd.yml` añade una segunda verificación desde fuera: después de cada deploy consulta la URL pública por HTTPS y falla si el frontend no llega al backend.

### Por qué no las otras

| Estrategia | Por qué no encaja en BiblioTech |
|---|---|
| Rolling | Tiene sentido con varias réplicas que se reemplazan de a una. BiblioTech corre **una sola instancia** por servicio, así que un rolling se reduce a "apagar y prender" con corte de servicio. |
| Canary | Necesita repartir un % del tráfico entre dos versiones y métricas suficientes para comparar. Con el tráfico de una biblioteca universitaria el 5 % serían pocas peticiones, no habría señal estadística y el plan gratuito no ofrece división de tráfico. |
| **Blue-green** | Con una instancia es la forma de cambiar de versión **sin corte** y con vuelta atrás inmediata, porque la versión anterior sigue siendo una imagen inmutable en ghcr.io. |

## Orden del despliegue

1. `cd.yml` publica `bibliotech-backend` y `bibliotech-frontend` con la etiqueta del commit (`sha-xxxxxxx`) o de la versión (`1.0.0`).
2. Despliega primero el **backend** y espera a que `/api/libros` responda 200.
3. Despliega después el **frontend** y verifica `/` y `/api/libros` a través de Nginx (prueba de humo).

El backend va primero porque el frontend depende de él; los cambios de API se hacen compatibles hacia atrás (el frontend anterior sigue funcionando con el backend nuevo).

## Rollback

| Situación | Acción | Tiempo |
|---|---|---|
| La versión nueva no pasa el health check | Automático: Render no cambia el tráfico, sigue la anterior | 0 |
| La versión nueva pasa el health check pero tiene un error funcional | **Actions → CD → Run workflow** con `version` = etiqueta anterior (ej. `1.0.0` o `sha-1a2b3c4`). El workflow no construye nada: despliega esa imagen ya publicada y repite la prueba de humo | ~3 min |
| Sin acceso a GitHub | En Render: servicio → *Events* → *Rollback* al deploy anterior | ~2 min |

Después del rollback se corrige en una rama `hotfix/*` → PR a `main` → nueva versión `vX.Y.(Z+1)`.

**Base de datos:** Hibernate usa `ddl-auto=update`, que solo agrega tablas o columnas y nunca borra. Por eso una versión anterior del backend sigue funcionando con el esquema nuevo y el rollback no requiere tocar la base.
