# NestJS RAD Boilerplate - Social Auth Edition 🚀

> **Production-ready NestJS boilerplate with Google & Apple Sign-In for React Native mobile apps**

Ship MVPs faster with passwordless authentication powered by social login.

---

## 🎯 **What's This?**

A **complete backend system** for React Native mobile apps with:
- ✅ **Google Sign-In** integration
- ✅ **Apple Sign-In** integration  
- ✅ **JWT session management** (access/refresh tokens)
- ✅ **Find-or-Create** user pattern
- ✅ **Token verification** with Google/Apple servers
- ✅ **Production-ready** with Docker, PostgreSQL, Prisma
- ✅ **Fully documented** with Swagger

**No email/password required!** Users sign in with their existing Google or Apple accounts.

---

## ⚡ **Quick Start**

### **1. Clone & Install**

```bash
git clone <your-repo>
cd nestjs-rad-boilerplate
npm install
```

### **2. Configure Environment**

```bash
cp .env.example .env
```

Edit `.env`:
```bash
# Get Google Client ID from Google Cloud Console
GOOGLE_CLIENT_ID=123456789-abcdefgh.apps.googleusercontent.com

# Your React Native app's Bundle ID
APPLE_CLIENT_ID=com.yourcompany.yourapp

# Generate secure secrets: openssl rand -base64 32
JWT_ACCESS_SECRET=your-super-secret-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key

# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/nestjs_rad?schema=public"
```

### **3. Start Database & Run Migrations**

```bash
# Start PostgreSQL
docker-compose up -d postgres

# Run migrations
npm run prisma:migrate

# Seed test users (optional)
npm run prisma:seed
```

### **4. Start Development Server**

```bash
npm run start:dev
```

**Your API is live at:**
- 🌐 **API:** http://localhost:3000/api/v1
- 📚 **Swagger:** http://localhost:3000/docs
- 🏥 **Health:** http://localhost:3000/health

---

## 🔐 **Authentication Flow**

```mermaid
sequenceDiagram
    participant App as React Native App
    participant Provider as Google/Apple
    participant Backend as NestJS Backend
    participant DB as PostgreSQL
    
    App->>Provider: 1. User taps "Sign in with Google/Apple"
    Provider->>App: 2. Returns ID/Identity Token
    App->>Backend: 3. POST /auth/google or /auth/apple with token
    Backend->>Provider: 4. Verify token signature
    Provider->>Backend: 5. Token valid + user info
    Backend->>DB: 6. Find or Create user
    Backend->>App: 7. Return Access + Refresh JWT tokens
```

### **Key Points:**
- **Mobile app** handles social sign-in UI (Google/Apple SDKs)
- **Backend** verifies tokens with provider servers
- **Backend** issues its own JWT tokens for app sessions
- **No passwords stored** - fully passwordless

---

## 📡 **API Endpoints**

### **🔓 Public Endpoints (No Auth)**

#### **Google Sign-In**
```bash
POST /api/v1/auth/google
Content-Type: application/json

{
  "idToken": "eyJhbGciOiJSUzI1NiIsImtpZCI6..."
}

# Response:
{
  "accessToken": "...",
  "refreshToken": "...",
  "user": {
    "id": "uuid",
    "email": "user@gmail.com",
    "socialProvider": "GOOGLE",
    "firstName": "John",
    "lastName": "Doe",
    "profilePicture": "https://...",
    "role": "USER",
    "isNewUser": false
  }
}
```

#### **Apple Sign-In**
```bash
POST /api/v1/auth/apple
Content-Type: application/json

{
  "identityToken": "eyJraWQiOiJlWGF1bm1MIiwiYWxnIjoiUlMyNTYifQ...",
  "user": {  # Only on FIRST login
    "firstName": "John",
    "lastName": "Doe"
  }
}

# Response: Same as Google
```

⚠️ **Apple Special Case:** User name is only sent on the **very first login**. Make sure to capture it!

#### **Refresh Token**
```bash
POST /api/v1/auth/refresh
Content-Type: application/json

{
  "refreshToken": "..."
}

# Response:
{
  "accessToken": "...",
  "refreshToken": "..."
}
```

### **🔒 Protected Endpoints (Auth Required)**

#### **Get Current User**
```bash
GET /api/v1/auth/me
Authorization: Bearer <accessToken>

# Response:
{
  "sub": "user-uuid",
  "email": "user@gmail.com",
  "role": "USER"
}
```

