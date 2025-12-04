# 🔐 Social Authentication Guide

## Google & Apple Sign-In Integration for React Native

This guide explains how to integrate Google and Apple Sign-In with your NestJS backend.

---

## 📋 Overview

### **Authentication Flow**

```
┌─────────────┐         ┌─────────────┐         ┌──────────────────┐
│             │         │             │         │                  │
│  React      │  (1)    │   Google/   │  (2)    │    Your NestJS   │
│  Native App │────────▶│   Apple     │────────▶│    Backend       │
│             │  Login  │   Servers   │  Token  │                  │
│             │         │             │         │                  │
└─────────────┘         └─────────────┘         └──────────────────┘
       ▲                                                  │
       │                                                  │
       │  (4) Access/Refresh JWT                         │ (3) Verify Token
       │                                                  │     Find or Create User
       │                                                  │
       └──────────────────────────────────────────────────┘
```

### **Steps:**
1. **Mobile App**: User signs in with Google/Apple
2. **Provider**: Google/Apple returns ID/Identity token
3. **Backend**: Verifies token with provider's servers
4. **Backend**: Finds existing user or creates new one
5. **Backend**: Issues Access/Refresh JWT pair for app session

---

## 🚀 Backend Setup (NestJS)

### **1. Install Dependencies**

Already included in `package.json`:
```json
{
  "google-auth-library": "^9.6.3",
  "apple-signin-auth": "^1.7.6"
}
```

Run:
```bash
npm install
```

### **2. Configure Environment Variables**

Create `.env` file:
```bash
# Google OAuth 2.0 Client ID (Web application type)
GOOGLE_CLIENT_ID=123456789-abcdefgh.apps.googleusercontent.com

# Apple Client ID (Your app's Bundle ID)
APPLE_CLIENT_ID=com.yourcompany.yourapp

# JWT secrets for backend session tokens
JWT_ACCESS_SECRET=your-super-secret-key-min-32-chars
JWT_REFRESH_SECRET=your-super-secret-refresh-key-min-32-chars
```

### **3. Get Credentials**

#### **Google Client ID:**
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing
3. Enable "Google Sign-In API"
4. Go to **Credentials** → **Create Credentials** → **OAuth 2.0 Client ID**
5. Select **Web application** (for token verification)
6. Copy the Client ID

