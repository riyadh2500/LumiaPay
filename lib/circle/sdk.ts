'use client'

let sdkCache: any = null

/**
 * Lazily loads the Circle Web SDK (browser-only).
 * Caches the result so it only loads once per page session.
 */
export async function loadCircleSDK(): Promise<any> {
  if (typeof window === 'undefined') {
    throw new Error('Circle SDK can only be loaded in the browser')
  }

  if (sdkCache) return sdkCache

  try {
    const mod = await import('@circle-fin/w3s-pw-web-sdk')
    sdkCache = (mod as any).W3SSdk
    return sdkCache
  } catch (err) {
    console.error('[Circle SDK] import failed:', err)
    throw new Error('Circle SDK failed to load. Please refresh and try again.')
  }
}
