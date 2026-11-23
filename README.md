# Legal Drafter — learndrafting

A Spring Boot web application for drafting and organizing legal documents. The editor runs in the browser; the Java server provides sign-in, persistent drafts, reference-library search, and Word document processing.

## Run locally

Requirements: Java 17 or newer.

On Windows, run:

```powershell
.\mvnw.cmd spring-boot:run
```

Then open <http://127.0.0.1:8081>. On first run, complete the owner setup screen. The default port is 8081; set `LEGAL_DRAFTER_PORT` to change it.

## Build a deployable JAR

```powershell
.\mvnw.cmd -DskipTests package
java -jar .\target\legal-drafter-0.0.1-SNAPSHOT.jar
```

The package version is defined in `pom.xml`.

## Run as a website

This app needs a Java/Docker server. GitHub stores the source and can build the JAR, but GitHub Pages cannot run the Java backend or retain its database. See [Web deployment guide](docs/WEB_DEPLOYMENT.md). The included Dockerfile builds the app, and `compose.yaml` runs it with a persistent local Docker volume. For an online host, choose a service that supports Docker, HTTPS, and a persistent writable volume mounted at `/data`.

## Word import

`.docx` conversion in the browser uses the bundled Mammoth.js script. Legacy `.doc` extraction uses Apache POI on the server. Uploaded references and draft data are private application data and should not be committed to this repository.

## Small-user demo controls

Editor autosaves are grouped after 1.2 seconds of inactivity, with a save at least every 5 seconds during continuous editing. Multi-file imports are limited to five files per batch, 50 MB per file, and 250 MB combined. The Library's **Demo usage and storage** panel shows request counts since server start, last-hour volume, SQLite size, and stored file totals. Request counts are in memory and reset when the app restarts.

## Demo materials

- [App description](docs/APP_DESCRIPTION.md)


## GitHub contents

The repository should contain the Maven project files and `src` application sources. Build output, IDE settings, local cleanup notes, credentials, database files, uploaded case documents, and backups are excluded by `.gitignore`.
