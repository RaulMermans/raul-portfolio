'use client'

export default function PrintButton({ children, primary }: { children: React.ReactNode; primary: boolean }) {
  return <button type="button" className={primary ? 'ui-button ui-button--primary' : 'ui-button'} onClick={() => window.print()}>{children}</button>
}
