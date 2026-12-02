# ⚡ Quick Test Guide - P2P Offers System

## 🚨 CRITICAL FIRST STEP - Run Database Migration

**Before anything else, you MUST run this SQL:**

1. **Open Supabase SQL Editor:**
   - Go to: https://xmdeksqnzhvijaeblwhw.supabase.co/project/xmdeksqnzhvijaeblwhw/sql

2. **Copy & Run Migration:**
   - Open file: `supabase/migrations/011_create_p2p_offers.sql`
   - Copy ALL the SQL code
   - Paste into Supabase SQL editor
   - Click **"RUN"**

3. **Verify Success:**
   - You should see: "Success. No rows returned"
   - This created the `p2p_offers` table

**Without this step, the API will fail! Don't skip this!**

---

## ✅ Step-by-Step Testing

### 1. Access Merchant Dashboard

**URL:** http://localhost:3000/p2p/merchant/login

**Login with your approved merchant credentials:**
- Merchant ID: (your merchant ID)
- Password: (your merchant password)

### 2. Create a Test Offer

1. Click on **"My Offers"** tab in the dashboard
2. Click **"Create New Offer"** button
3. Fill in the form:

   **Example Sell Offer (User will BUY):**
   - Type: **Sell Crypto** ✅
   - Token: **USDT**
   - Crypto Amount: **100**
   - Price: **110** (BDT per USDT)
   - Total: **11000** (auto-calculated)
   - Payment Method: **Select bKash** (from your saved methods)
   - Min Order: **1000** BDT
   - Max Order: **10000** BDT

   **Example Buy Offer (User will SELL):**
   - Type: **Buy Crypto** ✅
   - Token: **USDC**
   - Crypto Amount: **50**
   - Price: **115** (BDT per USDC)
   - Total: **5750**
   - Payment Method: **Select Nagad**
   - Min Order: **500** BDT
   - Max Order: **5000** BDT

4. Click **"Create Offer"**
5. You should see success message
6. The offer appears in your "My Offers" list

### 3. View in P2P Marketplace

**URL:** http://localhost:3000/p2p

#### Test Perspective Inversion:

**If you created "Sell Crypto" offer:**
- Go to **BUY** tab
- You should see your offer there
- It shows "Buy Now" button (user perspective)

**If you created "Buy Crypto" offer:**
- Go to **SELL** tab  
- You should see your offer there
- It shows "Sell Now" button (user perspective)

#### What to Check:
- ✅ Merchant name displays correctly
- ✅ Profile picture shows (or initials if no picture)
- ✅ Token badge displays (USDT, USDC, etc.)
- ✅ Crypto amount shows correctly
- ✅ Price in BDT is correct
- ✅ Min/Max order limits display
- ✅ Payment method shows with logo
- ✅ "Verified" badge appears
- ✅ Buy/Sell button works

### 4. Test Filters

1. **Token Filter:**
   - Select "USDT" from dropdown
   - Only USDT offers should show

2. **Payment Method Filter:**
   - Select "bKash"
   - Only bKash offers should show

3. **Search:**
   - Type merchant name
   - Should filter to that merchant's offers

### 5. Test Multiple Offers

Create 2-3 more offers with:
- Different tokens (USDT, USDC, BTC)
- Different types (Buy and Sell)
- Different payment methods

**Check:**
- All offers appear in correct tabs
- Filters work properly
- Each offer card displays correctly

### 6. Test Delete Offer

1. Go back to merchant dashboard
2. Find an offer in "My Offers"
3. Click delete button (trash icon)
4. Confirm deletion
5. Go to marketplace
6. Verify offer is gone

---

## 🔍 Troubleshooting

### "No Offers Found" in Marketplace

**Check:**
1. ✅ Did you run the SQL migration?
2. ✅ Is your merchant status = 'approved'?
3. ✅ Did the offer create successfully?
4. ✅ Are you looking in the correct tab?
   - Merchant "Sell" → User "BUY" tab
   - Merchant "Buy" → User "SELL" tab

**Debug in Browser:**
```javascript
// Open Developer Console (F12) on /p2p page
// Go to Network tab
// Refresh page
// Look for /api/p2p/offers request
// Click it and check Response tab
// Should show array of offers
```

### "Failed to create offer" Error

**Check:**
1. ✅ Open browser console (F12)
2. ✅ Look for error message in console
3. ✅ Check Network tab → POST request to /api/p2p/offers
4. ✅ Click request → Response tab → see error details

**Common Issues:**
- Missing payment method (must have at least one saved)
- Invalid merchant_id
- Database migration not run

### API Returns 404

**Solution:**
- Server needs restart after creating API route
- Already done - dev server is running fresh

### Offers Show But Can't Click

**Check:**
1. ✅ Browser console for errors
2. ✅ Verify OrderCreationWizard loads
3. ✅ Check if button onClick is firing

---

## 📊 Expected Results

### In Merchant Dashboard:
```
My Offers Tab:
┌─────────────────────────────────────┐
│ ✅ Create New Offer Button         │
├─────────────────────────────────────┤
│ 📊 Offer Card #1                   │
│    SELL | 100 USDT @ 110 BDT       │
│    Total: 11000 BDT                 │
│    Payment: bKash (01712345678)     │
│    Min: 1000 | Max: 10000           │
│    [🗑️ Delete]                      │
├─────────────────────────────────────┤
│ 📊 Offer Card #2                   │
│    BUY | 50 USDC @ 115 BDT         │
│    ...                              │
└─────────────────────────────────────┘
```

### In P2P Marketplace (User View):
```
BUY Tab (shows merchant SELL offers):
┌─────────────────────────────────────┐
│ 👤 Merchant Name     [✓ Verified]   │
│ USDT • bKash                        │
├─────────────────────────────────────┤
│ Amount: 100 USDT                    │
│ Price: 110 BDT                      │
│ Min Order: 1000 BDT                 │
│ Max Order: 10000 BDT                │
├─────────────────────────────────────┤
│ Payment: 📱 bKash (01712345678)    │
├─────────────────────────────────────┤
│        [Buy Now →]                  │
└─────────────────────────────────────┘
```

---

## ✨ Success Criteria

You'll know everything works when:

1. ✅ **Migration runs successfully** (no errors in Supabase)
2. ✅ **Offer creation succeeds** (shows in dashboard)
3. ✅ **Offer appears in marketplace** (correct tab)
4. ✅ **Perspective is inverted** (Sell→Buy tab, Buy→Sell tab)
5. ✅ **All details display** (amount, price, payment method, limits)
6. ✅ **Filters work** (token, payment, search)
7. ✅ **Delete works** (removes from both dashboard and marketplace)

---

## 🎯 Next: Test Flow

After basic testing, you can:
1. Test as a regular user (not merchant)
2. Click "Buy Now" or "Sell Now" on an offer
3. Test the order creation wizard
4. Create multiple merchant accounts
5. Test with different cryptocurrencies

---

## 📞 Need Help?

**Check these files for detailed info:**
- `P2P_OFFERS_IMPLEMENTATION.md` - Full technical documentation
- `MIGRATION_INSTRUCTIONS.md` - Migration guide
- Server logs in terminal where `npm run dev` is running

**Server is running at:**
- Local: http://localhost:3000
- Network: http://192.168.1.126:3000

Good luck! 🚀
