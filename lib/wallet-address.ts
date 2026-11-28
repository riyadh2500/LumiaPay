// Wallet address is now managed via WalletContext (browser wallet).
// Use useWallet().wallet?.address in client components directly.
// This file is kept for any server-side references that may still import it.

export async function getCurrentWalletAddress(): Promise<{ address: string; mode: 'evm' } | null> {
  // Server-side: cannot access browser wallet. Return null.
  return null
}
