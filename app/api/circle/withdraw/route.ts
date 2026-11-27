import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { circleClient } from '@/lib/circle/client';

/**
 * POST /api/circle/withdraw
 * Body: { walletId, destinationAddress, amount, symbol, blockchain }
 * Returns { challengeId, userToken, encryptionKey }
 */
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { walletId, destinationAddress, amount, symbol, blockchain } = await req.json();

    if (!walletId || !destinationAddress || !amount) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
    }

    // Address validation — EVM or Aptos
    const isEVM = /^0x[0-9a-fA-F]{40}$/.test(destinationAddress);
    const isAptos = /^0x[0-9a-fA-F]{64}$/.test(destinationAddress);
    if (!isEVM && !isAptos) {
      return NextResponse.json({ error: 'Invalid wallet address format' }, { status: 400 });
    }

    // Get user token
    const tokenRes = await circleClient.createUserToken({ userId: user.id });
    const { userToken, encryptionKey } = tokenRes.data!;

    // Get wallet token balances to find the Circle token ID
    const balRes = await circleClient.getWalletTokenBalance({ userToken, walletId });
    const bals = balRes.data?.tokenBalances ?? [];

    const tokenSymbol = (symbol || 'USDC').toUpperCase();

    // Find the non-native token (ERC20) matching the symbol
    let tokenBal = bals.find((b: any) =>
      b.token?.symbol === tokenSymbol && !b.token?.isNative
    );
    // Fallback: any token with matching symbol
    if (!tokenBal) {
      tokenBal = bals.find((b: any) => b.token?.symbol === tokenSymbol);
    }

    if (!tokenBal?.token?.id) {
      return NextResponse.json(
        { error: `No ${tokenSymbol} balance found in this wallet` },
        { status: 400 }
      );
    }

    const tokenId = tokenBal.token.id;

    const transferRes = await circleClient.createTransaction({
      userToken,
      walletId,
      destinationAddress,
      tokenId,
      amounts: [numAmount.toString()],
      fee: { type: 'level', config: { feeLevel: 'MEDIUM' } } as any,
    });

    const challengeId = transferRes.data?.challengeId;
    if (!challengeId) {
      return NextResponse.json({ error: 'Failed to create transfer' }, { status: 500 });
    }

    return NextResponse.json({ challengeId, userToken, encryptionKey });

  } catch (err: any) {
    console.error('[Circle] withdraw error:', err?.response?.data || err);
    return NextResponse.json(
      { error: err?.response?.data?.message || err?.message || 'Withdraw failed' },
      { status: 500 }
    );
  }
}
