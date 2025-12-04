# 💳 Payment Module - IAP Verification

## Overview

Lightweight In-App Purchase (IAP) verification module for **one-time purchases** from Google Play and Apple App Store. Instantly unlocks `isPro` status after successful verification.

---

## ✨ Features

- ✅ **Google Play** purchase verification
- ✅ **Apple App Store** purchase verification  
- ✅ **One-time purchases only** (no subscriptions)
- ✅ **Instant Pro unlock** (updates `user.isPro` to `true`)
- ✅ **Duplicate prevention** (transaction ID uniqueness)
- ✅ **Production-ready** error handling

---

## 🚀 Setup

### **1. Install Dependencies**

Already included in `package.json`:
```json
{
  "googleapis": "^latest",
  "node-fetch": "^2"
}
```

### **2. Configure Environment Variables**

Add to `.env`:

```bash
# Google Play IAP
GOOGLE_PACKAGE_NAME=com.yourcompany.yourapp
GOOGLE_SERVICE_ACCOUNT_PATH=./secrets/google-service-account.json

# Apple App Store IAP
APPLE_SHARED_SECRET=your-apple-shared-secret-from-app-store-connect
```

### **3. Google Play Setup**

**A. Create Service Account:**
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Select your project
3. **IAM & Admin** → **Service Accounts** → **Create Service Account**
4. Grant role: **Service Account User**
5. **Keys** → **Add Key** → **Create new key** (JSON)
6. Save as `secrets/google-service-account.json`