#### **Logout**
```bash
POST /api/v1/auth/logout
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "refreshToken": "..."
}
```

---

## 📱 **Mobile App Integration**

### **React Native - Google Sign-In**

```bash
npm install @react-native-google-signin/google-signin
```

```typescript
import { GoogleSignin } from '@react-native-google-signin/google-signin';

GoogleSignin.configure({
  webClientId: 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com',
});

const signInWithGoogle = async () => {
  const userInfo = await GoogleSignin.signIn();
  const { idToken } = userInfo;
  
  const response = await fetch('https://your-api.com/api/v1/auth/google', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken }),
  });
  
  const { accessToken, refreshToken, user } = await response.json();
  // Store tokens and navigate to app
};
```

### **React Native - Apple Sign-In**

```bash
npm install @invertase/react-native-apple-authentication
```

```typescript
import appleAuth from '@invertase/react-native-apple-authentication';

const signInWithApple = async () => {
  const appleAuthRequestResponse = await appleAuth.performRequest({
    requestedOperation: appleAuth.Operation.LOGIN,
    requestedScopes: [appleAuth.Scope.EMAIL, appleAuth.Scope.FULL_NAME],
  });

  const { identityToken, fullName } = appleAuthRequestResponse;
  
  const response = await fetch('https://your-api.com/api/v1/auth/apple', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identityToken,
      user: fullName ? {
        firstName: fullName.givenName,
        lastName: fullName.familyName,
      } : undefined,
    }),
  });
  
  const { accessToken, refreshToken, user } = await response.json();
  // Store tokens and navigate to app
};
```

**Full mobile integration guide:** See `SOCIAL_AUTH_GUIDE.md`

---

## 🗄️ **Database Schema**

```prisma
model User {
  id              String         @id @default(uuid())
  email           String?        // Optional (Apple can hide)
  socialProvider  SocialProvider // GOOGLE or APPLE
  socialId        String         // Unique ID from provider
  firstName       String?
  lastName        String?
  profilePicture  String?        // Profile image URL
  role            Role           @default(USER)
  isActive        Boolean        @default(true)
  
  @@unique([socialProvider, socialId])
}

enum SocialProvider {
  GOOGLE
  APPLE
}
```

**Key Points:**
- Users identified by `socialProvider + socialId` (not email)
- Email can be `null` (Apple privacy)
- Same email can exist for both Google & Apple users
- Profile picture from Google, not from Apple

---

## 🛠️ **Project Structure**

```
src/
├── auth/
│   ├── services/
│   │   ├── google-auth.service.ts   # Google token verification
│   │   └── apple-auth.service.ts    # Apple token verification
│   ├── dto/
│   │   ├── google-login.dto.ts
│   │   ├── apple-login.dto.ts
│   │   └── social-auth-response.dto.ts
│   ├── auth.controller.ts           # /auth/google, /auth/apple
│   ├── auth.service.ts              # Find-or-Create logic
│   └── auth.module.ts
├── user/                             # User CRUD (admin only)
├── common/                           # Guards, decorators, filters
├── config/                           # Environment config
└── main.ts
```

---

## 🔒 **Security Features**

✅ **Token Verification:** Backend verifies all tokens with Google/Apple servers  
✅ **No Password Storage:** Fully passwordless  
✅ **JWT Rotation:** Access (15min) + Refresh (7d) tokens  
✅ **Rate Limiting:** 10 requests/60 seconds  
✅ **CORS:** Configurable origins  
✅ **Helmet:** Security headers  
✅ **Input Validation:** class-validator on all DTOs  
✅ **SQL Injection Protection:** Prisma ORM  

---

## 📚 **Documentation**

| File | Description |
|------|-------------|
| `SOCIAL_AUTH_GUIDE.md` | **Complete integration guide** (backend + mobile) |
| `MIGRATION_GUIDE.md` | Migrate from email/password to social auth |
| `README_SOCIAL_AUTH.md` | This file (overview) |
| `GETTING_STARTED.md` | Quick start guide |
| `/docs` | Swagger API documentation |

---

## 🧪 **Testing**

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Manual testing with Swagger
# 1. Get real ID token from mobile app
# 2. Visit http://localhost:3000/docs
# 3. Test /auth/google or /auth/apple
# 4. Copy accessToken and authorize
```

---

## 🐳 **Docker Deployment**

```bash
# Start all services
docker-compose up -d

