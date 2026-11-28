/**
 * Check which user is currently logged in and their wallet status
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

async function checkCurrentUser() {
  try {
    console.log('🔍 Checking all users with Sepolia wallets...\n');

    const { data: users, error } = await supabase.auth.admin.listUsers();
    if (error) throw error;

    console.log(`Found ${users.users.length} total users\n`);

    for (const user of users.users) {
      try {
        const tokenRes = await circleClient.createUserToken({ userId: user.id });
        const userToken = tokenRes.data?.userToken;
        if (!userToken) continue;

        const walletsRes = await circleClient.listWallets({ userToken });
        const wallets = walletsRes.data?.wallets || [];
        
        const sepoliaWallet = wallets.find((w: any) => w.blockchain === 'ETH-SEPOLIA');
        
        if (sepoliaWallet) {
          const balRes = await circleClient.getWalletTokenBalance({
            userToken,
            walletId: sepoliaWallet.id,
          });

          const balances = balRes.data?.tokenBalances || [];
          const usdcBal = balances.find((b: any) => b.token?.symbol === 'USDC' && !b.token?.isNative);

          if (usdcBal && parseFloat(usdcBal.amount) > 0) {
            console.log(`✅ ${user.email}`);
            console.log(`   User ID: ${user.id}`);
            console.log(`   Sepolia Address: ${sepoliaWallet.address}`);
            console.log(`   Wallet ID: ${sepoliaWallet.id}`);
            console.log(`   USDC Balance: $${usdcBal.amount}`);
            console.log('');
          }
        }
      } catch (err) {
        // Skip users without Circle wallets
        continue;
      }
    }

  } catch (error: any) {
    console.error('❌ Error:', error.message);
  }
}

checkCurrentUser();