**B. Link to Google Play Console:**
1. Go to [Google Play Console](https://play.google.com/console)
2. **Settings** → **API access**
3. Link your Google Cloud project
4. Grant **View financial data** permission to service account

### **4. Apple App Store Setup**

**Get Shared Secret:**
1. Go to [App Store Connect](https://appstoreconnect.apple.com)
2. **My Apps** → Select your app
3. **App Information** → **App-Specific Shared Secret**
4. Generate and copy the secret
5. Add to `.env` as `APPLE_SHARED_SECRET`

### **5. Run Migration**

```bash
npm run prisma:migrate
```

This adds:
- `Payment` model
- `user.isPro` field
- `PaymentPlatform` enum

---

## 📡 API Endpoints

### **1. Verify Google Play Purchase**

```http
POST /api/v1/payments/verify/google
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "productId": "com.yourapp.premium",
  "purchaseToken": "GPA.1234-5678-9012-34567",
  "receiptData": "eyJvcmRlcklkIjoi..."
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "userId": "user-uuid",
    "platform": "GOOGLE",
    "productId": "com.yourapp.premium",
    "transactionId": "GPA.1234-5678-9012-34567",
    "isPro": true,
    "verifiedAt": "2025-11-21T10:30:00.000Z"
  }
}
```

**Errors:**
- `400` - Invalid purchase or verification failed
- `409` - Purchase already processed

---

### **2. Verify Apple App Store Purchase**

```http
POST /api/v1/payments/verify/apple
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "productId": "com.yourapp.premium",
  "receiptData": "ewoJInNpZ25hdHVyZSIgPSAi..."
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "userId": "user-uuid",
    "platform": "APPLE",
    "productId": "com.yourapp.premium",
    "transactionId": "1000000123456789",
    "isPro": true,
    "verifiedAt": "2025-11-21T10:30:00.000Z"
  }
}
```

---

### **3. Get Payment History**

```http
GET /api/v1/payments/history
Authorization: Bearer {accessToken}
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "userId": "user-uuid",
      "platform": "GOOGLE",
      "productId": "com.yourapp.premium",
      "transactionId": "GPA.1234-5678-9012-34567",
      "verifiedAt": "2025-11-21T10:30:00.000Z"
    }
  ]
}
```

---

## 📱 Mobile Integration

### **React Native - Google Play**

```typescript
import { PurchaseError, purchaseUpdatedListener } from 'react-native-iap';

const handleGooglePurchase = async () => {
  try {
    const purchase = await requestPurchase({ skus: ['com.yourapp.premium'] });
    
    // Send to backend for verification
    const response = await fetch('YOUR_API/payments/verify/google', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        productId: purchase.productId,
        purchaseToken: purchase.purchaseToken,
        receiptData: purchase.transactionReceipt,
      }),
    });
    
    const result = await response.json();
    
    if (result.data.isPro) {
      // Success! User is now Pro
      console.log('Pro status activated!');
    }
  } catch (error) {
    console.error('Purchase failed:', error);
  }
};
```

### **React Native - Apple App Store**

```typescript
import { requestPurchase } from 'react-native-iap';

const handleApplePurchase = async () => {
  try {
    const purchase = await requestPurchase({ sku: 'com.yourapp.premium' });
    
    // Send to backend for verification
    const response = await fetch('YOUR_API/payments/verify/apple', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        productId: purchase.productId,
        receiptData: purchase.transactionReceipt, // Base64 encoded
      }),
    });
    
    const result = await response.json();
    
    if (result.data.isPro) {
      // Success! User is now Pro
      console.log('Pro status activated!');
    }
  } catch (error) {
    console.error('Purchase failed:', error);
  }
};
```

---

## 🔍 How It Works

### **Flow:**

```mermaid
sequenceDiagram
    Mobile->>App Store/Play: 1. Initiate Purchase
    App Store/Play->>Mobile: 2. Return Receipt/Token
    Mobile->>Backend: 3. POST /payments/verify/{platform}
    Backend->>App Store/Play: 4. Verify Receipt
    App Store/Play->>Backend: 5. Validation Response
    Backend->>Database: 6. Save Payment + Update isPro
    Backend->>Mobile: 7. Return Success + isPro: true
```

### **Key Steps:**

1. **Mobile** initiates IAP via platform SDK
2. **Platform** returns receipt/purchase token
3. **Mobile** sends receipt to **your backend**
4. **Backend** verifies with Google/Apple servers
5. **Backend** checks for duplicate transactions
6. **Backend** saves payment record
7. **Backend** sets `user.isPro = true`
8. **Backend** returns success to mobile

---

## 🛡️ Security Features

### **✅ Server-Side Verification**
- All receipts verified with Google/Apple servers
- Never trust client-side validation

### **✅ Duplicate Prevention**
- Transaction IDs stored with unique constraint
- Returns `409 Conflict` if already processed

### **✅ Clean Error Messages**
- Mobile-friendly error responses
- No sensitive information leaked

---

## 🗄️ Database Schema

```prisma
model User {
  id       String   @id @default(uuid())
  isPro    Boolean  @default(false) // NEW
  payments Payment[]
  // ... other fields
}

model Payment {
  id            String          @id @default(uuid())
  userId        String
  platform      PaymentPlatform
  productId     String
  transactionId String          @unique
  purchaseToken String?
  receiptData   String
  verifiedAt    DateTime        @default(now())
  
  user User @relation(fields: [userId], references: [id])
}

enum PaymentPlatform {
  GOOGLE
  APPLE
}
```

---

## 🧪 Testing

### **Test with Sandbox**

**Google Play:**
- Use test account from Google Play Console
- Backend automatically works with sandbox purchases

**Apple App Store:**
- Use sandbox tester account
- Backend automatically detects sandbox receipts (status 21007)
- Retries with sandbox URL

### **Manual Testing:**

```bash
# 1. Start app
npm run start:dev

# 2. Get access token (login first)
# 3. Test Google verification
curl -X POST http://localhost:3000/api/v1/payments/verify/google \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "com.yourapp.premium",
    "purchaseToken": "test-token-from-play-console",
    "receiptData": "test-receipt"
  }'

# 4. Check user isPro status
curl http://localhost:3000/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## ⚠️ Important Notes

### **One-Time Purchases Only**
- This module is designed for **non-consumable** products
- Does **NOT** handle subscriptions
- Does **NOT** handle consumable items
- For subscriptions, implement webhooks

### **Production Checklist**

- [ ] Upload Google Service Account JSON to server
- [ ] Set `GOOGLE_PACKAGE_NAME` to production package
- [ ] Set `APPLE_SHARED_SECRET` from App Store Connect
- [ ] Test with real purchases (not just sandbox)
- [ ] Monitor payment logs
- [ ] Set up proper error alerting

### **Rate Limiting**
- IAP verification is subject to global rate limiting (10 req/min)
- Consider adjusting for payment endpoints if needed

---

## 🔧 Configuration

**Google Play API Quotas:**
- Default: 200,000 requests/day
- Usually sufficient for MVPs

**Apple App Store:**
- No documented rate limits
- Uses shared secret (simplest approach)

---

## 🚀 Production Deployment

**1. Secrets Management:**
```bash
# Don't commit these files!
secrets/
  google-service-account.json  # Add to .gitignore
```

**2. Environment Variables:**
```bash
# Production .env
GOOGLE_PACKAGE_NAME=com.yourapp.prod
GOOGLE_SERVICE_ACCOUNT_PATH=/app/secrets/google-service-account.json
APPLE_SHARED_SECRET=abc123...xyz
```

**3. Docker:**
```dockerfile
# Copy service account during build
COPY secrets/google-service-account.json /app/secrets/
```

---

## 📊 Monitoring

**Check payment logs:**
```bash
# View verification logs
docker-compose logs app | grep "purchase verified"

# Check Pro upgrades
docker-compose logs app | grep "upgraded to Pro"
```

**Database queries:**
```sql
-- Total Pro users
SELECT COUNT(*) FROM users WHERE "isPro" = true;

-- Recent payments
SELECT * FROM payments ORDER BY "verifiedAt" DESC LIMIT 10;

-- Revenue by platform
SELECT platform, COUNT(*) FROM payments GROUP BY platform;
```

---

## 🆘 Troubleshooting

**"Google Play verification not configured"**
- Check `GOOGLE_SERVICE_ACCOUNT_PATH` points to valid JSON
- Ensure service account has correct permissions

**"Apple verification failed with status: 21002"**
- Invalid shared secret
- Check `APPLE_SHARED_SECRET` in .env

**"Purchase already processed"**
- Normal behavior - prevents duplicate Pro unlocks
- User already received Pro status

**Sandbox vs Production**
- Google: Works automatically with both
- Apple: Auto-detects and retries with sandbox URL

---

## 📚 Resources

- [Google Play Billing](https://developer.android.com/google/play/billing)
- [Apple App Store Server API](https://developer.apple.com/documentation/appstoreserverapi)
- [react-native-iap](https://github.com/dooboolab/react-native-iap)

---

**Payment Module Ready! 💳**

*Last Updated: 2025-11-21*