#### **Apple Client ID:**
1. Your app's Bundle ID (e.g., `com.yourcompany.yourapp`)
2. Must match the Bundle ID in your React Native app
3. Configure Sign In with Apple at [Apple Developer Portal](https://developer.apple.com/account/resources/identifiers/list)

### **4. Run Database Migration**

```bash
# Generate Prisma Client
npm run prisma:generate

# Run migration
npm run prisma:migrate

# Seed test users (optional)
npm run prisma:seed
```

---

## 📱 Mobile App Setup (React Native)

### **Google Sign-In**

#### **Install Package:**
```bash
npm install @react-native-google-signin/google-signin
```

#### **Configuration:**

**iOS** (`Info.plist`):
```xml
<key>GIDClientID</key>
<string>YOUR_IOS_CLIENT_ID.apps.googleusercontent.com</string>
```

**Android** (`android/app/build.gradle`):
Add your Web Client ID to string resources.

#### **Usage:**
```typescript
import { GoogleSignin } from '@react-native-google-signin/google-signin';

// Configure
GoogleSignin.configure({
  webClientId: 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com', // From Google Cloud Console
  offlineAccess: true,
});

// Sign In
const signInWithGoogle = async () => {
  try {
    await GoogleSignin.hasPlayServices();
    const userInfo = await GoogleSignin.signIn();
    const idToken = userInfo.idToken; // This is what you send to backend!
    
    // Send to backend
    const response = await fetch('https://your-api.com/api/v1/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    });
    
    const { accessToken, refreshToken, user } = await response.json();
    
    // Store tokens and navigate
    await AsyncStorage.setItem('accessToken', accessToken);
    await AsyncStorage.setItem('refreshToken', refreshToken);
    
    console.log('Logged in as:', user);
  } catch (error) {
    console.error(error);
  }
};
```

---

### **Apple Sign-In**

#### **Install Package:**
```bash
npm install @invertase/react-native-apple-authentication
```

#### **Configuration:**

**iOS:**
1. Enable "Sign In with Apple" capability in Xcode
2. Add Apple Sign-In to your App ID in Apple Developer Portal

**Android:**
Follow [official docs](https://github.com/invertase/react-native-apple-authentication) for Android setup.

#### **Usage:**
```typescript
import appleAuth from '@invertase/react-native-apple-authentication';

const signInWithApple = async () => {
  try {
    const appleAuthRequestResponse = await appleAuth.performRequest({
      requestedOperation: appleAuth.Operation.LOGIN,
      requestedScopes: [appleAuth.Scope.EMAIL, appleAuth.Scope.FULL_NAME],
    });

    const { identityToken, fullName } = appleAuthRequestResponse;
    
    // IMPORTANT: fullName is only provided on the FIRST login!
    // You must send it to backend on first login to save it.
    
    const payload = {
      identityToken,
      ...(fullName && {
        user: {
          firstName: fullName.givenName,
          lastName: fullName.familyName,
        }
      }),
    };
    
    // Send to backend
    const response = await fetch('https://your-api.com/api/v1/auth/apple', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    
    const { accessToken, refreshToken, user } = await response.json();
    
    // Store tokens
    await AsyncStorage.setItem('accessToken', accessToken);
    await AsyncStorage.setItem('refreshToken', refreshToken);
    
    console.log('Logged in as:', user);
  } catch (error) {
    console.error(error);
  }
};
```

---

## 🔧 API Endpoints

### **1. Google Sign-In**

**Endpoint:** `POST /api/v1/auth/google`

**Request:**
```json
{
  "idToken": "eyJhbGciOiJSUzI1NiIsImtpZCI6..."
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "uuid",
      "email": "user@gmail.com",
      "socialProvider": "GOOGLE",
      "firstName": "John",
      "lastName": "Doe",
      "profilePicture": "https://lh3.googleusercontent.com/...",
      "role": "USER",
      "isNewUser": false
    }
  }
}
```

**Errors:**
- `401` - Invalid or expired Google token

---

### **2. Apple Sign-In**

**Endpoint:** `POST /api/v1/auth/apple`

**Request (First Login - with name):**
```json
{
  "identityToken": "eyJraWQiOiJlWGF1bm1MIiwiYWxnIjoiUlMyNTYifQ...",
  "user": {
    "firstName": "John",
    "lastName": "Doe"
  }
}
```

**Request (Subsequent Logins - no name):**
```json
{
  "identityToken": "eyJraWQiOiJlWGF1bm1MIiwiYWxnIjoiUlMyNTYifQ..."
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "uuid",
      "email": null, // May be hidden by Apple
      "socialProvider": "APPLE",
      "firstName": "John",
      "lastName": "Doe",
      "profilePicture": null, // Apple doesn't provide
      "role": "USER",
      "isNewUser": true
    }
  }
}
```

**Errors:**
- `401` - Invalid or expired Apple token

---

### **3. Refresh Token**

**Endpoint:** `POST /api/v1/auth/refresh`

**Request:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### **4. Get Current User**

**Endpoint:** `GET /api/v1/auth/me`

**Headers:**
```
Authorization: Bearer <accessToken>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "sub": "user-uuid",
    "email": "user@gmail.com",
    "role": "USER"
  }
}
```

---

### **5. Logout**

**Endpoint:** `POST /api/v1/auth/logout`

**Headers:**
```
Authorization: Bearer <accessToken>
```

**Request:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "message": "Logged out successfully"
  }
}
```

---

## ⚠️ Important Notes

### **Apple Sign-In Special Cases**

1. **Name is only sent on FIRST login:**
   - Apple sends `fullName` only once
   - Store it in your backend immediately
   - Subsequent logins won't include name

2. **Email can be hidden:**
   - User can choose "Hide My Email"
   - Your backend handles `null` email gracefully
   - Use Apple's private relay email if needed

3. **Profile Picture:**
   - Apple doesn't provide profile pictures
   - Consider using initials or default avatar

### **Token Security**

1. **ID/Identity Tokens:**
   - Short-lived (usually 1 hour)
   - Only valid for one-time verification
   - Never store these tokens

2. **Backend JWT Tokens:**
   - Access Token: 15 minutes (short-lived)
   - Refresh Token: 7 days (longer-lived)
   - Store refresh token securely (Keychain/Keystore)

### **User Identification**

- Users are identified by `socialProvider + socialId` (composite unique)
- Email is optional and may be `null` (Apple)
- Same email can exist for different providers (Google user ≠ Apple user)

---

## 🧪 Testing

### **Test with Swagger**

1. Visit `http://localhost:3000/docs`
2. Get a real ID token from your mobile app
3. Test `/auth/google` or `/auth/apple` endpoints
4. Copy the `accessToken` from response
5. Click "Authorize" button and paste token
6. Test protected endpoints

### **Postman Collection**

Import `postman-collection.json` for pre-configured requests.

---

## 🔍 Troubleshooting

### **Google Sign-In Issues**

**"Invalid token"**
- Ensure you're using the Web Client ID for verification
- Check that token hasn't expired
- Verify GOOGLE_CLIENT_ID in .env matches

**"Token used too early"**
- Clock skew issue
- Add time tolerance in verification

### **Apple Sign-In Issues**

**"Invalid token"**
- Ensure APPLE_CLIENT_ID matches your app's Bundle ID
- Check Apple Sign-In capability is enabled
- Verify token is not expired

**"No user name on second login"**
- This is expected behavior
- Apple only sends name on first login
- Check if name was saved in database

### **General Issues**

**"Unauthorized" on protected routes**
- Check Authorization header: `Bearer <token>`
- Verify token hasn't expired
- Use refresh endpoint to get new token

---

## 📚 Additional Resources

- [Google Sign-In Docs](https://developers.google.com/identity/sign-in/ios)
- [Apple Sign-In Docs](https://developer.apple.com/sign-in-with-apple/)
- [React Native Google Sign-In](https://github.com/react-native-google-signin/google-signin)
- [React Native Apple Authentication](https://github.com/invertase/react-native-apple-authentication)

---

## 🔐 Security Best Practices

1. **Always verify tokens on backend** - Never trust client
2. **Use HTTPS** - Encrypt all communication
3. **Rotate JWT secrets** - Change periodically
4. **Implement rate limiting** - Prevent abuse
5. **Log authentication events** - Monitor suspicious activity
6. **Handle token expiration** - Refresh tokens properly
7. **Secure token storage** - Use Keychain/Keystore on mobile

---

**Last Updated:** 2025-11-21

