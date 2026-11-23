# Legal Drafter

A Spring Boot web application for drafting and organizing legal documents. The editor runs in the browser; the Java server provides sign-in, persistent drafts, reference-library search, and Word document processing.

## Run locally

Requirements: Java 21 or newer.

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

## Persistent data

By default, account and draft data are stored under `%LOCALAPPDATA%\LegalDrafter\data` on Windows. On a server, set `LEGAL_DRAFTER_DATA_DIR` to a persistent, private volume. The directory contains the account database and uploaded prior-case files; it must survive app restarts and redeployments.

The app binds to `127.0.0.1` by default. This build is designed for a single owner on a local computer and has not been reviewed for public, multi-user hosting. Do not expose it to the Internet until access controls, HTTPS, persistence, updates, backups, and upload limits have been reviewed for the intended deployment. Never expose the database or data directory as public web files.

## Word import

`.docx` conversion in the browser uses the bundled Mammoth.js script. Legacy `.doc` extraction uses Apache POI on the server. Uploaded references and draft data are private application data and should not be committed to this repository.

## GitHub contents

The repository should contain the Maven project files and `src` application sources. Build output, IDE settings, local cleanup notes, credentials, database files, uploaded case documents, and backups are excluded by `.gitignore`.
