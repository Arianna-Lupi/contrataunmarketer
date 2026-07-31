# Architecture Research

**Domain:** Integración de 4 features nuevas (v1.1) sobre un marketplace Payload CMS + Next.js App Router ya en producción-lógica
**Researched:** 2026-07-31
**Confidence:** HIGH (patrones de código, verificados contra el código real del repo + docs oficiales de Payload) / MEDIUM (mecánica exacta de hPanel de Hostinger, heredado de la research de Fase 1 — sigue sin confirmarse con login real)

## Standard Architecture

### System Overview

```
┌──────────────────────────────────────────────────────────────────────┐
│                    Proceso Node.js único (Hostinger)                 │
│                 .next/standalone/server.js (output standalone)       │
├──────────────────────────────────────────────────────────────────────┤
│  app/(frontend)              │  app/(payload)                        │
│  ┌────────────────────────┐  │  ┌──────────────────────────────┐    │
│  │ page.tsx (Server Comp)  │  │  │ /admin (Payload UI)          │    │
│  │  └─ landing blocks      │  │  │ /api/* (REST/GraphQL)        │    │
│  │     (Server Components, │  │  └──────────────────────────────┘    │
│  │     algunos con         │  │                                       │
│  │     ScrollReveal client │  │                                       │
│  │     islands — NUEVO)    │  │                                       │
│  ├────────────────────────┤  │                                       │
│  │ /contratar               │  │                                      │
│  │  LeadForm (client)       │  │                                      │
│  │   + PhonePrefixSelect    │  │                                      │
│  │     (client — NUEVO)     │  │                                      │
│  │  → submitLeadAction      │  │                                      │
│  │    (Server Action)       │  │                                      │
│  ├────────────────────────┤  │                                       │
│  │ /aplica-como-experto     │  │                                      │
│  │  ApplyForm → submitAplicacionAction                                │
│  └────────────────────────┘  │                                       │
├──────────────────────────────┴──────────────────────────────────────┤
│                    Payload Local API (bypass access)                 │
│  Leads.afterChange hook → notifyNewLead() (NUEVO, fire-and-forget)   │
│                                     │                                 │
│                                     ▼                                 │
│                        payload.sendEmail() (email adapter)           │
├────────────────────────────────────────────────────────────────────┤
│         @payloadcms/db-postgres (pool.max: 3)                        │
└──────────────────────────────┬────────────────────────────────────┘
                                │ TCP 5432 TLS
                                ▼
                  Neon Postgres (connection string pooler)

        Fuera del proceso Node: Resend API (HTTPS 443) ← NUEVO
```

Las 4 features nuevas se insertan en 3 puntos de este sistema ya existente: un client-island en el layout de `/contratar` (prefijo telefónico), un hook a nivel de Collection que dispara una llamada HTTP saliente (notificación por email), un patrón de composición Server/Client en la landing (micro-animaciones), y la capa de infraestructura que hace correr todo esto en Hostinger (deploy). Ninguna requiere una nueva capa de servicios ni un proceso separado — el "monolito Next.js+Payload en un solo proceso Node" sigue siendo la arquitectura correcta para este alcance.

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|-------------------------|
| `PhonePrefixSelect` (nuevo) | UI cliente puro para elegir código de país + capturar el número | `'use client'`, sin llamadas a red, dos inputs de formulario nativos |
| `submitLeadAction` (existente, modificado) | Validación server-side y concatenación del prefijo + número antes de persistir | Server Action, ya hace este tipo de normalización (ver WR-03 en el código) |
| `Leads` collection hook `afterChange` (nuevo) | Disparar la notificación por email tras crear un lead, sin bloquear ni poder romper la creación | Hook no-awaited (fire-and-forget) con su propio try/catch |
| Email adapter (`payload.config.ts`, nuevo) | Transporte real del email (HTTP API o SMTP) | `resendAdapter()` o `nodemailerAdapter()` de `@payloadcms/*` |
| `ScrollReveal` (nuevo) | Cliente puro: observa intersección y aplica clase de "visible" | `'use client'`, `IntersectionObserver`, sin fetch, envuelve `children` ya renderizados en servidor |
| `.next/standalone/server.js` (existente) | Único proceso que sirve frontend + admin + API | Ya generado por `next build` con `output: 'standalone'` |

