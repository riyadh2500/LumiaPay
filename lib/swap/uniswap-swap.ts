/**
 * Uniswap V3 Swap Integration
 * Handles token swaps on testnet chains
 */

import { encodeFunctionData, parseUnits } from 'viem'

// Uniswap V3 SwapRouter ABI (only the functions we need)
export const SWAP_ROUTER_ABI = [
  {
    inputs: [
      {
        components: [
          { name: 'tokenIn', type: 'address' },
          { name: 'tokenOut', type: 'address' },
          { name: 'fee', type: 'uint24' },
          { name: 'recipient', type: 'address' },
          { name: 'deadline', type: 'uint256' },
          { name: 'amountIn', type: 'uint256' },
          { name: 'amountOutMinimum', type: 'uint256' },
          { name: 'sqrtPriceLimitX96', type: 'uint160' },
        ],
        name: 'params',
        type: 'tuple',
      },
    ],
    name: 'exactInputSingle',
    outputs: [{ name: 'amountOut', type: 'uint256' }],
    stateMutability: 'payable',
    type: 'function',
  },
] as const

// Uniswap V3 Quoter ABI
export const QUOTER_ABI = [
  {
    inputs: [
      { name: 'tokenIn', type: 'address' },
      { name: 'tokenOut', type: 'address' },
      { name: 'amountIn', type: 'uint256' },
      { name: 'fee', type: 'uint24' },
      { name: 'sqrtPriceLimitX96', type: 'uint160' },
    ],
    name: 'quoteExactInputSingle',
    outputs: [
      { name: 'amountOut', type: 'uint256' },
      { name: 'sqrtPriceX96After', type: 'uint160' },
      { name: 'initializedTicksCrossed', type: 'uint32' },
      { name: 'gasEstimate', type: 'uint256' },
    ],
    stateMutability: 'nonpayable',
    type: 'function',
  },
] as const

// ERC20 Token ABI (for approve)
export const ERC20_ABI = [
  {
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    name: 'approve',
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { name: 'owner', type: 'address' },
      { name: 'spender', type: 'address' },
    ],
    name: 'allowance',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
] as const

export interface SwapParams {
  tokenIn: string
  tokenOut: string
  amountIn: string
  decimalsIn: number
  decimalsOut: number
  recipient: string
  slippageTolerance?: number // in percentage, default 0.5%
  deadline?: number // in seconds from now, default 20 minutes
}

export interface SwapQuote {
  amountOut: string
  amountOutFormatted: string
  priceImpact: number
  minimumReceived: string
  route: string
}

/**
 * Get a quote for a swap (doesn't execute)
 */
export function prepareSwapQuote(params: SwapParams): SwapQuote {
  const slippage = params.slippageTolerance || 0.5
  const amountInBigInt = parseUnits(params.amountIn, params.decimalsIn)
  
  // For now, return a mock quote (you'll implement real quoter call with wagmi)
  // This is placeholder - actual implementation needs quoter contract call
  const mockAmountOut = amountInBigInt * BigInt(99) / BigInt(100) // Mock: 1% slippage
  const minimumReceived = mockAmountOut * BigInt(10000 - slippage * 100) / BigInt(10000)
  
  return {
    amountOut: mockAmountOut.toString(),
    amountOutFormatted: (Number(mockAmountOut) / 10 ** params.decimalsOut).toFixed(6),
    priceImpact: 1.0, // Mock
    minimumReceived: minimumReceived.toString(),
    route: `${params.tokenIn} → ${params.tokenOut}`,
  }
}

/**
 * Prepare swap transaction data
 */
export function prepareSwapTransaction(
  routerAddress: string,
  params: SwapParams
) {
  const slippage = params.slippageTolerance || 0.5
  const deadline = BigInt(Math.floor(Date.now() / 1000) + (params.deadline || 1200)) // 20 mins
  const amountInBigInt = parseUnits(params.amountIn, params.decimalsIn)
  
  // Calculate minimum amount out with slippage
  const mockAmountOut = amountInBigInt * BigInt(99) / BigInt(100)
  const amountOutMinimum = mockAmountOut * BigInt(10000 - slippage * 100) / BigInt(10000)
  
  // Fee tier: 0.3% = 3000 (most common pool)
  const FEE_TIER = 3000
  
  const swapParams = {
    tokenIn: params.tokenIn as `0x${string}`,
    tokenOut: params.tokenOut as `0x${string}`,
    fee: FEE_TIER,
    recipient: params.recipient as `0x${string}`,
    deadline,
    amountIn: amountInBigInt,
    amountOutMinimum,
    sqrtPriceLimitX96: BigInt(0), // No price limit
  }
  
  return {
    address: routerAddress as `0x${string}`,
    abi: SWAP_ROUTER_ABI,
    functionName: 'exactInputSingle',
    args: [swapParams],
    value: BigInt(0),
  }
}

/**
 * Prepare token approval transaction
 */
export function prepareApprovalTransaction(
  tokenAddress: string,
  spenderAddress: string,
  amount: string,
  decimals: number
) {
  const amountBigInt = parseUnits(amount, decimals)
  
  return {
    address: tokenAddress as `0x${string}`,
    abi: ERC20_ABI,
    functionName: 'approve',
    args: [spenderAddress as `0x${string}`, amountBigInt],
  }
}
