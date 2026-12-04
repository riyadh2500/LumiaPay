/**
 * Multi-Chain Configuration
 * All supported EVM testnets + Aptos
 */

export type ChainId =
  | 'arc-testnet'
  | 'eth-sepolia'
  | 'arb-sepolia'
  | 'base-sepolia'
  | 'op-sepolia'
  | 'matic-amoy'
  | 'avax-fuji'
  | 'monad-testnet'
  | 'aptos-testnet'

export interface ChainConfig {
  id: ChainId
  name: string
  shortName: string
  chainId: number
  rpcUrl: string
  explorerUrl: string
  explorerTxUrl: string
  nativeCurrency: { name: string; symbol: string; decimals: number }
  tokens: { USDC?: string; EURC?: string }
  logo: string
  color: string
  isEVM: boolean
  isTestnet: boolean
  eurc: boolean
}

export const CHAINS: Record<ChainId, ChainConfig> = {
  'arc-testnet': {
    id: 'arc-testnet',
    name: 'Arc Testnet',
    shortName: 'Arc',
    chainId: 5042002,
    rpcUrl: process.env.ARC_RPC_URL || 'https://rpc.testnet.arc.io',
    explorerUrl: 'https://explorer.testnet.arc.io',
    explorerTxUrl: 'https://explorer.testnet.arc.io/tx/',
    nativeCurrency: { name: 'USDC', symbol: 'USDC', decimals: 18 },
    tokens: {
      USDC: process.env.ARC_USDC_CONTRACT || '0x3600000000000000000000000000000000000000',
      EURC: process.env.ARC_EURC_CONTRACT || '0x89B50855Aa3bE2F677cD6303Cec089B5F319D72a',
    },
    logo: '⬡',
    color: '#c8ff70',
    isEVM: true,
    isTestnet: true,
    eurc: true,
  },
  'eth-sepolia': {
    id: 'eth-sepolia',
    name: 'Ethereum Sepolia',
    shortName: 'ETH',
    chainId: 11155111,
    rpcUrl: process.env.ETH_SEPOLIA_RPC_URL || 'https://ethereum-sepolia-rpc.publicnode.com',
    explorerUrl: 'https://sepolia.etherscan.io',
    explorerTxUrl: 'https://sepolia.etherscan.io/tx/',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    tokens: {
      USDC: '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238',
      EURC: '0x08210F9170F89Ab7658F0B5E3fF39b0E03C594D4',
    },
    logo: '⟠',
    color: '#627EEA',
    isEVM: true,
    isTestnet: true,
    eurc: true,
  },
  'arb-sepolia': {
    id: 'arb-sepolia',
    name: 'Arbitrum Sepolia',
    shortName: 'ARB',
    chainId: 421614,
    rpcUrl: process.env.ARB_SEPOLIA_RPC_URL || 'https://sepolia-rollup.arbitrum.io/rpc',
    explorerUrl: 'https://sepolia.arbiscan.io',
    explorerTxUrl: 'https://sepolia.arbiscan.io/tx/',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    tokens: {
      USDC: '0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d',
    },
    logo: '◈',
    color: '#28A0F0',
    isEVM: true,
    isTestnet: true,
    eurc: false,
  },
  'base-sepolia': {
    id: 'base-sepolia',
    name: 'Base Sepolia',
    shortName: 'Base',
    chainId: 84532,
    rpcUrl: process.env.BASE_SEPOLIA_RPC_URL || 'https://sepolia.base.org',
    explorerUrl: 'https://sepolia.basescan.org',
    explorerTxUrl: 'https://sepolia.basescan.org/tx/',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    tokens: {
      USDC: '0x036CbD53842c5426634e7929541eC2318f3dCF7e',
      EURC: '0x808456652fdb597867f38412077A9182bf77359F',
    },
    logo: '⬟',
    color: '#0052FF',
    isEVM: true,
    isTestnet: true,
    eurc: true,
  },
  'op-sepolia': {
    id: 'op-sepolia',
    name: 'Optimism Sepolia',
    shortName: 'OP',
    chainId: 11155420,
    rpcUrl: process.env.OP_SEPOLIA_RPC_URL || 'https://sepolia.optimism.io',
    explorerUrl: 'https://sepolia-optimism.etherscan.io',
    explorerTxUrl: 'https://sepolia-optimism.etherscan.io/tx/',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    tokens: {
      USDC: '0x5fd84259d66Cd46123540766Be93DFE6D43130D7',
    },
    logo: '⬥',
    color: '#FF0420',
    isEVM: true,
    isTestnet: true,
    eurc: false,
  },
  'matic-amoy': {
    id: 'matic-amoy',
    name: 'Polygon Amoy',
    shortName: 'MATIC',
    chainId: 80002,
    rpcUrl: process.env.MATIC_AMOY_RPC_URL || 'https://rpc-amoy.polygon.technology',
    explorerUrl: 'https://amoy.polygonscan.com',
    explorerTxUrl: 'https://amoy.polygonscan.com/tx/',
    nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
    tokens: {
      USDC: '0x41E94Eb019C0762f9Bfcf9Fb1E58725BfB0e7582',
    },
    logo: '⬠',
    color: '#8247E5',
    isEVM: true,
    isTestnet: true,
    eurc: false,
  },
  'avax-fuji': {
    id: 'avax-fuji',
    name: 'Avalanche Fuji',
    shortName: 'AVAX',
    chainId: 43113,
    rpcUrl: process.env.AVAX_FUJI_RPC_URL || 'https://api.avax-test.network/ext/bc/C/rpc',
    explorerUrl: 'https://testnet.snowtrace.io',
    explorerTxUrl: 'https://testnet.snowtrace.io/tx/',
    nativeCurrency: { name: 'AVAX', symbol: 'AVAX', decimals: 18 },
    tokens: {
      USDC: '0x5425890298aed601595a70AB815c96711a31Bc65',
      EURC: '0x5E44db7996c682E92a960b65AC713a54AD815c6B',
    },
    logo: '▲',
    color: '#E84142',
    isEVM: true,
    isTestnet: true,
    eurc: true,
  },
  'monad-testnet': {
    id: 'monad-testnet',
    name: 'Monad Testnet',
    shortName: 'MON',
    chainId: 10143,
    rpcUrl: process.env.MONAD_RPC_URL || 'https://testnet-rpc.monad.xyz',
    explorerUrl: 'https://testnet.monadscan.com',
    explorerTxUrl: 'https://testnet.monadscan.com/tx/',
    nativeCurrency: { name: 'MON', symbol: 'MON', decimals: 18 },
    tokens: {
      USDC: '0x534b2f3A21130d7a60830c2Df862319e593943A3',
    },
    logo: '◇',
    color: '#8B5CF6',
    isEVM: true,
    isTestnet: true,
    eurc: false,
  },
  'aptos-testnet': {
    id: 'aptos-testnet',
    name: 'Aptos Testnet',
    shortName: 'APT',
    chainId: 0, // non-EVM
    rpcUrl: 'https://fullnode.testnet.aptoslabs.com/v1',
    explorerUrl: 'https://explorer.aptoslabs.com',
    explorerTxUrl: 'https://explorer.aptoslabs.com/txn/',
    nativeCurrency: { name: 'APT', symbol: 'APT', decimals: 8 },
    tokens: {
      USDC: '0xf22bede237a07cfa3450acc7be69f9b7a6b08d44e39c3c94c58ee9b5f0b2f825',
    },
    logo: '◈',
    color: '#00D4AA',
    isEVM: false,
    isTestnet: true,
    eurc: false,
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
  return Object.values(CHAINS)
}

export function getEVMChains(): ChainConfig[] {
  return Object.values(CHAINS).filter(c => c.isEVM)
}

export function getChainByCircleId(circleId: string): ChainConfig | undefined {
  const map: Record<string, ChainId> = {
    'ARC-TESTNET':  'arc-testnet',
    'ETH-SEPOLIA':  'eth-sepolia',
    'ARB-SEPOLIA':  'arb-sepolia',
    'BASE-SEPOLIA': 'base-sepolia',
    'OP-SEPOLIA':   'op-sepolia',
    'MATIC-AMOY':   'matic-amoy',
    'AVAX-FUJI':    'avax-fuji',
    'MONAD-TESTNET':'monad-testnet',
    'APTOS-TESTNET':'aptos-testnet',
  }
  const id = map[circleId]
  return id ? CHAINS[id] : undefined
}
