# 🚀 TixChain Backend - Docker Setup

## Quick Start

```bash
cd docker
docker compose up
```

That's it! Everything runs with **hot reload** enabled.

---

## 🌐 What's Running?

| Service       | URL                        | Credentials             |
| ------------- | -------------------------- | ----------------------- |
| Backend API   | http://localhost:3001      | -                       |
| API Docs      | http://localhost:3001/docs | -                       |
| PostgreSQL    | localhost:5437             | postgres / postgres     |
| MinIO Console | http://localhost:9001      | minioadmin / minioadmin |
| MinIO API     | http://localhost:9000      | -                       |
| Dozzle (Logs) | http://localhost:8888      | -                       |

---

## 🔥 Hot Reload

Edit any file in `backend/src/` and the backend **automatically restarts**!

```
backend/src/
  ├── index.ts          ← Edit this
  ├── routes/           ← Changes auto-reload
  └── services/         ← No manual restart needed
```

---

## 📋 Common Commands

### Start everything

```bash
docker compose up
```

### Start in background

```bash
docker compose up -d
```

### Stop everything

```bash
docker compose down
```

### View logs (all services)

```bash
docker compose logs -f
```

### View logs (specific service)

```bash
docker compose logs -f backend
docker compose logs -f postgres
docker compose logs -f minio
```

### Rebuild backend (after package.json changes)

```bash
docker compose up --build backend
```

### Run database migrations

```bash
docker compose exec backend bun run db:migrate
```

### Access PostgreSQL

```bash
docker compose exec postgres psql -U postgres -d ticketing_db
```

### Access backend shell

```bash
docker compose exec backend sh
```

### Restart specific service

```bash
docker compose restart backend
docker compose restart postgres
```

---

## 🔍 Log Viewer

Dozzle is included by default for a nice web UI to view logs.

Access at: http://localhost:8888

---

## 🧪 Test Your Setup

```bash
# Health check
curl http://localhost:3001/health

# Test artist verification
curl "http://localhost:3001/api/oracle/verify-artist?artist=Coldplay"
```

---

## 🛑 Clean Reset

Remove everything (containers, volumes, networks):

```bash
docker compose down -v
```

Then start fresh:

```bash
docker compose up
```

---

## 🐛 Troubleshooting

### Port already in use

Edit `docker-compose.yml`:

```yaml
ports:
  - '3002:3001' # Change port
```

### Backend not reloading

```bash
docker compose restart backend
```

### Database connection error

```bash
docker compose logs postgres
docker compose restart postgres
```

### Rebuild everything

```bash
docker compose up --build
```

---

## 🔑 Your Oracle Address

**Save this for smart contract deployment:**

```
0xA00aE3f32D910B5411e941e5fc626A371448eB5F
```

---

**That's all you need! Just `docker compose up` and start coding! 🚀**
