/**
 * DEX Router Configuration for Testnets
 * Supports multiple DEX platforms with best price routing
 */

export interface TokenInfo {
  symbol: string
  address: string
  decimals: number
  logoURI?: string
}

export interface DEXRouter {
  name: string
  router: string
  factory?: string
  quoter?: string
  enabled: boolean
  logo?: string
}

export interface ChainDEXConfig {
  chainId: number
  chainName: string
  routers: {
    uniswapV3?: DEXRouter
    pancakeswap?: DEXRouter
    sushiswap?: DEXRouter
    curve?: DEXRouter
    oneinch?: DEXRouter
    lifi?: DEXRouter
    cctp?: DEXRouter
  }
  tokens: TokenInfo[]
}

// Uniswap V3 Router addresses (deployed across most EVM chains)
const UNISWAP_V3_ROUTER = '0xE592427A0AEce92De3Edee1F18E0157C05861564' // SwapRouter
const UNISWAP_V3_QUOTER = '0xb27308f9F90D607463bb33eA1BeBb41C27CE5AB6' // QuoterV2

// PancakeSwap V3 Router addresses (BSC, Ethereum, Arbitrum)
const PANCAKE_V3_ROUTER = '0x1b81D678ffb9C0263b24A97847620C99d213eB14' // Smart Router
const PANCAKE_V3_QUOTER = '0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997' // Quoter V2

// SushiSwap Router V2 (Legacy but widely deployed)
const SUSHI_ROUTER = '0xd9e1cE17f2641f24aE83637ab66a2cca9C378B9F'

// Circle CCTP Message Transmitter (Cross-chain stablecoin transfers)
const CCTP_MESSAGE_TRANSMITTER = '0x7865fAfC2db2093669d92c0F33AeEF291086BEFD' // Sepolia

// LiFi Diamond Router (Multi-chain aggregator)
const LIFI_DIAMOND = '0x1231DEB6f5749EF6cE6943a275A1D3E7486F4EaE' // Multi-chain

