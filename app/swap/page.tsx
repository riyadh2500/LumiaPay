import { requireUser } from '@/components/require-user';
import AppShell from '@/components/app-shell';
import { ArrowDownUp } from 'lucide-react';
import DEXSwap from '@/components/dex-swap';
import { SwapWalletProvider } from '@/components/swap-wallet-provider';

export const metadata = { title: 'Swap — LumiaPay' };

export default async function SwapPage() {
  const user = await requireUser();

  return (
    <AppShell email={user.email}>
      <div>
        <span className="eyebrow">
          <ArrowDownUp size={13} /> Swap
        </span>
        <h1 className="heading">Multi-DEX Swap</h1>
        <p className="subheading">
          Swap tokens on testnet using Uniswap, PancakeSwap, SushiSwap & more. Connect any EVM wallet.
        </p>
      </div>

      <SwapWalletProvider>
        <DEXSwap />
      </SwapWalletProvider>
    </AppShell>
  );
}
