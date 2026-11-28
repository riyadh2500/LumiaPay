# 🛠️ LumiaPay Scripts

Useful development and testing scripts for LumiaPay.

## 📋 Available Scripts

### 1. **Check Balances**
Check all wallet balances for a user.

```bash
npx tsx scripts/check-balances.ts [userId]
```

**Example:**
```bash
# Default user (ssraboni833@gmail.com)
npx tsx scripts/check-balances.ts

# Specific user
npx tsx scripts/check-balances.ts 96afe666-3b53-4b57-8014-8248dac82331
```

---

### 2. **Find Circle Users**
Find all users who have Circle wallets and show their balances.

```bash
npx tsx scripts/find-circle-users.ts
```

This will scan all Supabase users and show which ones have Circle wallets.

---

### 3. **Test Sepolia Withdraw**
Test USDC withdrawal from Ethereum Sepolia with Paymaster (gas paid in USDC).

```bash
npx tsx scripts/test-sepolia-withdraw.ts
```

**Note:** This creates a transaction challenge but doesn't complete it (requires user PIN).

---

### 4. **Test Withdraw API**
Test the withdraw API logic without browser/frontend.

```bash
npx tsx scripts/test-withdraw-api.ts
```

This simulates the entire API flow and verifies Paymaster is working.

---

### 5. **Get Test Users**
List all Supabase users with their IDs.

```bash
npx tsx scripts/get-test-user.ts
```

---

### 6. **Monitor Server**
Check if dev server is running and healthy.

```bash
npx tsx scripts/monitor-server.ts
```

---

### 7. **Quick API Test**
Test API connectivity.

```bash
npx tsx scripts/quick-test.ts
```

---

## 🔑 Test Users

### Default Test User:
- **Email:** ssraboni833@gmail.com
- **User ID:** `96afe666-3b53-4b57-8014-8248dac82331`

**Balances:**
- Ethereum Sepolia: $40 USDC + €20 EURC
- Arbitrum Sepolia: $20 USDC
- Base Sepolia: $20 USDC + €20 EURC
- Optimism Sepolia: $20 USDC
- Polygon Amoy: $20 USDC
- Avalanche Fuji: $20 USDC + €20 EURC
- Monad Testnet: $20 USDC
- Arc Testnet: ~$19 USDC + €40 EURC

---

## 🚀 Quick Start

1. **Start dev server:**
   ```bash
   npm run dev
   ```

2. **Check server health:**
   ```bash
   npx tsx scripts/monitor-server.ts
   ```

3. **Check user balances:**
   ```bash
   npx tsx scripts/check-balances.ts
   ```

4. **Test Paymaster on Sepolia:**
   ```bash
   npx tsx scripts/test-sepolia-withdraw.ts
   ```

---

## 🐛 Troubleshooting

### "Failed to fetch" error in browser:
1. Check if dev server is running: `npx tsx scripts/monitor-server.ts`
2. If not running: `npm run dev`
3. Clear browser cache and reload

### "Cannot find the userId" error:
- User hasn't created Circle wallet yet
- Use `scripts/find-circle-users.ts` to find users with wallets

### Paymaster not working on Monad:
- Monad testnet doesn't support Circle Paymaster yet
- Use Ethereum Sepolia, Arbitrum, Base, or Optimism instead

---

## 📝 Notes

- All scripts use `.env.local` for configuration
- Scripts require `dotenv` package (already installed)
- Some scripts require active Circle API keys
- Server must be running for browser/API tests

---

## 🔗 Resources

- [Circle Docs](https://developers.circle.com/)
- [Next.js Docs](https://nextjs.org/docs)
- [Supabase Docs](https://supabase.com/docs)
