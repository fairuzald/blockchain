# Ticketing System Backend

A blockchain-based ticketing system backend built with Hono, Drizzle ORM, and TypeScript following best practices.

## 🚀 Quick Start

### Prerequisites

- [Bun](https://bun.sh/) v1.1+
- [Docker](https://www.docker.com/) & Docker Compose
- [PostgreSQL](https://www.postgresql.org/) 16+

### Development Setup

1. **Clone and Install Dependencies**

```bash
cd backend
bun install
```

2. **Environment Setup**

```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Start Database with Docker**

```bash
# From project root
docker compose up -d postgres
```

4. **Run Database Migrations**

```bash
bun run db:push
```

5. **Start Development Server**

```bash
bun run dev
```

The API will be available at:

- **API**: `http://localhost:3000`
- **Swagger UI**: `http://localhost:3000/api/v1/swagger`
- **OpenAPI Spec**: `http://localhost:3000/api/v1/doc`

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/              # Environment & app configuration
│   │   └── env.ts           # Type-safe env access with validation
│   │
│   ├── core/                # Core abstractions
│   │   ├── response.ts      # Standardized API response types & builders
│   │   ├── errors.ts        # AppError class with HTTP status mapping
│   │   ├── repository.ts    # Base repository interface & abstract class
│   │   └── service.ts       # Base service interface & abstract class
│   │
│   ├── db/                  # Database layer
│   │   ├── index.ts         # Drizzle ORM connection pool
│   │   └── schema/          # Drizzle ORM schema definitions
│   │
│   ├── lib/                 # Shared utilities
│   │   ├── jwt.ts           # JWT generation & verification (jose)
│   │   └── crypto.ts        # Wallet/signature utilities (ethers)
│   │
│   ├── middleware/          # Hono middleware
│   │   ├── auth.middleware.ts    # JWT auth, role-based access
│   │   └── error.middleware.ts   # Global error handler
│   │
│   ├── modules/             # Feature modules (following same structure)
│   │   ├── auth/            # Authentication module
│   │   │   ├── controller/  # Route handlers
│   │   │   ├── entity/      # Schemas (DTOs/DAOs) with OpenAPI
│   │   │   ├── repo/        # Data access layer
│   │   │   ├── service/     # Business logic
│   │   │   └── index.ts     # Module exports
│   │   └── users/           # Users module (same structure)
│   │
│   └── index.ts             # Main app entry (OpenAPIHono)
│
├── drizzle.config.ts        # Drizzle Kit configuration
├── tsconfig.json            # TypeScript configuration
└── package.json             # Dependencies
```

## 🏗️ Architecture

### Module Structure (OOP Pattern)

Each module follows the same structure:

- **`controller/`**: Route handlers using `OpenAPIHono` for automatic documentation
- **`entity/`**: Zod schemas with `.openapi()` decorators for DTOs/DAOs
- **`repo/`**: Data access layer (database/storage operations)
- **`service/`**: Business logic

### Using `@hono/zod-openapi`

All schemas are defined with OpenAPI metadata:

```typescript
import { z } from '@hono/zod-openapi';

const UserSchema = z
  .object({
    id: z.string().openapi({ example: '0x123...' }),
    name: z.string().openapi({ example: 'John Doe' }),
  })
  .openapi('User');
```

Routes are created with full OpenAPI documentation:

```typescript
import { createRoute, OpenAPIHono } from '@hono/zod-openapi';

const route = createRoute({
  method: 'get',
  path: '/users/{id}',
  request: { params: ParamsSchema },
  responses: {
    200: { content: { 'application/json': { schema: UserSchema } } },
  },
});

const app = new OpenAPIHono();
app.openapi(route, c => {
  const { id } = c.req.valid('param');
  return c.json({ id, name: 'John' });
});
```

### API Response Format

**Success Response:**

```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... },
  "meta": { ... }
}
```

**Error Response:**

```json
{
  "success": false,
  "message": "Error message",
  "errors": [{ "field": "fieldName", "message": "Field-specific error" }]
}
```

## 📚 API Endpoints

### Authentication (`/api/v1/auth`)

| Method | Endpoint        | Description                      |
| ------ | --------------- | -------------------------------- |
| POST   | `/nonce`        | Request authentication nonce     |
| POST   | `/verify`       | Verify wallet signature & login  |
| POST   | `/refresh`      | Refresh access token             |
| POST   | `/logout`       | Logout (requires auth)           |
| GET    | `/verify-token` | Check token validity             |
| GET    | `/me`           | Get current user (requires auth) |

### Health Checks

| Method | Endpoint        | Description       |
| ------ | --------------- | ----------------- |
| GET    | `/health`       | Full health check |
| GET    | `/health/ready` | Readiness probe   |
| GET    | `/health/live`  | Liveness probe    |

## 🔧 Available Scripts

| Script              | Description             |
| ------------------- | ----------------------- |
| `bun run dev`       | Start with hot reload   |
| `bun run start`     | Start production server |
| `bun run db:push`   | Push schema to database |
| `bun run db:studio` | Open Drizzle Studio     |
| `bun run typecheck` | TypeScript checking     |

## 📦 Tech Stack

- **Runtime**: [Bun](https://bun.sh/)
- **Framework**: [Hono](https://hono.dev/) with [Zod OpenAPI](https://github.com/honojs/middleware/tree/main/packages/zod-openapi)
- **Database**: PostgreSQL with [Drizzle ORM](https://orm.drizzle.team/)
- **Auth**: JWT with [jose](https://github.com/panva/jose)
- **Crypto**: [ethers.js](https://ethers.org/) for wallet verification
- **Documentation**: Swagger UI via `@hono/swagger-ui`

## 📝 License

MIT
