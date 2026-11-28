/**
 * Test withdraw API directly
 * Tests if the API endpoint is working properly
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

// User with Sepolia wallet: ssraboni833@gmail.com
const TEST_USER_ID = '96afe666-3b53-4b57-8014-8248dac82331';

async function testWithdrawAPI() {
  try {
    console.log('🧪 Testing Withdraw API Logic\n');

    // Step 1: Get user token
    console.log('1️⃣ Creating user token...');
    const tokenRes = await circleClient.createUserToken({ userId: TEST_USER_ID });
    const userToken = tokenRes.data?.userToken;
    const encryptionKey = tokenRes.data?.encryptionKey;

    if (!userToken) {
      throw new Error('Failed to create user token');
    }
    console.log('   ✅ Token created\n');

    // Step 2: Get wallets
    console.log('2️⃣ Fetching wallets...');
    const walletsRes = await circleClient.listWallets({ userToken });
    const wallets = walletsRes.data?.wallets || [];
    const sepoliaWallet = wallets.find((w: any) => w.blockchain === 'ETH-SEPOLIA');

    if (!sepoliaWallet) {
      throw new Error('No Sepolia wallet found');
    }

    console.log(`   ✅ Sepolia wallet: ${sepoliaWallet.address}`);
    console.log(`   Wallet ID: ${sepoliaWallet.id}\n`);

    // Step 3: Get balances
    console.log('3️⃣ Checking balances...');
    const balRes = await circleClient.getWalletTokenBalance({
      userToken,
      walletId: sepoliaWallet.id,
    });

    const balances = balRes.data?.tokenBalances || [];
    console.log('   Balances:');
    balances.forEach((b: any) => {
      console.log(`   - ${b.token?.symbol}: ${b.amount}`);
    });

    // Find USDC token
    const usdcBalance = balances.find((b: any) =>
      b.token?.symbol === 'USDC' && !b.token?.isNative
    );

    if (!usdcBalance) {
      throw new Error('No USDC balance found');
    }

    const tokenId = usdcBalance.token.id;
    console.log(`\n   ✅ Using token ID: ${tokenId}\n`);

    // Step 4: Simulate API call
    console.log('4️⃣ Simulating withdraw API call...');
    
    const walletId = sepoliaWallet.id;
    const destinationAddress = '0x000000000000000000000000000000000000dEaD'; // Burn address
    const amount = '1';
    const symbol = 'USDC';
    const blockchain = 'ETH-SEPOLIA';

    console.log('   Request:', {
      walletId: walletId.slice(0, 8) + '...',
      destinationAddress,
      amount,
      symbol,
      blockchain,
    });

    // This is what the API does:
    const transferRes = await circleClient.createTransaction({
      userToken,
      walletId,
      destinationAddress,
      tokenId,
      amounts: [amount],
      fee: { type: 'level', config: { feeLevel: 'MEDIUM' } } as any,
    });

    const challengeId = transferRes.data?.challengeId;

    if (!challengeId) {
      console.log('\n❌ Transaction failed');
      console.log('   Response:', JSON.stringify(transferRes.data, null, 2));
      return;
    }

    console.log('\n✅ Transaction created successfully!');
    console.log(`   Challenge ID: ${challengeId}`);
    console.log('\n🎉 Withdraw API logic works correctly!\n');
    console.log('   API would return:', {
      challengeId,
      userToken: userToken.slice(0, 20) + '...',
      encryptionKey: encryptionKey?.slice(0, 20) + '...',
    });

  } catch (error: any) {
    console.error('\n❌ Error:', error.message);
    if (error.response?.data) {
      console.error('\nAPI Error:');
      console.error(JSON.stringify(error.response.data, null, 2));
    }
  }
}

testWithdrawAPI();
