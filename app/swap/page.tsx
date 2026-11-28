import { requireUser } from '@/components/require-user';
import AppShell from '@/components/app-shell';
import { ArrowDownUp } from 'lucide-react';
import SwapAggregator from '@/components/swap-aggregator';
import { SwapWalletProvider } from '@/components/swap-wallet-provider';

export const metadata = { title: 'Swap — LumiaPay' };

export default async function SwapPage() {
  const user = await requireUser();

  return (
    <AppShell email={user.email}>
      <div>
        <span className="eyebrow">
          <ArrowDownUp size={13} /> Swap Aggregator
        </span>
        <h1 className="heading">Best Price Routing</h1>
        <p className="subheading">
          Compare rates across Uniswap, PancakeSwap, SushiSwap & more. Automatically get the best price.
        </p>
      </div>

      <SwapWalletProvider>
        <SwapAggregator />
      </SwapWalletProvider>
    </AppShell>
  );
}