## Recommended Project Structure

```
src/
├── lib/
│   ├── countryCodes.ts        # NUEVO — dial codes estáticos (ISO2, +cod, label), LATAM/US primero
│   ├── fieldValidators.ts     # MODIFICADO — agregar normalizePhone()/validatePhoneParts()
│   └── leadOptions.ts         # sin cambios
├── components/
│   ├── HoneypotField.tsx      # sin cambios (patrón de referencia para components de form)
│   ├── PhonePrefixSelect.tsx  # NUEVO — select de prefijo + input tel
│   └── ScrollReveal.tsx       # NUEVO — wrapper client de scroll-reveal
├── collections/
│   ├── Leads.ts               # MODIFICADO — agrega hooks.afterChange: [notifyNewLead]
│   └── hooks/
│       └── notifyNewLead.ts   # NUEVO — CollectionAfterChangeHook<Lead>, fire-and-forget
├── app/(frontend)/
│   ├── globals.css            # MODIFICADO — [data-reveal], @keyframes, prefers-reduced-motion, refinar .btn:active
│   └── contratar/
│       ├── LeadForm.tsx       # MODIFICADO — usa PhonePrefixSelect en vez de <input tel> suelto
│       └── actions.ts         # MODIFICADO — concatena contactPhoneCountry + contactPhoneNumber
└── payload.config.ts          # MODIFICADO — agrega email: resendAdapter({...})
```

### Structure Rationale

- **`lib/countryCodes.ts` como dato estático, no librería npm:** el codebase no tiene ninguna dependencia de UI hoy (ni Tailwind, ni componentes de terceros) — todo el sistema visual A · Cobalto es CSS a mano en `globals.css`. Meter una librería como `react-phone-number-input` obligaría a pelear su CSS por defecto contra el sistema Cobalto y agrega ~20-30kB de bundle cliente para un problema que es, en esencia, una lista estática de 50-60 países con su código de marcado. Se mantiene la misma filosofía "cero dependencias de UI" que ya sigue el resto del proyecto.
- **`collections/hooks/` como carpeta nueva:** hoy no existe lógica de hooks en el repo (ningún Collection la usa). Crear la carpeta desde el día uno evita que `notifyNewLead.ts` quede sepultado dentro de `Leads.ts`, y dado que PROJECT.md ya lista "CRM externo" como integración futura bloqueada, es razonable anticipar que más hooks de integración saliente van a aparecer ahí.
- **`ScrollReveal.tsx` en `components/` (no en `components/landing/`):** es un wrapper genérico reutilizable, no específico de una sección de la landing — mismo criterio que ya se usó para `HoneypotField.tsx`, que vive en `components/` y no en una carpeta de feature.

## Architectural Patterns

### Pattern 1: Selector de prefijo — componente cliente puro, normalización server-side

**What:** `PhonePrefixSelect` es un client component sin estado de red: un `<select>` con las opciones de `countryCodes.ts` (`name="contactPhoneCountry"`, valor tipo `+52`) más un `<input type="tel" name="contactPhoneNumber">`. No toca `submitLeadAction` directamente — solo cambia qué campos de `FormData` llegan al Server Action.
**When to use:** Siempre que se necesite input estructurado dentro de un `<form action={formAction}>` que ya usa Server Actions — no hace falta manejar el submit a mano ni levantar estado global, el navegador serializa ambos campos en el mismo `FormData`.
**Trade-offs:** Ganás cero dependencias nuevas y control total del estilo; perdés validación E.164 "real" (formato exacto por país) que sí te daría `libphonenumber-js` — para un formulario B2B de captación de leads (no un sistema transaccional que envía SMS), ese nivel de rigor es innecesario para v1.1.

