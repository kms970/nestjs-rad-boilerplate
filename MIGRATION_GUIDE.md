# 🔄 Migration Guide: Email/Password → Social Auth Only

## Overview

This boilerplate has been **refactored from email/password authentication to Google & Apple Sign-In only**. This guide helps you understand the changes and migrate if needed.

---

## 🔑 Key Changes

### **What Was Removed**

❌ **Email/Password Registration**
- `POST /auth/register` endpoint
- Password hashing with bcrypt
- Password validation rules
- `RegisterDto`

❌ **Email/Password Login**
- `POST /auth/login` endpoint
- Password comparison logic
- `LoginDto`

❌ **User Model Fields**
- `password` field (required → removed)
- `email` field (required → optional)

### **What Was Added**

✅ **Google Sign-In**
- `POST /auth/google` endpoint
- Google ID token verification
- `GoogleAuthService`
- `GoogleLoginDto`

✅ **Apple Sign-In**
- `POST /auth/apple` endpoint
- Apple Identity token verification
- `AppleAuthService`
- `AppleLoginDto`
- Special handling for Apple's name-on-first-login behavior

✅ **User Model Fields**
- `socialProvider` (GOOGLE | APPLE) - required
- `socialId` (unique ID from provider) - required
- `email` (optional - Apple can hide emails)
- `profilePicture` (URL) - optional
- Composite unique constraint on `socialProvider + socialId`

✅ **Find-or-Create Pattern**
- Automatic user creation on first sign-in
- User update on subsequent sign-ins
- `isNewUser` flag in response

---

## 📊 Database Schema Changes

### **Before (Email/Password)**

```prisma
model User {
  id        String   @id @default(uuid())
  email     String   @unique        // ← Required, unique
  password  String                   // ← Required
  firstName String?
  lastName  String?
  role      Role     @default(USER)
  isActive  Boolean  @default(true)
  
  @@map("users")
}
```

### **After (Social Auth)**

```prisma
model User {
  id              String         @id @default(uuid())
  email           String?                           // ← Optional now
  socialProvider  SocialProvider                    // ← NEW
  socialId        String                            // ← NEW
  firstName       String?
  lastName        String?
  profilePicture  String?                           // ← NEW
  role            Role           @default(USER)
  isActive        Boolean        @default(true)
  
  @@unique([socialProvider, socialId])              // ← NEW composite unique
  @@index([email])
  @@map("users")
}

enum SocialProvider {
  GOOGLE
  APPLE
}
```

---

## 🔄 Migration Steps

### **1. Backup Your Database**

```bash
# Export existing data
pg_dump -h localhost -U postgres nestjs_rad > backup.sql
```

### **2. Update Dependencies**

```bash
# Remove old dependencies (if you want to clean up)
npm uninstall bcrypt @types/bcrypt

# Install new dependencies
npm install google-auth-library apple-signin-auth

# Install and generate Prisma
npm install
npm run prisma:generate
```

### **3. Run Migration**

```bash
# Create new migration
npm run prisma:migrate

# This will:
# - Remove password field
# - Add socialProvider, socialId, profilePicture fields
# - Add composite unique constraint
# - Make email optional
```

⚠️ **WARNING:** This is a **breaking migration**. Existing users with email/password will be lost unless you:
- Manually migrate them to a social provider
- Keep a backup of old data
- Create a custom migration script

### **4. Update Environment Variables**

**Remove:**
```bash
# No longer needed
```

**Add:**
```bash
# Google OAuth 2.0 Client ID
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com

# Apple Client ID (your app's Bundle ID)
APPLE_CLIENT_ID=com.yourcompany.yourapp
```

### **5. Update Your Mobile App**

**Remove:**
- Email/password login screens
- Registration forms
- Password input fields

**Add:**
- Google Sign-In button
- Apple Sign-In button
- Handle token responses
- Store JWT tokens

See `SOCIAL_AUTH_GUIDE.md` for mobile integration details.

---

## 🔀 API Endpoint Mapping

### **Old Endpoints → New Endpoints**

| Old Endpoint | New Endpoint | Notes |
|--------------|--------------|-------|
| `POST /auth/register` | ❌ Removed | Use `/auth/google` or `/auth/apple` |
| `POST /auth/login` | ❌ Removed | Use `/auth/google` or `/auth/apple` |
| ❌ N/A | `POST /auth/google` ✅ | New Google Sign-In |
| ❌ N/A | `POST /auth/apple` ✅ | New Apple Sign-In |
| `POST /auth/refresh` | `POST /auth/refresh` | ✅ Same (no changes) |
| `POST /auth/logout` | `POST /auth/logout` | ✅ Same (no changes) |
| `GET /auth/me` | `GET /auth/me` | ✅ Same (no changes) |

