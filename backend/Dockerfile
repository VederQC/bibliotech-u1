# syntax=docker/dockerfile:1
# ---------- Etapa 1: build ----------
# JDK completo solo para compilar. Primero se copian pom.xml y el wrapper para que la
# capa de dependencias quede en caché y solo se vuelva a descargar si cambia el pom.
FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /src
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN chmod +x mvnw && ./mvnw -B -q dependency:go-offline
COPY src/ src/
# Las pruebas ya las ejecuta ci.yml (mvn verify); aquí solo se empaqueta.
RUN ./mvnw -B -q -DskipTests package && cp target/bibliotech_v2-*.jar /src/app.jar

# ---------- Etapa 2: runtime ----------
# Solo JRE (imagen más pequeña) y un usuario sin privilegios.
FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S biblio && adduser -S biblio -G biblio
WORKDIR /app
COPY --from=build /src/app.jar app.jar
USER biblio
ENV SPRING_PROFILES_ACTIVE=prod \
    JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75 -XX:+ExitOnOutOfMemoryError"
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=5s --start-period=90s --retries=5 \
  CMD wget -qO- "http://127.0.0.1:${PORT:-8080}/api/libros" > /dev/null || exit 1
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
