# Makefile for Ticketing System

# Colors
GREEN=\033[0;32m
NC=\033[0m # No Color

.PHONY: help up down restart logs build install dev db-shell clean

help:
	@echo "Ticketing System Management"
	@echo "Usage: make [target]"
	@echo ""
	@echo "Targets:"
	@echo "  setup         Setup environment files (.env from .env.example)"
	@echo "  up            Start all services (DB, Backend, Minio, Dozzle)"
	@echo "  down          Stop all services"
	@echo "  restart       Restart all services"
	@echo "  logs          Follow logs from all services"
	@echo "  build         Rebuild containers"
	@echo "  install       Install dependencies for backend"
	@echo "  dev           Start backend in development mode (local)"
	@echo "  db-shell      Connect to the PostgreSQL database"
	@echo "  clean         Remove containers, networks, and volumes (Use with caution)"

setup:
	@echo "${GREEN}Setting up environment files...${NC}"
	@if [ ! -f backend/.env ]; then \
		echo "Creating backend/.env from .env.example..."; \
		cp backend/.env.example backend/.env; \
		echo "${GREEN}backend/.env created!${NC}"; \
	else \
		echo "backend/.env already exists, skipping..."; \
	fi
	@echo "${GREEN}Setup complete!${NC}"

up: setup
	@echo "${GREEN}Starting all services (Development)...${NC}"
	docker compose up -d
	@echo "${GREEN}Dev environment operational!${NC}"

prod:
	@echo "${GREEN}Starting all services (Production)...${NC}"
	docker compose -f docker-compose.prod.yml up -d
	@echo "${GREEN}Production environment operational!${NC}"

down:
	@echo "${GREEN}Stopping all services (Development)...${NC}"
	docker compose down

prod-down:
	@echo "${GREEN}Stopping all services (Production)...${NC}"
	docker compose -f docker-compose.prod.yml down

restart: down up

logs:
	docker compose logs -f

logs-prod:
	docker compose -f docker-compose.prod.yml logs -f

build:
	@echo "${GREEN}Building services...${NC}"
	docker compose build

build-prod:
	@echo "${GREEN}Building production services...${NC}"
	docker compose -f docker-compose.prod.yml build

install:
	@echo "${GREEN}Installing backend dependencies...${NC}"
	cd backend && bun install

install-all:
	@echo "${GREEN}Installing all dependencies...${NC}"
	cd backend && bun install
	cd frontend && bun install
	cd smart-contract && bun install

dev:
	@echo "${GREEN}Starting backend in dev mode...${NC}"
	cd backend && bun run dev

db-shell:
	@echo "${GREEN}Connecting to database...${NC}"
	docker exec -it ticketing-postgres psql -U postgres -d ticketing_db

clean:
	@echo "${GREEN}Cleaning up Dev (this project only)...${NC}"
	docker compose down -v --remove-orphans
	@echo "${GREEN}Removing project images...${NC}"
	docker compose rm -f
	@echo "${GREEN}Cleanup complete!${NC}"

clean-prod:
	@echo "${GREEN}Cleaning up Prod (this project only)...${NC}"
	docker compose -f docker-compose.prod.yml down -v --remove-orphans
	@echo "${GREEN}Removing project images...${NC}"
	docker compose -f docker-compose.prod.yml rm -f
	@echo "${GREEN}Cleanup complete!${NC}"

clean-all:
	@echo "${GREEN}WARNING: Deep cleaning this project (including images)...${NC}"
	docker compose down -v --remove-orphans --rmi all
	@echo "${GREEN}Deep cleanup complete!${NC}"