export const DEX_CONFIGS: Record<number, ChainDEXConfig> = {
  // Ethereum Sepolia
  11155111: {
    chainId: 11155111,
    chainName: 'Ethereum Sepolia',
    routers: {
      uniswapV3: {
        name: 'Uniswap V3',
        router: UNISWAP_V3_ROUTER,
        quoter: UNISWAP_V3_QUOTER,
        enabled: true,
        logo: '🦄',
      },
      pancakeswap: {
        name: 'PancakeSwap V3',
        router: PANCAKE_V3_ROUTER,
        quoter: PANCAKE_V3_QUOTER,
        enabled: true,
        logo: '🥞',
      },
      sushiswap: {
        name: 'SushiSwap',
        router: SUSHI_ROUTER,
        enabled: true,
        logo: '🍣',
      },
      lifi: {
        name: 'LiFi',
        router: LIFI_DIAMOND,
        enabled: true,
        logo: '⚡',
      },
      cctp: {
        name: 'Circle CCTP',
        router: CCTP_MESSAGE_TRANSMITTER,
        enabled: true,
        logo: '🔵',
      },
    },
    tokens: [
      {
        symbol: 'WETH',
        address: '0xfFf9976782d46CC05630D1f6eBAb18b2324d6B14',
        decimals: 18,
        logoURI: '/tokens/weth.png',
      },
      {
        symbol: 'USDC',
        address: '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238',
        decimals: 6,
        logoURI: '/tokens/usdc.png',
      },
      {
        symbol: 'USDT',
        address: '0x7169D38820dfd117C3FA1f22a697dBA58d90BA06',
        decimals: 6,
        logoURI: '/tokens/usdt.png',
      },
      {
        symbol: 'DAI',
        address: '0x68194a729C2450ad26072b3D33ADaCbcef39D574',
        decimals: 18,
        logoURI: '/tokens/dai.png',
      },
      {
        symbol: 'LINK',
        address: '0x779877A7B0D9E8603169DdbD7836e478b4624789',
        decimals: 18,
        logoURI: '/tokens/link.png',
      },
      {
        symbol: 'UNI',
        address: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984',
        decimals: 18,
        logoURI: '/tokens/uni.png',
      },
      {
        symbol: 'AAVE',
        address: '0x88541670E55cC00bEEFD87eB59EDd1b7C511AC9a',
        decimals: 18,
        logoURI: '/tokens/aave.png',
      },
      {
        symbol: 'WBTC',
        address: '0x92f3B59a79bFf5dc60c0d59eA13a44D082B2bdFC',
        decimals: 8,
        logoURI: '/tokens/wbtc.png',
      },
    ],
  },

  // Arbitrum Sepolia
  421614: {
    chainId: 421614,
    chainName: 'Arbitrum Sepolia',
    routers: {
      uniswapV3: {
        name: 'Uniswap V3',
        router: UNISWAP_V3_ROUTER,
        quoter: UNISWAP_V3_QUOTER,
        enabled: true,
        logo: '🦄',
      },
      sushiswap: {
        name: 'SushiSwap',
        router: '0xd9e1cE17f2641f24aE83637ab66a2cca9C378B9F',
        enabled: true,
        logo: '🍣',
      },
    },
    tokens: [
      {
        symbol: 'WETH',
        address: '0x980B62Da83eFf3D4576C647993b0c1D7faf17c73',
        decimals: 18,
        logoURI: '/tokens/weth.png',
      },
      {
        symbol: 'USDC',
        address: '0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d',
        decimals: 6,
        logoURI: '/tokens/usdc.png',
      },
      {
        symbol: 'USDT',
        address: '0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9',
        decimals: 6,
        logoURI: '/tokens/usdt.png',
      },
    ],
  },

  // Base Sepolia
  84532: {
    chainId: 84532,
    chainName: 'Base Sepolia',
    routers: {
      uniswapV3: {
        name: 'Uniswap V3',
        router: UNISWAP_V3_ROUTER,
        quoter: UNISWAP_V3_QUOTER,
        enabled: true,
        logo: '🦄',
      },
      pancakeswap: {
        name: 'PancakeSwap V3',
        router: PANCAKE_V3_ROUTER,
        quoter: PANCAKE_V3_QUOTER,
        enabled: true,
        logo: '🥞',
      },
    },
    tokens: [
      {
        symbol: 'WETH',
        address: '0x4200000000000000000000000000000000000006',
        decimals: 18,
        logoURI: '/tokens/weth.png',
      },
      {
        symbol: 'USDC',
        address: '0x036CbD53842c5426634e7929541eC2318f3dCF7e',
        decimals: 6,
        logoURI: '/tokens/usdc.png',
      },
      {
        symbol: 'DAI',
        address: '0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb',
        decimals: 18,
        logoURI: '/tokens/dai.png',
      },
    ],
  },

  // Optimism Sepolia
  11155420: {
    chainId: 11155420,
    chainName: 'Optimism Sepolia',
    routers: {
      uniswapV3: {
        name: 'Uniswap V3',
        router: UNISWAP_V3_ROUTER,
        quoter: UNISWAP_V3_QUOTER,
        enabled: true,
        logo: '🦄',
      },
    },
    tokens: [
      {
        symbol: 'WETH',
        address: '0x4200000000000000000000000000000000000006',
        decimals: 18,
        logoURI: '/tokens/weth.png',
      },
      {
        symbol: 'USDC',
        address: '0x5fd84259d66Cd46123540766Be93DFE6D43130D7',
        decimals: 6,
        logoURI: '/tokens/usdc.png',
      },
    ],
  },

  // Avalanche Fuji
  43113: {
    chainId: 43113,
    chainName: 'Avalanche Fuji',
    routers: {
      uniswapV3: {
        name: 'Uniswap V3',
        router: UNISWAP_V3_ROUTER,
        quoter: UNISWAP_V3_QUOTER,
        enabled: true,
        logo: '🦄',
      },
      pancakeswap: {
        name: 'PancakeSwap V3',
        router: PANCAKE_V3_ROUTER,
        quoter: PANCAKE_V3_QUOTER,
        enabled: true,
        logo: '🥞',
      },
    },
    tokens: [
      {
        symbol: 'WAVAX',
        address: '0xd00ae08403B9bbb9124bB305C09058E32C39A48c',
        decimals: 18,
        logoURI: '/tokens/avax.png',
      },
      {
        symbol: 'USDC',
        address: '0x5425890298aed601595a70AB815c96711a31Bc65',
        decimals: 6,
        logoURI: '/tokens/usdc.png',
      },
    ],
  },

  // Polygon Amoy
  80002: {
    chainId: 80002,
    chainName: 'Polygon Amoy',
    routers: {
      uniswapV3: {
        name: 'Uniswap V3',
        router: UNISWAP_V3_ROUTER,
        quoter: UNISWAP_V3_QUOTER,
        enabled: true,
        logo: '🦄',
      },
      sushiswap: {
        name: 'SushiSwap',
        router: '0x1b02dA8Cb0d097eB8D57A175b88c7D8b47997506',
        enabled: true,
        logo: '🍣',
      },
    },
    tokens: [
      {
        symbol: 'WMATIC',
        address: '0x360ad4f9a9A8EFe9A8DCB5f461c4Cc1047E1Dcf9',
        decimals: 18,
        logoURI: '/tokens/matic.png',
      },
      {
        symbol: 'USDC',
        address: '0x41e94eb019c0762f9bfcf9fb1e58725bfb0e7582',
        decimals: 6,
        logoURI: '/tokens/usdc.png',
      },
    ],
  },
}

// Helper to get DEX config for a chain
export function getDEXConfig(chainId: number): ChainDEXConfig | undefined {
  return DEX_CONFIGS[chainId]
}

// Get available tokens for a chain
export function getAvailableTokens(chainId: number): TokenInfo[] {
  const config = getDEXConfig(chainId)
  return config?.tokens || []
}

// Get router for a specific DEX on a chain
export function getRouter(chainId: number, dex: 'uniswapV3' | 'pancakeswap' | 'sushiswap' | 'curve' | 'oneinch'): DEXRouter | undefined {
  const config = getDEXConfig(chainId)
  return config?.routers[dex]
}

// Get all enabled DEXes for a chain
export function getEnabledDexes(chainId: number): Array<{key: string, dex: DEXRouter}> {
  const config = getDEXConfig(chainId)
  if (!config) return []
  
  return Object.entries(config.routers)
    .filter(([_, dex]) => dex?.enabled)
    .map(([key, dex]) => ({ key, dex: dex! }))
}

// Get DEX count for a chain
export function getDexCount(chainId: number): number {
  return getEnabledDexes(chainId).length
}
