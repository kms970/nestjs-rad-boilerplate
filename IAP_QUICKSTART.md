# 💳 IAP Quick Start Guide

## 5-Minute Setup for In-App Purchases

### **Step 1: Configure Environment**

Add to `.env`:
```bash
# Google Play
GOOGLE_PACKAGE_NAME=com.yourcompany.yourapp
GOOGLE_SERVICE_ACCOUNT_PATH=./secrets/google-service-account.json

# Apple App Store
APPLE_SHARED_SECRET=your-apple-shared-secret
```

### **Step 2: Get Credentials**

**Google Play:**
1. [Google Cloud Console](https://console.cloud.google.com) → Create Service Account
2. Download JSON key → Save as `secrets/google-service-account.json`
3. [Google Play Console](https://play.google.com/console) → Link service account

**Apple:**
1. [App Store Connect](https://appstoreconnect.apple.com)
2. Your App → App Information → App-Specific Shared Secret
3. Copy to `.env`

### **Step 3: Run Migration**

```bash
npm run prisma:migrate
```

### **Step 4: Test API**

```bash
# Start server
npm run start:dev

# Test endpoint
curl -X POST http://localhost:3000/api/v1/payments/verify/google \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "com.yourapp.premium",
    "purchaseToken": "YOUR_PURCHASE_TOKEN",
    "receiptData": "YOUR_RECEIPT"
  }'
```

### **Step 5: Mobile Integration**

```typescript
// React Native
const verifyPurchase = async (purchase) => {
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
  return result.data.isPro; // true if successful
};
```

### **Done! 🎉**

Your backend now verifies IAP and unlocks Pro status automatically.

**Next:** Read full documentation in `PAYMENT_MODULE.md`

