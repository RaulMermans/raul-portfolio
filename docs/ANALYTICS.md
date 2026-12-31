# Privacy-Conscious Analytics & Conversion Measurement

## 1. Platform Assessment

- **Primary traffic & Core Web Vitals (Zero client cookies):** Use **Cloudflare Web Analytics** directly on the Cloudflare Pages project (`raul-portfolio`). It measures pageviews, referrers, countries, and real-user Core Web Vitals (LCP, INP, CLS) without setting cookies, fingerprinting visitors, or adding third-party ad-tech scripts.
- **Existing `GoogleAnalytics.tsx`:** Gated behind `NEXT_PUBLIC_GA_MEASUREMENT_ID`, which is intentionally unset in production so no Google Analytics scripts or cookies load by default.
- **No PII or form capture:** The site has no lead-capture database, no cookies, no session replay, and never records email contents or personal visitor data.

## 2. Implemented Custom Interaction Instrumentation (`lib/analytics.ts`)

`trackPortfolioEvent(name, payload)` provides a zero-dependency, cookieless event boundary that forwards high-signal interaction events only when an explicit privacy-first observer (`window.__portfolioAnalytics`) or opt-in measurement provider is configured, and otherwise runs as a zero-overhead no-op:

| Event Name | What it measures | Trigger location |
| --- | --- | --- |
| `flagship_view` | Flagship case-study engagement | Flagship routes (available hook) |
| `architecture_domain_select` | Spatial architecture exploration | Living Architecture domain selection |
| `simulation_interact` | Interactive demonstration engagement | `components/journeys/OpsSimulation.tsx` |
| `cv_download` / `cv_print` | Recruiter / hiring-manager intent | `components/cv/PrintButton.tsx` (and direct PDF link once supplied) |
| `repository_click` | Technical due-diligence click-through | `components/case-studies/FlagshipCaseStudy.tsx` |
| `contact_click` | Commercial or employment inquiry intent | Flagship & service contact CTAs |
| `service_explore` | Commercial pillar exploration | Service pages |
| `share_link_copy` | Direct case-study sharing | `FlagshipCaseStudy.tsx` copy-link button |

## 3. Implemented vs Real-Traffic Metrics

- **Implemented now:** Cookieless event dispatcher (`lib/analytics.ts`), wired UI hooks, and zero-cookie default configuration.
- **Requires live traffic after Cloudflare Pages release:** Actual visitor volume, traffic sources (LinkedIn/GitHub/direct), real-user Core Web Vitals (CrUX / Cloudflare Web Analytics), flagship conversion rates, and inbound inquiry counts. Do not report conversion metrics before real traffic is collected.
