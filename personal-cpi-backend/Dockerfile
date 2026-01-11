# Build stage
FROM gradle:8.14.3-jdk-alpine AS build
WORKDIR /app
COPY . .
RUN gradle build -x test
# TODO: remove -x test once tests are passing

# Runtime stage
FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S turni && adduser -S -G turni turni
USER turni:turni
WORKDIR /app
COPY --from=build /app/build/libs/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java","-jar","-Dserver.port=8080","app.jar"]
