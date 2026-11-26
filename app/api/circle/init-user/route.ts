import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { circleClient, ARC_BLOCKCHAIN } from '@/lib/circle/client';

/**
 * POST /api/circle/init-user
 * 
 * Called after Google login. Creates a Circle user + wallet if not exists.
 * Returns { userToken, encryptionKey, challengeId } for frontend SDK.
 */
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = user.id; // Supabase user ID as Circle userId

    // 1. Create Circle user (idempotent — error 155101 means already exists)
    try {
      await circleClient.createUser({ userId });
    } catch (err: any) {
      // 155101 = user already exists, that's fine
      if (err?.response?.data?.code !== 155101) {
        console.error('[Circle] createUser error:', err?.response?.data);
      }
    }

    // 2. Create user token
    const tokenRes = await circleClient.createUserToken({ userId });
    const { userToken, encryptionKey } = tokenRes.data!;

    // 3. Check if wallet already exists
    const walletsRes = await circleClient.listWallets({ userToken });
    const arcWallet = walletsRes.data?.wallets?.find(
      (w: any) => w.blockchain === ARC_BLOCKCHAIN
    );

    if (arcWallet) {
      // Wallet exists — just return token (no challenge needed)
      return NextResponse.json({
        userToken,
        encryptionKey,
        walletAddress: arcWallet.address,
        walletId: arcWallet.id,
        needsSetup: false,
      });
    }

    // 4. No wallet yet — create one (returns challengeId for frontend)
    const walletRes = await circleClient.createUserPinWithWallets({
      userId,
      blockchains: [ARC_BLOCKCHAIN],
    });

    const challengeId = walletRes.data?.challengeId;

    return NextResponse.json({
      userToken,
      encryptionKey,
      challengeId,
      needsSetup: true,
    });

  } catch (err: any) {
    console.error('[Circle] init-user error:', err?.response?.data || err);
    return NextResponse.json(
      { error: err?.response?.data?.message || 'Circle setup failed' },
      { status: 500 }
    );
  }
}
