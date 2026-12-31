'use client'

import { type MouseEvent, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

/**
 * Cursor-proximity kinetic typography inspired by Fancy Components (MIT).
 * Each character responds physically to pointer distance without italics or color highlights.
 */
interface KineticTitleProps {
  text: string
  className?: string
  as?: 'h1' | 'h2'
}

export function KineticTitle({ text, className, as = 'h1' }: KineticTitleProps) {
  const prefersReduced = useReducedMotion()
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const words = text.split(' ')
  const wordEntries = words.reduce<Array<{ word: string; chars: string[]; startIndex: number }>>(
    (acc, word) => {
      const prev = acc[acc.length - 1]
      const startIndex = prev ? prev.startIndex + prev.chars.length + 1 : 0
      acc.push({ word, chars: Array.from(word), startIndex })
      return acc
    },
    []
  )
  const Tag = as

  if (prefersReduced) {
    return <Tag className={className}>{text}</Tag>
  }

  return (
    <Tag
      className={className}
      onMouseLeave={() => setHoveredIdx(null)}
      aria-label={text}
    >
      {wordEntries.map(({ word, chars: wordChars, startIndex }, wIdx) => (
        <span
          key={`${word}-${wIdx}`}
          aria-hidden="true"
          style={{ display: 'inline-block', whiteSpace: 'nowrap' }}
        >
          {wordChars.map((char, cIdx) => {
            const globalIdx = startIndex + cIdx
            const dist = hoveredIdx === null ? 99 : Math.abs(globalIdx - hoveredIdx)
            const lift = dist === 0 ? -8 : dist === 1 ? -4 : dist === 2 ? -1.5 : 0
            const scaleY = dist === 0 ? 1.07 : dist === 1 ? 1.03 : 1
            return (
              <motion.span
                key={`${char}-${globalIdx}`}
                onMouseEnter={(_e: MouseEvent) => setHoveredIdx(globalIdx)}
                animate={{ y: lift, scaleY }}
                transition={{ type: 'spring', stiffness: 360, damping: 24, mass: 0.4 }}
                style={{
                  display: 'inline-block',
                  transformOrigin: '50% 85%',
                }}
              >
                {char}
              </motion.span>
            )
          })}
          {wIdx < wordEntries.length - 1 && (
            <span style={{ display: 'inline-block', whiteSpace: 'pre' }}>{' '}</span>
          )}
        </span>
      ))}
    </Tag>
  )
}
