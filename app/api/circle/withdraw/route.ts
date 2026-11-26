import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { circleClient } from '@/lib/circle/client';

/**
 * POST /api/circle/withdraw
 * Body: { walletId, destinationAddress, amount }
 * Returns { challengeId, userToken, encryptionKey }
 */
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { walletId, destinationAddress, amount } = await req.json();

    if (!walletId || !destinationAddress || !amount) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Validate amount
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
    }

    // Validate address (basic EVM check)
    if (!/^0x[0-9a-fA-F]{40}$/.test(destinationAddress)) {
      return NextResponse.json({ error: 'Invalid wallet address' }, { status: 400 });
    }

    // Get user token
    const tokenRes = await circleClient.createUserToken({ userId: user.id });
    const { userToken, encryptionKey } = tokenRes.data!;

    // Create transfer challenge using SDK
    const transferRes = await (circleClient as any).createUserTransactionTransferChallenge(
      userToken,
      {
        walletId,
        destinationAddress,
        blockchain: 'ARC-TESTNET',
        tokenAddress: process.env.ARC_USDC_CONTRACT || '0x3600000000000000000000000000000000000000',
        amounts: [numAmount.toString()],
        feeLevel: 'MEDIUM',
      }
    );

    const challengeId = transferRes.data?.challengeId;
    if (!challengeId) {
      return NextResponse.json({ error: 'Failed to create transfer' }, { status: 500 });
    }

    return NextResponse.json({ challengeId, userToken, encryptionKey });

  } catch (err: any) {
    console.error('[Circle] withdraw error:', err?.response?.data || err);
    return NextResponse.json(
      { error: err?.response?.data?.message || 'Withdraw failed' },
      { status: 500 }
    );
  }
}
