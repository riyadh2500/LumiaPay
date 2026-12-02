# Admin Panel Guide - LumiaPay P2P

## 🔐 Admin Access

শুধুমাত্র **authorized admin users** এই panel access করতে পারবে।

### Current Admin Users:
1. iriyadh25@gmail.com
2. ssraboni833@gmail.com
3. aksharanahiyan@gmail.com
4. iriyadh30@gmail.com

---

## 🚀 Setup Instructions

### Step 1: Database Migration

Supabase Dashboard → SQL Editor → Run করুন:

```sql
-- Run migration 009
-- File: supabase/migrations/009_admin_users.sql
```

এটা করবে:
- ✅ `admin_users` table তৈরি করবে
- ✅ 4 জন admin user add করবে
- ✅ `is_admin()` function তৈরি করবে
- ✅ Admin activity logging setup করবে
- ✅ RLS policies update করবে

### Step 2: Access Admin Panel

1. **Login করুন** যেকোনো admin email দিয়ে:
   - যদি ইতিমধ্যে LumiaPay account থাকে → সেই email/password দিয়ে login
   - নতুন হলে → Signup করুন admin email দিয়ে

2. **Admin Panel Access:**
   ```
   http://localhost:3000/admin/p2p/applications
   ```

3. **Access Check:**
   - Admin email দিয়ে login করলে → Panel access পাবে
   - Non-admin email → "Access Denied" page দেখবে

---

## 📊 Admin Panel Features

### Dashboard Overview

#### Statistics Cards:
- **Pending Review** - হলুদ রঙে দেখাবে কতগুলো application review pending
- **Approved** - সবুজ রঙে approved applications এর সংখ্যা
- **Rejected** - লাল রঙে rejected applications
- **Total** - মোট applications

#### Refresh Button:
- Right side এ আছে
- Click করলে latest applications load হবে

---

## 📝 Application Review Process

### প্রতিটি Application Card এ দেখবে:

#### 1. **Basic Information**
- Full Name
- Email
- Phone
- Application Date

#### 2. **Generated Credentials** (Auto-created)
- **Merchant ID** - Example: `LMP845123456`
  - Copy icon দিয়ে clipboard এ copy করতে পারবে
  - Green হয়ে যাবে copied হলে
  
- **Password** - Example: `Hx7pQm3Tn9Rw`
  - Copy icon দিয়ে clipboard এ copy করতে পারবে
  - এই credentials merchant কে দিতে হবে

#### 3. **Trading Preferences**
- Experience level (Beginner/Intermediate/Experienced/Expert)
- Preferred tokens (USDC, USDT, EURC)
- Payment methods count

#### 4. **Uploaded Documents**
- **View NID** button - New tab এ NID document খুলবে
- **View Selfie** button - New tab এ selfie খুলবে

#### 5. **Action Buttons**

##### 🟢 Approve Application
- Click করলে confirmation চাইবে
- Approve হলে:
  - Application status `approved` হবে
  - `p2p_merchants` table এ merchant create হবে
  - Credentials active হবে
  - Merchant login করতে পারবে
  - Success message দেখাবে

##### 🔴 Reject Application
- Click করলে modal খুলবে
- Rejection reason লিখতে হবে (required)
- Confirm করলে:
  - Application status `rejected` হবে
  - Reason save হবে database এ
  - (Future) Applicant কে email যাবে reason সহ

---

## 📋 Workflow Example

### Scenario: New Merchant Application এসেছে

1. **Admin panel check করো:**
   - `/admin/p2p/applications` এ যাও
   - "Pending Review" card দেখো - 1 দেখাবে

2. **Application review করো:**
   - Applicant এর নাম, email, phone দেখো
   - Documents verify করো (NID + Selfie)
   - Trading preferences দেখো

3. **Documents verify:**
   - "View NID" click করো → নতুন tab এ খুলবে
   - Clear ছবি আছে কিনা check করো
   - NID number match করছে কিনা দেখো
   - "View Selfie" click করো
   - Person holding NID clearly দেখা যাচ্ছে কিনা

4. **Decision:**

   **If Approved:**
   - "Approve Application" green button click করো
   - Confirm করো
   - **Credentials copy করো:**
     - Merchant ID এর পাশে Copy icon
     - Password এর পাশে Copy icon
   - **Merchant কে send করো:**
     - Email/SMS/WhatsApp এ credentials পাঠাও
     - Login link: `https://lumiapay.com/p2p/merchant/login`

   **If Rejected:**
   - "Reject Application" red button click করো
   - Modal এ reason লিখো (clear and professional)
   - Example reasons:
     - "Documents are not clear, please resubmit with better quality"
     - "NID number does not match with document"
     - "Selfie verification failed"
   - Confirm rejection

5. **Post-approval:**
   - Application list থেকে সরে যাবে
   - Merchant login করতে পারবে provided credentials দিয়ে
   - Dashboard stats update হবে

---

## 🔧 Admin Functions

### Add New Admin (পরে করার জন্য)

যদি নতুন admin add করতে হয়:

