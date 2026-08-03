# Phase 6: Notificación de Leads por Email - Research

**Researched:** 2026-08-03
**Domain:** Transactional email (Resend SDK) + React-rendered email templates + DNS domain verification, integrated into an existing Next.js Server Action
**Confidence:** MEDIUM (SDK usage HIGH via Context7 official docs; two npm packages flagged SUS by the automated legitimacy scanner — see Package Legitimacy Audit; a few behavior details are ASSUMED and should be smoke-tested during execution)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Disparo del email, template y escapado**
- Envío inline en `submitLeadAction` (`actions.ts`), inmediatamente después de que `payload.create` tenga éxito, dentro de su propio bloque try/catch — separado del catch existente, para que una falla de email nunca dispare el mensaje de error de creación de lead
- HTML del email armado con un componente React pasado al `react:` prop del SDK de Resend (JSX escapa texto automáticamente) — no template strings con escapado manual
- El envío se espera (`await`) dentro del try/catch — no fire-and-forget
- Si falla el envío: `console.error` (mismo patrón WR-02 ya usado en el archivo), el usuario ve éxito igual, sin reintentos en v1.1

**Dominio, remitente y configuración de Resend**
- Remitente: `notificaciones@contrataunmarketer.com` (dominio apex, sin subdominio)
- `RESEND_API_KEY` y destinatario(s) del equipo se recolectan como checkpoint `human-action` durante la ejecución — Claude pide el valor, lo escribe en `.env.local`
- Verificación SPF/DKIM (NOTIF-03): Claude crea el dominio vía API de Resend, entrega los registros DNS exactos como checkpoint `human-action` para que Juan los agregue en el proveedor DNS de Hostinger, y verifica después vía API
- Mientras el dominio no esté verificado: usar `onboarding@resend.dev` (remitente de pruebas de Resend) para poder probar el envío end-to-end

**Contenido del email y link al admin**
- Asunto: `Nuevo lead: {companyName}`
- Tono: español neutro, directo — email interno del equipo, no copy público
- Link al admin: `${SITE_URL}/admin/collections/leads/${lead.id}`, con `SITE_URL` desde env var (fallback `http://localhost:3000` — deploy real a Hostinger sigue pendiente, fuera de v1.1)
- Campos incluidos: empresa, contacto, email, teléfono (si está presente, ya en E.164 tras Fase 5), especialidad (nombre resuelto, no id), descripción de la necesidad, presupuesto estimado (si está presente)

### Claude's Discretion
- Nombre exacto del componente React del email y su ubicación en el proyecto
- Estructura exacta del layout del email (orden de campos, uso de tabla vs. lista)
- Nombre exacto de las env vars nuevas más allá de `RESEND_API_KEY` (ej. `RESEND_FROM_EMAIL`, `RESEND_NOTIFICATION_TO`, `SITE_URL`)

