# 🚀 Database Setup করার সহজ উপায়

## Step 1: Supabase Dashboard খোলো

1. যাও: https://supabase.com/dashboard
2. তোমার project select করো (LumiaPay)

## Step 2: SQL Editor খোলো

1. Left sidebar এ **"SQL Editor"** click করো
2. **"New query"** button click করো

## Step 3: SQL File Copy করো

1. এই folder এ `COMPLETE_DATABASE_SETUP.sql` file আছে
2. File টা open করো (Notepad বা VS Code দিয়ে)
3. **সব content copy করো** (Ctrl+A, Ctrl+C)

## Step 4: Supabase এ Paste করো

1. SQL Editor এ paste করো (Ctrl+V)
2. নিচে **"Run"** button আছে - সেটা click করো
3. Wait করো... (5-10 seconds)

## Step 5: Success Message দেখো

যদি সফল হয়, তাহলে দেখবে:
```
✅ ✅ ✅ DATABASE SETUP COMPLETE! ✅ ✅ ✅

Created tables:
  - p2p_merchants
  - p2p_orders
  - p2p_order_messages
  - p2p_merchant_applications
  - admin_users (4 admins added)
  - admin_activity_log

Admin users added:
  - iriyadh25@gmail.com (super_admin)
  - ssraboni833@gmail.com
  - aksharanahiyan@gmail.com
  - iriyadh30@gmail.com

All set! Your P2P system is ready to use! 🚀
```

## Step 6: Storage Bucket তৈরি করো

1. Left sidebar এ **"Storage"** click করো
2. **"Create a new bucket"** button click করো
3. Bucket name লেখো: `p2p-merchant-docs`
4. **Public bucket: NO** (unchecked রাখো)
5. **Create bucket** click করো

## ✅ Done!

এখন তোমার browser এ যাও:
- http://localhost:3000/p2p
- http://localhost:3000/admin/p2p/applications

সব কাজ করবে! 🎉

---

## 🐛 যদি Error আসে:

### Error: "relation already exists"
- কোন সমস্যা নেই, ignore করো
- এটা মানে table আগে থেকেই আছে

### Error: "permission denied"
- তোমার project এ admin access আছে কিনা check করো

### Error: "syntax error"
- Ensure করো পুরো SQL file properly copy হয়েছে
- File এর শুরু এবং শেষ সব copy হয়েছে কিনা

---

## ✅ Verify Setup

Check করো database properly setup হয়েছে কিনা:

```sql
-- এই query run করো SQL Editor এ:
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE 'p2p%';
```

দেখবে:
- p2p_merchants
- p2p_orders
- p2p_order_messages
- p2p_merchant_applications

এই 4টা table দেখলে মানে successful! ✅
