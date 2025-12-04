# Makefile for NestJS RAD Boilerplate
# Convenient commands for common tasks

.PHONY: help install setup dev build start test clean docker-up docker-down migrate seed

# Default target
help:
	@echo "🚀 NestJS RAD Boilerplate - Available Commands"
	@echo ""
	@echo "Setup:"
	@echo "  make install    - Install dependencies"
	@echo "  make setup      - Complete setup (install + env + db + migrate + seed)"
	@echo ""
	@echo "Development:"
	@echo "  make dev        - Start development server"
	@echo "  make build      - Build for production"
	@echo "  make start      - Start production server"
	@echo ""
	@echo "Database:"
	@echo "  make migrate    - Run database migrations"
	@echo "  make seed       - Seed database with test data"
	@echo "  make studio     - Open Prisma Studio"
	@echo "  make db-reset   - Reset database (⚠️  destructive)"
	@echo ""
	@echo "Docker:"
	@echo "  make docker-up  - Start all services"
	@echo "  make docker-down - Stop all services"
	@echo "  make docker-logs - View logs"
	@echo ""
	@echo "Testing:"
	@echo "  make test       - Run unit tests"
	@echo "  make test-e2e   - Run e2e tests"
	@echo "  make test-cov   - Run tests with coverage"
	@echo ""
	@echo "Maintenance:"
	@echo "  make lint       - Run linter"
	@echo "  make format     - Format code"
	@echo "  make clean      - Clean build artifacts"

# Installation
install:
	@echo "📦 Installing dependencies..."
	npm install

# Complete setup
setup: install
	@echo "⚙️  Setting up environment..."
	@if [ ! -f .env ]; then \
		cp .env.example .env; \
		echo "✅ Created .env file"; \
	else \
		echo "⚠️  .env file already exists"; \
	fi
	@echo "🐳 Starting database..."
	docker-compose up -d postgres
	@echo "⏳ Waiting for database to be ready..."
	sleep 5
	@echo "🔧 Generating Prisma client..."
	npm run prisma:generate
	@echo "🗄️  Running migrations..."
	npm run prisma:migrate
	@echo "🌱 Seeding database..."
	npm run prisma:seed
	@echo "✅ Setup complete! Run 'make dev' to start development server."

# Development
dev:
	@echo "🚀 Starting development server..."
	npm run start:dev

build:
	@echo "🔨 Building application..."
	npm run build

start:
	@echo "▶️  Starting production server..."
	npm run start:prod

# Database
migrate:
	@echo "🗄️  Running migrations..."
	npm run prisma:migrate

seed:
	@echo "🌱 Seeding database..."
	npm run prisma:seed

studio:
	@echo "📊 Opening Prisma Studio..."
	npm run prisma:studio

db-reset:
	@echo "⚠️  WARNING: This will delete all data!"
	@read -p "Are you sure? [y/N] " -n 1 -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		npm run prisma:reset; \
	fi

# Docker
docker-up:
	@echo "🐳 Starting Docker services..."
	docker-compose up -d
	@echo "✅ Services started"
	@echo "📝 Application: http://localhost:3000/api/v1"
	@echo "📚 Swagger: http://localhost:3000/docs"

docker-down:
	@echo "🛑 Stopping Docker services..."
	docker-compose down

docker-logs:
	@echo "📋 Viewing logs..."
	docker-compose logs -f

docker-build:
	@echo "🔨 Building Docker image..."
	docker-compose build

# Testing
test:
	@echo "🧪 Running unit tests..."
	npm run test

test-e2e:
	@echo "🧪 Running e2e tests..."
	npm run test:e2e

test-cov:
	@echo "📊 Running tests with coverage..."
	npm run test:cov

# Maintenance
lint:
	@echo "🔍 Running linter..."
	npm run lint

format:
	@echo "✨ Formatting code..."
	npm run format

clean:
	@echo "🧹 Cleaning build artifacts..."
	rm -rf dist node_modules coverage .next
	@echo "✅ Clean complete"

# Quick commands
.PHONY: quick-start fresh-start
quick-start: docker-up
	@echo "⏳ Waiting for services..."
	sleep 5
	make migrate
	make seed
	make dev

fresh-start: clean
	make setup
	make dev

