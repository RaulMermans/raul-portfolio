import type { DataStage, Rule, Source, Verdict } from '@/lib/journeys/data-journey'
import type { AgentStep, Check, Lane } from '@/lib/journeys/agent-journey'
import type { Locale } from '@/lib/i18n'

/** Text of the two journeys. The figures come from lib/journeys and are never written here. */
type Step = { name: string; title: string; body: string }

type JourneysCopy = {
  title: string
  intro: string
  previous: string
  next: string
  inStructure: string
  synthetic: string
  asText: string
  proof: string
  repository: string
  newTab: string
  data: {
    title: string
    question: string
    board: string
    stages: Record<DataStage, Step>
    sources: Record<Source, string>
    follow: string
    record: string
    raw: string
    fields: { id: string; date: string; store: string; amount: string; fingerprint: string; source: string }
    missing: string
    rules: Record<Rule, string>
    pass: string
    fail: string
    verdicts: Record<Verdict, string>
    verdictNotes: Record<Verdict, string>
    held: string
    duplicates: string
    withoutStore: string
    skip: string
    skipNote: string
    skipped: string
    accounting: (r: { received: number; accepted: number; duplicate: number; held: number }) => string
    reading: (gap: string, held: number, amount: string) => string
    readingUnchecked: (gap: string) => string
    readingNote: string
    proof: string
    limit: string
  }
  agent: {
    title: string
    question: string
    lanes: Record<Lane, string>
    steps: Record<AgentStep, Step>
    request: string
    policy: string
    recorded: string
    notCalled: string
    draft: (amount: string) => string
    evidence: string
    checks: Record<Check, string>
    score: (passed: number, total: number) => string
    stopped: string
    repeat: string
    repeated: (times: number, mark: string) => string
    correct: string
    change: string
    divergence: string
    waiting: (amount: string) => string
    approve: string
    reject: string
    rejected: string
    needsApproval: string
    written: (key: string) => string
    again: string
    unchanged: (key: string) => string
    restart: string
    proofs: { system: string; text: string }[]
  }
}