**Example:**
```tsx
// src/components/PhonePrefixSelect.tsx — 'use client'
'use client'
import { COUNTRY_CODES } from '@/lib/countryCodes'

export function PhonePrefixSelect({ defaultCountry = '+52' }: { defaultCountry?: string }) {
  return (
    <div className="phone-prefix-group">
      <select className="form-select phone-prefix" name="contactPhoneCountry" defaultValue={defaultCountry}>
        {COUNTRY_CODES.map((c) => (
          <option key={c.iso2} value={c.dialCode}>{c.flag} {c.dialCode}</option>
        ))}
      </select>
      <input className="form-input phone-number" type="tel" name="contactPhoneNumber"
        placeholder="55 1234 5678" autoComplete="tel-national" />
    </div>
  )
}
```
```ts
// src/app/(frontend)/contratar/actions.ts — dentro de submitLeadAction, reemplaza la
// lectura actual de `contactPhoneRaw`:
const contactPhoneCountry = String(formData.get('contactPhoneCountry') ?? '').trim()
const contactPhoneNumberRaw = String(formData.get('contactPhoneNumber') ?? '').trim()
// Normaliza: solo dígitos en el número, prefijo tal cual viene del <select> (controlado,
// no texto libre de usuario) — igual espíritu que WR-03 (nunca confiar en el string crudo).
const contactPhoneNumber = contactPhoneNumberRaw.replace(/[^\d]/g, '')
if (contactPhoneNumber.length > 0) {
  data.contactPhone = `${contactPhoneCountry} ${contactPhoneNumber}`
}
```

**Gotcha de integración con el field existente:** `Leads.contactPhone` es `type: 'text', maxLength: 30`. El máximo real de un E.164 es `+` + 3 dígitos de código + 15 dígitos de número = 19 caracteres; con el espacio separador que agrega el patrón de arriba, el peor caso es ~20 caracteres. **No hace falta tocar `maxLength: 30` en `Leads.ts`** — se mantiene el field existente sin cambios (respeta el comentario FORM-04 de "sin cambiar los fields existentes"), siempre que la concatenación normalice a dígitos-solo antes de guardar (como en el ejemplo).

### Pattern 2: Notificación por email — `afterChange` hook fire-and-forget, no dentro del Server Action

**What:** Un `CollectionAfterChangeHook<Lead>` en `Leads.ts` que, cuando `operation === 'create'`, llama a `payload.sendEmail(...)` **sin `await`** en la cadena que Payload observa, con su propio `try/catch` interno.
**When to use:** Cualquier efecto secundario que (a) debe dispararse sin importar por qué vía se creó el documento, y (b) su fallo NUNCA debe poder romper la operación principal (crear el lead).
**Trade-offs:** Se gana desacople total del Server Action (que sigue enfocado solo en anti-spam + validación) y garantía de que el email se dispara para cualquier futura vía de creación de leads (hoy solo `/contratar`, pero cubre de antemano un alta manual desde `/admin` o una futura integración). Se pierde la posibilidad de mostrarle al usuario en el navegador "el email de notificación falló" — pero eso es correcto: el usuario no debe enterarse nunca de un fallo interno de notificación al equipo, solo de si su lead se guardó o no.

**Por qué el hook es más confiable que meterlo en `submitLeadAction` — la pregunta central:**

