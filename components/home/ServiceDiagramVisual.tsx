'use client'

import type { Locale } from '@/lib/i18n'

/**
 * Original architectural schematic visuals for Services 01–03.
 * Replaces duplicated flagship dashboard screenshots with clear,
 * business-legible system diagrams (Sprint 09 WP3 & WP6).
 */
export function ServiceDiagramVisual({ index, locale }: { index: number; locale: Locale }) {
  const es = locale === 'es'

  if (index === 0) {
    // 01 — Applied AI Solutions: Request -> Bounded Agent -> Verification -> Safe Output
    return (
      <svg viewBox="0 0 640 340" width="100%" height="100%" role="img" aria-label={es ? 'Flujo de solución de IA acotada' : 'Bounded AI solution flow'}>
        <defs>
          <pattern id="s0-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="640" height="340" fill="url(#s0-grid)" />
        <line x1="150" y1="170" x2="225" y2="170" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
        <line x1="395" y1="170" x2="470" y2="170" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />

        <rect x="44" y="132" width="106" height="76" rx="10" fill="#13161d" stroke="rgba(255,255,255,0.18)" />
        <text x="97" y="164" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="10" fontFamily="var(--font-code)">01 · INPUT</text>
        <text x="97" y="186" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="500" fontFamily="var(--font-ui)">{es ? 'Tarea real' : 'Team task'}</text>

        <rect x="225" y="106" width="170" height="128" rx="12" fill="#191d27" stroke="rgba(255,255,255,0.45)" />
        <text x="310" y="140" textAnchor="middle" fill="rgba(255,255,255,0.55)" fontSize="10" fontFamily="var(--font-code)">02 · GUARDRAILS</text>
        <text x="310" y="168" textAnchor="middle" fill="#ffffff" fontSize="15" fontWeight="500" fontFamily="var(--font-ui)">{es ? 'Agente acotado' : 'Bounded agent'}</text>
        <rect x="247" y="188" width="126" height="26" rx="6" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.14)" />
        <text x="310" y="205" textAnchor="middle" fill="rgba(248,248,246,0.82)" fontSize="11" fontFamily="var(--font-code)">{es ? 'Reglas + Evaluación' : 'Rules + Eval gate'}</text>

        <rect x="470" y="132" width="126" height="76" rx="10" fill="#13161d" stroke="rgba(167,243,208,0.45)" />
        <text x="533" y="164" textAnchor="middle" fill="#a7f3d0" fontSize="10" fontFamily="var(--font-code)">03 · VERIFIED</text>
        <text x="533" y="186" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="500" fontFamily="var(--font-ui)">{es ? 'Resultado fiable' : 'Reliable output'}</text>
      </svg>
    )
  }

  if (index === 1) {
    // 02 — Data & BI: Fragmented Sources -> Validation -> Single Governed Metric
    return (
      <svg viewBox="0 0 640 340" width="100%" height="100%" role="img" aria-label={es ? 'Pipeline de datos a métricas fiables' : 'Data pipeline to reliable metrics'}>
        <defs>
          <pattern id="s1-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="640" height="340" fill="url(#s1-grid)" />
        <path d="M 164 98 C 210 98, 210 170, 246 170" fill="none" stroke="rgba(255,255,255,0.24)" strokeWidth="1.5" />
        <path d="M 164 170 L 246 170" fill="none" stroke="rgba(255,255,255,0.24)" strokeWidth="1.5" />
        <path d="M 164 242 C 210 242, 210 170, 246 170" fill="none" stroke="rgba(255,255,255,0.24)" strokeWidth="1.5" />
        <line x1="398" y1="170" x2="454" y2="170" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />

        {[
          { y: 74, label: 'CRM / Ventas' },
          { y: 146, label: 'ERP / Finanzas' },
          { y: 218, label: es ? 'Hojas y APIs' : 'Sheets & APIs' },
        ].map((s) => (
          <g key={s.y}>
            <rect x="44" y={s.y} width="120" height="48" rx="8" fill="#13161d" stroke="rgba(255,255,255,0.16)" />
            <text x="104" y={s.y + 29} textAnchor="middle" fill="rgba(248,248,246,0.85)" fontSize="12" fontFamily="var(--font-ui)">{s.label}</text>
          </g>
        ))}

        <rect x="246" y="122" width="152" height="96" rx="12" fill="#191d27" stroke="rgba(255,255,255,0.4)" />
        <text x="322" y="158" textAnchor="middle" fill="rgba(255,255,255,0.52)" fontSize="10" fontFamily="var(--font-code)">{es ? 'CONTROL' : 'QUALITY GATE'}</text>
        <text x="322" y="182" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="500" fontFamily="var(--font-ui)">{es ? 'Limpieza y control' : 'Clean & reconcile'}</text>

        <rect x="454" y="114" width="142" height="112" rx="12" fill="#13161d" stroke="rgba(167,243,208,0.42)" />
        <text x="525" y="148" textAnchor="middle" fill="#a7f3d0" fontSize="10" fontFamily="var(--font-code)">{es ? 'DECISIÓN' : 'DECISION'}</text>
        <text x="525" y="176" textAnchor="middle" fill="#ffffff" fontSize="15" fontWeight="500" fontFamily="var(--font-ui)">{es ? 'Métricas claras' : 'Trusted KPIs'}</text>
        <text x="525" y="200" textAnchor="middle" fill="rgba(255,255,255,0.62)" fontSize="11" fontFamily="var(--font-code)">100% trazable</text>
      </svg>
    )
  }

  // 03 — Process Automation & Integration: Trigger -> AI Draft -> Human Approval -> Sync
  return (
    <svg viewBox="0 0 640 340" width="100%" height="100%" role="img" aria-label={es ? 'Flujo de automatización con aprobación humana' : 'Automation flow with human approval'}>
      <defs>
        <pattern id="s2-grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="640" height="340" fill="url(#s2-grid)" />
      <line x1="154" y1="170" x2="202" y2="170" stroke="rgba(255,255,255,0.26)" strokeWidth="1.5" />
      <line x1="322" y1="170" x2="370" y2="170" stroke="rgba(255,255,255,0.26)" strokeWidth="1.5" />
      <line x1="490" y1="170" x2="528" y2="170" stroke="rgba(167,243,208,0.45)" strokeWidth="1.5" />

      <rect x="40" y="136" width="114" height="68" rx="10" fill="#13161d" stroke="rgba(255,255,255,0.16)" />
      <text x="97" y="165" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="10" fontFamily="var(--font-code)">EVENTO</text>
      <text x="97" y="186" textAnchor="middle" fill="#ffffff" fontSize="12.5" fontWeight="500" fontFamily="var(--font-ui)">CRM / Email</text>

      <rect x="202" y="136" width="120" height="68" rx="10" fill="#13161d" stroke="rgba(255,255,255,0.24)" />
      <text x="262" y="165" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="10" fontFamily="var(--font-code)">BORRADOR</text>
      <text x="262" y="186" textAnchor="middle" fill="#ffffff" fontSize="12.5" fontWeight="500" fontFamily="var(--font-ui)">{es ? 'Propuesta IA' : 'AI Draft'}</text>

      <rect x="370" y="124" width="120" height="92" rx="12" fill="#191d27" stroke="#ffffff" strokeWidth="1.2" />
      <text x="430" y="160" textAnchor="middle" fill="rgba(255,255,255,0.62)" fontSize="10" fontFamily="var(--font-code)">CONTROL</text>
      <text x="430" y="185" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="500" fontFamily="var(--font-ui)">{es ? 'Revisión humana' : 'Human sign-off'}</text>

      <circle cx="564" cy="170" r="34" fill="#13161d" stroke="rgba(167,243,208,0.55)" strokeWidth="1.5" />
      <text x="564" y="174" textAnchor="middle" fill="#a7f3d0" fontSize="12" fontWeight="600" fontFamily="var(--font-code)">SYNC ✓</text>
    </svg>
  )
}
