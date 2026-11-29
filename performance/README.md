# Plan de rendimiento · JMeter

`bibliotech-carga.jmx` simula estudiantes que **consultan el catálogo y piden un préstamo**:

| Paso | Petición | Qué mide |
|---|---|---|
| Preparación (1 vez) | `POST /api/libros` | Crea un libro con 1 000 000 de ejemplares para que el stock no se agote |
| Por usuario (1 vez) | `POST /api/estudiantes` | Cada usuario virtual es un estudiante ACTIVO distinto |
| Ciclo | `GET /api/libros` | Lectura del catálogo (pantalla 1) |
| Ciclo | `POST /api/prestamos` | Escritura con las reglas RN-03 (pantalla 2) |
| Ciclo | `PUT /api/prestamos/{id}/devolucion` | Libera el cupo: así el límite de 3 préstamos no produce errores falsos |

Entre ciclos hay una pausa aleatoria de 0,3 a 0,8 s (tiempo de lectura del usuario).

**Criterio de aceptación:** error < 1 % y percentil 95 < 1000 ms en `GET /api/libros` y `POST /api/prestamos`.

## Ejecutar

En GitHub: pestaña **Actions → Rendimiento → Run workflow** (elige usuarios y duración). El workflow levanta todo con Docker Compose, ejecuta el plan y publica el reporte HTML como artefacto `jmeter-reporte`.

En tu PC (con `docker compose up -d --build` ya corriendo):

```bash
jmeter -n -t performance/bibliotech-carga.jmx -Jhost=localhost -Jpuerto=4200 \
       -Jusuarios=50 -Jrampa=30 -Jduracion=120 \
       -l performance/resultados.jtl -e -o performance/reporte
```

Propiedades: `protocolo` (http/https), `host`, `puerto`, `usuarios`, `rampa`, `duracion`.