### **User Endpoints**

All user endpoints remain the same, but:
- User creation now requires `socialProvider` and `socialId`
- `email` is now optional
- No `password` field

---

## 💻 Code Migration Examples

### **Old: Register with Email/Password**

```typescript
// ❌ OLD - No longer works
const response = await fetch('/api/v1/auth/register', {
  method: 'POST',
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'SecurePass123!',
    firstName: 'John',
    lastName: 'Doe',
  }),
});
```

### **New: Sign In with Google**

```typescript
// ✅ NEW - Google Sign-In
import { GoogleSignin } from '@react-native-google-signin/google-signin';

const idToken = (await GoogleSignin.signIn()).idToken;

const response = await fetch('/api/v1/auth/google', {
  method: 'POST',
  body: JSON.stringify({ idToken }),
});

const { accessToken, refreshToken, user } = await response.json();
```

### **New: Sign In with Apple**

```typescript
// ✅ NEW - Apple Sign-In
import appleAuth from '@invertase/react-native-apple-authentication';

const appleResponse = await appleAuth.performRequest({
  requestedOperation: appleAuth.Operation.LOGIN,
  requestedScopes: [appleAuth.Scope.EMAIL, appleAuth.Scope.FULL_NAME],
});

const response = await fetch('/api/v1/auth/apple', {
  method: 'POST',
  body: JSON.stringify({
    identityToken: appleResponse.identityToken,
    user: appleResponse.fullName ? {
      firstName: appleResponse.fullName.givenName,
      lastName: appleResponse.fullName.familyName,
    } : undefined,
  }),
});

const { accessToken, refreshToken, user } = await response.json();
```

---

## 🧪 Testing Migration

### **1. Test Google Sign-In**

```bash
# Get a real Google ID token from your mobile app
# Then test with curl:

curl -X POST http://localhost:3000/api/v1/auth/google \
  -H "Content-Type: application/json" \
  -d '{"idToken": "YOUR_GOOGLE_ID_TOKEN"}'
```

### **2. Test Apple Sign-In**

```bash
# Get a real Apple Identity token from your mobile app
# Then test with curl:

curl -X POST http://localhost:3000/api/v1/auth/apple \
  -H "Content-Type: application/json" \
  -d '{
    "identityToken": "YOUR_APPLE_IDENTITY_TOKEN",
    "user": {
      "firstName": "John",
      "lastName": "Doe"
    }
  }'
```

### **3. Verify User Creation**

```bash
# Check database
npm run prisma:studio

# Or query directly
psql -d nestjs_rad -c "SELECT id, email, social_provider, social_id FROM users;"
```

---

## ⚠️ Breaking Changes Checklist

- [ ] Database schema changed (password removed, social fields added)
- [ ] `/auth/register` endpoint removed
- [ ] `/auth/login` endpoint removed
- [ ] Email is now optional (can be null)
- [ ] User identification changed (email → socialProvider + socialId)
- [ ] Mobile app must implement Google/Apple Sign-In SDKs
- [ ] Environment variables changed (GOOGLE_CLIENT_ID, APPLE_CLIENT_ID added)
- [ ] Dependencies changed (google-auth-library, apple-signin-auth added)

---

## 🔧 Rollback Plan (If Needed)

If you need to rollback:

1. **Restore Database:**
   ```bash
   psql -h localhost -U postgres nestjs_rad < backup.sql
   ```

2. **Checkout Previous Commit:**
   ```bash
   git log --oneline  # Find commit before refactor
   git checkout <commit-hash>
   ```

3. **Reinstall Dependencies:**
   ```bash
   npm install
   ```

---

## 📚 Additional Resources

- **Social Auth Guide:** `SOCIAL_AUTH_GUIDE.md`
- **API Documentation:** http://localhost:3000/docs
- **Database Schema:** `prisma/schema.prisma`
- **Getting Started:** `GETTING_STARTED.md`

---

## 🆘 Need Help?

**Common Issues:**

1. **"Invalid Google token"**
   - Check GOOGLE_CLIENT_ID in .env
   - Ensure using Web Client ID (not iOS/Android)
   - Verify token hasn't expired

2. **"Invalid Apple token"**
   - Check APPLE_CLIENT_ID matches Bundle ID
   - Ensure Apple Sign-In is enabled in capabilities
   - Verify token format

3. **"User not created"**
   - Check database logs
   - Verify migration completed
   - Ensure socialProvider and socialId are provided

---

**Migration Complete! 🎉**

Your backend now supports **Google & Apple Sign-In only**. Update your mobile app and enjoy passwordless authentication!

