'use client'

/**
 * Lazily loads the Circle Web SDK (browser-only).
 * Call this only inside event handlers or useEffect — never at module level.
 */
export async function loadCircleSDK() {
  if (typeof window === 'undefined') {
    throw new Error('Circle SDK can only be loaded in the browser')
  }

    try {
    // Dynamic import — webpackIgnore skips SSR bundling
    // @ts-expect-error — no types for this browser-only SDK
    const mod = await import('@circle-fin/w3s-pw-web-sdk')
    return mod.W3SSdk
  } catch {
    // Fallback: script tag injection
    return new Promise<any>((resolve, reject) => {
      if ((window as any).__CircleW3SSdk) {
        resolve((window as any).__CircleW3SSdk)
        return
      }
      reject(new Error('Circle SDK failed to load'))
    })
  }
}
