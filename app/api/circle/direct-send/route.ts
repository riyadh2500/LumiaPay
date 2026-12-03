import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getCircleClient } from '@/lib/circle/client';

/**
 * POST /api/circle/direct-send
 * Direct send without SDK PIN - for testing/debugging
 * Body: { walletId, destinationAddress, amount, symbol, blockchain }
 */
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const circleClient = getCircleClient();

    const { walletId, destinationAddress, amount, symbol, blockchain } = await req.json();

    console.log('[DirectSend] Request:', {
      userId: user.id,
      walletId,
      amount,
      symbol,
      blockchain,
    });

    // Get user token
    const tokenRes = await circleClient.createUserToken({ userId: user.id });
    const { userToken } = tokenRes.data!;

    // Get wallet balance
    const balRes = await circleClient.getWalletTokenBalance({ userToken, walletId });
    const bals = balRes.data?.tokenBalances ?? [];

    const tokenSymbol = (symbol || 'USDC').toUpperCase();
    let tokenBal = bals.find((b: any) =>
      b.token?.symbol === tokenSymbol && !b.token?.isNative
    );

    if (!tokenBal) {
      tokenBal = bals.find((b: any) => b.token?.symbol === tokenSymbol);
    }

    if (!tokenBal?.token?.id) {
      return NextResponse.json(
        { error: `No ${tokenSymbol} balance found` },
        { status: 400 }
      );
    }

    const tokenId = tokenBal.token.id;
    const currentBalance = parseFloat(tokenBal.amount || '0');
    const requestedAmount = parseFloat(amount);

    console.log('[DirectSend] Balance check:', {
      current: currentBalance,
      requested: requestedAmount,
      remaining: currentBalance - requestedAmount,
    });

    // Conservative limit: 70% for direct send (no SDK validation)
    const maxAllowed = currentBalance * 0.70;
    
    if (requestedAmount > maxAllowed) {
      return NextResponse.json(
        { 
          error: `Amount too high. Max: $${maxAllowed.toFixed(2)} (70% of balance for safety)`,
          currentBalance,
          maxAllowed,
        },
        { status: 400 }
      );
    }

    // Create transaction with LOW gas
    console.log('[DirectSend] Creating transaction...');
    const transferRes = await circleClient.createTransaction({
      userToken,
      walletId,
      destinationAddress,
      tokenId,
      amounts: [requestedAmount.toFixed(6)],
      fee: { type: 'level', config: { feeLevel: 'LOW' } } as any,
    });

    const challengeId = transferRes.data?.challengeId;
    const responseData = transferRes.data as any;
    const txId = responseData?.id;
    const state = responseData?.state;

    if (!challengeId) {
      console.error('[DirectSend] No challenge ID');
      return NextResponse.json({ error: 'Failed to create transaction' }, { status: 500 });
    }

    console.log('[DirectSend] Success:', {
      challengeId,
      txId,
      state,
    });

    return NextResponse.json({
      success: true,
      challengeId,
      txId,
      state,
      message: 'Transaction created successfully (requires PIN approval)',
      note: 'This bypasses frontend SDK - transaction pending PIN',
    });

  } catch (err: any) {
    console.error('[DirectSend] Error:', {
      message: err?.message,
      code: err?.response?.data?.code,
      details: err?.response?.data,
    });

    const errorCode = err?.response?.data?.code;
    let errorMessage = err?.response?.data?.message || err?.message;

    if (errorCode === 155258) {
      errorMessage = 'Circle Paymaster insufficient balance - try amount < 70% of balance';
    }

    return NextResponse.json(
      { 
        error: errorMessage,
        code: errorCode,
        details: err?.response?.data,
      },
      { status: err?.response?.status || 500 }
    );
  }
}



