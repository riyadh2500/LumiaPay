# Debugging 400 Error on Offer Creation

## Issue
When trying to create an offer, you're getting a 400 (Bad Request) error.

## Common Causes & Solutions

### 1. Missing Required Fields

The API requires ALL these fields:
- ✅ `merchant_id`
- ✅ `offer_type` (must be 'buy' or 'sell')
- ✅ `token` (USDT, USDC, etc.)
- ✅ `crypto_amount` (number)
- ✅ `price` (number)
- ✅ `total_amount` (number)
- ✅ `payment_method` (object)
- ✅ `min_order` (number)
- ✅ `max_order` (number)

**Just Fixed:** Changed `type` to `offer_type` in the CreateOfferModal.

### 2. Check Browser Console

**Steps:**
1. Open merchant dashboard: http://localhost:3000/merchant/dashboard
2. Press **F12** to open Developer Tools
3. Go to **Console** tab
4. Try creating an offer
5. Look for error messages

**What to check:**
```javascript
// Should see POST request
POST /api/p2p/offers

// Click on the request in Network tab
// Check "Payload" - should show all fields
// Check "Response" - shows the actual error message
```

### 3. Check Merchant Status

The API validates that merchant is "approved":

```sql
-- Run this in Supabase SQL Editor to check your merchant
SELECT merchant_id, full_name, status 
FROM p2p_merchants 
WHERE merchant_id = 'YOUR_MERCHANT_ID';
```

**If status is NOT 'approved':**
- Login as admin
- Go to admin panel
- Approve the merchant

### 4. Check Payment Method Format

Payment method must be an object with these properties:
```javascript
{
  "type": "bkash",
  "label": "bKash",
  "logo": "/payment-logos/bkash.png",
  "details": "01712345678"
}
```

**If you don't have payment methods saved:**
1. Go to Profile Settings tab
2. Add at least one payment method
3. Then try creating offer again

### 5. Enable Detailed Error Logging

**Modify the API route temporarily:**

Edit `app/api/p2p/offers/route.ts` and add logging:

```typescript
export async function POST(request: Request) {
  try {
    const body = await request.json()
    console.log('📥 Received offer data:', body) // ADD THIS
    
    const {
      merchant_id,
      offer_type,
      // ... rest of code
    } = body

    // Check what's missing
    console.log('Validating fields:', { // ADD THIS
      merchant_id: !!merchant_id,
      offer_type: !!offer_type,
      token: !!token,
      crypto_amount: !!crypto_amount,
      price: !!price,
      total_amount: !!total_amount,
      payment_method: !!payment_method,
      min_order: !!min_order,
      max_order: !!max_order
    })

    // ... rest of validation
  }
}
```

Then check the terminal where `npm run dev` is running for the logs.

## Quick Test

Try this in browser console on the merchant dashboard page:

```javascript
// Test API directly
fetch('/api/p2p/offers', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    merchant_id: 'YOUR_MERCHANT_ID', // Replace with your actual ID
    offer_type: 'sell',
    token: 'USDT',
    crypto_amount: 100,
    price: 110,
    total_amount: 11000,
    payment_method: {
      type: 'bkash',
      label: 'bKash',
      logo: '/payment-logos/bkash.png',
      details: '01712345678'
    },
    min_order: 1000,
    max_order: 10000
  })
})
.then(r => r.json())
.then(data => console.log('Response:', data))
.catch(err => console.error('Error:', err))
```

## Most Likely Issue

Based on the 400 errors, it's probably one of these:

1. **Payment method not selected** (dropdown showing empty)
   - Solution: Add payment method in Profile Settings first

2. **Merchant not approved** 
   - Solution: Check merchant status in database

3. **Field validation failing** (NaN values)
   - Solution: Ensure all number inputs have values before submitting

## Next Steps

1. Refresh the merchant dashboard page (Ctrl+F5)
2. Open browser console (F12)
3. Try creating an offer
4. Check what error message appears in:
   - Browser console
   - Network tab → Response
   - Terminal where dev server is running

**Report back what you see!** 🔍
