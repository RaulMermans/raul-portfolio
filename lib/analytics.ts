/**
 * Privacy-conscious, cookieless portfolio interaction instrumentation.
 *
 * Design principles:
 * - Zero cookies, zero PII, zero form content capture, zero third-party SDKs.
 * - Cloudflare Web Analytics (enabled at the Cloudflare Pages dashboard level)
 *   covers cookieless pageviews and Core Web Vitals without client cookies.
 * - Custom interaction events emit to an optional privacy-first observer
 *   (`window.__portfolioAnalytics`) or opt-in `gtag` if explicitly configured,
 *   and otherwise execute as a zero-overhead no-op.
 */

export type PortfolioEventName =
  | 'flagship_view'
  | 'architecture_domain_select'
  | 'simulation_interact'
  | 'cv_download'
  | 'cv_print'
  | 'repository_click'
  | 'contact_click'
  | 'service_explore'
  | 'share_link_copy'

export type PortfolioEventPayload = {
  target?: string
  locale?: string
  context?: string
}

declare global {
  interface Window {
    __portfolioAnalytics?: (event: PortfolioEventName, payload?: PortfolioEventPayload) => void
  }
}

export function trackPortfolioEvent(name: PortfolioEventName, payload?: PortfolioEventPayload) {
  if (typeof window === 'undefined') return

  try {
    window.__portfolioAnalytics?.(name, payload)
    if (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && typeof window.gtag === 'function') {
      window.gtag('event', name, {
        event_category: 'portfolio_interaction',
        event_label: payload?.target,
        locale: payload?.locale,
        context: payload?.context,
      })
    }
  } catch {
    // Instrumentation must never interfere with user navigation or controls.
  }
}
