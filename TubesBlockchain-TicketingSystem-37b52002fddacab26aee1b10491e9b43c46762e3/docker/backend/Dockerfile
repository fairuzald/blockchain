# Stage 1: Dependencies
FROM oven/bun:1.1 AS deps

WORKDIR /app

# Copy package files
COPY package.json bun.lockb* ./

# Install dependencies
RUN bun install --frozen-lockfile

# Stage 2: Development
FROM oven/bun:1.1 AS development

WORKDIR /app

# Install postgresql-client for database health check
RUN apt-get update && apt-get install -y postgresql-client && rm -rf /var/lib/apt/lists/*

# Copy dependencies from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Copy source code
COPY . .

# Make entrypoint script executable
RUN chmod +x /app/docker-entrypoint.sh

# Expose port
EXPOSE 3001

# Start with entrypoint script that runs migrations first
ENTRYPOINT ["/app/docker-entrypoint.sh"]
