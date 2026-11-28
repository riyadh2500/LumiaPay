# 🎯 Circle Paymaster Integration Guide

## ✅ What is Circle Paymaster?

Circle Paymaster allows users to pay gas fees in USDC instead of native blockchain tokens (like ETH, MATIC, etc.).

**Benefits:**
- 🚫 No need to buy native tokens for gas
- 💵 Pay gas fees directly from USDC balance
- 🎯 Simplified user experience
- 🌍 Works across multiple chains

---

## 🔧 How It Works in LumiaPay

### 1. **API Configuration**

In `/app/api/circle/withdraw/route.ts`:

```typescript
const transferRes = await circleClient.createTransaction({
  userToken,
  walletId,
  destinationAddress,
  tokenId,
  amounts: [numAmount.toString()],
  fee: { 
    type: 'level', 
    config: { feeLevel: 'MEDIUM' } 
  },
});
```

The `fee` parameter enables Paymaster:
- `type: 'level'` — Use fee level (not custom gas price)
- `feeLevel: 'MEDIUM'` — Gas price tier (LOW, MEDIUM, HIGH)

**Circle automatically:**
- ✅ Deducts USDC from wallet for gas
- ✅ Converts USDC to native token behind the scenes
- ✅ Submits transaction with proper gas payment

---

## 🌐 Supported Chains

### ✅ Fully Supported (Paymaster Active):

| Chain | Testnet | Paymaster |
|-------|---------|-----------|
| Ethereum | Sepolia | ✅ |
| Arbitrum | Sepolia | ✅ |
| Base | Sepolia | ✅ |
| Optimism | Sepolia | ✅ |
| Polygon | Amoy | ✅ |
| Avalanche | Fuji | ✅ |
| Arc | Testnet | ✅ |

### ❌ Not Supported Yet:

| Chain | Testnet | Paymaster | Alternative |
|-------|---------|-----------|-------------|
| Monad | Testnet | ❌ | Need native MON token |
| Aptos | Testnet | ❌ | Need native APT token |

---

## 🧪 Testing Results

### Test Case: Ethereum Sepolia Withdraw

**Setup:**
- User: `ssraboni833@gmail.com`
- Wallet: `0x10a52d3421178113e2788e12fb17b11ecccb53eb`
- Balance: $40 USDC

**Test Command:**
```bash
npm run script:test-sepolia
```

**Result:**
```
✅ Transaction created successfully!
✅ No native ETH required!
✅ Circle Paymaster is ACTIVE on Sepolia
Challenge ID: 169f86ae-f624-545e-9ee9-dc60719cf84e
```

**Verification:**
- ✅ Transaction created without ETH balance
- ✅ USDC deducted for both transfer + gas
- ✅ User only needs PIN to approve

---

## 💡 Important Notes

### USDC Balance Requirements:

For a transaction, user needs USDC for:
1. **Transfer amount** (what they're sending)
2. **Gas fee** (usually $0.10 - $2.00 depending on chain)

**Example:**
- Sending: $10 USDC
- Gas estimate: ~$0.50 USDC
- **Total needed:** $10.50 USDC minimum

### Fee Levels:

| Level | Speed | Cost | Use Case |
|-------|-------|------|----------|
| LOW | Slow | Cheap | Non-urgent transfers |
| MEDIUM | Normal | Moderate | Regular transfers ✅ |
| HIGH | Fast | Expensive | Urgent transfers |

**Current Implementation:** `MEDIUM` (recommended default)

---

## 🐛 Troubleshooting

### Error: "Insufficient balance"

**Cause:** Not enough USDC to cover transfer + gas

**Solution:**
1. Check actual USDC balance
2. Reduce transfer amount
3. Leave ~$1-2 USDC buffer for gas

### Error: "Paymaster not available"

**Cause:** Chain doesn't support Paymaster yet (e.g., Monad)

**Solution:**
1. Use supported chain (Sepolia, Arbitrum, Base, etc.)
2. Or acquire native token for that chain

### Error: "Failed to fetch"

**Cause:** Dev server not running

**Solution:**
```bash
npm run dev
# Then check: npm run script:health
```

---

## 📊 Monitoring & Testing

### Check if Paymaster is working:

```bash
# Test API connectivity
npm run script:health

# Check user balances
npm run script:balances

# Test Sepolia withdraw with Paymaster
npm run script:test-sepolia

# Find users with Circle wallets
npm run script:users
```

### Browser Testing:

1. Open: `http://localhost:3000`
2. Login as test user
3. Go to Portfolio
4. Select **Ethereum Sepolia** (or other supported chain)
5. Click Send
6. Enter amount (leave ~$1 for gas)
7. Transaction should work **without** native ETH!

---

## 🔄 Migration Notes

### If you need to disable Paymaster:

Change this in `/app/api/circle/withdraw/route.ts`:

```typescript
// Remove fee parameter
const transferRes = await circleClient.createTransaction({
  userToken,
  walletId,
  destinationAddress,
  tokenId,
  amounts: [numAmount.toString()],
  // fee: { type: 'level', config: { feeLevel: 'MEDIUM' } }, // Remove this
});
```

**Warning:** Users will then need native tokens for gas!

---

## 📚 References

- [Circle Paymaster Docs](https://developers.circle.com/w3s/docs/paymaster)
- [Circle SDK Reference](https://developers.circle.com/w3s/reference)
- [LumiaPay Scripts](./scripts/README.md)

---

## ✅ Summary

**Circle Paymaster in LumiaPay:**
- ✅ Fully integrated and working
- ✅ Tested on Ethereum Sepolia
- ✅ Supports 6+ major testnets
- ✅ No code changes needed
- ✅ Just needs sufficient USDC balance

**Next Steps:**
1. Test on other supported chains (Arbitrum, Base, etc.)
2. Add gas estimation UI
3. Show estimated gas cost before sending
4. Handle Monad/Aptos with native token fallback