1. **Payload documenta explícitamente el patrón "no-blocking hook":** si el hook no devuelve la Promise que Payload espera, la operación de `create()` no se detiene a esperarlo `[CITED: payloadcms/payload docs/hooks/overview.mdx]`. Esto da, gratis, exactamente la garantía que pide la pregunta ("qué pasa si falla el envío"): el `create()` ya terminó (el lead ya está en Postgres) antes de que el email siquiera se intente enviar.
2. **Centraliza la responsabilidad en la capa de datos, no en la capa de transporte HTTP.** Si mañana se agrega un segundo punto de entrada a `leads` (import manual, integración con el CRM que hoy está bloqueado en PROJECT.md), el email sigue disparándose sin tocar ese código nuevo. Ponerlo en `submitLeadAction` obligaría a duplicar la llamada en cada nuevo punto de entrada — el mismo tipo de duplicación que el propio código ya evita en otros lados (`validateEspecialidadId`, `HoneypotField` compartidos).
3. **El dato clave del contexto de este milestone: Hostinger corre un proceso Node.js persistente, no funciones serverless.** En Vercel/serverless, un `fire-and-forget` después de responder al cliente es peligroso porque la función puede congelarse/matarse apenas se envía la respuesta HTTP, cortando promesas en vuelo. Acá no aplica: el proceso sigue vivo indefinidamente, así que un `void enviarEmail(doc).catch(...)` sin `await` es tan seguro dentro del hook como lo sería dentro del Server Action — la ventaja del hook no es "que sí se ejecute" (ambos se ejecutan igual de bien en este hosting), sino la centralización y la garantía formal de no-bloqueo que da el propio framework.
4. **Si en cambio se pusiera dentro de `submitLeadAction` con `await`:** cualquier latencia o error de la API de email retrasaría o (si no se envuelve en try/catch propio) podría hacer fallar la respuesta al usuario — rompiendo el core value ("form → lead capturado") por un problema de notificación interna, que es exactamente el riesgo que hay que evitar.

**Example:**
```ts
// src/collections/hooks/notifyNewLead.ts
import type { CollectionAfterChangeHook } from 'payload'
import type { Lead } from '@/payload-types'

export const notifyNewLead: CollectionAfterChangeHook<Lead> = ({ doc, operation, req }) => {
  if (operation !== 'create') return doc

  // Fire-and-forget real: no se retorna esta promise, Payload no la espera.
  void req.payload
    .sendEmail({
      to: process.env.LEAD_NOTIFICATION_EMAIL,
      subject: `Nuevo lead: ${doc.companyName}`,
      html: `<p>${doc.contactName} (${doc.contactEmail}) busca ${doc.especialidad}.</p>
             <p>${doc.descripcionNecesidad}</p>`,
    })
    .catch((error) => {
      // Nunca dejar que un fallo de email tumbe nada — solo se loguea, igual
      // que WR-02 en actions.ts (nunca loguear PII completa, solo lo mínimo).
      console.error('Error al enviar notificación de nuevo lead.', error)
    })

  return doc
}
```
```ts
// src/collections/Leads.ts — agregar dentro de CollectionConfig
import { notifyNewLead } from './hooks/notifyNewLead'
// ...
hooks: {
  afterChange: [notifyNewLead],
},
```
```ts
// src/payload.config.ts — nuevo adapter de email
import { resendAdapter } from '@payloadcms/email-resend'
// ...
export default buildConfig({
  email: resendAdapter({
    defaultFromAddress: 'notificaciones@<dominio-verificado>',
    defaultFromName: 'ContrataUnMarketer',
    apiKey: process.env.RESEND_API_KEY || '',
  }),
  // ...
})
```

**Elección de adapter — Resend sobre SMTP/Nodemailer, con razón específica de Hostinger:** `resendAdapter` (`@payloadcms/email-resend`, `3.86.0`, misma versión lockstep que el resto del monorepo Payload) `[VERIFIED: npm view]` habla HTTPS puro (puerto 443) contra la API de Resend. `nodemailerAdapter` con SMTP habla contra puertos 25/465/587, que son puertos que muchos planes de shared hosting bloquean o limitan agresivamente en tráfico saliente para evitar spam — es un problema documentado de forma genérica en hosting compartido, y la research de Fase 1 (`01-RESEARCH.md`) ya identificó que Hostinger no publica límites/políticas exactas de su plan `[Open Question ya heredada]`. Usar un adapter 100% HTTPS elimina esa incertidumbre entera en vez de descubrirla en producción. Costo/fit: Resend tiene tier gratuito (100 emails/día, más que suficiente para volumen de leads B2B) y requiere solo `RESEND_API_KEY` + verificar el dominio emisor — es la opción de menor fricción de las dos, y es primera clase en Payload. **Alternativa si Juan prefiere no sumar un vendor nuevo:** `nodemailerAdapter` apuntando al SMTP de la cuenta de email que ya viene con el hosting/dominio (si existe) — viable, pero con el riesgo de puertos SMTP arriba sin confirmar hasta tener acceso real a hPanel.

