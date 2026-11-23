FROM eclipse-temurin:17-jdk AS build
WORKDIR /src
COPY . .
RUN chmod +x mvnw && ./mvnw -B -Dmaven.test.skip=true package

FROM eclipse-temurin:17-jre
WORKDIR /app
ENV PORT=8081 \
    LEGAL_DRAFTER_ADDRESS=0.0.0.0 \
    LEGAL_DRAFTER_DATA_DIR=/data
RUN mkdir -p /data && chown 10001:10001 /data
COPY --from=build /src/target/legal-drafter-0.0.1-SNAPSHOT.jar /app/legal-drafter.jar
USER 10001:10001
EXPOSE 8081
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "/app/legal-drafter.jar"]
