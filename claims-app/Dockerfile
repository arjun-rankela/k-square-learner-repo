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