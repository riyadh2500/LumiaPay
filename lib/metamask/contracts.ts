// USDC and EURC token contract addresses on different chains
export const TOKEN_ADDRESSES = {
  USDC: {
    'ETH-SEPOLIA': '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238',
    'ARB-SEPOLIA': '0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d',
    'BASE-SEPOLIA': '0x036CbD53842c5426634e7929541eC2318f3dCF7e',
    'OP-SEPOLIA': '0x5fd84259d66Cd46123540766Be93DFE6D43130D7',
    'AVAX-FUJI': '0x5425890298aed601595a70AB815c96711a31Bc65',
    'MATIC-AMOY': '0x41e94eb019c0762f9bfcf9fb1e58725bfb0e7582',
    'ARC-TESTNET': '0x0000000000000000000000000000000000000000', // Native USDC on Arc
  },
  EURC: {
    'ETH-SEPOLIA': '0x08210F9170F89Ab7658F0B5E3fF39b0E03C594D4',
    'ARB-SEPOLIA': '0xc52a7f8b9d44f6708fD103A465acE70CB3D4b8d7',
    'BASE-SEPOLIA': '0x4F8f754f8e3A7c5C9A5b2a4F3F9e3A5b2a4F3F9e',
    'OP-SEPOLIA': '0x4F8f754f8e3A7c5C9A5b2a4F3F9e3A5b2a4F3F9e',
    'AVAX-FUJI': '0x4F8f754f8e3A7c5C9A5b2a4F3F9e3A5b2a4F3F9e',
    'MATIC-AMOY': '0x4F8f754f8e3A7c5C9A5b2a4F3F9e3A5b2a4F3F9e',
    'ARC-TESTNET': '0x0000000000000000000000000000000000000000', // Not deployed
  }
} as const

// Chain ID to blockchain name mapping
export const CHAIN_ID_MAP: Record<number, keyof typeof TOKEN_ADDRESSES.USDC> = {
  11155111: 'ETH-SEPOLIA',
  421614: 'ARB-SEPOLIA',
  84532: 'BASE-SEPOLIA',
  11155420: 'OP-SEPOLIA',
  43113: 'AVAX-FUJI',
  80002: 'MATIC-AMOY',
  5042002: 'ARC-TESTNET',
}

// Minimal ERC20 ABI for balance and transfer
export const ERC20_ABI = [
  {
    "constant": true,
    "inputs": [{"name": "_owner", "type": "address"}],
    "name": "balanceOf",
    "outputs": [{"name": "balance", "type": "uint256"}],
    "type": "function"
  },
  {
    "constant": false,
    "inputs": [
      {"name": "_to", "type": "address"},
      {"name": "_value", "type": "uint256"}
    ],
    "name": "transfer",
    "outputs": [{"name": "", "type": "bool"}],
    "type": "function"
  },
  {
    "constant": true,
    "inputs": [],
    "name": "decimals",
    "outputs": [{"name": "", "type": "uint8"}],
    "type": "function"
  },
  {
    "constant": true,
    "inputs": [],
    "name": "symbol",
    "outputs": [{"name": "", "type": "string"}],
    "type": "function"
  }
] as const
