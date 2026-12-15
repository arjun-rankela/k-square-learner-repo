# Docker Session Notes - Day 1

**Topic:** Docker basics, writing a better Dockerfile, and pushing an image to Docker Hub
**Practical app:** ClaimDesk (insurance claims management app using FastAPI and PostgreSQL)

---

## Contents

1. [What is Docker?](#1-what-is-docker)
2. [Core Concepts](#2-core-concepts)
3. [Docker Workflow](#3-docker-workflow)
4. [Commands](#4-commands)
5. [Dockerfile Instructions](#5-dockerfile-instructions)
6. [Practical: Build and Push the ClaimDesk Image](#6-practical-build-and-push-the-claimdesk-image)
7. [Quick Revision](#7-quick-revision)

---

## 1. What is Docker?

Docker is a platform that packs an application and everything it needs into a **container**, so it runs the same way on different machines.

For example, a Python app needs Python and some libraries. With Docker we pack them together, so another machine doesn't need them installed separately. It only needs Docker.

---

## 2. Core Concepts

| Concept | Meaning |
|---|---|
| Dockerfile | A file with the instructions to build an image |
| Docker Image | The packaged app with its code and dependencies |
| Docker Container | A running instance of an image |
| Docker Hub | Online registry to store and share images |
| Base Image | A ready-made image we start from |
| Layer | A reusable part of an image |
| Tag | A label to identify an image version |
| Build Context | The files Docker can access during the build |
| `.dockerignore` | Lists files to leave out of the build context |

---

## 3. Docker Workflow

```text
Source Code
    ↓
Dockerfile
    ↓  docker build
Docker Image  ──  docker run  →  Container
    ↓  docker tag
Tagged Image
    ↓  docker push
Docker Hub
```

---

## 4. Commands

### Docker commands

| Command | Purpose |
|---|---|
| `docker build` | Build an image |
| `docker images` | List images |
| `docker run` | Run a container |
| `docker ps` | List running containers |
| `docker login` | Log in to Docker Hub |
| `docker tag` | Give an image another name/tag |
| `docker push` | Upload an image |
| `docker pull` | Download an image |

### VI editor commands

| Command | Purpose |
|---|---|
| `vi filename` | Open or create a file |
| `i` | Start typing (insert mode) |
| `Esc` | Leave insert mode |
| `ggdG` | Delete the whole file content (after `Esc`) |
| `:wq` | Save and exit |
| `:q!` | Exit without saving |

---

## 5. Dockerfile Instructions

| Instruction | Purpose |
|---|---|
| `FROM` | Sets the base image |
| `WORKDIR` | Sets the working directory |
| `COPY` | Copies files into the image |
| `RUN` | Runs commands while building |
| `ENV` | Sets environment variables |
| `USER` | Sets which user runs the app |
| `EXPOSE` | Documents the port (does not publish it) |
| `HEALTHCHECK` | Checks if the app is working |
| `STOPSIGNAL` | Signal sent to stop the container |
| `CMD` | Default command when the container starts |

---

## 6. Practical: Build and Push the ClaimDesk Image

All steps are done in an **AWS EC2 Ubuntu terminal** with Docker already installed.

### Step 1: Clone the repository

```bash
git clone https://github.com/ayushrajsd/k-square-learner-repo.git
cd k-square-learner-repo
git switch -c day-01-docker day-01-start
cd claims-app
```

This downloads the project and creates our working branch from the Day 1 starting point.

### Step 2: Check the original Dockerfile

```bash
cat Dockerfile
```

```dockerfile
FROM python:3.12

WORKDIR /app

COPY . .

RUN pip install -r requirements.txt

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

**Problems in this file:**

- Uses a large base image
- Copies unnecessary files
- Runs as root
- Poor layer caching
- No health check
- Single-stage build

Build it once so we have something to compare with:

```bash
docker build -t claimdesk:before .
docker images
```

`-t` gives the image a name and tag. The `.` means the current folder is the build context. Note down the image size.

### Step 3: Write the optimized Dockerfile

```bash
vi Dockerfile
```

Press `Esc`, type `ggdG` to clear the file, press `i` and paste this:

```dockerfile
# syntax=docker/dockerfile:1

# Stage 1: Build dependencies
FROM python:3.12-slim AS builder

WORKDIR /build

ENV PIP_DISABLE_PIP_VERSION_CHECK=1 \
    PIP_NO_CACHE_DIR=1

COPY requirements.txt .

RUN pip install --no-cache-dir \
    --no-compile \
    --prefix=/install \
    -r requirements.txt

# Stage 2: Production runtime
FROM python:3.12-slim AS runtime

WORKDIR /app

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONFAULTHANDLER=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

# Create a restricted non-root user
RUN groupadd --system --gid 10001 appgroup && \
    useradd --system --uid 10001 --gid 10001 \
    --no-create-home --shell /usr/sbin/nologin appuser

# Copy only installed dependencies
COPY --from=builder /install /usr/local

# Validate dependencies
RUN pip check

# Copy only required application files
COPY app ./app
COPY scripts ./scripts

# Run with restricted privileges
USER 10001:10001

EXPOSE 8000

# Monitor application health
HEALTHCHECK --interval=30s --timeout=3s \
    --start-period=15s --retries=3 \
    CMD ["python", "-c", "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/health', timeout=2).close()"]

# Graceful container shutdown
STOPSIGNAL SIGTERM

# Start application
CMD ["uvicorn", "app.main:app", \
     "--host", "0.0.0.0", \
     "--port", "8000", \
     "--no-server-header", \
     "--timeout-keep-alive", "5", \
     "--timeout-graceful-shutdown", "30"]
```

Press `Esc`, type `:wq` and press `Enter`.

### What changed and why

#### Slim base image
`python:3.12-slim` has fewer packages than `python:3.12`, so the image is smaller.

#### Multi-stage build

| Stage | What it does |
|---|---|
| `builder` | Installs the dependencies into `/install` |
| `runtime` | Copies only those installed packages and our app code |

Only the last stage becomes the final image. Anything else left in the builder stage is thrown away.

#### Layer caching
`requirements.txt` is copied and installed **before** the app code. If only the code changes, Docker reuses the dependency layer and doesn't install everything again.

```text
Before:  copy all code → install dependencies   (any code change reinstalls)
After:   copy requirements → install → copy code (reinstalls only if requirements change)
```

#### Environment variables

| Variable | Use |
|---|---|
| `PYTHONUNBUFFERED=1` | Logs show up immediately |
| `PYTHONDONTWRITEBYTECODE=1` | Python doesn't write `.pyc` files |
| `PYTHONFAULTHANDLER=1` | Prints a traceback if Python crashes badly |
| `PIP_NO_CACHE_DIR=1` | pip doesn't keep download cache |
| `PIP_DISABLE_PIP_VERSION_CHECK=1` | Stops the "new pip version" check |

`--no-compile` also stops pip from creating `.pyc` files while installing, which saves some space.

#### Dependency check
`pip check` verifies that installed packages have compatible dependencies. If something is broken, the build fails.

#### Non-root user
We create a group and user with ID `10001`, with no home folder and no login shell. The app runs as this user instead of root, so it has limited permissions if something goes wrong.

#### Health check
Docker calls the `/health` endpoint to see if the app is responding.

| Option | Meaning |
|---|---|
| `--interval=30s` | Check every 30 seconds |
| `--timeout=3s` | A check fails if it takes more than 3 seconds |
| `--start-period=15s` | Startup time where failures are not counted |
| `--retries=3` | Marked unhealthy after 3 failures in a row |

Docker only marks the container as unhealthy. It does not restart it by itself.

#### Graceful shutdown
`SIGTERM` asks the app to stop properly (it is also Docker's default). Uvicorn gets up to 30 seconds to finish running requests.

`docker stop` waits only 10 seconds by default before force killing, so to give the full time use:

```bash
docker stop -t 35 <container_name>
```

#### Other Uvicorn options

- `--host 0.0.0.0` : accept connections from outside the container
- `--port 8000` : run on port 8000
- `--no-server-header` : don't reveal the server name in responses
- `--timeout-keep-alive 5` : close idle connections after 5 seconds

#### Selective copying
Only `app` and `scripts` are copied, not the whole project.

### Step 4: Create `.dockerignore`

```bash
vi .dockerignore
```

Press `i` and paste:

```gitignore
# Git files
.git
.gitignore
.github/

# Python cache files
**/__pycache__/
**/*.pyc
.pytest_cache/

# Virtual environments
.venv/
venv/
env/

# Sensitive files
.env
.env.*

# Unnecessary files
*.log
README.md
tests/
docs/
```

Press `Esc`, type `:wq` and press `Enter`.

This keeps unwanted and sensitive files out of the build context, so the build is faster and safer.

> Tip: if the project folder has key files, also add `*.pem` and `*.key`.

### Step 5: Build the optimized image

```bash
docker build -t claimdesk:day1 .
docker images
```

| Image | Description | Size |
|---|---|---|
| `claimdesk:before` | Original |  |
| `claimdesk:day1` | Optimized |  |

The optimized image should be smaller.

### Step 6: Verify the non-root user

```bash
docker run --rm claimdesk:day1 whoami
```

Expected output:

```text
appuser
```

`--rm` removes the temporary container after it finishes.

### Step 7: Log in to Docker Hub

```bash
docker login -u venkataarjun
```

Enter the password or access token (a token is safer). This connects the EC2 machine to my Docker Hub account.

### Step 8: Tag the image

```bash
docker tag claimdesk:day1 venkataarjun/claimdesk:day1
```

Format: `username/repository:tag`

| Part | Value |
|---|---|
| Username | `venkataarjun` |
| Repository | `claimdesk` |
| Tag | `day1` |

Tagging does not rebuild the image. It just gives the same image another name.

### Step 9: Push the image

```bash
docker push venkataarjun/claimdesk:day1
```

This uploads the image from EC2 to Docker Hub.

### Step 10: Check on Docker Hub

Open <https://hub.docker.com/r/venkataarjun/claimdesk/tags> and confirm that the `day1` tag is there.

---

## 7. Quick Revision

| Step | Action | Command |
|---|---|---|
| 1 | Clone the repo | `git clone` |
| 2 | Build original image | `docker build -t claimdesk:before .` |
| 3 | Improve Dockerfile | `vi Dockerfile` |
| 4 | Add ignore file | `vi .dockerignore` |
| 5 | Build optimized image | `docker build -t claimdesk:day1 .` |
| 6 | Verify | `docker images`, `whoami` |
| 7 | Log in | `docker login` |
| 8 | Tag | `docker tag` |
| 9 | Push | `docker push` |
| 10 | Confirm | Docker Hub tags page |

**In short:** we used an EC2 server to build the ClaimDesk image, improved the Dockerfile (slim image, multi-stage build, caching, non-root user, health check), then tagged the image and pushed it to Docker Hub.
