import { getToken, TokenSymbol } from './tokens';
import { ARC_TESTNET_CHAIN_ID } from './network';
import { CHAINS, ChainId } from './chains/config';

/**
 * Builds an EIP-681 payment URI for the selected blockchain network.
 *
 * Format for ERC-20 tokens (USDC, EURC):
 *   ethereum:<contractAddress>@<chainId>/transfer?address=<recipient>&uint256=<amount>
 *
 * The amount is expressed in the token's decimal units (typically 6 decimals for USDC/EURC).
 *
 * Wallets that support EIP-681 will pre-fill the transfer details when the QR code is scanned.
 */
export function buildPaymentUri(opts: {
  symbol: TokenSymbol;
  recipientAddress: string;
  /** Human-readable amount, e.g. "10.50" */
  amount: string;
  /** Selected blockchain network, defaults to Arc Testnet */
  chainId?: string;
}): string {
  const chainId = (opts.chainId || 'arc-testnet') as ChainId;
  const chain = CHAINS[chainId];
  
  if (!chain) {
    throw new Error(`Unsupported chain: ${chainId}`);
  }

  // Get token contract address for this chain
  const tokenAddress = chain.tokens[opts.symbol];
  if (!tokenAddress) {
    throw new Error(`${opts.symbol} not supported on ${chain.name}`);
  }

  const token = getToken(opts.symbol);

  // Convert to token units (6 decimals for both USDC and EURC)
  const amountUnits = BigInt(
    Math.round(parseFloat(opts.amount) * 10 ** token.decimals)
  );

  // EIP-681: ethereum:<contract>@<chainId>/transfer?address=<to>&uint256=<value>
  return (
    `ethereum:${tokenAddress}@${chain.chainId}` +
    `/transfer?address=${opts.recipientAddress}&uint256=${amountUnits}`
  );
}

/**
 * Formats a raw ERC-20 unit amount back to a human-readable decimal string.
 */
export function formatTokenAmount(rawAmount: bigint, symbol: TokenSymbol): string {
  const token = getToken(symbol);
  const divisor = 10 ** token.decimals;
  return (Number(rawAmount) / divisor).toFixed(2);
}
