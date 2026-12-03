import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getCircleClient } from '@/lib/circle/client';

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const circleClient = getCircleClient();

    const tokenRes = await circleClient.createUserToken({ userId: user.id });
    const { userToken } = tokenRes.data!;

    const walletsRes = await circleClient.listWallets({ userToken });
    const wallets: any[] = walletsRes.data?.wallets ?? [];

    // For each wallet, get balances
    const details = await Promise.all(
      wallets.map(async (w) => {
        try {
          const balRes = await circleClient.getWalletTokenBalance({
            userToken,
            walletId: w.id,
          })
          return {
            blockchain: w.blockchain,
            walletId: w.id,
            address: w.address,
            balances: balRes.data?.tokenBalances ?? [],
          }
        } catch (err: any) {
          return {
            blockchain: w.blockchain,
            walletId: w.id,
            address: w.address,
            error: err.message,
          }
        }
      })
    )

    return NextResponse.json({ wallets: details }, { status: 200 })

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}



