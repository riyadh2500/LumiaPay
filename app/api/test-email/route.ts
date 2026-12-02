import { NextRequest, NextResponse } from 'next/server';
import { sendMerchantCredentials } from '@/lib/email/send-merchant-credentials';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, fullName } = body;

    if (!email || !fullName) {
      return NextResponse.json(
        { error: 'Email and fullName are required' },
        { status: 400 }
      );
    }

    console.log('=== EMAIL TEST START ===');
    console.log('Sending test email to:', email);
    console.log('RESEND_API_KEY exists:', !!process.env.RESEND_API_KEY);
    console.log('RESEND_API_KEY length:', process.env.RESEND_API_KEY?.length);

    const result = await sendMerchantCredentials({
      fullName: fullName,
      email: email,
      merchantId: 'TEST_MERCHANT_123',
      password: 'TestPass@123'
    });

    console.log('Email send result:', JSON.stringify(result, null, 2));
    console.log('=== EMAIL TEST END ===');

    return NextResponse.json({
      success: result.success,
      details: result,
      apiKeyConfigured: !!process.env.RESEND_API_KEY,
      timestamp: new Date().toISOString()
    });

  } catch (error: any) {
    console.error('Test email error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error.message,
        stack: error.stack,
        apiKeyConfigured: !!process.env.RESEND_API_KEY
      },
      { status: 500 }
    );
  }
}
