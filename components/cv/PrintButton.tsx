'use client'

export default function PrintButton({ children }: { children: React.ReactNode }) {
  return <button type="button" className="ui-button ui-button--primary" onClick={() => window.print()}>{children}</button>
}
