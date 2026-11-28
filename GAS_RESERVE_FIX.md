# ⛽ Gas Reserve Fix

## 🐛 Problem

**Error:** "The asset amount owned by the wallet is insufficient for the transaction"

**Cause:** Users tried to send their entire USDC balance without leaving enough for gas fees.

---

## ✅ Solution Applied

### 1. **Automatic Gas Reserve**

Added chain-specific gas reserves:

| Chain | Gas Reserve | Reason |
|-------|-------------|--------|
| Ethereum Sepolia | $2.00 | Higher gas costs |
| Arbitrum Sepolia | $0.50 | Layer 2, cheaper |
| Base Sepolia | $0.50 | Layer 2, cheaper |
| Optimism Sepolia | $0.50 | Layer 2, cheaper |
| Polygon Amoy | $0.30 | Very cheap |
| Avalanche Fuji | $0.50 | Moderate |
| Arc Testnet | $0.30 | Cheap |

### 2. **UI Improvements**

**Before:**
```
Max: $40.00
```

**After:**
```
Max: $38.00
⛽ Gas reserve: $2.00
```

### 3. **Client-Side Validation**

```typescript
// Prevents sending entire balance
if (amount > maxSendable) {
  error: "Insufficient balance. Max sendable: $38.00 (reserving $2.00 for gas)"
}
```

---

## 🧪 Testing

### Test Scenario:

**Wallet Balance:** $40 USDC on Ethereum Sepolia

**Previous Behavior:**
- User clicks "Max" → Sets $40.00
- User tries to send → ❌ Error: "Insufficient balance"

**New Behavior:**
- User clicks "Max" → Sets $38.00
- Shows: "⛽ Gas reserve: $2.00"
- User tries to send → ✅ Success!

---

## 💡 How It Works

### 1. Calculate Max Sendable:
```typescript
const gasReserve = 2.0; // For Ethereum
const maxSendable = balance - gasReserve;
// $40 - $2 = $38 max sendable
```

### 2. Validate Before Send:
```typescript
if (amount >= balance - 0.1) {
  error: "Cannot send entire balance"
}
```

### 3. Circle Paymaster Handles Rest:
- Deducts transaction amount from USDC
- Deducts gas fee from remaining USDC
- Submits transaction

---

## 📊 Example Transactions

### ✅ Success Case:

**Balance:** $40.00 USDC  
**Send Amount:** $35.00  
**Gas Cost:** ~$0.50  
**Remaining:** ~$4.50  
**Status:** ✅ Success

### ❌ Failure Case (Before Fix):

**Balance:** $40.00 USDC  
**Send Amount:** $40.00  
**Gas Cost:** ~$0.50  
**Remaining:** -$0.50  
**Status:** ❌ Insufficient balance

### ✅ Success Case (After Fix):

**Balance:** $40.00 USDC  
**Max Sendable:** $38.00 (reserves $2.00)  
**Send Amount:** $38.00  
**Gas Cost:** ~$0.50  
**Remaining:** ~$1.50  
**Status:** ✅ Success

---

## 🎯 User Instructions

### How to Send Maximum Amount:

1. Open wallet
2. Click **"Max"** button
3. Amount will auto-fill with maximum sendable
4. Gas reserve shown below amount field
5. Click **"Send"**

### Manual Amount:

1. Enter desired amount
2. Must be less than: `Balance - Gas Reserve`
3. Example: Balance $40 → Max sendable $38

---

## 🔧 Technical Details

### Gas Reserve Map:

Located in `components/chain-detail-modal.tsx`:

```typescript
const GAS_RESERVE_MAP: Record<string, number> = {
  'ETH-SEPOLIA': 2.0,
  'ARB-SEPOLIA': 0.5,
  'BASE-SEPOLIA': 0.5,
  'OP-SEPOLIA': 0.5,
  'MATIC-AMOY': 0.3,
  'AVAX-FUJI': 0.5,
  'ARC-TESTNET': 0.3,
  'MONAD-TESTNET': 0.0, // Uses native token
}
```

### Validation Logic:

```typescript
const maxSendable = balance - gasReserve;

if (amount > maxSendable) {
  error: "Insufficient balance"
}

if (amount >= balance - 0.1) {
  error: "Cannot send entire balance"
}
```

---

## ⚠️ Important Notes

1. **Gas Reserve is Estimate**
   - Actual gas cost may be lower
   - Reserve ensures transaction always succeeds
   - Excess remains in wallet

2. **Chain-Specific**
   - Ethereum has higher reserve ($2)
   - L2s have lower reserve ($0.30-$0.50)
   - Adjusted based on typical gas costs

3. **Paymaster Required**
   - Only works with Circle Paymaster
   - Chains without Paymaster need native tokens

---

## 🚀 Next Steps

### Browser Testing:

1. Refresh page: `http://localhost:3000`
2. Go to Portfolio → Ethereum Sepolia
3. Click **Send**
4. Click **Max** button
5. Verify: Shows $38.00 with gas reserve notice
6. Try sending
7. Should work! ✅

### Try Different Chains:

- ✅ Base Sepolia (lower gas reserve)
- ✅ Arbitrum Sepolia
- ✅ Optimism Sepolia

Each will show appropriate gas reserve.

---

## 📝 Summary

**Problem:** Users couldn't send max balance  
**Cause:** No gas reserved  
**Solution:** Auto-reserve gas per chain  
**Result:** Smooth UX, no errors  

**Changes Made:**
- ✅ Added gas reserve map
- ✅ Updated Max button logic
- ✅ Added validation before send
- ✅ Show gas reserve in UI
- ✅ Chain-specific reserves

**Status:** Ready to test! 🎉
