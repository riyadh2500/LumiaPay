import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { circleClient, ARC_BLOCKCHAIN } from '@/lib/circle/client';

/**
 * GET /api/circle/wallet
 * Returns the user's Arc wallet address and USDC balance.
 */
export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userId = user.id;

    // Get user token
    const tokenRes = await circleClient.createUserToken({ userId });
    const { userToken } = tokenRes.data!;

    // Get wallets
    const walletsRes = await circleClient.listWallets({ userToken });
    const arcWallet = walletsRes.data?.wallets?.find(
      (w: any) => w.blockchain === ARC_BLOCKCHAIN
    );

    if (!arcWallet) {
      return NextResponse.json({ wallet: null });
    }

    // Get USDC balance
    let usdcBalance = '0.00';
    try {
      const balRes = await circleClient.getWalletTokenBalance({
        userToken,
        walletId: arcWallet.id,
      });
      const usdc = balRes.data?.tokenBalances?.find(
        (b: any) => b.token?.symbol === 'USDC'
      );
      if (usdc) usdcBalance = usdc.amount;
    } catch {
      // balance fetch failed, return 0
    }

    return NextResponse.json({
      wallet: {
        id: arcWallet.id,
        address: arcWallet.address,
        blockchain: arcWallet.blockchain,
        usdcBalance,
      },
    });

  } catch (err: any) {
    console.error('[Circle] wallet GET error:', err?.response?.data || err);
    return NextResponse.json({ error: 'Failed to fetch wallet' }, { status: 500 });
  }
}
