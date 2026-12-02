# ✅ আপডেট: Wallet Address এবং শুধু Stablecoin Support

## 🎯 আপনার Requirements:

### 1. **User Wallet Address সংগ্রহ করা** ✅
- Order create করার সময় user এর wallet address নিতে হবে
- Buy order: Crypto পাঠানোর address
- Sell order: Crypto পাঠানোর address

### 2. **শুধু USDC এবং EURC Support** ✅
- অন্য tokens (USDT, BTC, ETH, BNB, BUSD) সরিয়ে দেওয়া হয়েছে
- শুধু stablecoin support করবে

---

## ✅ কি কি করা হয়েছে:

### **Fix #1: Token List - শুধু USDC & EURC**

**Files Updated:**
1. `components/merchant/dashboard.tsx` - Offer creation modal
2. `components/p2p/marketplace.tsx` - Token filter

**পরিবর্তন:**
```javascript
// আগে
const tokens = ['USDT', 'USDC', 'BTC', 'ETH', 'BNB', 'BUSD', 'EURC'];

// এখন
const tokens = ['USDC', 'EURC']; // Only stablecoins
```

**Default Token:** USDC (আগে USDT ছিল)

---

### **Fix #2: Wallet Address Input Added**

**File:** `components/p2p/order-creation-wizard.tsx`

**Added:**
1. **New State:** `walletAddress`
2. **Input Field:** Step 1-এ wallet address input
3. **Validation:** 
   - Required field (must not be empty)
   - Must start with "0x" (EVM address)
   - Next button disabled until valid address provided
4. **Helper Text:**
   - Buy: "📥 USDC will be sent to this address after payment confirmation"
   - Sell: "📤 You need to send USDC from this address"
5. **Summary:** Step 3-এ wallet address দেখায় (shortened: 0x1234...5678)
6. **API:** Order creation-এ `wallet_address` field include করা হয়েছে

---

## 🎨 Order Creation Wizard Flow:

### **Step 1: Amount & Token**
```
┌─────────────────────────────────────┐
│ Select Token: [USDC ▼]             │
│ Select Chain: [Arc Testnet ▼]      │
│ Amount: [100] USDC                  │
│ ≈ ৳12,400 BDT                       │
│                                     │
│ Your Wallet Address (To Receive) *  │
│ [0x742d35Cc6634C0532925a3b8...]    │
│ 📥 USDC will be sent to this        │
│    address after payment            │
│    confirmation                     │
│                                     │
│ Merchant: Sultana                   │
│ Success Rate: 99.60%                │
│                                     │
│           [Next →]                  │
└─────────────────────────────────────┘
```

### **Step 2: Payment Method**
```
┌─────────────────────────────────────┐
│ Select Payment Method:              │
│                                     │
│ ○ bKash - 01712345678              │
│ ○ Nagad - 01898765432              │
│                                     │
│ [← Back]         [Next →]          │
└─────────────────────────────────────┘
```

### **Step 3: Confirmation**
```
┌─────────────────────────────────────┐
│ Order Summary                       │
│                                     │
│ Type: Buy USDC                      │
│ Amount: 100 USDC                    │
│ Chain: Arc Testnet                  │
│ Your Wallet: 0x742d...8c35          │
│ Fiat Amount: ৳12,400 BDT            │
│ Payment Method: bKash               │
│ Merchant: Sultana                   │
│                                     │
│ [← Back]    [Create Order 🔒]      │
└─────────────────────────────────────┘
```

---

## 🔐 Validation Rules:

### Wallet Address:
- ✅ Required field
- ✅ Must start with "0x"
- ✅ Min length: 42 characters (0x + 40 hex chars)
- ❌ Invalid format → Error message shown
- ❌ Empty → "Next" button disabled

### Amount:
- ✅ Must be > 0
- ✅ Decimal allowed
- ❌ Empty or 0 → "Next" button disabled

### Token Selection:
- ✅ Only USDC or EURC
- ✅ USDC selected by default

---

## 🧪 Testing Guide:

### **Test 1: Offer Creation (Merchant)**
```
1. Login as merchant
2. My Offers → Create Offer
3. Check token dropdown
   ✅ Should only show: USDC, EURC
   ✅ USDC should be selected by default
4. Create offer successfully
```

### **Test 2: Order Creation (User)**
```
1. Go to P2P marketplace
2. Click Buy/Sell button on any offer
3. Step 1 - Enter amount
4. Enter wallet address:
   - Valid: 0x742d35Cc6634C0532925a3b844E76735cd8f8c35
   - Invalid: 123456 (should show error)
5. Check validation:
   ✅ Next disabled without wallet
   ✅ Next disabled with invalid wallet
   ✅ Next enabled with valid wallet
6. Complete order flow
7. Check Step 3 summary
   ✅ Wallet address should be shown
```

### **Test 3: Buy vs Sell Text**
```
Buy Order:
✅ "Your Wallet Address (To Receive)"
✅ "📥 USDC will be sent to this address"

Sell Order:
✅ "Your Wallet Address (To Send From)"
✅ "📤 You need to send USDC from this address"
```

---

## 📊 Database Schema:

Order creation API-তে এখন এই field যাবে:

```json
{
  "merchant_id": "LMP078274746",
  "order_type": "buy",
  "token_symbol": "USDC",
  "chain_id": "Arc Testnet",
  "amount": 100,
  "fiat_amount": 12400,
  "wallet_address": "0x742d35Cc6634C0532925a3b844E76735cd8f8c35",
  "payment_method": "bkash",
  "payment_details": {...}
}
```

---

## ✅ Summary:

### ডোনে:
1. ✅ Token list থেকে সব tokens সরিয়ে শুধু **USDC** এবং **EURC** রাখা হয়েছে
2. ✅ Order wizard-এ **Wallet Address input** add করা হয়েছে
3. ✅ Proper **validation** implement করা হয়েছে
4. ✅ Buy/Sell এর জন্য আলাদা **helper text**
5. ✅ Summary-তে wallet address **display** করা হয়েছে
6. ✅ API call-এ wallet_address **include** করা হয়েছে

### এখন Test করুন:
```
1. Browser hard refresh: Ctrl + Shift + R
2. P2P marketplace → Click Buy/Sell
3. Check wallet address field appears
4. Try valid and invalid addresses
5. Complete order flow
```

**সব ঠিক থাকলে order তৈরি হবে এবং user এর wallet address সঠিকভাবে save হবে!** ✅
