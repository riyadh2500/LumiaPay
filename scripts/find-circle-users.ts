/**
 * Find users who have Circle wallets
 */

import { createClient } from '@supabase/supabase-js';
import { initiateUserControlledWalletsClient } from '@circle-fin/user-controlled-wallets';
import dotenv from 'dotenv';
import { resolve } from 'path';

dotenv.config({ path: resolve(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const circleApiKey = process.env.CIRCLE_API_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);
const circleClient = initiateUserControlledWalletsClient({ apiKey: circleApiKey });

async function findCircleUsers() {
  try {
    console.log('🔍 Finding users with Circle wallets...\n');

    const { data: users, error } = await supabase.auth.admin.listUsers();

    if (error) throw error;

    console.log(`Found ${users.users.length} total users. Checking Circle...\n`);

    for (const user of users.users) {
      try {
        const tokenRes = await circleClient.createUserToken({ userId: user.id });
        const userToken = tokenRes.data?.userToken;

        if (!userToken) continue;

        const walletsRes = await circleClient.listWallets({ userToken });
        const wallets = walletsRes.data?.wallets || [];

        if (wallets.length > 0) {
          console.log(`✅ ${user.email}`);
          console.log(`   User ID: ${user.id}`);
          console.log(`   Wallets (${wallets.length}):`);

          for (const wallet of wallets) {
            console.log(`   - ${wallet.blockchain}: ${wallet.address}`);

            // Get balance for each wallet
            const balRes = await circleClient.getWalletTokenBalance({
              userToken,
              walletId: wallet.id,
            });

            const balances = balRes.data?.tokenBalances || [];
            balances.forEach((b: any) => {
              const amount = parseFloat(b.amount || '0');
              if (amount > 0) {
                console.log(`     ${b.token?.symbol}: ${b.amount}`);
              }
            });
          }
          console.log('');
        }
      } catch (err: any) {
        // User not in Circle system, skip
        if (err.message?.includes('Cannot find the userId')) {
          continue;
        }
        console.error(`   Error for ${user.email}:`, err.message);
      }
    }

    console.log('✅ Done!\n');
  } catch (error: any) {
    console.error('❌ Error:', error.message);
  }
}

findCircleUsers();