### Pattern 3: Micro-animaciones — client islands puntuales, landing sigue siendo Server Components

**What:** Un componente `ScrollReveal` client-only que envuelve, sección por sección, el JSX que ya renderiza cada bloque **Server Component** (`Hero`, `Especialidades`, etc.). El patrón clave de Next.js App Router: pasar contenido ya renderizado en servidor como `children` de un Client Component **no** convierte ese contenido en cliente — solo el `ScrollReveal` en sí (la lógica del `IntersectionObserver`) corre en el navegador; el HTML de adentro se sigue generando en el servidor.
**When to use:** Cuando se necesita interactividad puramente de presentación (observar scroll, togglear una clase CSS) sin que la sección pierda su fetch a Payload en servidor.
**Trade-offs:** Se gana no tocar ninguno de los componentes de sección existentes en su lógica de datos (`Especialidades.tsx`, `Testimonios.tsx`, etc. siguen siendo `async function` Server Components); el único cambio es envolver su salida (o partes de ella) con `<ScrollReveal>`. Se pierde algo de granularidad fina de "stagger" (animar hijo por hijo con delays escalonados) sin agregar algo de estado — para eso, `ScrollReveal` puede aceptar un prop `delay` fijo por instancia, suficiente para "micro-animaciones", no una coreografía compleja.

**Por qué NO usar una librería (Framer Motion / `motion`, GSAP, etc.):** el proyecto no tiene ninguna dependencia de UI/animación hoy y el sistema visual A · Cobalto es CSS puro escrito a mano (`globals.css`, ya con `transition` en `.btn`, `.nav-links a`, `.especialista-card`). Una librería de animación agrega bundle cliente (Framer Motion ronda 30-50kB gzip incluso con tree-shaking parcial) para un caso de uso — fade/slide al entrar en viewport, y estados `:hover`/`:active` en botones — que `IntersectionObserver` nativo + CSS `transition`/`@keyframes` resuelven sin dependencias nuevas y con mejor rendimiento en un shared hosting sin CDN delante (todo el JS extra pesa directamente sobre el único proceso Node que también sirve Payload).

**Example:**
```tsx
// src/components/ScrollReveal.tsx
'use client'
import { useEffect, useRef, useState } from 'react'

export function ScrollReveal({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect() } },
      { threshold: 0.15 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} data-reveal className={visible ? `is-visible ${className}` : className}>
      {children}
    </div>
  )
}
```
```tsx
// src/components/landing/Especialidades.tsx — sigue siendo async Server Component,
// solo se envuelve el output con el client island:
export async function Especialidades({ block }: { block: EspecialidadesSectionBlockData }) {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'especialidades', limit: 100 })
  return (
    <ScrollReveal>
      <section id="especialidades">{/* ... contenido sin cambios ... */}</section>
    </ScrollReveal>
  )
}
```
```css
/* globals.css — agregar */
[data-reveal] { opacity: 0; transform: translateY(24px); transition: opacity 0.6s ease, transform 0.6s ease; }
[data-reveal].is-visible { opacity: 1; transform: translateY(0); }
.btn:active { transform: scale(0.97); }

@media (prefers-reduced-motion: reduce) {
  [data-reveal] { opacity: 1; transform: none; transition: none; }
  .btn { transition: none; }
}
```

**Nota de accesibilidad no negociable:** el bloque `prefers-reduced-motion` de arriba es obligatorio, no opcional — sin él, cualquier usuario con esa preferencia del sistema activada ve saltos de contenido innecesarios. Es una línea de CSS, cero costo de implementación.

### Pattern 4: De "corre local" a "corre en Hostinger" — qué cambia realmente