```sql
INSERT INTO admin_users (email, full_name, role, is_active)
VALUES ('newadmin@email.com', 'Admin Name', 'admin', true);
```

**Roles:**
- `admin` - Regular admin (can approve/reject)
- `super_admin` - Can manage other admins (future feature)

### Remove Admin Access

```sql
UPDATE admin_users 
SET is_active = false 
WHERE email = 'admin@email.com';
```

### View Admin Activity Log

```sql
SELECT 
  admin_email,
  action,
  details,
  created_at
FROM admin_activity_log
ORDER BY created_at DESC
LIMIT 50;
```

---

## 📧 Sending Credentials to Merchants

### Email Template (যখন approve করবে):

```
Subject: LumiaPay Merchant Account Approved

Dear [Merchant Name],

Congratulations! Your merchant application has been approved.

Your merchant credentials:
━━━━━━━━━━━━━━━━━━━━━━━━━━
Merchant ID: LMP845123456
Password: Hx7pQm3Tn9Rw
━━━━━━━━━━━━━━━━━━━━━━━━━━

Login at: https://lumiapay.com/p2p/merchant/login

Important:
• Keep these credentials safe and secure
• Do not share your password with anyone
• You can start accepting P2P orders immediately

If you have any questions, reply to this email.

Best regards,
LumiaPay Team
```

### WhatsApp/SMS Template:

```
✅ LumiaPay Merchant Approved!

Merchant ID: LMP845123456
Password: Hx7pQm3Tn9Rw

Login: lumiapay.com/p2p/merchant/login

Keep secure. Do not share.
```

---

## 🛡️ Security Features

### Access Control:
- ✅ Only specific emails can access
- ✅ Email verified against `admin_users` table
- ✅ Non-admins see "Access Denied" page
- ✅ All admin actions logged
- ✅ RLS policies protect data

### Activity Logging:
Every admin action recorded:
- Who approved/rejected
- When
- Which application
- Merchant email/ID

### Credentials Security:
- Passwords auto-generated (12 characters)
- Stored encrypted in database
- Only shown to admins
- One-time view by merchant (should be changed later - future feature)

---

## 📱 Mobile Responsive

Admin panel mobile থেকেও ভালো দেখাবে:
- Cards stack vertically
- Touch-friendly buttons
- Documents open in new tabs
- Copy buttons work on mobile

---

## 🐛 Troubleshooting

### "Access Denied" দেখাচ্ছে (Admin user হওয়া সত্ত্বেও):

1. Database check করো:
```sql
SELECT * FROM admin_users WHERE email = 'your@email.com';
```

2. Email match করছে কিনা check করো (case-sensitive)

3. `is_active` = `true` আছে কিনা দেখো

### Applications load হচ্ছে না:

1. Browser console দেখো (F12)
2. Network tab check করো
3. API endpoint error হচ্ছে কিনা

### Approve/Reject কাজ করছে না:

1. Database functions run করা আছে কিনা:
```sql
SELECT routine_name 
FROM information_schema.routines 
WHERE routine_name IN (
  'approve_merchant_application',
  'reject_merchant_application',
  'is_admin'
);
```

---

## 📊 Statistics & Monitoring

### View all applications:
```sql
SELECT 
  status,
  COUNT(*) as count,
  COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '7 days') as this_week
FROM p2p_merchant_applications
GROUP BY status;
```

### Recent admin activity:
```sql
SELECT 
  admin_email,
  action,
  created_at
FROM admin_activity_log
ORDER BY created_at DESC
LIMIT 20;
```

### Approval rate:
```sql
SELECT 
  ROUND(
    COUNT(*) FILTER (WHERE status = 'approved')::NUMERIC / 
    NULLIF(COUNT(*), 0) * 100, 
    2
  ) as approval_rate_percentage
FROM p2p_merchant_applications
WHERE status IN ('approved', 'rejected');
```

---

## 🎯 Best Practices

### Document Verification:
- ✅ Check NID/License/Passport clearly visible
- ✅ Selfie should show person + document clearly
- ✅ Photo quality should be good (not blurry)
- ✅ All text on documents readable
- ✅ No editing or tampering visible

### Response Time:
- Try to review within 24-48 hours
- Faster approval = better merchant experience
- If rejecting, give clear actionable feedback

### Communication:
- Always send credentials promptly after approval
- Keep rejection reasons professional and clear
- Provide guidance for reapplication if needed

---

## 🔮 Future Enhancements (Planned)

- [ ] Email automation (auto-send credentials)
- [ ] Bulk approve/reject
- [ ] Advanced filters (date range, search)
- [ ] Application comments/notes
- [ ] Merchant performance tracking
- [ ] Admin role management UI
- [ ] Analytics dashboard
- [ ] Export applications to CSV

---

## 📞 Support

যদি কোনো সমস্যা হয়:
1. Database migrations properly run করা আছে কিনা check করো
2. Admin email correctly added আছে কিনা verify করো
3. Browser console error check করো
4. Network tab দেখো API calls কাজ করছে কিনা

---

**Admin Panel URL:** http://localhost:3000/admin/p2p/applications

**Created:** January 19, 2025  
**Version:** 1.0
