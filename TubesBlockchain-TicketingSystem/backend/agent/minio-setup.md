# MinIO Service for File Storage

Add this to your `docker-compose.yml` to enable file uploads:

```yaml
services:
  # ... existing services ...

  minio:
    image: minio/minio:latest
    container_name: ticketing-minio
    ports:
      - '9000:9000' # API
      - '9001:9001' # Console UI
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin
    command: server /data --console-address ":9001"
    volumes:
      - minio_data:/data
    networks:
      - ticketing-network
    healthcheck:
      test: ['CMD', 'curl', '-f', 'http://localhost:9000/minio/health/live']
      interval: 30s
      timeout: 20s
      retries: 3

volumes:
  minio_data:
    driver: local
```

## Access MinIO:

- **API**: http://localhost:9000
- **Console UI**: http://localhost:9001
- **Credentials**: minioadmin / minioadmin

## Backend Configuration:

The backend `.env` file already has the correct configuration:

```env
MINIO_ENDPOINT=minio  # Use 'minio' for Docker, 'localhost' for local dev
MINIO_PORT=9000
MINIO_USE_SSL=false
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=ticketing-uploads
MINIO_PUBLIC_URL=http://localhost:9000
```

**Note**: The bucket will be created automatically on first use.

## Start MinIO:

```bash
docker-compose up -d minio
```

## Optional: Run without MinIO

If you don't want to use file uploads yet, the app will still run. The MinIO error is non-fatal - it only logs a warning during startup.
