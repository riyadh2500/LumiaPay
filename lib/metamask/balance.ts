import { TOKEN_ADDRESSES, CHAIN_ID_MAP, ERC20_ABI } from './contracts'

export interface MetaMaskBalance {
  usdc: string
  eurc: string
  native: string
  chainId: number
  blockchain: string
  address: string
}

/**
 * Fetch USDC, EURC, and native token balances from MetaMask
 */
export async function fetchMetaMaskBalances(
  address: string,
  chainId: number,
  provider: any
): Promise<MetaMaskBalance | null> {
  if (!provider) {
    console.error('No provider available')
    return null
  }

  const blockchain = CHAIN_ID_MAP[chainId]
  if (!blockchain) {
    // Unsupported chain — return null but don't log error (handled in UI)
    return null
  }

  try {
    // Fetch native token balance (ETH, MATIC, AVAX, etc.)
    const nativeBalanceHex = await provider.request({
      method: 'eth_getBalance',
      params: [address, 'latest'],
    })
    const nativeBalance = parseInt(nativeBalanceHex, 16) / 1e18

    // Fetch USDC balance
    const usdcAddress = TOKEN_ADDRESSES.USDC[blockchain]
    const usdcBalanceHex = await provider.request({
      method: 'eth_call',
      params: [
        {
          to: usdcAddress,
          data: encodeBalanceOfCall(address),
        },
        'latest',
      ],
    })
    const usdcBalance = parseInt(usdcBalanceHex, 16) / 1e6 // USDC has 6 decimals

    // Fetch EURC balance
    const eurcAddress = TOKEN_ADDRESSES.EURC[blockchain]
    const eurcBalanceHex = await provider.request({
      method: 'eth_call',
      params: [
        {
          to: eurcAddress,
          data: encodeBalanceOfCall(address),
        },
        'latest',
      ],
    })
    const eurcBalance = parseInt(eurcBalanceHex, 16) / 1e6 // EURC has 6 decimals

    return {
      usdc: usdcBalance.toFixed(4),
      eurc: eurcBalance.toFixed(4),
      native: nativeBalance.toFixed(6),
      chainId,
      blockchain,
      address,
    }
  } catch (err) {
    // Silently fail — balance fetch errors are handled by returning null
    return null
  }
}

/**
 * Encode balanceOf(address) function call
 */
function encodeBalanceOfCall(address: string): string {
  // balanceOf function signature: 0x70a08231
  const functionSignature = '0x70a08231'
  // Remove 0x prefix and pad to 32 bytes
  const paddedAddress = address.slice(2).padStart(64, '0')
  return functionSignature + paddedAddress
}

/**
 * Send USDC or EURC via MetaMask
 */
export async function sendTokenViaMetaMask(
  token: 'USDC' | 'EURC',
  toAddress: string,
  amount: string,
  chainId: number
): Promise<string> {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('MetaMask not available')
  }

  const blockchain = CHAIN_ID_MAP[chainId]
  if (!blockchain) {
    throw new Error('Unsupported chain')
  }

  const tokenAddress = TOKEN_ADDRESSES[token][blockchain]
  if (!tokenAddress) {
    throw new Error(`${token} not available on this chain`)
  }

  // Convert amount to smallest unit (6 decimals for USDC/EURC)
  const amountInSmallestUnit = Math.floor(parseFloat(amount) * 1e6)
  const amountHex = '0x' + amountInSmallestUnit.toString(16)

  // Encode transfer function call
  const transferData = encodeTransferCall(toAddress, amountHex)

  try {
    const txHash = await window.ethereum.request({
      method: 'eth_sendTransaction',
      params: [
        {
          to: tokenAddress,
          data: transferData,
        },
      ],
    })

    return txHash
  } catch (err: any) {
    console.error('MetaMask transaction failed:', err)
    throw new Error(err.message || 'Transaction failed')
  }
}

/**
 * Encode transfer(address, uint256) function call
 */
function encodeTransferCall(toAddress: string, amountHex: string): string {
  // transfer function signature: 0xa9059cbb
  const functionSignature = '0xa9059cbb'
  // Remove 0x prefix and pad address to 32 bytes
  const paddedAddress = toAddress.slice(2).padStart(64, '0')
  // Pad amount to 32 bytes
  const paddedAmount = amountHex.slice(2).padStart(64, '0')
  return functionSignature + paddedAddress + paddedAmount
}

/**
 * Send native token (ETH, MATIC, etc.) via MetaMask
 */
export async function sendNativeViaMetaMask(
  toAddress: string,
  amount: string
): Promise<string> {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('MetaMask not available')
  }

  // Convert amount to wei (18 decimals)
  const amountInWei = Math.floor(parseFloat(amount) * 1e18)
  const amountHex = '0x' + amountInWei.toString(16)

  try {
    const txHash = await window.ethereum.request({
      method: 'eth_sendTransaction',
      params: [
        {
          to: toAddress,
          value: amountHex,
        },
      ],
    })

    return txHash
  } catch (err: any) {
    console.error('MetaMask native transaction failed:', err)
    throw new Error(err.message || 'Transaction failed')
  }
}