### Deferred Ideas (OUT OF SCOPE)
- NOTIFV2-01: Payload Jobs Queue para el envío de email — agregar solo si el volumen de leads crece lo suficiente (ya en REQUIREMENTS.md v2)
- NOTIFV2-02: Canal de notificación alternativo (Slack/SMS) si falla el email — diferir hasta tener evidencia real de insuficiencia (ya en REQUIREMENTS.md v2)
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|--------------------|
| NOTIF-01 | El equipo recibe un email automático cuando entra un lead nuevo, con los datos clave del lead y link al admin de Payload | Standard Stack (`resend` + `@react-email/render`), Pattern 2 (plain-JSX template), Pattern 3 (capturing `payload.create`'s return value for `lead.id` and `especialidad.name`), Code Examples |
| NOTIF-02 | El envío del email nunca bloquea ni hace fallar la creación del lead — si el proveedor falla, el lead se guarda igual y el usuario ve éxito | Architecture Patterns diagram (separate try/catch after lead creation), Pattern 1 (lazy client instantiation to avoid module-load-time throws), Pitfall 4 |
| NOTIF-03 | El dominio de envío está verificado (SPF/DKIM) en Resend para que la notificación no caiga en spam | Code Examples (`domains.create()`/`verify()`), Pitfall 2 (apex-vs-subdomain DNS record placement), Pitfall 1 (`onboarding@resend.dev` recipient restriction during the pre-verification window) |
| NOTIF-04 | El contenido del lead (ej. descripción de la necesidad) se escapa correctamente en el email — sin inyección de HTML | Pattern 2 (`react:` prop + JSX auto-escaping), Don't Hand-Roll (escaping), Security Domain (V5 Input Validation / Output Encoding) |
</phase_requirements>

## Summary

This phase adds transactional email notifications on top of the existing `submitLeadAction` Server Action in `src/app/(frontend)/contratar/actions.ts`. The Resend Node SDK (`resend`, v6.18.1) is the standard, official way to send email from a Node.js/Next.js backend, and its `emails.send()` method accepts a `react` prop that takes a plain React element — Resend renders it to HTML/text internally. That internal renderer is `@react-email/render`, which `resend` declares as an **optional peer dependency**, not a bundled dependency — confirmed directly against the published `package.json` (`npm view resend peerDependenciesMeta`). It must be installed explicitly or brought in transitively.

The React ecosystem around Resend has two component libraries: `@react-email/components` (now **deprecated** on npm) and the newer unified `react-email` package, which re-exports the same component names (`Html`, `Body`, `Text`, `Section`, etc.) but also bundles a CLI/dev-preview server with ~15 extra dependencies (esbuild, tailwindcss, socket.io, chokidar...) that this phase does not need. Because NOTIF-04 (HTML injection safety) is satisfied by React/JSX's automatic text escaping regardless of which components wrap that text, the leanest and most correct path for a single internal notification email is: install `resend` + `@react-email/render` only, and author the template with plain HTML tags (`<table>`, `<tr>`, `<td>`, `<p>`, `<a>`) inside a local React component — no component library, no CLI dev server.

Domain verification (NOTIF-03) works by calling `resend.domains.create({ name: 'contrataunmarketer.com' })`, which returns the exact DNS records to add. Critically, for an apex domain these records live on **subdomains**, not the root: SPF as an MX + TXT pair at `send.contrataunmarketer.com`, and three DKIM records as CNAMEs at randomly-generated `<token>._domainkey.contrataunmarketer.com` names. There is no single root-level SPF TXT record to add — this is a common point of confusion when reading older SES/SPF tutorials and must be communicated precisely in the `human-action` checkpoint DNS instructions for Hostinger.

The `onboarding@resend.dev` fallback sender (used until the domain verifies, per CONTEXT.md) has a hard platform restriction: it can only deliver to the email address of the Resend account owner — any other recipient gets a 403. This directly affects how end-to-end testing must be structured before domain verification completes: the test recipient during that window must be Juan's own Resend signup email, not the final team `RESEND_NOTIFICATION_TO` address.

**Primary recommendation:** `npm install resend @react-email/render`; instantiate the Resend client and send the email inside its own `try/catch` in `submitLeadAction`, after capturing the created lead document (`const lead = await payload.create(...)`, not a discarded `await`) so the populated `especialidad.name` and `lead.id` are available for the template and the admin link.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Lead persistence | API / Backend (Payload Local API) | Database / Storage (Postgres/Neon) | Already implemented in Phase 1-4; this phase does not change it, only reads its result |
| Email composition (template, escaping) | API / Backend (Server Action, Node runtime) | — | React-rendered server-side; never touches the browser |
| Email delivery | API / Backend → External Service (Resend) | — | Resend SDK call happens entirely server-side inside the Server Action |
| Domain/DNS verification | External Service (Resend API) + Human (Hostinger DNS panel) | — | Resend generates required records; a human (Juan) must add them in Hostinger's DNS UI — no programmatic access to Hostinger DNS from this codebase |
| Admin deep-link | API / Backend (URL construction only) | Browser (final navigation target) | The link is built server-side as plain text/href; Payload's own `/admin` route (Frontend Server/SSR tier of Payload) renders the destination page |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `resend` | 6.18.1 [VERIFIED: npm registry] | Official Resend Node.js/TypeScript SDK — client, `emails.send()`, `domains.create()`/`verify()` | Official first-party SDK for the vendor Juan already chose (locked in CONTEXT.md); actively maintained (last publish 2026-07-28), ~9.1M weekly downloads, official `github.com/resend/resend-node` repo [VERIFIED: npm registry] |
| `@react-email/render` | 2.1.0 [VERIFIED: npm registry] | Renders a React element to email-safe HTML + plain text; what `resend`'s `react:` prop calls internally | Declared as `resend`'s only peer dependency for the `react:` feature (`npm view resend peerDependenciesMeta` → `{"@react-email/render":{"optional":true}}`) [VERIFIED: npm registry]. Official `github.com/resend/react-email` repo, ~10M weekly downloads |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| none | — | — | This phase deliberately avoids `react-email` (full CLI package) and `@react-email/components` (deprecated) — see rationale below |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Plain JSX/HTML tags for the template | `react-email` package (`Html`, `Body`, `Text`, `Section`, `Container`, `Button`...) | Nicer DX and a live-preview dev server, but pulls in ~15 extra dependencies (esbuild, tailwindcss, socket.io, chokidar, marked, prismjs...) purely for tooling this single internal email doesn't need. `@react-email/components`, the lighter alternative that used to serve just the components, is now **deprecated** on npm — not a safe long-term pick |
| Resend transactional API | Nodemailer + Hostinger SMTP | Explicitly ruled out in REQUIREMENTS.md ("SMTP directo de Hostinger para notificaciones" — Out of Scope: "Juan eligió Resend en su lugar — evita incertidumbre de puertos SMTP en shared hosting") |
| Inline send in `submitLeadAction` | Payload Jobs Queue (async/queued send) | Deferred to v2 (NOTIFV2-01) — only worth the complexity at higher lead volume |

**Installation:**
```bash
npm install resend @react-email/render
```

**Version verification:** Confirmed via `npm view resend version` → `6.18.1` (published 2026-07-28) and `npm view @react-email/render version` → `2.1.0` (published 2026-07-10), both against the live npm registry, not training data. [VERIFIED: npm registry]

## Package Legitimacy Audit

The automated `package-legitimacy check` seam flagged both core packages `SUS` for a `too-new` signal. Investigation shows this signal is measuring the **latest publish timestamp**, not the package's original creation date — both packages are long-established, high-download, officially-repo'd libraries from the vendor Juan already selected. The verdict is followed per protocol (checkpoint required before install), but the underlying signals below make clear these are false positives, not slopsquats.

| Package | Registry | Age (first publish) | Weekly Downloads | Source Repo | Verdict | Disposition |
|---------|----------|----------------------|-------------------|--------------|---------|-------------|
| `resend` | npm | 2017-02-25 (~9 yrs) [VERIFIED: npm registry] | 9,166,407 [VERIFIED: npm registry] | `github.com/resend/resend-node` [VERIFIED: npm registry] | SUS (reason: `too-new` — latest release published 2026-07-28, i.e. actively maintained, not actually new) | Approved — flag as checkpoint per protocol, but proceed |
| `@react-email/render` | npm | 2022-09-22 (~4 yrs) [VERIFIED: npm registry] | 10,056,927 [VERIFIED: npm registry] | `github.com/resend/react-email` [VERIFIED: npm registry] | SUS (reason: `too-new` — latest release published 2026-07-10) | Approved — flag as checkpoint per protocol, but proceed |
| `@react-email/components` | npm | 2023-02-19 | 4,767,539 | `github.com/resend/react-email` | SUS (reason: `deprecated: true`) [VERIFIED: npm registry] | **Not used** — deprecated by the vendor itself; superseded by `react-email`. Excluded from Standard Stack |
| `react-email` (full CLI package, considered and rejected) | npm | 2016-05-19 | 3,231,420 | `github.com/resend/react-email` | Not run through the scanner (not being installed) | Not used — see Alternatives Considered |

No postinstall scripts detected on `resend` or `@react-email/render` (`npm view <pkg> scripts.postinstall` → empty). [VERIFIED: npm registry]

**Packages removed due to `[SLOP]` verdict:** none.
**Packages flagged as suspicious `[SUS]`:** `resend`, `@react-email/render` — both flagged only on the `too-new` heuristic (latest-release-date, not package age); the planner must still add a `checkpoint:human-verify` task before `npm install` per protocol, even though the age/downloads/repo evidence above strongly indicates legitimate, official packages.

## Architecture Patterns

### System Architecture Diagram

```
Browser (/contratar form)
        │  POST (Server Action)
        ▼
submitLeadAction (Node runtime, Server Action)
        │
        ├─ 1. validate fields (existing, unchanged)
        │
        ├─ 2. try { lead = await payload.create(...) }
        │        catch → console.error, return status:error   (existing, unchanged)
        │
        │  ── lead now has: id, companyName, contactName, contactEmail,
        │     contactPhone, especialidad.name (populated, depth default 2),
        │     descripcionNecesidad, presupuestoEstimado
        │
        └─ 3. try {                                             ← NEW, separate try/catch
                 resend = new Resend(RESEND_API_KEY)
                 await resend.emails.send({
                   from: verified-domain-or-onboarding-fallback,
                   to: RESEND_NOTIFICATION_TO,
                   subject: `Nuevo lead: ${lead.companyName}`,
                   react: <LeadNotificationEmail lead={lead} adminUrl={...} />
                 })
               } catch (error) {
                 console.error(...)               ← never rethrown, never blocks response
               }
        │
        ▼
   return { status: 'success' }        (always, regardless of email outcome — NOTIF-02)

Resend API (external)
        │
        ├─ emails.send() → internally calls @react-email/render to turn the
        │   React element into HTML + plain text, then delivers via SES-backed
        │   infrastructure (feedback-smtp.*.amazonses.com, *.dkim.amazonses.com)
        │
        └─ domains.create()/verify() → DNS records at send.<domain> (SPF) and
            <token>._domainkey.<domain> (DKIM) — verified against Hostinger DNS
            (human-action checkpoint, out of band from this codebase)
```

### Recommended Project Structure
```
src/
├── app/(frontend)/contratar/
│   └── actions.ts               # existing file — add the new try/catch block here
├── emails/                      # NEW — email templates, kept separate from UI components
│   └── LeadNotificationEmail.tsx
└── lib/
    └── resend.ts                # NEW — Resend client singleton + from/to env resolution
```
`src/emails/` (not `src/components/`) matches the react-email ecosystem convention (an `emails/` folder is what the CLI dev-server and most examples scan by default) and keeps a server-only, non-UI concern out of `src/components/landing`, which is exclusively used for the public-facing landing page today.

### Pattern 1: Client instantiated lazily inside the try block, not at module top-level
**What:** Create the `Resend` client (`new Resend(process.env.RESEND_API_KEY)`) either inside a small `getResendClient()` helper called from within the email `try` block, or directly inside that `try` block — never as a module-level `const resend = new Resend(...)` executed at import time.
**When to use:** Any time an env var backing a third-party client might legitimately be unset (e.g., before the `RESEND_API_KEY` human-action checkpoint is completed, or in a preview/staging environment).
**Why:** If `submitLeadAction` module-scope code throws during import because an env var is missing, **the entire Server Action fails to load**, breaking lead creation too — directly violating NOTIF-02 ("nunca bloquea ni hace fallar la creación del lead"). Keeping instantiation inside the new `try/catch` guarantees any failure (missing key, SDK throw) is caught locally and never touches the lead-creation path. [ASSUMED — general defensive pattern; not confirmed the SDK constructor throws synchronously on empty key, but the mitigation costs nothing and removes the risk either way]

### Pattern 2: `react:` prop with plain JSX, no component library
**What:** Author `LeadNotificationEmail` as a normal function component returning plain HTML tags (`<html>`, `<body>`, `<table>`, `<tr>`, `<td>`, `<p>`, `<a>`) with inline `style` attributes (email clients strip most `<style>` blocks and modern CSS), not `@react-email/components` or `react-email`'s components.
**When to use:** Simple internal/transactional emails where brand polish is not the priority (this is explicitly an internal team notification per CONTEXT.md: "Tono: español neutro, directo — email interno del equipo, no copy público").
**Example:**
```tsx
// Source: pattern derived from Context7 /websites/resend official examples
// (resend.com/docs/knowledge-base/template-emails-with-react-email)
type LeadNotificationEmailProps = {
  companyName: string
  contactName: string
  contactEmail: string
  contactPhone?: string
  especialidadName: string
  descripcionNecesidad: string
  presupuestoEstimado?: string
  adminUrl: string
}

export function LeadNotificationEmail({
  companyName,
  contactName,
  contactEmail,
  contactPhone,
  especialidadName,
  descripcionNecesidad,
  presupuestoEstimado,
  adminUrl,
}: LeadNotificationEmailProps) {
  return (
    <html lang="es">
      <body style={{ fontFamily: 'sans-serif', color: '#1a1a1a' }}>
        <h1 style={{ fontSize: 18 }}>Nuevo lead: {companyName}</h1>
        <table cellPadding={4}>
          <tbody>
            <tr><td><strong>Empresa</strong></td><td>{companyName}</td></tr>
            <tr><td><strong>Contacto</strong></td><td>{contactName}</td></tr>
            <tr><td><strong>Email</strong></td><td>{contactEmail}</td></tr>
            {contactPhone && (
              <tr><td><strong>Teléfono</strong></td><td>{contactPhone}</td></tr>
            )}
            <tr><td><strong>Especialidad</strong></td><td>{especialidadName}</td></tr>
            <tr><td><strong>Necesidad</strong></td><td>{descripcionNecesidad}</td></tr>
            {presupuestoEstimado && (
              <tr><td><strong>Presupuesto</strong></td><td>{presupuestoEstimado}</td></tr>
            )}
          </tbody>
        </table>
        <p>
          <a href={adminUrl}>Ver lead en el admin</a>
        </p>
      </body>
    </html>
  )
}
```
JSX escapes every interpolated `{value}` automatically — this is what satisfies NOTIF-04 without any manual escaping code.

### Pattern 3: `payload.create` return value must be captured (not discarded) to get the populated relationship + id
**What:** Change `await payload.create({ collection: 'leads', data })` to `const lead = await payload.create({ collection: 'leads', data })`.
**When to use:** Always, for this phase — the current code in `actions.ts` discards the return value entirely.
**Why:** Payload's Local API defaults to `depth: 2` [CITED: github.com/payloadcms/payload/blob/v3.85.0/docs/queries/depth.mdx via Context7], so the returned document already has `especialidad` populated as `{ id, name, ... }` rather than a bare ID string — no extra `findByID` call is needed to get `especialidad.name` for the email body or `lead.id` for the admin link.

### Anti-Patterns to Avoid
- **Fire-and-forget email send:** already ruled out by CONTEXT.md (`await` inside try/catch is required) — but worth reinforcing: an unhandled promise rejection from a detached `resend.emails.send()` call can crash the Node process depending on runtime unhandled-rejection handling, which would be far worse than a caught, logged failure.
- **Building HTML with template strings + manual escaping:** ruled out by CONTEXT.md; error-prone (one forgotten interpolation = stored HTML injection in an admin's inbox client). JSX already solves this correctly.
- **Reusing the existing `payload.create` catch block for email failures:** would incorrectly surface the generic "no pudimos crear tu lead" error to the visitor even when the lead was created successfully — CONTEXT.md's separate try/catch requirement exists specifically to prevent this.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|--------------|-----|
| HTML-escaping user-supplied text in an email body | Custom `escapeHtml()` string-replace function | JSX (`react:` prop + `@react-email/render`) | JSX escaping is battle-tested against the full range of HTML entity edge cases (`<`, `>`, `&`, quotes, and less-common ones); a hand-rolled regex escaper is exactly the kind of "deceptively complex" problem this project's own CLAUDE.md and REQUIREMENTS.md (NOTIF-04) call out as a risk |
| SPF/DKIM record generation | Manually computing DKIM key pairs / SPF include chains | `resend.domains.create()` response `records` array | DKIM key rotation, SES-backed IP reputation, and record format are entirely managed by Resend; hand-generating these would require running your own mail infrastructure |
| Retrying failed email sends | Custom retry/backoff loop in `actions.ts` | None — explicitly deferred (CONTEXT.md: "sin reintentos en v1.1") | Retries add complexity (idempotency, backoff, dead-lettering) that NOTIFV2-01 (Payload Jobs Queue) is the correct future home for, not an inline Server Action |

**Key insight:** every piece of "custom" work this phase might be tempted to hand-roll (escaping, DNS auth records, retry logic) already has a dedicated, correct answer supplied by either the language (JSX) or the vendor (Resend) — the implementation task is almost entirely wiring, not building.

## Common Pitfalls

### Pitfall 1: `onboarding@resend.dev` can only deliver to the Resend account's own signup email
**What goes wrong:** Testing the full send flow with the team's real notification address (e.g. `hello@ariannalupi.com` or a distribution address) while the domain is still unverified returns a 403: `"You can only send testing emails to your own email address"`.
**Why it happens:** Resend restricts the shared `resend.dev` test sender to prevent abuse of the platform's reputation before an account has proven ownership of a real domain. [CITED: resend.com/docs/knowledge-base/403-error-resend-dev-domain]
**How to avoid:** During the pre-verification testing window, `RESEND_NOTIFICATION_TO` used for the actual end-to-end smoke test must be the email Juan used to sign up for Resend — not the final team address. Once the domain verifies, switch `from` to `notificaciones@contrataunmarketer.com` and `to` can be any address.
**Warning signs:** `error.message` containing "You can only send testing emails to your own email address" in the `console.error` output.

### Pitfall 2: SPF/DKIM records for an apex domain live on subdomains, not the root
**What goes wrong:** Juan (or whoever adds the DNS records in Hostinger) looks for a single root-level TXT record like `v=spf1 ...` on `contrataunmarketer.com` itself and doesn't find guidance for it, or adds a conflicting root SPF record thinking it's required.
**Why it happens:** Resend's DNS scheme places the SPF MX+TXT pair at `send.contrataunmarketer.com` (not the apex) and the three DKIM CNAMEs at randomly-generated `<token>._domainkey.contrataunmarketer.com` subdomains — a deliberate design (avoids apex CNAME/MX conflicts with any existing mail or hosting records on the root domain). [CITED: resend.com/docs/llms-full.txt — domain creation response example, via Context7]
**How to avoid:** When Claude runs `resend.domains.create()`, copy the exact `records` array (name/type/value/priority for each entry) verbatim into the `human-action` checkpoint instructions — do not paraphrase or assume the "standard" apex SPF pattern from older SES/Google Workspace tutorials.
**Warning signs:** Domain status stays `not_started` or `pending` after Juan reports the records are added — usually means a record was added at the wrong subdomain name.

### Pitfall 3: Discarding `payload.create`'s return value loses the populated `especialidad` name and the new lead's `id`
**What goes wrong:** The current code (`await payload.create({ collection: 'leads', data })`, return value not captured) makes it impossible to read `lead.id` for the admin link or `lead.especialidad.name` for the email body without an extra Local API call.
**Why it happens:** The original implementation only needed to know *whether* creation succeeded, not the created document's contents.
**How to avoid:** Capture it: `const lead = await payload.create({ collection: 'leads', data })`. Payload's Local API default `depth: 2` means `lead.especialidad` is already `{ id, name, ... }`, no extra query needed. [CITED: Payload docs via Context7]
**Warning signs:** TypeScript error trying to read `.id` or `.especialidad.name` off a value that was never assigned; or, if silently worked around with a second `findByID` call, an unnecessary extra database round-trip on every lead submission.

### Pitfall 4: Module-level Resend client instantiation can crash the whole Server Action if `RESEND_API_KEY` is unset
**What goes wrong:** If `const resend = new Resend(process.env.RESEND_API_KEY)` sits at the top of `actions.ts` (module scope) and the SDK throws or the module import chain fails when the key is missing/malformed, `submitLeadAction` itself can fail to load — breaking lead creation, directly violating NOTIF-02.
**Why it happens:** This phase adds the `RESEND_API_KEY` env var via a `human-action` checkpoint mid-execution; there will be a window (local dev, CI, or a fresh clone) where it's genuinely unset.
**How to avoid:** Instantiate the client inside the new email `try` block (see Pattern 1), not at module scope.
**Warning signs:** The existing `/contratar` form breaks entirely (500 on every submit) immediately after this phase's code lands but before the `RESEND_API_KEY` checkpoint is completed.

### Pitfall 5: `RESEND_API_KEY` accidentally prefixed with `NEXT_PUBLIC_`
**What goes wrong:** A community-reported 500/misconfiguration case traces back to a Resend API key stored as `NEXT_PUBLIC_RESEND_API_KEY`, which Next.js inlines into the client-side JS bundle — leaking the secret to every visitor's browser. [CITED: github.com/resend/resend-node/issues/429, via WebFetch]
**Why it happens:** Copy-pasting a `.env` pattern from client-facing config without realizing the `NEXT_PUBLIC_` prefix has special meaning in Next.js.
**How to avoid:** `RESEND_API_KEY` (and `RESEND_NOTIFICATION_TO`, `RESEND_FROM_EMAIL`) must never carry the `NEXT_PUBLIC_` prefix — they are read only inside a Server Action (`'use server'`), which never ships to the client bundle.
**Warning signs:** Grep the codebase and `.env.local` for `NEXT_PUBLIC_RESEND` before considering the phase done.

### Pitfall 6: Edge runtime incompatibility (not currently a risk, but easy to introduce accidentally)
**What goes wrong:** If `export const runtime = 'edge'` is ever added to the `/contratar` route or its layout, `@react-email/render`'s use of `react-dom/server` fails with "Unable to import react-dom/server in a server component." [CITED via WebSearch synthesis of resend/react-email GitHub issues]
**Why it happens:** React Email's HTML renderer depends on Node-only APIs not available in the Edge runtime.
**How to avoid:** Confirmed via `grep -rn "edge" src/app` that no route in this project currently declares an Edge runtime — no action needed now, but the planner should note this as a constraint if any future phase touches `/contratar`'s runtime config.
**Warning signs:** Build-time or runtime error mentioning `react-dom/server` inside a Server Action or Route Handler.

## Code Examples

### Send with `react:` prop (canonical shape)
```typescript
// Source: https://resend.com/docs/knowledge-base/template-emails-with-react-email (via Context7 /websites/resend)
import { Resend } from 'resend'
import { LeadNotificationEmail } from '@/emails/LeadNotificationEmail'

const resend = new Resend(process.env.RESEND_API_KEY)

const { data, error } = await resend.emails.send({
  from: 'notificaciones@contrataunmarketer.com', // or onboarding@resend.dev pre-verification
  to: [process.env.RESEND_NOTIFICATION_TO!],
  subject: `Nuevo lead: ${lead.companyName}`,
  react: (
    <LeadNotificationEmail
      companyName={lead.companyName}
      contactName={lead.contactName}
      contactEmail={lead.contactEmail}
      contactPhone={lead.contactPhone ?? undefined}
      especialidadName={
        typeof lead.especialidad === 'object' ? lead.especialidad.name : ''
      }
      descripcionNecesidad={lead.descripcionNecesidad}
      presupuestoEstimado={lead.presupuestoEstimado ?? undefined}
      adminUrl={`${process.env.SITE_URL ?? 'http://localhost:3000'}/admin/collections/leads/${lead.id}`}
    />
  ),
})

if (error) {
  console.error('Error al enviar la notificación de lead por email.', error)
}
```
`resend.emails.send()` never throws for API-level failures — it returns `{ data: null, error: {...} }`. [CITED: resend.com/docs — send-with-astro error shape, via Context7]. Still wrap the whole block in `try/catch` per CONTEXT.md, since network-level failures (DNS resolution, timeout) can throw before a response is received.

### Domain creation + verification
```typescript
// Source: https://resend.com/docs/api-reference/domains/create-domain
// and https://resend.com/docs/llms-full.txt (domain creation response), via Context7 /websites/resend
const domain = await resend.domains.create({ name: 'contrataunmarketer.com' })
// domain.records: array of { record: 'SPF'|'DKIM'|'Tracking', name, type, value, ttl, priority? }
// Hand every entry in domain.records verbatim to the human-action checkpoint.

// After Juan confirms the DNS records are added in Hostinger:
await resend.domains.verify(domain.id)
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|---------------|--------|
| `@react-email/components` as the standard component library | Unified `react-email` package re-exporting the same component names, with `@react-email/components` marked deprecated | Confirmed via live npm registry metadata (`deprecated: true` on `@react-email/components`, current per `npm view` at research time) | Any tutorial or blog post referencing `@react-email/components` imports is describing a now-deprecated path; new code should import from `react-email` if a component library is wanted at all — or skip it entirely as recommended in this research |
| Root-level SPF TXT record (classic SES/Google Workspace pattern) | Resend places SPF (MX+TXT) at a `send.` subdomain and DKIM at `<token>._domainkey.` subdomains | Reflects Resend's current domain-claim response format (`domains.create()`), current as of this research session | DNS instructions must use Resend's actual returned records, not a generic "add an SPF TXT record to your root domain" instruction |

**Deprecated/outdated:**
- `@react-email/components`: deprecated on npm; superseded by `react-email`.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|----------------|
| A1 | `new Resend(undefined)` / an empty API key does not throw synchronously at construction time (fails later, at `.send()`, returning `{ error }`) | Pattern 1 / Pitfall 4 | Low even if wrong — the recommended mitigation (instantiate inside the new try/catch, not at module scope) fully protects NOTIF-02 either way; this assumption only affects whether the extra defensive wrapping is strictly necessary, not whether it's safe |
| A2 | `payload.create`'s default `depth: 2` behavior (documented for `find`/`findByID` in Payload's official docs) applies identically to `create`'s return value | Pattern 3 | Medium — if `create` does not populate relationships by default, the email template would show `especialidad` as a bare ID instead of its name; must be verified with one real submit during execution (the plan should include a verification step reading `lead.especialidad` in a log or debugger) |
| A3 | Resend's SDK error handling pattern documented for "send-with-astro" (`{ data: null, error }` on failure) applies identically to the Node/Next.js integration path (no framework-specific wrapping) | Code Examples | Low — `{ data, error }` is the SDK's core return type regardless of framework, only the request/response wiring around it differs per framework guide |

## Open Questions

1. **Does `resend.emails.send()`'s internal `@react-email/render` call require Node's `react-dom/server` in a way that conflicts with Next.js 16's React 19 Server Components rendering context (i.e., calling it from inside a `'use server'` Server Action, not a Route Handler)?**
   - What we know: Official Resend docs show `react:` used successfully inside Next.js API routes and, per the "Best Practices" WebSearch synthesis, inside Server Actions with `'use server'`.
   - What's unclear: No Context7 snippet shows the exact combination of Next.js 16 + React 19 + a Server Action (as opposed to a Route Handler) calling `resend.emails.send({ react: ... })`.
   - Recommendation: Treat as low risk given the project already uses Node runtime throughout and no Edge declarations exist; verify with one real end-to-end submit during execution (already implied by the `human-action` RESEND_API_KEY checkpoint), and treat any render error as informative rather than blocking (per NOTIF-02, catch and log).

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|--------------|-----------|---------|----------|
| Node.js runtime | `resend` SDK, `@react-email/render` (Node-only APIs) | ✓ | v24.13.0 | — |
| npm | package installation | ✓ | 11.6.2 | — |
| Resend account + API key | NOTIF-01, NOTIF-02, NOTIF-03 | ✗ (not yet created) | — | `human-action` checkpoint collects `RESEND_API_KEY`, per CONTEXT.md — this is expected, not a blocker |
| Hostinger DNS panel access | NOTIF-03 (SPF/DKIM records) | Assumed ✓ (Juan controls the domain) | — | `human-action` checkpoint delivers exact DNS records for Juan to add |

**Missing dependencies with no fallback:** none — the Resend account/API key and DNS access are handled via the already-planned `human-action` checkpoints, not silent blockers.
**Missing dependencies with fallback:** none beyond the above (checkpoints are the fallback mechanism, not a workaround).

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|----------------|---------|--------------------|
| V2 Authentication | No | This phase adds no new authentication surface — the admin link target (`/admin/collections/leads/:id`) is already gated by Payload's existing `read: ({req}) => Boolean(req.user)` access control on the Leads collection |
| V3 Session Management | No | No new session handling |
| V4 Access Control | No (indirectly reinforced) | The email only *links* to the admin panel; Payload's existing access control (unchanged by this phase) is what actually protects the lead data behind that link |
| V5 Input Validation / Output Encoding | Yes | React/JSX automatic escaping via the `react:` prop (NOTIF-04) — this *is* the output-encoding control for this phase; no manual sanitization needed or wanted |
| V6 Cryptography | Yes (delegated) | DKIM signing keys are generated and managed entirely by Resend/AWS SES — never hand-roll or store DKIM private keys in this codebase |
| V7 Error Handling / Logging | Yes | `console.error` on email failure, matching the existing WR-02 pattern — never log the full `data` payload if it might later include sensitive fields; current fields (company/contact name, email, phone, need description) are already stored in Payload and not materially more sensitive when logged on failure, but keep the log to the `error` object only, not the full email payload with PII, consistent with WR-02's existing precedent |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|------------------------|
| HTML/script injection via lead-submitted free text (`descripcionNecesidad`, `companyName`, etc.) rendered into an HTML email opened by a team member | Tampering / Elevation of Privilege (against the email client) | JSX automatic escaping via the `react:` prop (NOTIF-04) — never interpolate lead-submitted text into a template string that becomes `html:` |
| Secret leakage via `NEXT_PUBLIC_`-prefixed env var | Information Disclosure | Never prefix `RESEND_API_KEY` (or any Resend env var) with `NEXT_PUBLIC_`; confirmed as a real-world failure mode (see Pitfall 5) |
| Notification failure silently masking a real deliverability/reputation problem (e.g., domain never gets verified, all emails silently fail) | Denial of Service (of the business process, not the app) | `console.error` on every failure is the only NOTIF-02-compliant signal available in v1.1 — Juan should periodically check server logs or the Resend dashboard until NOTIFV2-02 (alternate channel) is built; this is a known, accepted gap for this milestone, not something to solve in this phase |

## Sources

### Primary (HIGH confidence)
- npm registry (`npm view resend`, `npm view @react-email/render`, `npm view @react-email/components`, `npm view react-email`) — version, publish dates, dependencies, peerDependencies, postinstall scripts, repository URLs, deprecation status [VERIFIED: npm registry]
- Local codebase (`src/app/(frontend)/contratar/actions.ts`, `src/collections/Leads.ts`, `src/collections/Especialidades.ts`, `src/payload.config.ts`) — direct file reads

### Secondary (MEDIUM confidence)
- Context7 `/websites/resend` — `emails.send()` with `react:` prop, `domains.create()`/`verify()`, DNS record shapes, error response schema [CITED: resend.com/docs, via Context7]
- Context7 `/resend/react-email` — peer dependency install pattern, component deprecation, `@react-email/render` install instructions [CITED: github.com/resend/react-email, via Context7]
- Context7 `/payloadcms/payload/v3.85.0` — Local API default `depth: 2` behavior [CITED: github.com/payloadcms/payload docs, via Context7]
- WebFetch of `resend.com/docs/knowledge-base/403-error-resend-dev-domain` — exact `onboarding@resend.dev` recipient restriction and error message [CITED: resend.com/docs]

### Tertiary (LOW confidence)
- WebSearch synthesis on Resend + Next.js Server Action gotchas (Edge runtime incompatibility, `NEXT_PUBLIC_` key leak precedent from `github.com/resend/resend-node/issues/429`) — community-reported, not officially documented as a formal warning

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — versions and peer-dependency structure directly verified against the live npm registry, install pattern confirmed by official Context7 docs
- Architecture: MEDIUM — core send/domain-verify flow is HIGH (official docs), but the exact interaction of Server Actions + React 19 + `@react-email/render` in this specific Next.js 16 project is unverified until a real end-to-end submit (see Open Questions)
- Pitfalls: MEDIUM-HIGH — the `onboarding@resend.dev` recipient restriction and apex-domain DNS subdomain scheme are both confirmed against official Resend documentation; the `NEXT_PUBLIC_` and Edge-runtime pitfalls are community-sourced (LOW) but low-risk to act on defensively regardless

**Research date:** 2026-08-03
**Valid until:** 2026-09-02 (30 days — npm package versions and Resend's DNS record scheme can change; re-verify `npm view resend version` before executing if this research is stale)