export const journeys: Record<Locale, JourneysCopy> = {
  en: {
    title: 'Two journeys you can take apart',
    intro: 'The same ideas at work on small synthetic examples. The figures are calculated in your browser. No model runs, and nothing you do is sent anywhere.',
    previous: 'Back', next: 'Next', inStructure: 'See this in the structure', synthetic: 'Synthetic data',
    asText: 'Read the whole journey as text', proof: 'In a real system', repository: 'View repository', newTab: 'opens GitHub',
    data: {
      title: 'A record becomes a decision',
      question: 'Which store sold more this week? Three systems have part of the answer. Choose a sale and follow it.',
      board: 'The nine sales at this stage',
      stages: {
        sources: { name: 'Sources', title: 'Three systems, three formats', body: 'A web shop, a till and a shared spreadsheet each write dates, names and money in their own way.' },
        ingestion: { name: 'Ingestion', title: 'Copied first, judged later', body: 'Each delivery is stored exactly as it arrived, with a fingerprint of its content. If something goes wrong later, the original is still there.' },
        transformation: { name: 'Transformation', title: 'One agreed form', body: 'Dates, store names and amounts now mean the same thing in every row. A missing store stays empty. Nobody guesses it.' },
        checks: { name: 'Quality checks', title: 'Three rules for every record', body: 'What fails is moved aside with its reason, so a person can correct it. Nothing is deleted.' },
        storage: { name: 'Storage', title: 'Kept where it will be asked for', body: 'Accepted sales are organised by store. Reports, agents and workflows read the same tables.' },
        use: { name: 'Answer', title: 'The records become the chart', body: 'Each block is one of the sales you have followed, as tall as its amount. The sentence below is written by a rule from these figures.' },
      },
      sources: { shop: 'Web shop, CSV', till: 'Till, JSON', sheet: 'Spreadsheet' },
      follow: 'Following', record: 'Record', raw: 'As it arrived',
      fields: { id: 'Sale', date: 'Date', store: 'Store', amount: 'Amount', fingerprint: 'Fingerprint', source: 'Source' },
      missing: 'missing',
      rules: { unique: 'Delivered only once', store: 'Belongs to a store', amount: 'Amount between 0 and €2,000' },
      pass: 'Passed', fail: 'Failed',
      verdicts: { accepted: 'Accepted', duplicate: 'Duplicate', held: 'Held' },
      verdictNotes: {
        accepted: 'This sale counts.',
        duplicate: 'The till sent it twice. The fingerprint is the same, so it counts once.',
        held: 'It waits for a person and does not count yet.',
      },
      held: 'Held', duplicates: 'Duplicate', withoutStore: 'No store',
      skip: 'Skip the checks', skipNote: 'See what the report would say without them.',
      skipped: 'Counted anyway, because nobody checked it.',
      accounting: ({ received, accepted, duplicate, held }) => `${received} received = ${accepted} accepted + ${duplicate} duplicate + ${held} held`,
      reading: (gap, held, amount) => `Madrid sold ${gap} more than Valencia. ${held} sales worth ${amount} are still held, so the figure is provisional.`,
      readingUnchecked: (gap) => `Madrid sold ${gap} more than Valencia. It looks like a clear answer. It is a typing error and a repeated ticket.`,
      readingNote: 'Written by a fixed rule, not by a model.',
      proof: 'Cortex Aion used the same accounting in its lakehouse lab: 105,275 retail lines received, 103,093 accepted, 1,500 duplicates removed and 682 held.',
      limit: 'One historical academic dataset, processed in October 2026. It is not customer data.',
    },
    agent: {
      title: 'An agent fails, and the fix is proved',
      question: 'A customer asks for a refund. Follow the recorded run until it stops, then change one thing.',
      lanes: { recorded: 'Recorded run', corrected: 'Corrected run' },
      steps: {
        objective: { name: 'Objective', title: 'One business task', body: 'Settle the request correctly and leave a reason that can be checked.' },
        context: { name: 'Context', title: 'Only what the task needs', body: 'The agent receives the request and the refund policy. It does not receive the customer’s whole history.' },
        order: { name: 'Tool: order', title: 'It looks up the order', body: 'A typed call with one permitted answer. The answer is recorded, so the run can be repeated without touching the real system.' },
        refunds: { name: 'Tool: refunds', title: 'The step that was missing', body: 'The corrected plan also asks what has already been paid back.' },
        draft: { name: 'Draft', title: 'It proposes, it does not act', body: 'The output is a proposal with an amount and the evidence behind it.' },
        validation: { name: 'Validation', title: 'Fixed rules read the records again', body: 'The checks do not trust the draft. They compare it with the recorded data.' },
        approval: { name: 'Approval', title: 'A person decides', body: 'Refunds from €50 wait for approval. This time the person is you.' },
        action: { name: 'Action', title: 'Written once', body: 'Only the approved amount is written. Its key comes from the content, so repeating the request changes nothing.' },
      },
      request: '“The lamp from order O-2188 arrived broken. I would like my money back.”',
      policy: 'Policy: never refund more than the customer has paid and not yet received back.',
      recorded: 'Recorded answer', notCalled: 'The recorded run never asked this.',
      draft: (amount) => `Refund ${amount} for order O-2188`, evidence: 'Evidence',
      checks: { delivered: 'The order was delivered', currency: 'The currency matches', evidence: 'Every figure has a source', remaining: 'The amount is still owed' },
      score: (passed, total) => `${passed} of ${total} checks passed`,
      stopped: 'The run stops here. €30 had already been refunded, so €84 would have been too much. Nothing was paid.',
      repeat: 'Repeat the run',
      repeated: (times, mark) => `Repeated ${times} ${times === 1 ? 'time' : 'times'}. Same result, same mark: ${mark}`,
      correct: 'Change one thing and run it again',
      change: 'The change: look up earlier refunds before drafting.',
      divergence: 'First difference',
      waiting: (amount) => `${amount} waits for your decision.`,
      approve: 'Approve', reject: 'Reject', rejected: 'Rejected. Nothing was written, and the reason stays with the run.',
      needsApproval: 'The action needs an approval first.',
      written: (key) => `Refund written once. Key ${key}`,
      again: 'Send it again', unchanged: (key) => `Already written with key ${key}. Nothing was repeated.`,
      restart: 'Start again',
      proofs: [
        { system: 'reeprov', text: 'Reeprov does this with real agent runs: it repeats them against their recordings and compares both branches. In a documented synthetic incident, the corrected policy went from 1 of 5 checks to 5 of 5.' },
        { system: 'applied-ai-operations', text: 'Applied AI Operations is the approval part: the workflow stops before it writes, and only the approved version goes out. Tested with synthetic data.' },
      ],
    },
  },
  es: {
    title: 'Dos recorridos que se pueden desmontar',
    intro: 'Las mismas ideas aplicadas a ejemplos sintéticos pequeños. Las cifras se calculan en tu navegador. No se ejecuta ningún modelo y nada de lo que hagas se envía.',
    previous: 'Atrás', next: 'Siguiente', inStructure: 'Verlo en la estructura', synthetic: 'Datos sintéticos',
    asText: 'Leer todo el recorrido como texto', proof: 'En un sistema real', repository: 'Ver repositorio', newTab: 'abre GitHub',
    data: {
      title: 'Un registro se convierte en decisión',
      question: '¿Qué tienda ha vendido más esta semana? Tres sistemas tienen parte de la respuesta. Elige una venta y síguela.',
      board: 'Las nueve ventas en esta etapa',
      stages: {
        sources: { name: 'Orígenes', title: 'Tres sistemas, tres formatos', body: 'Una tienda online, una caja y una hoja de cálculo compartida escriben fechas, nombres e importes cada una a su manera.' },
        ingestion: { name: 'Ingesta', title: 'Primero se copia, después se juzga', body: 'Cada entrega se guarda tal como llegó, con una huella de su contenido. Si algo falla más adelante, el original sigue ahí.' },
        transformation: { name: 'Transformación', title: 'Una forma común', body: 'Fechas, tiendas e importes significan ya lo mismo en todas las filas. Una tienda que falta se queda vacía. Nadie la adivina.' },
        checks: { name: 'Controles', title: 'Tres reglas para cada registro', body: 'Lo que falla se aparta con su motivo para que una persona lo corrija. No se borra nada.' },
        storage: { name: 'Almacenamiento', title: 'Guardado donde se va a consultar', body: 'Las ventas aceptadas se ordenan por tienda. Informes, agentes y flujos leen las mismas tablas.' },
        use: { name: 'Respuesta', title: 'Los registros forman la gráfica', body: 'Cada bloque es una de las ventas que has seguido, tan alto como su importe. Una regla escribe la frase de abajo a partir de estas cifras.' },
      },
      sources: { shop: 'Tienda online, CSV', till: 'Caja, JSON', sheet: 'Hoja de cálculo' },
      follow: 'Siguiendo', record: 'Registro', raw: 'Tal como llegó',
      fields: { id: 'Venta', date: 'Fecha', store: 'Tienda', amount: 'Importe', fingerprint: 'Huella', source: 'Origen' },
      missing: 'falta',
      rules: { unique: 'Entregado una sola vez', store: 'Pertenece a una tienda', amount: 'Importe entre 0 y 2.000 €' },
      pass: 'Correcto', fail: 'Falla',
      verdicts: { accepted: 'Aceptada', duplicate: 'Duplicada', held: 'Apartada' },
      verdictNotes: {
        accepted: 'Esta venta cuenta.',
        duplicate: 'La caja la envió dos veces. La huella es la misma, así que cuenta una vez.',
        held: 'Espera a una persona y todavía no cuenta.',
      },
      held: 'Apartadas', duplicates: 'Duplicada', withoutStore: 'Sin tienda',
      skip: 'Omitir los controles', skipNote: 'Mira qué diría el informe sin ellos.',
      skipped: 'Cuenta igualmente, porque nadie la ha comprobado.',
      accounting: ({ received, accepted, duplicate, held }) => `${received} recibidas = ${accepted} aceptadas + ${duplicate} duplicada + ${held} apartadas`,
      reading: (gap, held, amount) => `Madrid ha vendido ${gap} más que Valencia. Quedan ${held} ventas apartadas por valor de ${amount}, así que la cifra es provisional.`,
      readingUnchecked: (gap) => `Madrid ha vendido ${gap} más que Valencia. Parece una respuesta clara. Es un error al teclear y un tique repetido.`,
      readingNote: 'La escribe una regla fija, no un modelo.',
      proof: 'Cortex Aion usó la misma contabilidad en su laboratorio lakehouse: 105.275 líneas de venta recibidas, 103.093 aceptadas, 1.500 duplicadas eliminadas y 682 apartadas.',
      limit: 'Un conjunto académico histórico, procesado en octubre de 2026. No son datos de clientes.',
    },
    agent: {
      title: 'Un agente falla y se demuestra la corrección',
      question: 'Un cliente pide un reembolso. Sigue la ejecución grabada hasta que se detiene y después cambia una sola cosa.',
      lanes: { recorded: 'Ejecución grabada', corrected: 'Ejecución corregida' },
      steps: {
        objective: { name: 'Objetivo', title: 'Una tarea de negocio', body: 'Resolver bien la petición y dejar un motivo que se pueda comprobar.' },
        context: { name: 'Contexto', title: 'Solo lo que la tarea necesita', body: 'El agente recibe la petición y la política de reembolsos. No recibe todo el historial del cliente.' },
        order: { name: 'Herramienta: pedido', title: 'Consulta el pedido', body: 'Una llamada tipada con una respuesta permitida. La respuesta se graba para poder repetir la ejecución sin tocar el sistema real.' },
        refunds: { name: 'Herramienta: reembolsos', title: 'El paso que faltaba', body: 'El plan corregido pregunta también qué se ha devuelto ya.' },
        draft: { name: 'Borrador', title: 'Propone, no actúa', body: 'El resultado es una propuesta con un importe y la evidencia que la respalda.' },
        validation: { name: 'Validación', title: 'Reglas fijas vuelven a leer los registros', body: 'Los controles no se fían del borrador. Lo comparan con los datos grabados.' },
        approval: { name: 'Aprobación', title: 'Decide una persona', body: 'Los reembolsos desde 50 € esperan aprobación. Esta vez la persona eres tú.' },
        action: { name: 'Acción', title: 'Se escribe una vez', body: 'Solo se escribe el importe aprobado. Su clave sale del contenido, así que repetir la petición no cambia nada.' },
      },
      request: '«La lámpara del pedido O-2188 ha llegado rota. Quiero que me devolváis el dinero.»',
      policy: 'Política: nunca devolver más de lo que el cliente ha pagado y aún no ha recuperado.',
      recorded: 'Respuesta grabada', notCalled: 'La ejecución grabada nunca hizo esta consulta.',
      draft: (amount) => `Devolver ${amount} del pedido O-2188`, evidence: 'Evidencia',
      checks: { delivered: 'El pedido se entregó', currency: 'La moneda coincide', evidence: 'Cada cifra tiene un origen', remaining: 'El importe aún se debe' },
      score: (passed, total) => `${passed} de ${total} comprobaciones superadas`,
      stopped: 'La ejecución se detiene aquí. Ya se habían devuelto 30 €, así que 84 € habría sido demasiado. No se ha pagado nada.',
      repeat: 'Repetir la ejecución',
      repeated: (times, mark) => `Repetida ${times} ${times === 1 ? 'vez' : 'veces'}. Mismo resultado, misma marca: ${mark}`,
      correct: 'Cambiar una cosa y ejecutar de nuevo',
      change: 'El cambio: consultar los reembolsos anteriores antes de redactar.',
      divergence: 'Primera diferencia',
      waiting: (amount) => `${amount} esperan tu decisión.`,
      approve: 'Aprobar', reject: 'Rechazar', rejected: 'Rechazado. No se ha escrito nada y el motivo queda en la ejecución.',
      needsApproval: 'La acción necesita antes una aprobación.',
      written: (key) => `Reembolso escrito una vez. Clave ${key}`,
      again: 'Enviarlo otra vez', unchanged: (key) => `Ya estaba escrito con la clave ${key}. No se ha repetido nada.`,
      restart: 'Empezar de nuevo',
      proofs: [
        { system: 'reeprov', text: 'Reeprov hace esto con ejecuciones reales de agentes: las repite con sus grabaciones y compara ambas ramas. En un incidente sintético documentado, la política corregida pasó de 1 de 5 comprobaciones a 5 de 5.' },
        { system: 'applied-ai-operations', text: 'Applied AI Operations es la parte de la aprobación: el flujo se detiene antes de escribir y solo sale la versión aprobada. Probado con datos sintéticos.' },
      ],
    },
  },
}
