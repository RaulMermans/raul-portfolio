'use client'

import { trackPortfolioEvent } from '@/lib/analytics'

export default function PrintButton({ children, primary }: { children: React.ReactNode; primary: boolean }) {
  return (
    <button
      type="button"
      className={primary ? 'ui-button ui-button--primary' : 'ui-button'}
      onClick={() => {
        trackPortfolioEvent('cv_print', { target: 'cv_page' })
        window.print()
      }}
    >
      {children}
    </button>
  )
}