**What:** El proyecto ya está construido para self-hosting desde la Fase 1 (`output: 'standalone'` en `next.config.mjs`, script `build`/`postbuild` en `package.json` ya generan y empaquetan el artefacto correcto). "Deployar a Hostinger" en este milestone es, en términos de código, **cero cambios nuevos** más allá de las env vars que suman las features de este milestone — es un checkpoint de infraestructura/operación, no de arquitectura.
**When to use:** Es la secuencia a seguir la primera vez que se hace el deploy real (checkpoint humano pendiente desde v1.0).
**Trade-offs:** N/A — no es una decisión de diseño, es ejecutar lo ya decidido.

**Qué NO cambia (ya resuelto en Fase 1, ver `01-RESEARCH.md` completo, reusado acá):**
- Payload sigue embebido en el mismo proceso Next.js — no hay "backend separado" que desplegar. `/admin` y `/api/*` los sirve el mismo `server.js` standalone que sirve la landing.
- El build se hace **local**, nunca en el hosting compartido (riesgo de OOM durante `next build` + compilación nativa de `sharp` en un entorno con RAM restringida).
- El artefacto a subir es siempre el mismo: `.next/standalone/` (con `public/` y `.next/static/` copiados adentro por el script `postbuild` ya existente) — arrancado con `node server.js`, escuchando en el `PORT` que inyecte el panel/Passenger.

