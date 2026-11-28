# 🔧 Troubleshooting "Insufficient Balance" Error

## ✅ What We Know

### API Level — Working Perfectly:
- ✅ $1 USDC: Success
- ✅ $38 USDC: Success  
- ✅ Balance check: Correct ($40 USDC)
- ✅ Transaction creation: Working
- ✅ Paymaster: Active

**Conclusion:** Backend is 100% working.

---

## ❌ Where the Error Occurs

Based on your screenshot, error happens during **SDK execution**:

```
[Send] SDK execute error: {}
[Send] Exception: 
```

This means:
1. ✅ API call succeeded
2. ✅ Challenge created
3. ❌ SDK failed during PIN entry/signing

---

## 🐛 Possible Causes

### 1. **Browser Cache Issue**
Old JavaScript code cached in browser.

**Solution:**
```
1. Press Ctrl + Shift + R (Hard refresh)
2. Or: F12 → Network tab → Check "Disable cache"
3. Or: Clear browser cache completely
```

### 2. **Circle SDK Issue**
SDK fails to load or initialize properly.

**Check:**
```javascript
// Open browser console (F12) and run:
import('@circle-fin/w3s-pw-web-sdk')
  .then(() => console.log('✅ SDK loaded'))
  .catch(e => console.error('❌ SDK error:', e))
```

### 3. **Wrong Amount Entered**
Entered amount that exceeds max sendable.

**Check:**
- Did you click "Max" button?
- Or manually typed amount?
- Was it close to $40?

### 4. **PIN Entry Cancelled**
User cancelled PIN entry or timed out.

**Symptoms:**
- PIN modal appears
- You close it or wait too long
- Error: "insufficient balance" (misleading)

---

## 🔍 Debug Steps

### Step 1: Check Browser Console

```
1. Open dev tools (F12)
2. Go to Console tab
3. Clear console
4. Try sending again
5. Look for these logs:

Expected output:
[Send] API call starting...
[Send] Challenge created: xxx-xxx-xxx
[Send] SDK initializing...
[Send] Transaction signed successfully ✅

Actual error probably shows:
[Send] SDK execute error: {...}
```

### Step 2: Check Network Tab

```
1. F12 → Network tab
2. Try sending
3. Find: /api/circle/withdraw
4. Click on it
5. Check Response tab

Should show:
{
  "challengeId": "...",
  "userToken": "...",
  "encryptionKey": "..."
}

If shows error, that's the problem.
```

### Step 3: Test with Small Amount

```
1. Try sending $1 USDC first
2. If that works, gradually increase
3. Find exact threshold where it fails
```

---

## ✅ Solutions

### Solution 1: Hard Refresh Browser

```bash
# In browser:
Ctrl + Shift + R

# Or clear cache:
Ctrl + Shift + Delete → Clear cache
```

### Solution 2: Restart Dev Server

```bash
# Stop server (Ctrl + C in terminal)
# Then restart:
npm run dev
```

### Solution 3: Use Conservative Amount

Instead of:
- ❌ $38.00 (might be too close to limit)

Try:
- ✅ $35.00 (more buffer for gas)
- ✅ $30.00 (safest)

###  4: Check Exact Balance

```bash
npm run script:balances
```

Make sure you're logged in as the right user.

### Solution 5: Try Different Chain

If Sepolia not working, try:
- Base Sepolia ($20 USDC, $0.50 gas reserve)
- Arbitrum Sepolia ($20 USDC, $0.50 gas reserve)

Cheaper gas = easier to test.

---

## 🧪 Testing Checklist

- [ ] Browser cache cleared (Ctrl + Shift + R)
- [ ] Dev server restarted
- [ ] Logged into correct account
- [ ] Checked actual balance (`npm run script:balances`)
- [ ] Tried small amount first ($1-5)
- [ ] Browser console shows no errors
- [ ] Network tab shows successful API response

---

## 💡 Quick Test

Run this in terminal to verify backend works:

```bash
# Test $1
npm run script:simulate 1

# Test $35
npm run script:simulate 35

# Test $38
npm run script:simulate 38
```

All should show ✅ Success.

If terminal tests work but browser doesn't → **Browser issue**.

---

## 🎯 Most Likely Cause

Based on your error screenshot:

**SDK execution fails**, not API.

**Most Common Reasons:**
1. **Browser cached old code** → Hard refresh
2. **PIN entry timeout** → Try again faster
3. **Circle SDK initialization issue** → Check console

**Solution:**
```
1. Hard refresh: Ctrl + Shift + R
2. Try sending $10 (not max)
3. Enter PIN quickly when prompted
4. Check browser console for actual error
```

---

## 📸 What to Check

Take screenshot of:
1. **Browser console** (F12 → Console tab)
2. **Network tab** (/api/circle/withdraw response)
3. **Amount you entered**
4. **Which chain you're using**

Send these and I can pinpoint exact issue.

---

## 🚨 Emergency Fix

If nothing works:

### Nuclear Option:

```bash
# 1. Stop dev server
Ctrl + C

# 2. Clear Next.js cache
rm -rf .next

# 3. Clear node modules (optional, takes time)
rm -rf node_modules
npm install

# 4. Restart
npm run dev
```

Then:
1. Clear browser cache
2. Hard refresh (Ctrl + Shift + R)
3. Try again

---

## ✅ Expected Behavior

### When Everything Works:

1. Click Send
2. Enter amount ($1-35)
3. Click "Send X USDC"
4. PIN modal appears
5. Enter PIN
6. ✅ Success message

### Your Current Behavior:

1. Click Send
2. Enter amount
3. Click "Send X USDC"
4. ??? (What happens here?)
5. ❌ Error: "insufficient balance"

**Tell me what happens at step 4** — that's where the problem is.

---

## 📞 Next Steps

Please provide:
1. **Exact amount** you tried to send
2. **Screenshot** of browser console
3. **Screenshot** of Network tab (/api/circle/withdraw)
4. What happens when you click "Send" button

Then I can give you exact fix.
