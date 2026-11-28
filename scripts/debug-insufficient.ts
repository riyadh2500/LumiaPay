/**
 * Debug insufficient balance error
 * Check exact USDC balance and calculate what's needed
 */

import { initiateUserControlledWalletsClient } from '@circle-fin/user-controlled-wallets';
import dotenv from 'dotenv';
import { resolve } from 'path';

dotenv.config({ path: resolve(__dirname, '../.env.local') });

const circleClient = initiateUserControlledWalletsClient({
  apiKey: process.env.CIRCLE_API_KEY!,
});

// User from previous tests
const TEST_USER_ID = '96afe666-3b53-4b57-8014-8248dac82331'; // ssraboni833@gmail.com

async function debugBalance() {
  try {
    console.log('🔍 Debugging insufficient balance error...\n');

    const tokenRes = await circleClient.createUserToken({ userId: TEST_USER_ID });
    const userToken = tokenRes.data?.userToken;

    if (!userToken) {
      throw new Error('Failed to create user token');
    }

    const walletsRes = await circleClient.listWallets({ userToken });
    const wallets = walletsRes.data?.wallets || [];

    console.log('📊 All Wallet Balances:\n');

    for (const wallet of wallets) {
      const balRes = await circleClient.getWalletTokenBalance({
        userToken,
        walletId: wallet.id,
      });

      const balances = balRes.data?.tokenBalances || [];
      
      console.log(`${wallet.blockchain}`);
      console.log(`  Address: ${wallet.address}`);
      
      balances.forEach((b: any) => {
        const amount = parseFloat(b.amount || '0');
        const symbol = b.token?.symbol || 'Unknown';
        const isNative = b.token?.isNative ? '(Native)' : '';
        
        if (amount > 0) {
          console.log(`  ${symbol}: ${amount} ${isNative}`);
        }
      });
      
      console.log('');
    }

    // Check Sepolia specifically
    const sepoliaWallet = wallets.find((w: any) => w.blockchain === 'ETH-SEPOLIA');
    
    if (sepoliaWallet) {
      console.log('\n🎯 Ethereum Sepolia Detailed Analysis:\n');
      
      const balRes = await circleClient.getWalletTokenBalance({
        userToken,
        walletId: sepoliaWallet.id,
      });

      const balances = balRes.data?.tokenBalances || [];
      
      balances.forEach((b: any) => {
        const amount = parseFloat(b.amount || '0');
        console.log(`Token: ${b.token?.symbol}`);
        console.log(`  Amount: ${amount}`);
        console.log(`  Token ID: ${b.token?.id}`);
        console.log(`  Is Native: ${b.token?.isNative}`);
        console.log(`  Blockchain: ${b.token?.blockchain}`);
        console.log(`  Decimals: ${b.token?.decimals}`);
        console.log('');
      });

      // Estimate gas cost
      console.log('💡 Gas Estimation:');
      console.log('  Typical gas cost on Sepolia: $0.10 - $1.00');
      console.log('  Transaction amount you tried to send: ?');
      console.log('  Total needed: Transaction Amount + Gas (~$0.50)');
      console.log('');
      console.log('⚠️  Make sure to leave at least $1-2 USDC for gas!');
    }

  } catch (error: any) {
    console.error('❌ Error:', error.message);
  }
}

debugBalance();