# Application runs at http://localhost:3000
```

Production-ready Dockerfile included with:
- Multi-stage build
- Non-root user
- Health checks
- Optimized image size

---

## 📊 **Response Format**

### **Success**
```json
{
  "success": true,
  "data": { ... },
  "timestamp": "2025-11-21T10:30:00.000Z",
  "path": "/api/v1/auth/google"
}
```

### **Error**
```json
{
  "success": false,
  "statusCode": 401,
  "timestamp": "2025-11-21T10:30:00.000Z",
  "path": "/api/v1/auth/google",
  "method": "POST",
  "message": "Invalid or expired Google token"
}
```

---

## ⚠️ **Important Notes**

### **Apple Sign-In Specifics**

1. **Name only on first login:**
   ```typescript
   // First login: includes name
   { identityToken: "...", user: { firstName: "John", lastName: "Doe" } }
   
   // Subsequent logins: NO name
   { identityToken: "..." }
   ```
   Backend saves name on first login and persists it.

2. **Email can be hidden:**
   - Users can choose "Hide My Email"
   - Backend handles `null` email gracefully
   - Apple provides private relay email if needed

3. **No profile picture:**
   - Apple doesn't provide profile pictures
   - Use initials or default avatar in UI

### **Google Sign-In**

1. **Always provides email** (if granted permission)
2. **Profile picture URL** included
3. **Name always available**

---

## 🔧 **Environment Variables**

```bash
# Social Auth Providers
GOOGLE_CLIENT_ID=123456789-abc.apps.googleusercontent.com  # From Google Cloud Console
APPLE_CLIENT_ID=com.yourcompany.yourapp                    # Your app's Bundle ID

# JWT (Backend Session Tokens)
JWT_ACCESS_SECRET=your-super-secret-key-min-32-chars
JWT_REFRESH_SECRET=your-super-secret-refresh-key

# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/nestjs_rad
```

**Get Credentials:**
- **Google:** [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
- **Apple:** [Apple Developer Portal](https://developer.apple.com/account/resources/identifiers/list)

---

## 🚀 **Why Social Auth?**

### **Benefits**

✅ **Better UX:** No passwords to remember  
✅ **Faster Onboarding:** One-tap sign-in  
✅ **Higher Security:** OAuth 2.0 / OpenID Connect  
✅ **Less Maintenance:** No password reset flows  
✅ **Mobile-First:** Native SDKs for iOS/Android  
✅ **Trust:** Users trust Google/Apple  

### **Perfect For**

- 📱 Mobile-first applications
- 🚀 MVPs that need fast launch
- 👥 Consumer-facing apps
- 🎮 Social/gaming apps
- 🛍️ E-commerce apps

---

## 💡 **Next Steps**

1. **Configure Credentials:**
   - Get Google Client ID
   - Set up Apple Sign-In
   - Update `.env`

2. **Run Migrations:**
   ```bash
   npm run prisma:migrate
   ```

3. **Test Backend:**
   - Visit http://localhost:3000/docs
   - Test endpoints with real tokens

4. **Integrate Mobile App:**
   - Follow `SOCIAL_AUTH_GUIDE.md`
   - Implement Google/Apple Sign-In
   - Test end-to-end flow

5. **Deploy:**
   ```bash
   docker-compose up -d
   ```

---

## 🆘 **Troubleshooting**

| Issue | Solution |
|-------|----------|
| "Invalid Google token" | Check GOOGLE_CLIENT_ID matches Web Client ID |
| "Invalid Apple token" | Verify APPLE_CLIENT_ID matches Bundle ID |
| "Email is null" | Normal for Apple - handle nullable email |
| "Name missing on 2nd login" | Expected for Apple - check database |

**Full troubleshooting:** See `SOCIAL_AUTH_GUIDE.md`

---

## 📞 **Support**

- 📚 **Docs:** `SOCIAL_AUTH_GUIDE.md`
- 🐛 **Issues:** GitHub Issues
- 💬 **Discussions:** GitHub Discussions

---

## 📄 **License**

MIT License - Free to use for personal and commercial projects

---

## 🎉 **Ready to Ship!**

Your backend is fully configured for **Google & Apple Sign-In**. 

**Next:** Integrate your React Native app and start shipping! 🚀

---

**Built with ❤️ for mobile-first rapid development**

*Last Updated: 2025-11-21*

