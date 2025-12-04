# NestJS RAD Boilerplate 🚀

> **Production-ready NestJS boilerplate optimized for Rapid Application Development (RAD) and Mobile App backends**

Ship MVPs faster with a robust, scalable foundation built on industry best practices.

---

## 🎯 **Features**

### **Core Technologies**
- ⚡ **NestJS** - Progressive Node.js framework
- 🔷 **TypeScript** - Strict mode enabled
- 🗄️ **Prisma ORM** - Next-gen database toolkit
- 🐘 **PostgreSQL** - Reliable relational database
- 🔐 **JWT Authentication** - Access/Refresh token pattern
- 📚 **Swagger/OpenAPI** - Interactive API documentation
- 🐳 **Docker** - Containerized deployment

### **Security & Performance**
- 🛡️ **Helmet** - Security headers
- 🚦 **Rate Limiting** - Throttle protection
- ✅ **Input Validation** - class-validator & class-transformer
- 🔒 **Password Hashing** - bcrypt
- 🌐 **CORS** - Configurable cross-origin requests

### **Developer Experience**
- 📝 **TypeScript Strict Mode** - No `any` types
- 🎨 **ESLint & Prettier** - Code quality
- 🧪 **Jest** - Testing framework
- 📊 **Winston Logger** - Production logging
- 🔄 **Hot Reload** - Fast development

### **Architecture**
- 🏗️ **Modular Monolith** - Feature-based structure
- 🔌 **Global Guards** - JWT & Rate limiting
- 🎯 **Global Interceptors** - Response transformation
- 🚨 **Global Filters** - Exception handling
- 🎭 **Role-Based Access Control** - Admin, Moderator, User

---

## 📦 **Project Structure**

```
nestjs-rad-boilerplate/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Database seeding
├── src/
│   ├── auth/                  # Authentication module
│   │   ├── dto/               # Data Transfer Objects
│   │   ├── strategies/        # JWT strategies
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   └── auth.module.ts
│   ├── user/                  # User management module
│   │   ├── dto/
│   │   ├── user.controller.ts
│   │   ├── user.service.ts
│   │   └── user.module.ts
│   ├── common/                # Shared resources
│   │   ├── decorators/        # Custom decorators
│   │   ├── guards/            # Auth & role guards
│   │   ├── interceptors/      # Response transformers
│   │   ├── filters/           # Exception filters
│   │   ├── dto/               # Common DTOs
│   │   ├── services/          # Prisma service
│   │   └── common.module.ts
│   ├── config/                # Configuration
│   │   ├── configuration.ts
│   │   ├── validation.schema.ts
│   │   └── logger.config.ts
│   ├── app.module.ts          # Root module
│   └── main.ts                # Entry point
├── .env.example               # Environment variables template
├── docker-compose.yml         # Docker orchestration
├── Dockerfile                 # Production image
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🚀 **Quick Start**

### **Prerequisites**
- Node.js >= 18.x
- Docker & Docker Compose
- PostgreSQL (if not using Docker)

### **1. Clone & Install**

```bash
# Clone repository
git clone <your-repo-url>
cd nestjs-rad-boilerplate

# Install dependencies
npm install
```

### **2. Environment Setup**

```bash
# Copy environment template
cp .env.example .env

# Edit .env with your configuration
# IMPORTANT: Change JWT secrets in production!
```

### **3. Database Setup**

#### **Option A: Using Docker (Recommended)**

```bash
# Start PostgreSQL
docker-compose up -d postgres

# Run migrations
npm run prisma:migrate

# Seed database
npm run prisma:seed
```

#### **Option B: Local PostgreSQL**

```bash
# Update DATABASE_URL in .env
# Then run migrations
npm run prisma:migrate
npm run prisma:seed
```

### **4. Start Development Server**

```bash
# Development mode with hot reload
npm run start:dev

# Application runs on: http://localhost:3000/api/v1
# Swagger docs: http://localhost:3000/docs
```

---

## 🐳 **Docker Deployment**

### **Development**

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down
```

### **Production Build**

```bash
# Build production image
docker build -t nestjs-rad-app .

# Run production container
docker run -p 3000:3000 --env-file .env nestjs-rad-app
```

---

## 📚 **API Documentation**

### **Swagger UI**
Access interactive API docs at: `http://localhost:3000/docs`

### **Authentication Endpoints**

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/v1/auth/register` | Register new user | ❌ |
| POST | `/api/v1/auth/login` | Login user | ❌ |
| POST | `/api/v1/auth/refresh` | Refresh access token | ❌ |
| POST | `/api/v1/auth/logout` | Logout user | ✅ |
| GET | `/api/v1/auth/me` | Get current user | ✅ |

### **User Endpoints**

| Method | Endpoint | Description | Auth | Role |
|--------|----------|-------------|------|------|
| POST | `/api/v1/users` | Create user | ✅ | ADMIN |
| GET | `/api/v1/users` | List users | ✅ | ADMIN, MODERATOR |
| GET | `/api/v1/users/:id` | Get user by ID | ✅ | Any |
| PATCH | `/api/v1/users/:id` | Update user | ✅ | ADMIN |
| DELETE | `/api/v1/users/:id` | Deactivate user | ✅ | ADMIN |
| DELETE | `/api/v1/users/:id/permanent` | Delete permanently | ✅ | ADMIN |

---

## 🔐 **Authentication Flow**

### **1. Register**
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123!",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### **2. Login**
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123!"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "USER"
    }
  }
}
```

