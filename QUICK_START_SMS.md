# 🚀 Quick Start: SMS OTP Setup

## Current Status
✅ OTP system is **FULLY WORKING**  
✅ OTP shows in **server console/terminal**  
✅ Ready to integrate real SMS gateway

---

## 🔥 Test NOW (No SMS Account Needed)

### Step 1: Start the server
```bash
npm run dev
```

### Step 2: Open Registration
Go to: http://localhost:3000/p2p/merchant/register

### Step 3: Fill Form & Send OTP
1. Enter name, email, phone number
2. Click "Send OTP"
3. **Look at your terminal/console** - you'll see:
   ```
   ==================================================
   📱 OTP for 01712345678: 123456
   ⏰ Valid for 5 minutes
   ==================================================
   ```

### Step 4: Enter OTP
Copy the 6-digit code from terminal and paste in the form.

### Step 5: Verify
Click "Verify" - Done! ✅

---

## 📱 Add Real SMS (3 Options)

### Option A: SSL Wireless (Bangladesh Only) ⭐ RECOMMENDED

**Setup Time:** 2-3 days (approval needed)  
**Cost:** ৳0.25-0.50 per SMS  
**Best for:** Bangladesh merchants

#### Steps:
1. **Apply for Account**
   - Visit: https://sslwireless.com
   - Contact: 09612001010
   - Email: support@sslwireless.com

2. **Submit Documents**
   - Company Trade License
   - NID Card
   - Request Letter

3. **Get Credentials** (after approval)
   - API Key
   - API Token
   - Sender ID (SID)

4. **Configure**
   - Copy `.env.example` to `.env.local`
   - Add your credentials:
   ```bash
   SMS_PROVIDER=sslwireless
   SMS_API_KEY=your_key_here
   SMS_API_TOKEN=your_token_here
   SMS_SID=LumiaPay
   SMS_GATEWAY_URL=https://smsplus.sslwireless.com/api/v3/send-sms
   ```

5. **Test**
   - Restart server: `npm run dev`
   - Try sending OTP
   - Check your phone! 📱

---

### Option B: Twilio (Global) 🌍 FASTEST

**Setup Time:** 5 minutes  
**Cost:** $0.07 per SMS (~৳7)  
**Best for:** Quick testing, global coverage

#### Steps:
1. **Sign Up**
   - Visit: https://www.twilio.com/try-twilio
   - Free trial: $15 credit

2. **Get Credentials**
   - Account SID
   - Auth Token
   - Phone Number

3. **Configure**
   ```bash
   SMS_PROVIDER=twilio
   TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxx
   TWILIO_AUTH_TOKEN=your_auth_token
   TWILIO_PHONE_NUMBER=+1234567890
   ```

4. **Done!** Works immediately ⚡

---

### Option C: Infobip (Global) 🌏

**Setup Time:** 10 minutes  
**Cost:** Variable by country  
**Best for:** Multi-country, enterprise

#### Steps:
1. **Sign Up**
   - Visit: https://www.infobip.com/signup

2. **Get API Key**
   - Dashboard → API Keys → Create

3. **Configure**
   ```bash
   SMS_PROVIDER=infobip
   INFOBIP_API_KEY=your_api_key
   INFOBIP_BASE_URL=https://api.infobip.com
   INFOBIP_SENDER=LumiaPay
   ```

---

## 🛠️ Configuration File

Create `.env.local` in root folder:

```bash
# Copy from .env.example
cp .env.example .env.local
```

Then edit and add your SMS credentials.

---

## 📊 Features Already Built

### ✅ Security Features
- **Rate Limiting**: Max 3 OTPs per hour per phone
- **Expiry**: OTPs expire after 5 minutes
- **Single Use**: OTP deleted after verification
- **6 Digits**: 1 million possible combinations

### ✅ User Experience
- Clear error messages
- Blue notification (no alert popup)
- Shows OTP in dev mode (console)
- Proper form validation

### ✅ Code Quality
- Multiple SMS provider support
- Fallback to console in dev
- Proper error handling
- TypeScript types

---

## 🔄 Development vs Production

### Development Mode (Current)
```bash
NODE_ENV=development
SMS_PROVIDER=console  # or not set
```
- OTP shown in terminal ✅
- OTP included in API response ✅
- No SMS sent ✅

### Production Mode (After Setup)
```bash
NODE_ENV=production
SMS_PROVIDER=sslwireless  # or twilio/infobip
```
- OTP sent via SMS ✅
- OTP NOT in API response ✅
- Rate limiting active ✅

---

## 💰 Cost Comparison

| Provider | Setup Time | Cost per SMS | Coverage |
|----------|-----------|--------------|----------|
| SSL Wireless | 2-3 days | ৳0.30 | BD only |
| Twilio | 5 minutes | $0.07 (৳7) | Global |
| Infobip | 10 minutes | Variable | Global |

**Recommendation for LumiaPay:**
- **Now**: Use console logging (free)
- **Testing**: Use Twilio ($15 free credit)
- **Production**: Use SSL Wireless (cheapest for BD)

---

## 🐛 Troubleshooting

### "OTP not showing in terminal"
- Make sure server is running: `npm run dev`
- Check the terminal where you ran `npm run dev`
- Look for the box with `📱 OTP for...`

### "SMS not sending (after setup)"
- Check `.env.local` exists and has credentials
- Verify `SMS_PROVIDER` is set correctly
- Check server logs for error messages
- Test credentials with provider's test tool

### "Invalid OTP"
- OTP expires after 5 minutes
- OTP is case-sensitive (all numbers)
- Check you copied the right code
- Try requesting new OTP

### "Too many attempts"
- Wait 1 hour
- Or clear rate limit (restart server)

---

## 📞 Need Help?

1. Check terminal logs
2. Check browser console
3. Check `.env.local` file
4. Test API endpoints directly:
   ```bash
   curl -X POST http://localhost:3000/api/p2p/send-otp \
     -H "Content-Type: application/json" \
     -d '{"phone":"01712345678"}'
   ```

---

## 🎯 Next Steps

1. ✅ Test with console OTP (working now!)
2. ⏳ Sign up for SMS provider (your choice)
3. ⏳ Add credentials to `.env.local`
4. ⏳ Test real SMS delivery
5. ⏳ Launch to users!

---

**Current Status:** ✅ Fully functional (console mode)  
**SMS Integration:** ⏳ Waiting for provider credentials  
**Ready for:** Production use (after SMS setup)

You can launch NOW with console OTP for internal testing! 🚀
