# 🚀 Quick Setup Guide

## Prerequisites Checklist
- [ ] Node.js 18+ installed
- [ ] Docker installed (optional but recommended)
- [ ] Git installed

## Setup Steps (5 minutes)

### 1️⃣ Install Dependencies
```bash
npm install
```

### 2️⃣ Environment Configuration
```bash
# Copy environment template
cp .env.example .env

# ⚠️ IMPORTANT: Edit .env and change JWT secrets!
# Generate secrets with: openssl rand -base64 32
```

### 3️⃣ Database Setup

**Option A: Docker (Recommended)**
```bash
# Start PostgreSQL
docker-compose up -d postgres

# Wait 5 seconds for database to initialize
sleep 5

# Run migrations
npm run prisma:migrate

# Seed database with test users
npm run prisma:seed
```

**Option B: Local PostgreSQL**
```bash
# Update DATABASE_URL in .env with your local PostgreSQL connection
# Then run:
npm run prisma:migrate
npm run prisma:seed
```

### 4️⃣ Start Development Server
```bash
npm run start:dev
```

## 🎉 You're Ready!

- **API**: http://localhost:3000/api/v1
- **Swagger Docs**: http://localhost:3000/docs

## Test Accounts

After seeding, you can login with:

**Admin Account:**
- Email: `admin@example.com`
- Password: `Admin123!`

**User Account:**
- Email: `user@example.com`
- Password: `User123!`

## First API Call

```bash
# Register a new user
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!",
    "firstName": "Test",
    "lastName": "User"
  }'
```

## Common Issues

### "Port 3000 already in use"
Change `PORT=3001` in `.env`

### "Database connection failed"
Ensure PostgreSQL is running:
```bash
docker-compose ps
# or check local PostgreSQL service
```

### "Prisma Client not found"
```bash
npm run prisma:generate
```

## Next Steps

1. Explore Swagger documentation at `/docs`
2. Review the code structure in `src/`
3. Check out `README.md` for full documentation
4. Start building your features!

## Need Help?

- Check the main [README.md](./README.md)
- Review NestJS docs: https://docs.nestjs.com
- Open an issue on GitHub

