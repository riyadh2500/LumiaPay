# SMS OTP Integration Guide for Bangladesh

## Overview
The P2P merchant registration system requires phone verification via SMS OTP. This guide explains how to integrate a real SMS gateway.

## Current Status
- ✅ OTP generation logic implemented
- ✅ OTP verification logic implemented
- ✅ API endpoints created (`/api/p2p/send-otp`, `/api/p2p/verify-otp`)
- ⚠️ SMS sending is logged to console (not sent to actual phone)
- ❌ SMS gateway integration needed

## Recommended SMS Gateways for Bangladesh

### 1. SSL Wireless (Most Popular)
- **Website**: https://sslwireless.com
- **Features**: Bulk SMS, OTP, Transactional SMS
- **Coverage**: All BD operators (GP, Robi, Banglalink, Airtel, Teletalk)
- **API**: REST API with JSON
- **Pricing**: ~৳0.25 - ৳0.50 per SMS

**Integration Steps:**
1. Create account at SSL Wireless
2. Get API credentials (API Key, SID, Token)
3. Add to `.env.local`:
   ```
   SMS_API_KEY=your_api_key
   SMS_API_TOKEN=your_api_token
   SMS_SID=your_sender_id
   ```
4. Uncomment the SSL Wireless code in `/app/api/p2p/send-otp/route.ts`

### 2. Bulk SMS BD
- **Website**: https://bulksmsbd.net
- **Features**: Similar to SSL Wireless
- **API**: Simple HTTP GET/POST

### 3. Reve SMS
- **Website**: https://revesoft.com
- **Features**: Enterprise-grade SMS platform
- **Best for**: Large volume

### 4. Infobip (International)
- **Website**: https://infobip.com
- **Features**: Global SMS, WhatsApp, Viber
- **Coverage**: 190+ countries
- **Best for**: Multi-country support

## Integration Example (SSL Wireless)

### Environment Variables
Add to `.env.local`:
```bash
SMS_API_KEY=your_ssl_wireless_api_key
SMS_API_TOKEN=your_ssl_wireless_token
SMS_SID=LumiaPay
SMS_GATEWAY_URL=https://smsplus.sslwireless.com/api/v3/send-sms
```

### Code (Already in send-otp route)
```typescript
const smsResponse = await fetch(process.env.SMS_GATEWAY_URL!, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${process.env.SMS_API_KEY}`
  },
  body: JSON.stringify({
    api_token: process.env.SMS_API_TOKEN,
    sid: process.env.SMS_SID,
    msisdn: phone,
    sms: `Your LumiaPay verification code is: ${otp}. Valid for 5 minutes.`,
    csms_id: Date.now().toString()
  })
});

if (!smsResponse.ok) {
  throw new Error('SMS gateway error');
}
```

## OTP Storage

### Current Implementation (Memory)
- Uses `Map` to store OTPs in memory
- ⚠️ **Problem**: Clears on server restart
- ⚠️ **Problem**: Won't work with multiple server instances

### Production Recommendation: Redis
Install Redis:
```bash
npm install redis
```

Update OTP storage:
```typescript
import { createClient } from 'redis';

const redis = createClient({
  url: process.env.REDIS_URL
});

// Store OTP
await redis.setEx(
  `otp:${phone}`,
  300, // 5 minutes
  otp
);

// Verify OTP
const storedOtp = await redis.get(`otp:${phone}`);
if (storedOtp === otp) {
  await redis.del(`otp:${phone}`);
  // Success
}
```

## Security Best Practices

### 1. Rate Limiting
Prevent OTP spam:
```typescript
// Max 3 OTPs per phone per hour
const attempts = await redis.incr(`otp_attempts:${phone}`);
await redis.expire(`otp_attempts:${phone}`, 3600);

if (attempts > 3) {
  return NextResponse.json(
    { error: 'Too many attempts. Try again in 1 hour.' },
    { status: 429 }
  );
}
```

### 2. OTP Expiry
- Current: 5 minutes ✅
- Good balance between security and UX

### 3. OTP Length
- Current: 6 digits ✅
- Provides 1 million combinations

### 4. Single Use
- Current: OTP deleted after verification ✅

### 5. HTTPS Only
- Ensure all API calls use HTTPS ✅

## Testing

### Development Mode
Current setup logs OTP to console:
```bash
📱 OTP for 01712345678: 123456
```

Check server console after clicking "Send OTP"

### Production Mode
1. Test with real phone number
2. Verify SMS delivery time (should be < 10 seconds)
3. Test with all BD operators (GP, Robi, Banglalink, Airtel, Teletalk)
4. Monitor SMS delivery rate (should be > 95%)

## Cost Estimation

### SMS Volume Estimate
- Assume 1000 merchant registrations per month
- 1 SMS per registration (OTP)
- Cost: 1000 × ৳0.30 = ৳300/month

### With Resend (failed deliveries)
- Assume 10% resend rate
- Total: 1100 SMS × ৳0.30 = ৳330/month

Very affordable! 💰

## Migration Steps

1. ✅ Create SMS gateway account
2. ✅ Get API credentials
3. ✅ Add credentials to `.env.local`
4. ✅ Uncomment SMS sending code in `send-otp/route.ts`
5. ✅ Test with real phone number
6. ✅ Set up Redis for production
7. ✅ Add rate limiting
8. ✅ Monitor delivery rates
9. ✅ Set up alerts for failed deliveries

## Support

For issues with:
- **SSL Wireless**: support@sslwireless.com
- **Bulk SMS BD**: support@bulksmsbd.net
- **Code Issues**: Check server logs, test API endpoints directly

## Alternative: WhatsApp OTP

If SMS is too expensive or unreliable, consider WhatsApp Business API:
- **Provider**: Infobip, Twilio
- **Pros**: Free messaging, higher open rate
- **Cons**: Requires user to have WhatsApp

## Monitoring Dashboard

Track SMS metrics:
- Total OTPs sent
- Delivery success rate
- Average delivery time
- Failed deliveries by operator
- Cost per month

Can be added to admin panel later.

---

**Status**: Ready for SMS gateway integration  
**Next Step**: Sign up for SSL Wireless and get API credentials  
**Priority**: Medium (can launch with console logs, add real SMS later)
