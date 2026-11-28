export interface DetectedWallet {
  name: string
  icon: string
  provider: any
}

export function detectWallets(): DetectedWallet[] {
  if (typeof window === 'undefined') return []

  const wallets: DetectedWallet[] = []
  const addedNames = new Set<string>() // Prevent duplicates

  // Check if window.ethereum has multiple providers array
  const providers = (window.ethereum as any)?.providers

  if (providers && Array.isArray(providers)) {
    // Multiple wallets detected
    for (const provider of providers) {
      // MetaMask
      if (provider.isMetaMask && !provider.isOkxWallet && !provider.isOKExWallet && !addedNames.has('MetaMask')) {
        wallets.push({
          name: 'MetaMask',
          icon: '/wallets/metamask.webp',
          provider: provider,
        })
        addedNames.add('MetaMask')
      }
      
      // OKX Wallet
      if ((provider.isOkxWallet || provider.isOKExWallet) && !addedNames.has('OKX Wallet')) {
        wallets.push({
          name: 'OKX Wallet',
          icon: '/wallets/okx.png',
          provider: provider,
        })
        addedNames.add('OKX Wallet')
      }
      
      // Coinbase
      if (provider.isCoinbaseWallet && !addedNames.has('Coinbase Wallet')) {
        wallets.push({
          name: 'Coinbase Wallet',
          icon: '/wallets/coinbase.png',
          provider: provider,
        })
        addedNames.add('Coinbase Wallet')
      }
      
      // Trust
      if (provider.isTrust && !addedNames.has('Trust Wallet')) {
        wallets.push({
          name: 'Trust Wallet',
          icon: '/wallets/trust.png',
          provider: provider,
        })
        addedNames.add('Trust Wallet')
      }
    }
  } else {
    // Single provider mode
    
    // Check OKX dedicated namespace first
    if ((window as any).okxwallet && !addedNames.has('OKX Wallet')) {
      wallets.push({
        name: 'OKX Wallet',
        icon: '/wallets/okx.png',
        provider: (window as any).okxwallet,
      })
      addedNames.add('OKX Wallet')
    }
    
    // MetaMask
    if (window.ethereum?.isMetaMask && !(window.ethereum as any)?.isOkxWallet && !addedNames.has('MetaMask')) {
      wallets.push({
        name: 'MetaMask',
        icon: '/wallets/metamask.webp',
        provider: window.ethereum,
      })
      addedNames.add('MetaMask')
    }

    // Coinbase
    if (window.ethereum?.isCoinbaseWallet && !addedNames.has('Coinbase Wallet')) {
      wallets.push({
        name: 'Coinbase Wallet',
        icon: '/wallets/coinbase.png',
        provider: window.ethereum,
      })
      addedNames.add('Coinbase Wallet')
    }

    // Trust
    if (((window as any).trustwallet || window.ethereum?.isTrust) && !addedNames.has('Trust Wallet')) {
      wallets.push({
        name: 'Trust Wallet',
        icon: '/wallets/trust.png',
        provider: (window as any).trustwallet ?? window.ethereum,
      })
      addedNames.add('Trust Wallet')
    }
  }

  // Fallback
  if (window.ethereum && wallets.length === 0) {
    wallets.push({
      name: 'Browser Wallet',
      icon: '/wallets/metamask.webp',
      provider: window.ethereum,
    })
  }

  return wallets
}

export async function connectToProvider(provider: any): Promise<{ address: string; chainId: number }> {
  if (!provider) throw new Error('No provider')

  try {
    // Request accounts
    const accounts: string[] = await provider.request({ method: 'eth_requestAccounts' })
    if (!accounts?.length) throw new Error('No accounts returned')

    // Get chain ID
    const chainIdHex: string = await provider.request({ method: 'eth_chainId' })

    return {
      address: accounts[0],
      chainId: parseInt(chainIdHex, 16),
    }
  } catch (error: any) {
    // Handle user rejection or already pending requests
    if (error.code === 4001) {
      throw new Error('Connection rejected by user')
    }
    if (error.code === -32002) {
      throw new Error('Connection request already pending. Please check your wallet.')
    }
    throw error
  }
}
