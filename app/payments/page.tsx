import { requireUser } from '@/components/require-user';
import AppShell from '@/components/app-shell';
import { TrendingUp } from 'lucide-react';
import PortfolioView from '@/components/portfolio-view';
import PortfolioWrapper from '@/components/portfolio-wrapper';

export const dynamic = "force-dynamic";


export const metadata = { title: 'Portfolio — LumiaPay' };

export default async function PortfolioPage() {
  const user = await requireUser();

  return (
    <AppShell email={user.email}>
      <div>
        <span className="eyebrow">
          <TrendingUp size={13} /> Portfolio
        </span>
        <h1 className="heading">Portfolio</h1>
        <p className="subheading">
          Your USDC and EURC balances across all supported chains.
        </p>
      </div>

      <PortfolioWrapper />
    </AppShell>
  );
}
