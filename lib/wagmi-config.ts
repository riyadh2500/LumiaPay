import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import {
  sepolia,
  arbitrumSepolia,
  baseSepolia,
  optimismSepolia,
  polygonAmoy,
  avalancheFuji,
} from 'wagmi/chains';

export const wagmiConfig = getDefaultConfig({
  appName: 'LumiaPay',
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || 'YOUR_PROJECT_ID',
  chains: [
    sepolia,
    arbitrumSepolia,
    baseSepolia,
    optimismSepolia,
    polygonAmoy,
    avalancheFuji,
  ],
  ssr: true,
});
