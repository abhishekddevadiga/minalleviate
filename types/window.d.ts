// Ambient declarations for the handful of globals the app sets on `window`.
//
// These are the handshake between the inline boot script in `app/layout.tsx`,
// which runs off the raw HTML before the bundle exists, and the React component
// that takes over once it does. A plain module import cannot carry that, so the
// flag travels on `window`.

export {};

declare global {
  interface Window {
    /**
     * Set by `ScrollAnimations` once it is observing sections. The layout's boot
     * script polls it after a grace period and, if it is still unset, drops the
     * `data-reveal` attribute so nothing stays hidden behind a bundle that never
     * arrived.
     */
    __revealBooted?: boolean;
  }
}
