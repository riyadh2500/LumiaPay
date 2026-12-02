# 🔍 Debug: Profile Picture & Payment Method না দেখানোর সমস্যা

## 🚨 সমস্যা
Screenshot-এ দেখা যাচ্ছে:
1. ❌ Profile picture দেখাচ্ছে না - শুধু "S" initial
2. ❌ Payment Method "N/A" দেখাচ্ছে

## 📊 Debug করার জন্য

### Step 1: Browser Console Check করুন

1. P2P Marketplace page-এ যান: http://localhost:3000/p2p
2. **F12** press করুন (Developer Tools)
3. **Console** tab-এ যান
4. Page refresh করুন (**Ctrl+R**)

**কি দেখবেন:**
```javascript
📊 Loaded offers: {...}
Offer 1: {
  merchant: "Sultana",
  profile_pic: null,  // ⬅️ এখানে null/undefined থাকলে সমস্যা
  payment_method: {...}, // ⬅️ এই structure দেখুন
  token: "USDT"
}
```

**এই info আমাকে জানান!**

---

### Step 2: Supabase-এ Data Check করুন

Supabase SQL Editor-এ যান এবং run করুন:

```sql
-- Check your offers
SELECT 
  o.id,
  o.merchant_id,
  o.token,
  o.payment_method,
  m.full_name,
  m.profile_picture_url
FROM p2p_offers o
LEFT JOIN p2p_merchants m ON o.merchant_id = m.merchant_id
WHERE o.merchant_id = 'LMP078274746';
```

**Result দেখুন:**
- `payment_method` column-এ কি আছে?
- `profile_picture_url` column আছে কিনা? (null হতে পারে)

---

## 🔧 সমাধান

### সমস্যা #1: Profile Picture

**কারণ:** Database-এ `profile_picture_url` column নেই বা null

**সমাধান A: Column Add করুন**

```sql
ALTER TABLE p2p_merchants 
ADD COLUMN IF NOT EXISTS profile_picture_url TEXT;
```

**সমাধান B: Profile Upload করুন**

1. Merchant Dashboard → Profile Settings
2. Edit button click
3. Choose File → picture select
4. Save Changes

---

### সমস্যা #2: Payment Method "N/A"

**কারণ:** `payment_method` data ঠিকমতো store হয়নি

**Check করুন:**

Browser Console-এ যে data দেখাচ্ছে:
```javascript
payment_method: {
  type: "bkash",
  label: "bKash", 
  logo: "/payment-logos/bkash.png",
  details: "01712345678"
}
```

**যদি এরকম না হয়**, তাহলে offer create করার সময় payment method সঠিকভাবে select করা হয়নি।

**সমাধান:** নতুন offer create করুন এবং payment method carefully select করুন।

---

## 🧪 Test Cases

### Test 1: Payment Method Structure

Supabase SQL-এ:
```sql
SELECT payment_method FROM p2p_offers 
WHERE merchant_id = 'LMP078274746' 
LIMIT 1;
```

**Expected:**
```json
{
  "type": "bkash",
  "label": "bKash",
  "logo": "/payment-logos/bkash.png", 
  "details": "01712345678"
}
```

**যদি এরকম না থাকে:**
- Offer আবার create করুন
- Payment method dropdown থেকে select করুন

### Test 2: Profile Picture

```sql
SELECT profile_picture_url 
FROM p2p_merchants 
WHERE merchant_id = 'LMP078274746';
```

**যদি NULL থাকে:**
- Profile Settings-এ গিয়ে picture upload করুন
- অথবা SQL দিয়ে manually set করুন:

```sql
UPDATE p2p_merchants
SET profile_picture_url = 'YOUR_IMAGE_URL_OR_DATA_URI'
WHERE merchant_id = 'LMP078274746';
```

---

## ✅ এখন কি করবেন

1. **Browser Console check করুন** (F12 → Console)
   - Loaded offers log দেখুন
   - Payment method structure দেখুন
   - Screenshot নিয়ে আমাকে দেখান

2. **Supabase data check করুন**
   - SQL query run করুন
   - payment_method এবং profile_picture_url দেখুন
   - Result আমাকে জানান

3. **Page refresh করুন**
   - http://localhost:3000/p2p
   - Ctrl+F5 (hard refresh)
   - Console log check করুন

---

## 📸 আমাকে যা দরকার

1. **Browser Console-এর screenshot** (F12 → Console tab)
2. **Supabase query result** (payment_method এবং profile_picture_url)
3. যদি কোনো error থাকে সেটা

এই info দিলে আমি exact সমাধান দিতে পারবো! 🎯