**Qué SÍ es nuevo en este milestone respecto a la research de Fase 1:**
1. **Dos env vars nuevas para email:** `RESEND_API_KEY` y `LEAD_NOTIFICATION_EMAIL` (o el nombre que se use), sumadas a las tres que ya documentaba `01-RESEARCH.md` (`DATABASE_URI`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL`). Se dan de alta en hPanel exactamente igual que las otras — vía el wizard de deploy (import de `.env`) o alta manual, luego "Settings & Redeploy" si se editan después.
2. **Verificar salida HTTPS antes que SMTP:** dado que Pattern 2 recomienda un adapter HTTP-based (Resend) precisamente para no depender de puertos SMTP inciertos en shared hosting, el checkpoint de "login a hPanel" de este milestone debería confirmar que no hay restricciones de salida HTTPS (altamente probable — es lo mismo que usa cualquier fetch a una API externa) en vez de perseguir la incertidumbre de puertos SMTP que ya señalaba la Fase 1.
3. **El Open Question #1 de `01-RESEARCH.md` sigue sin resolver y ahora es el primer paso literal de ejecución:** no se confirmó todavía si la cuenta de Hostinger expone el flujo managed ("Node.js Web Apps Hosting", git-import) o el flujo clásico cPanel Node Selector + Passenger. Esto no cambió por las 4 features nuevas — sigue siendo el bloqueador real, y sigue requiriendo credenciales reales de Juan como primer checkpoint humano.

## Data Flow

### Request Flow — envío del formulario `/contratar` con las 4 features integradas

```
Usuario en /contratar (landing con ScrollReveal ya aplicado)
    ↓
LeadForm (client) — incluye <PhonePrefixSelect> además de los campos existentes
    ↓ submit → useActionState → formAction
submitLeadAction (Server Action, mismo proceso Node)
    ↓ valida honeypot + guard de tiempo + campos (igual que hoy)
    ↓ NUEVO: concatena contactPhoneCountry + contactPhoneNumber → data.contactPhone
    ↓
payload.create({ collection: 'leads', data })   ← Local API, bypassea access
    ↓
    ├─→ INSERT en Neon Postgres (pool.max: 3)  → responde OK al create()
    │       ↓
    │   submitLeadAction retorna { status: 'success' } → usuario ve confirmación
    │   (esto ya terminó, no espera el email)
    │
    └─→ (en paralelo, disparado por Payload internamente, NO bloqueante)
        Leads.hooks.afterChange → notifyNewLead(doc)
            ↓ void sendEmail(...).catch(logError)
            ↓
        Resend API (HTTPS, fuera del proceso Node)
            ↓
        Email al equipo — si falla, solo queda logueado en consola/logs del hosting
```

### Key Data Flows

1. **Lead capturado (core value, sin cambios de fondo):** sigue siendo `form → validación → payload.create() → Neon`. Las 4 features nuevas se injertan sin alterar este camino crítico — el prefijo telefónico es una transformación de input antes del `create()`, el email es un efecto posterior que corre después y en paralelo, las animaciones son puramente de presentación antes de llegar al formulario.
2. **Notificación de email (nuevo, desacoplado):** vive completamente fuera del ciclo request/response del usuario — arranca cuando Payload dispara el hook y termina de forma independiente, sin que el navegador del usuario espere ni se entere de su resultado.

## Scaling Considerations

Irrelevante a esta escala — este milestone es un marketplace B2B con volumen de leads bajo (decenas/cientos por mes, no miles), en un único proceso Node en shared hosting. No hay bottleneck de las 4 features nuevas que amerite diseño para escalar: el `pool.max: 3` de Neon ya fijado en Fase 1 sigue siendo el techo real del sistema, y el email es asíncrono/no bloqueante por diseño, así que un pico de leads no puede generar una cola de requests colgados esperando respuestas de Resend.

| Concern | A escala actual (decenas/mes) | Si creciera 10x |
|---------|-------------------------------|-------------------|
| Envío de emails | 1 llamada HTTP por lead, fire-and-forget | Igual — Resend free tier (100/día) ya cubre volumen mucho mayor; si se excede, solo hay que subir de tier, no rediseñar |
| Animaciones de scroll | `IntersectionObserver` por sección, overhead nulo | Igual — no depende de volumen de datos |

## Anti-Patterns

### Anti-Pattern 1: Enviar el email de notificación con `await` dentro de `submitLeadAction`

**What people do:** Agregar el envío de email justo después de `await payload.create(...)` dentro del Server Action, con su propio `await sendEmail(...)`.
**Why it's wrong:** Acopla la latencia (y el riesgo de fallo) de un proveedor externo de email a la respuesta que ve el usuario que llena el formulario — el core value ("form → lead capturado") pasaría a depender de que Resend/SMTP responda rápido y sin errores, algo completamente ajeno al negocio de captar el lead.
**Do this instead:** El `afterChange` hook fire-and-forget de Pattern 2 — el `create()` ya se completó y el usuario ya tiene su confirmación antes de que el email siquiera se intente.

### Anti-Pattern 2: Convertir componentes de sección de la landing en Client Components para animar

**What people do:** Agregar `'use client'` al inicio de `Hero.tsx`, `Especialidades.tsx`, etc. para poder usar `useState`/`useEffect` de animación directamente adentro.
**Why it's wrong:** `Especialidades.tsx` y otros bloques son `async function` que hacen `await getPayload(...).find(...)` — un Server Component. Convertirlos a Client Component es **incompatible** con `async`/`await` a nivel de componente (React no permite Client Components async) y obligaría a mover el fetch de datos a una capa superior con prop-drilling o a un route handler adicional, complicando innecesariamente algo que hoy es limpio.
**Instead:** Mantener cada bloque como Server Component y envolver su salida con `<ScrollReveal>` (Client Component) como children — exactamente el Pattern 3 de arriba.

### Anti-Pattern 3: Instalar `libphonenumber-js` o `react-phone-number-input` "porque es lo estándar"

**What people do:** Para cualquier selector de país+teléfono, asumir que hace falta la librería más completa/usada del ecosistema.
**Why it's wrong:** Para este caso concreto (un campo opcional de contacto en un form B2B, no verificación por SMS ni facturación), el costo de bundle + fricción de re-estilar sus componentes contra un sistema de diseño 100% custom (A · Cobalto) no se justifica frente a una lista estática de códigos de país + normalización de dígitos, que ya cubre el caso de uso real.
**Instead:** Static data + componente propio (Pattern 1). Si en un milestone futuro el formulario necesita validación E.164 estricta (por ejemplo, para enviar SMS transaccionales), ahí sí se justifica sumar `libphonenumber-js` como utilidad pura (sin UI), no antes.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| Resend (email transaccional, nuevo) | `@payloadcms/email-resend` adapter en `payload.config.ts`, invocado desde `Leads.afterChange` vía `req.payload.sendEmail()` | HTTPS puro (evita incertidumbre de puertos SMTP en shared hosting); requiere `RESEND_API_KEY` + dominio emisor verificado; tier gratuito cubre el volumen esperado |
| Neon Postgres (existente) | `@payloadcms/db-postgres`, connection string pooler, `pool.max: 3` | Sin cambios en este milestone |
| Hostinger hPanel (hosting, existente pero deploy real pendiente) | Subida del artefacto `.next/standalone/` + configuración de env vars vía wizard/Settings & Redeploy | Camino exacto (managed vs Passenger clásico) sigue sin confirmar — primer checkpoint humano de este milestone |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| `LeadForm` (client) ↔ `submitLeadAction` (Server Action) | `FormData` vía `<form action={formAction}>` | El nuevo `PhonePrefixSelect` solo agrega dos campos a ese `FormData` (`contactPhoneCountry`, `contactPhoneNumber`) — no cambia el mecanismo de comunicación |
| `submitLeadAction` ↔ Payload Local API | `payload.create({ collection: 'leads', data })`, `overrideAccess` implícito en `true` | Sin cambios — el `data.contactPhone` ya normalizado es indistinguible de antes desde el punto de vista de Payload |
| `Leads` collection ↔ email adapter | `req.payload.sendEmail()` dentro del `afterChange` hook, resuelto por Payload contra el adapter configurado en `payload.config.ts` | Nuevo boundary — desacoplado a propósito: el hook no conoce si el adapter es Resend, Nodemailer u otro, solo llama a la interfaz genérica de Payload |
| Server Components de sección ↔ `ScrollReveal` (client) | Composición JSX estándar (`children` prop) | El límite server/client de Next.js se respeta pasando el HTML ya renderizado como children — sin serialización de datos cruzando el límite, solo nodos React |

## Sources

- Código real del repo (`src/collections/Leads.ts`, `src/collections/AplicacionesEspecialista.ts`, `src/app/(frontend)/contratar/actions.ts`, `src/app/(frontend)/aplica-como-experto/actions.ts`, `src/lib/fieldValidators.ts`, `src/components/HoneypotField.tsx`, `src/app/(frontend)/page.tsx`, `src/components/landing/*.tsx`, `src/app/(frontend)/globals.css`, `src/payload.config.ts`, `next.config.mjs`, `package.json`) — leído directamente en esta sesión, HIGH confidence.
- `.planning/milestones/v1.0-phases/01-fundaci-n-t-cnica-y-deploy-en-hostinger/01-RESEARCH.md` — research previa de Fase 1 sobre deploy en Hostinger, reusada y actualizada para este milestone (no re-investigada desde cero porque sigue vigente); MEDIUM confidence en la parte de mecánica exacta de hPanel (sin confirmar con login real).
- Payload CMS docs, vía Context7 (`/payloadcms/payload`): `docs/email/overview.mdx` (adapters `resendAdapter`/`nodemailerAdapter`), `docs/hooks/overview.mdx` y `docs/hooks/collections.mdx` (patrón `afterChange` no-blocking, orden de ejecución de hooks en `create`), `packages/email-resend/README.md`. HIGH confidence — docs oficiales.
- `npm view @payloadcms/email-resend version` / `@payloadcms/email-nodemailer version` / `nodemailer version` — verificado en esta sesión: `3.86.0` / `3.86.0` / `9.0.3`. HIGH confidence.
- Next.js docs (conocimiento ya verificado en Fase 1, reusado): comportamiento de `output: 'standalone'`, composición Server/Client Components vía `children`.

---
*Architecture research for: integración de 4 features (prefijo telefónico, notificación por email, micro-animaciones, deploy Hostinger) sobre marketplace Payload+Next.js existente*
*Researched: 2026-07-31*
