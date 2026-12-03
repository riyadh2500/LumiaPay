import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getCircleClient, ARC_BLOCKCHAIN } from '@/lib/circle/client';

/**
 * GET /api/circle/wallet
 * Returns the user's Arc wallet address, total USDC+EURC across all chains, and extra addresses (e.g. Aptos).
 */
export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const circleClient = getCircleClient();

    const userId = user.id;

    // Get user token
    const tokenRes = await circleClient.createUserToken({ userId });
    const { userToken } = tokenRes.data!;

    // Get all wallets
    const walletsRes = await circleClient.listWallets({ userToken });
    const wallets: any[] = walletsRes.data?.wallets ?? [];

    const arcWallet = wallets.find((w: any) => w.blockchain === ARC_BLOCKCHAIN);
    if (!arcWallet) {
      return NextResponse.json({ wallet: null });
    }

    // Fetch balances for ALL wallets and sum up USDC + EURC
    let totalUsdc = 0;
    let totalEurc = 0;

    await Promise.all(
      wallets.map(async (w: any) => {
        try {
          const balRes = await circleClient.getWalletTokenBalance({
            userToken,
            walletId: w.id,
          });
          const bals = balRes.data?.tokenBalances ?? [];
          bals.forEach((b: any) => {
            const amount = parseFloat(b.amount ?? '0') || 0;
            const symbol = b.token?.symbol;
            const isNative = b.token?.isNative;

            // Only count non-native tokens to avoid double-counting Arc's duplicate USDC
            if (symbol === 'USDC' && !isNative) totalUsdc += amount;
            if (symbol === 'EURC' && !isNative) totalEurc += amount;
          });
        } catch {
          // ignore per-wallet errors
        }
      })
    );

    // Collect unique addresses from non-EVM chains (e.g. Aptos has a different address)
    const evmAddress = arcWallet.address;
    const extraAddresses: { blockchain: string; address: string }[] = [];
    wallets.forEach((w: any) => {
      if (w.address && w.address !== evmAddress) {
        extraAddresses.push({ blockchain: w.blockchain, address: w.address });
      }
    });

    return NextResponse.json({
      wallet: {
        id: arcWallet.id,
        address: arcWallet.address,
        blockchain: arcWallet.blockchain,
        usdcBalance: totalUsdc.toFixed(2),
        eurcBalance: totalEurc.toFixed(2),
        extraAddresses,
      },
    });

  } catch (err: any) {
    console.error('[Circle] wallet GET error:', err?.response?.data || err);
    return NextResponse.json({ error: 'Failed to fetch wallet' }, { status: 500 });
  }
}



