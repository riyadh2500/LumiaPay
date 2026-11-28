'use client'

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'

export interface EVMWallet {
  address: string
  chainId: number
  provider: any
  walletName: string   // 'MetaMask' | 'Phantom' | 'OKX Wallet' | 'Coinbase Wallet' | ...
  walletIcon: string
}

interface WalletContextType {
  wallet: EVMWallet | null
  connecting: boolean
  connect: (provider: any, address: string, chainId: number, walletName: string, walletIcon: string) => void
  disconnect: () => void
}

const WalletContext = createContext<WalletContextType>({
  wallet: null,
  connecting: false,
  connect: () => {},
  disconnect: () => {},
})

export function WalletProvider({ children }: { children: ReactNode }) {
  const [wallet, setWallet] = useState<EVMWallet | null>(null)
  const [connecting, setConnecting] = useState(false)

  // Clear any persisted wallet data on mount (force clean state)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('wallet_connected')
    }
  }, [])

  // Listen for account/chain changes on the connected provider
  useEffect(() => {
    if (!wallet?.provider) return

    function onAccountsChanged(accounts: string[]) {
      if (accounts.length === 0) {
        setWallet(null)
        localStorage.removeItem('wallet_connected')
      } else {
        setWallet(prev => prev ? { ...prev, address: accounts[0] } : null)
      }
    }

    function onChainChanged(chainIdHex: string) {
      setWallet(prev => prev ? { ...prev, chainId: parseInt(chainIdHex, 16) } : null)
    }

    wallet.provider.on?.('accountsChanged', onAccountsChanged)
    wallet.provider.on?.('chainChanged', onChainChanged)

    return () => {
      wallet.provider.removeListener?.('accountsChanged', onAccountsChanged)
      wallet.provider.removeListener?.('chainChanged', onChainChanged)
    }
  }, [wallet?.provider])

  const connect = useCallback((
    provider: any,
    address: string,
    chainId: number,
    walletName: string,
    walletIcon: string,
  ) => {
    setWallet({ provider, address, chainId, walletName, walletIcon })
    // Don't persist — force fresh connection each time
  }, [])

  const disconnect = useCallback(async () => {
    if (!wallet) return

    try {
      // Try to revoke permissions from MetaMask (not all wallets support this)
      if (wallet.provider?.request) {
        try {
          await wallet.provider.request({
            method: 'wallet_revokePermissions',
            params: [{ eth_accounts: {} }],
          })
        } catch (err) {
          // Some wallets don't support wallet_revokePermissions, that's ok
          console.log('[Wallet] Permission revoke not supported or failed:', err)
        }
      }
    } catch (err) {
      console.error('[Wallet] Disconnect error:', err)
    } finally {
      // Always clear local state
      setWallet(null)
      localStorage.removeItem('wallet_connected')
    }
  }, [wallet])

  return (
    <WalletContext.Provider value={{ wallet, connecting, connect, disconnect }}>
      {children}
    </WalletContext.Provider>
  )
}

export function useWallet() {
  return useContext(WalletContext)
}
