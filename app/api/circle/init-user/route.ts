import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getCircleClient, ARC_BLOCKCHAIN } from '@/lib/circle/client';

/**
 * POST /api/circle/init-user
 *
 * Two modes:
 *  - reconnect=true  → signMessage challenge (triggers PIN entry screen)
 *  - default         → createUserPinWithWallets (first-time setup)
 */
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const circleClient = getCircleClient();

    const userId = user.id;

    // Parse body
    let isReconnect = false;
    try {
      const body = await req.json();
      isReconnect = body?.reconnect === true;
    } catch {}

    // 1. Create Circle user (idempotent — 155101 = already exists)
    try {
      await circleClient.createUser({ userId });
    } catch (err: any) {
      const code = err?.response?.data?.code ?? err?.code;
      if (code !== 155101) {
        console.error('[Circle] createUser error:', err?.response?.data ?? err);
      }
    }

    // 2. Get user token
    const tokenRes = await circleClient.createUserToken({ userId });
    const { userToken, encryptionKey } = tokenRes.data!;

    // 3. Check existing wallets
    const walletsRes = await circleClient.listWallets({ userToken });
    const wallets = walletsRes.data?.wallets ?? [];
    const arcWallet = wallets.find((w: any) => w.blockchain === ARC_BLOCKCHAIN);

    if (arcWallet) {
      if (isReconnect) {
        // Reconnect: use signMessage to force PIN entry
        // This creates a challenge that requires PIN confirmation
        try {
          const signRes = await circleClient.signMessage({
            userToken,
            walletId: arcWallet.id,
            message: 'LumiaPay wallet connection verification',
          });
          const challengeId = signRes.data?.challengeId;
          if (challengeId) {
            console.log('[Circle] signMessage challengeId for PIN:', challengeId);
            return NextResponse.json({
              userToken,
              encryptionKey,
              challengeId,
              needsSetup: true,
              isSignChallenge: true,
            });
          }
        } catch (err: any) {
          console.error('[Circle] signMessage error:', err?.response?.data ?? err);
        }

        // Fallback — connect without PIN if signMessage fails
        return NextResponse.json({
          userToken,
          encryptionKey,
          walletAddress: arcWallet.address,
          walletId: arcWallet.id,
          needsSetup: false,
        });
      }

      // Normal reconnect without PIN — wallet ready
      return NextResponse.json({
        userToken,
        encryptionKey,
        walletAddress: arcWallet.address,
        walletId: arcWallet.id,
        needsSetup: false,
      });
    }

    // 4. First time — create wallet with PIN setup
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



