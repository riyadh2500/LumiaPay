import { getToken, TokenSymbol } from "./tokens";
import { CHAINS, ChainId } from "./chains/config";

/**
 * Builds an EIP-681 payment URI for the selected blockchain network.
 * This is the standard format that all major wallets support.
 * 
 * Format: ethereum:<token>@<chainId>/transfer?address=<to>&uint256=<amount>
 */
export function buildPaymentUri(opts: {
  symbol: TokenSymbol;
  recipientAddress: string;
  amount: string;
  chainId?: string;
}): string {
  const chainId = (opts.chainId || "arc-testnet") as ChainId;
  const chain = CHAINS[chainId];

  if (!chain) throw new Error(`Unsupported chain: ${chainId}`);

  const tokenAddress = chain.tokens[opts.symbol];
  if (!tokenAddress) throw new Error(`${opts.symbol} not supported on ${chain.name}`);

  const token = getToken(opts.symbol);
  const amountUnits = BigInt(Math.round(parseFloat(opts.amount) * 10 ** token.decimals));

  // EIP-681: standard format all wallets (MetaMask, Trust, Coinbase) support
  return `ethereum:${tokenAddress}@${chain.chainId}/transfer?address=${opts.recipientAddress}&uint256=${amountUnits}`;
}

export function buildEIP681Uri(opts: {
  symbol: TokenSymbol;
  recipientAddress: string;
  amount: string;
  chainId?: string;
}): string {
  return buildPaymentUri(opts);
}

export function formatTokenAmount(rawAmount: bigint, symbol: TokenSymbol): string {
  const token = getToken(symbol);
  return (Number(rawAmount) / 10 ** token.decimals).toFixed(2);
}