### **3. Use Access Token**
```bash
curl -X GET http://localhost:3000/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### **4. Refresh Token**
```bash
curl -X POST http://localhost:3000/api/v1/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "YOUR_REFRESH_TOKEN"
  }'
```

---

## 🧪 **Testing**

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

---

## 📊 **Database Management**

```bash
# Generate Prisma Client
npm run prisma:generate

# Create migration
npm run prisma:migrate

# Prisma Studio (GUI)
npm run prisma:studio

# Seed database
npm run prisma:seed

# Reset database
npm run prisma:reset
```

---

## 🛠️ **Scripts**

| Command | Description |
|---------|-------------|
| `npm run start` | Start production server |
| `npm run start:dev` | Start with hot reload |
| `npm run start:prod` | Start production build |
| `npm run build` | Build for production |
| `npm run lint` | Run ESLint |
| `npm run format` | Format with Prettier |
| `npm run test` | Run tests |

---

## 🔒 **Security Best Practices**

### **Environment Variables**
- ✅ Never commit `.env` to version control
- ✅ Use strong JWT secrets (min 32 characters)
- ✅ Rotate secrets regularly in production

### **Password Requirements**
- Minimum 8 characters
- At least 1 uppercase letter
- At least 1 lowercase letter
- At least 1 number
- At least 1 special character

### **Rate Limiting**
Default: 10 requests per 60 seconds
Configure in `.env`: `THROTTLE_TTL` & `THROTTLE_LIMIT`

---

## 🏗️ **Architecture Decisions**

### **Modular Monolith**
- Feature-based modules (Auth, User, Common)
- Easy to split into microservices later
- Simplified development for MVPs

### **Convention Over Configuration**
- Sensible defaults out of the box
- Minimal setup required
- Focus on business logic

### **Global Guards & Interceptors**
- JWT auth applied globally (use `@Public()` to opt-out)
- Consistent response format
- Centralized error handling

### **Role-Based Access Control**
```typescript
// Protect routes by role
@Roles(Role.ADMIN)
@Get('admin-only')
adminOnlyRoute() { ... }
```

---

## 📈 **Scalability**

### **Horizontal Scaling**
- Stateless authentication (JWT)
- Ready for load balancing
- Database connection pooling

### **Performance**
- Compression middleware
- Response caching (add Redis)
- Efficient Prisma queries

### **Monitoring** (Add these)
- Winston logger with daily rotation
- Add APM (New Relic, DataDog)
- Health check endpoints

---

## 🔄 **Roadmap**

### **Planned Features**
- [ ] Email verification
- [ ] Password reset flow
- [ ] Social authentication (Google, GitHub)
- [ ] File upload (S3/MinIO)
- [ ] Real-time with WebSockets
- [ ] Redis caching
- [ ] Background jobs (Bull)
- [ ] Notification system
- [ ] Admin dashboard

---

## 🤝 **Contributing**

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

---

## 📄 **License**

MIT License - feel free to use this for your projects!

---

## 💡 **Tips for Rapid Development**

### **Quick Module Generation**
```bash
# Generate new module with controller & service
nest g resource feature-name

# Follow the pattern from Auth/User modules
```

### **Database Changes**
```bash
# 1. Update schema.prisma
# 2. Create migration
npm run prisma:migrate
# 3. Prisma Client auto-updates
```

### **Add New Endpoints**
1. Create DTOs in `dto/` folder
2. Add methods to service
3. Add routes to controller
4. Add Swagger decorators

### **Global Configuration**
All routes protected by default. To make public:
```typescript
@Public()
@Get('public-endpoint')
```

---

## 🆘 **Troubleshooting**

### **Database Connection Issues**
```bash
# Check PostgreSQL is running
docker-compose ps

# View database logs
docker-compose logs postgres
```

### **Migration Errors**
```bash
# Reset database (DEV ONLY!)
npm run prisma:reset

# Force sync schema
npx prisma db push
```

### **Port Already in Use**
```bash
# Change PORT in .env
PORT=3001
```

---

## 📞 **Support**

- 📧 Email: your-email@example.com
- 🐛 Issues: [GitHub Issues](your-repo-url/issues)
- 💬 Discussions: [GitHub Discussions](your-repo-url/discussions)

---

## 🎓 **Learning Resources**

- [NestJS Documentation](https://docs.nestjs.com)
- [Prisma Documentation](https://www.prisma.io/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)

---

## ⭐ **Show Your Support**

Give a ⭐️ if this project helped you ship faster!

---

**Built with ❤️ for developers who value speed and quality**

