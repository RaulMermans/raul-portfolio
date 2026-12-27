'use client'

import type { ReactNode } from 'react'
import { journeys } from '@/data/journeys'
import { getSystem } from '@/data/living-architecture'
import type { Locale } from '@/lib/i18n'
import styles from './Journeys.module.css'

/** What a real system does with the same idea, and the public source for it. */
export function Proof({ locale, items }: { locale: Locale; items: readonly { system: string; text: string; limit?: string }[] }) {
  const c = journeys[locale]
  return (
    <div className={styles.proof}>
      <h4>{c.proof}</h4>
      {items.map(({ system, text, limit }) => (
        <div key={system}>
          <p>{text}{limit && <> {limit}</>}</p>
          <p className={styles.links}>
            <a href={getSystem(system).repository} target="_blank" rel="noopener noreferrer">{getSystem(system).name}<span className="visually-hidden"> ({c.newTab})</span></a>
            <a href={`#system-${system}`}>{c.inStructure}<span className="visually-hidden">: {getSystem(system).name}</span></a>
          </p>
        </div>
      ))}
    </div>
  )
}

/** Moves one step at a time. The step list above the board jumps. */
export function StepControls({ locale, onPrevious, onNext, children }: { locale: Locale; onPrevious?: () => void; onNext?: () => void; children?: ReactNode }) {
  const c = journeys[locale]
  return (
    <div className={styles.controls}>
      <button type="button" className="ui-button" disabled={!onPrevious} onClick={onPrevious}>{c.previous}</button>
      <button type="button" className="ui-button ui-button--primary" disabled={!onNext} onClick={onNext}>{c.next}</button>
      {children}
    </div>
  )
}
