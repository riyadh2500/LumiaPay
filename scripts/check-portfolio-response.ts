/**
 * Check what portfolio API returns
 */

import { initiateUserControlledWalletsClient } from '@circle-fin/user-controlled-wallets';
import dotenv from 'dotenv';
import { resolve } from 'path';

dotenv.config({ path: resolve(__dirname, '../.env.local') });

const circleClient = initiateUserControlledWalletsClient({
  apiKey: process.env.CIRCLE_API_KEY!,
});

const TEST_USER_ID = '96afe666-3b53-4b57-8014-8248dac82331'; // ssraboni833@gmail.com

async function checkPortfolio() {
  try {
    console.log('🔍 Checking Portfolio API Response\n');

    const tokenRes = await circleClient.createUserToken({ userId: TEST_USER_ID });
    const userToken = tokenRes.data?.userToken;

    const walletsRes = await circleClient.listWallets({ userToken });
    const wallets = walletsRes.data?.wallets || [];

    console.log(`Found ${wallets.length} wallets\n`);

    // Check Sepolia wallet specifically
    const sepoliaWallet = wallets.find((w: any) => w.blockchain === 'ETH-SEPOLIA');
    
    if (sepoliaWallet) {
      console.log('📍 Ethereum Sepolia Wallet:');
      console.log(`   Address: ${sepoliaWallet.address}`);
      console.log(`   ID: ${sepoliaWallet.id}\n`);

      const balRes = await circleClient.getWalletTokenBalance({
        userToken,
        walletId: sepoliaWallet.id,
      });

      const balances = balRes.data?.tokenBalances || [];
      
      console.log('💰 All Token Balances:\n');
      balances.forEach((b: any) => {
        console.log(`${b.token?.symbol}:`);
        console.log(`   Amount: ${b.amount}`);
        console.log(`   Is Native: ${b.token?.isNative}`);
        console.log(`   Token ID: ${b.token?.id}`);
        console.log('');
      });

      // Find native
      const native = balances.find((b: any) => b.token?.isNative === true);
      console.log('🔥 Native Token:');
      if (native) {
        console.log(`   Symbol: ${native.token?.symbol}`);
        console.log(`   Amount: ${native.amount}`);
        console.log(`   ✅ Found!`);
      } else {
        console.log('   ❌ Not found');
        console.log('   This means wallet has 0 native ETH');
      }
    }

  } catch (error: any) {
    console.error('❌ Error:', error.message);
  }
}

checkPortfolio();
