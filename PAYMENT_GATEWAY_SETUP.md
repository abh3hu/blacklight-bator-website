# Payment Gateway Integration Guide

This guide explains how to integrate an adult-compliant payment processor (CCBill, Epoch, or SegPay) into the Blacklight Bator Box checkout system.

## Current Implementation

The checkout system is structured with:
- ✅ Validation (one-per-customer, inventory check)
- ✅ Checkout session creation
- ✅ Payment callback handling
- ⏳ Payment gateway integration (placeholder - needs implementation)

## Payment Gateway Options

### Recommended: CCBill, Epoch, or SegPay

These processors are adult-compliant and commonly used for adult content products.

## Integration Steps

### 1. Choose Your Payment Processor

**CCBill** (https://www.ccbill.com/)
- Pros: Well-established, supports adult content, global coverage
- Cons: Higher transaction fees

**Epoch** (https://epoch.com/)
- Pros: Adult-friendly, good conversion rates
- Cons: Limited geographic coverage

**SegPay** (https://segpay.com/)
- Pros: Adult-focused, competitive rates
- Cons: Smaller market share

### 2. Sign Up and Get Credentials

1. Sign up for an account with your chosen processor
2. Complete merchant verification
3. Obtain API credentials:
   - API Key
   - Secret Key / Password
   - Merchant ID / Account ID
   - Test mode credentials (for development)

### 3. Update Environment Variables

Add to your `.env` file:

```env
# Payment Gateway Configuration
PAYMENT_GATEWAY=ccbill  # or 'epoch' or 'segpay'
CCBILL_CLIENT_SUB_ACCOUNT=your_sub_account
CCBILL_SALT_KEY=your_salt_key
CCBILL_FLEXFORM_ID=your_flexform_id

# Or for Epoch:
# EPOCH_MERCHANT_ID=your_merchant_id
# EPOCH_API_KEY=your_api_key

# Or for SegPay:
# SEGPAY_MERCHANT_ID=your_merchant_id
# SEGPAY_API_KEY=your_api_key

# Pricing
PRODUCT_PRICE=XX.XX  # Set actual price
```

### 4. Update `api/checkout.js`

Replace the placeholder checkout URL creation with actual payment gateway integration:

#### Example: CCBill Integration

```javascript
async function createCCBillCheckoutSession(checkoutSession) {
  const crypto = require('crypto');
  const ccbillClientSubAccount = process.env.CCBILL_CLIENT_SUB_ACCOUNT;
  const ccbillSaltKey = process.env.CCBILL_SALT_KEY;
  const ccbillFlexformId = process.env.CCBILL_FLEXFORM_ID;
  const price = process.env.PRODUCT_PRICE || '0.00';
  
  // CCBill requires a hash of transaction parameters
  const initialPeriod = 30; // days
  const currencyCode = 840; // USD
  const digestString = `${initialPeriod}${ccbillClientSubAccount}${ccbillSaltKey}${ccbillFlexformId}${price}`;
  const digest = crypto.createHash('md5').update(digestString).digest('hex');
  
  // Build CCBill FlexForms URL
  const checkoutUrl = `https://bill.ccbill.com/jpost/signup.cgi?clientSubacc=${ccbillClientSubAccount}&formName=${ccbillFlexformId}&formPrice=${price}&formPeriod=${initialPeriod}&currencyCode=${currencyCode}&digest=${digest}&email=${encodeURIComponent(checkoutSession.email || '')}&sessionId=${checkoutSession.sessionId}`;
  
  return checkoutUrl;
}
```

#### Example: Epoch Integration

```javascript
async function createEpochCheckoutSession(checkoutSession) {
  const epochMerchantId = process.env.EPOCH_MERCHANT_ID;
  const price = process.env.PRODUCT_PRICE || '0.00';
  
  // Epoch uses their hosted payment page
  const checkoutUrl = `https://epoch.com/billing/subscribe?merchant_id=${epochMerchantId}&price=${price}&product_id=${checkoutSession.productId}&session_id=${checkoutSession.sessionId}`;
  
  return checkoutUrl;
}
```

### 5. Handle Payment Callback

Each payment processor sends callbacks differently:

#### CCBill Callback

```javascript
// CCBill sends POST request to your callback URL
// Verify the digest to ensure authenticity
function verifyCCBillCallback(query) {
  const crypto = require('crypto');
  const expectedDigest = crypto.createHash('md5').update(
    `${query.responseCode}${query.subscriptionId}${query.transactionId}${process.env.CCBILL_SALT_KEY}`
  ).digest('hex');
  
  return expectedDigest === query.digest;
}
```

#### Epoch Callback

```javascript
// Epoch sends notification via webhook
// Verify signature to ensure authenticity
function verifyEpochCallback(body, signature) {
  const crypto = require('crypto');
  const expectedSignature = crypto
    .createHmac('sha256', process.env.EPOCH_API_KEY)
    .update(JSON.stringify(body))
    .digest('hex');
  
  return expectedSignature === signature;
}
```

### 6. Update Callback URL

Set your payment callback URL in the payment processor dashboard:

- **Development**: `http://localhost:3000/api/checkout/payment-callback`
- **Production**: `https://yourdomain.com/api/checkout/payment-callback`

### 7. Test Integration

1. Use test mode credentials
2. Complete test transactions
3. Verify callbacks are received
4. Check inventory decrements correctly
5. Verify one-per-customer enforcement

### 8. Database Integration (Production)

Replace in-memory storage with a database:

```javascript
// Example: MongoDB
const { MongoClient } = require('mongodb');

async function savePurchase(email, purchaseData) {
  const client = await MongoClient.connect(process.env.MONGODB_URI);
  const db = client.db('blacklightbator');
  await db.collection('purchases').insertOne({
    email: email.toLowerCase(),
    ...purchaseData,
    createdAt: new Date()
  });
  client.close();
}

async function checkPurchaseExists(email) {
  const client = await MongoClient.connect(process.env.MONGODB_URI);
  const db = client.db('blacklightbator');
  const purchase = await db.collection('purchases').findOne({
    email: email.toLowerCase()
  });
  client.close();
  return purchase !== null;
}
```

## Security Considerations

1. **Never expose API keys** in client-side code
2. **Always verify callbacks** with signatures/digests
3. **Use HTTPS** for all payment-related endpoints
4. **Validate all inputs** before processing
5. **Log transactions** for audit purposes
6. **Implement rate limiting** on checkout endpoints

## Testing Checklist

- [ ] Test successful payment flow
- [ ] Test payment failure scenarios
- [ ] Test duplicate purchase prevention
- [ ] Test sold-out inventory handling
- [ ] Test callback verification
- [ ] Test inventory decrement
- [ ] Test email notifications
- [ ] Test mobile checkout flow
- [ ] Test error handling

## Support Resources

- **CCBill Documentation**: https://support.ccbill.com/
- **Epoch Documentation**: https://epoch.com/support/
- **SegPay Documentation**: https://segpay.com/support/

## Next Steps

1. Choose payment processor
2. Sign up and get credentials
3. Implement gateway-specific code in `api/checkout.js`
4. Set up callback URLs
5. Test thoroughly in sandbox/test mode
6. Deploy to production
7. Monitor transactions and callbacks

