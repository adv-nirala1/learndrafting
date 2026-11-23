# Put Legal Drafter on the web

## Important: this is a server app

Legal Drafter uses Spring Boot, Java, SQLite, login, and file uploads. GitHub is for storing the source code and building release files; GitHub Pages serves static files and cannot run this app's Java server or preserve its database. Use a Docker-capable application host with HTTPS and persistent disk storage.

This build has one owner account. It is suitable for a controlled demonstration, not public multi-user use or real client files without a security review. Anyone with access to the demo URL can reach the login/setup page. Use a strong unique password, keep the data volume private, and do not publish the app's data directory or database.

## Push the source with Git Bash

Create an empty GitHub repository first. Then replace `YOUR-USER` and `YOUR-REPOSITORY` below with its address:

```bash
cd /d/qwen/legal-drafter
git status
git remote add origin https://github.com/YOUR-USER/YOUR-REPOSITORY.git
git push -u origin main
```

If `origin` already exists, update it instead of adding it:

```bash
git remote set-url origin https://github.com/YOUR-USER/YOUR-REPOSITORY.git
git push -u origin main
```

The repository excludes the app's local database, uploads, build folder, and personal Word documents. Keep the GitHub repository private while you are preparing the demo if the source should not be public.

## Get the deployable JAR from GitHub

The included GitHub Actions workflow runs the Maven package build whenever you push to `main`. Once the workflow completes:

1. Open the GitHub repository and choose **Actions**.
2. Select **Build deployable JAR** and open the newest successful run.
3. Download the `legal-drafter-jar` artifact. It contains `legal-drafter-0.0.1-SNAPSHOT.jar`.
4. Run it on a Java 17 server with a persistent data directory:

```bash
LEGAL_DRAFTER_ADDRESS=0.0.0.0 \
LEGAL_DRAFTER_DATA_DIR=/var/lib/legal-drafter/data \
PORT=8081 \
java -jar legal-drafter-0.0.1-SNAPSHOT.jar
```

On Windows PowerShell, set `LEGAL_DRAFTER_ADDRESS`, `LEGAL_DRAFTER_DATA_DIR`, and `PORT` with `$env:NAME="value"` before running `java -jar`. A public deployment also needs HTTPS, a reverse proxy or host ingress, and a persistent private folder. Do not use temporary container storage for the database or uploaded files.

## Run locally in Docker

With Docker Desktop installed, run these commands from the project folder:

```bash
docker compose up --build
```

Open <http://localhost:8081>. Docker Compose keeps the database and uploaded reference files in the named `legal-drafter-data` volume. To stop the app, press Ctrl+C. To start it again, run `docker compose up`.

## Host settings to provide

- Build from this repository using the included `Dockerfile`.
- Give the service a persistent, writable disk mounted at `/data`.
- Ensure the mounted disk is writable by the container user (UID 10001).
- Let the host provide its port through the `PORT` environment variable.
- Set `LEGAL_DRAFTER_ADDRESS` to `0.0.0.0` (the Docker image already does this).
- Keep HTTPS enabled and restrict access to your intended demo users.

Creating the first owner account happens on the setup page the first time the service starts. Save that password safely. The demo usage counters reset when the process restarts; application data remains on the mounted persistent volume.
