/**
 * Arc Network Configuration
 * Single-chain: Arc Testnet only
 */

export type ChainId = 'arc-testnet'

export interface ChainConfig {
  id: ChainId
  name: string
  shortName: string
  chainId: number
  rpcUrl: string
  explorerUrl: string
  explorerTxUrl: string
  nativeCurrency: { name: string; symbol: string; decimals: number }
  tokens: {
    USDC?: string
    EURC?: string
  }
  logo: string
  color: string
  isEVM: boolean
  isTestnet: boolean
}

export const CHAINS: Record<ChainId, ChainConfig> = {
  'arc-testnet': {
    id: 'arc-testnet',
    name: 'Arc Testnet',
    shortName: 'Arc',
    chainId: 1313161554,
    rpcUrl: process.env.ARC_RPC_URL || 'https://rpc.testnet.arc.network',
    explorerUrl: 'https://testnet.lumiaexplorer.com',
    explorerTxUrl: 'https://testnet.lumiaexplorer.com/tx/',
    nativeCurrency: { name: 'USDC', symbol: 'USDC', decimals: 6 },
    tokens: {
      USDC: process.env.ARC_USDC_CONTRACT || '0x3600000000000000000000000000000000000000',
      EURC: process.env.ARC_EURC_CONTRACT || '0x89B50855Aa3bE2F677cD6303Cec089B5F319D72a',
    },
    logo: '⬡',
    color: '#c8ff70',
    isEVM: true,
    isTestnet: true,
  },
}

export const DEFAULT_CHAIN: ChainId = 'arc-testnet'

export function getChain(chainId: ChainId): ChainConfig {
  return CHAINS[chainId]
}

export function getTokenContract(chainId: ChainId, token: 'USDC' | 'EURC'): string | undefined {
  return CHAINS[chainId]?.tokens[token]
}

export function getAllChains(): ChainConfig[] {
  return [CHAINS['arc-testnet']]
}

export function getEVMChains(): ChainConfig[] {
  return [CHAINS['arc-testnet']]
}
