---
gsd_state_version: 1.0
milestone: v1.0
milestone_name: milestone
current_phase: 4
current_phase_name: Especialistas y Aplica como Experto
status: in_progress
stopped_at: Fase 3 completa — migración leads aplicada contra Neon real, code review con 1 blocker de seguridad (Leads sin access control) corregido y verificado. Arrancando Fase 4.
last_updated: "2026-07-28T16:45:00.000Z"
last_activity: 2026-07-28
last_activity_desc: Fase 3 (Formulario de Prospección) completa y verificada — migración leads aplicada, code review corregido (access control agregado, guards de anti-spam endurecidos)
progress:
  total_phases: 4
  completed_phases: 3
  total_plans: 8
  completed_plans: 7
---

# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-07-27)

**Core value:** Que una empresa pueda completar el formulario de prospección y quedar en proceso de matching con un especialista validado (landing → form → lead capturado)
**Current focus:** Phase 4 — Especialistas y Aplica como Experto

## Current Position

Phase: 4 of 4 (Especialistas y Aplica como Experto)
Plan: pendiente de discuss/plan
Status: In progress — Fases 1, 2 y 3 verificadas contra Neon real. Fase 1 solo tiene pendiente el deploy real a Hostinger (hPanel, checkpoint humano). Core value del proyecto (landing → form → lead capturado) ya funciona de punta a punta contra la DB real.
Last activity: 2026-07-28 — Fase 3 completa: migración leads aplicada, code review corregido (Leads tenía acceso público sin restricciones vía REST — cerrado con `access` control explícito, sin romper el flujo de creación desde el form público)

Progress: [████████░░] 85%

## Performance Metrics

**Velocity:**

- Total plans completed: 0
- Average duration: - min
- Total execution time: 0 hours

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| - | - | - | - |

**Recent Trend:**

- Last 5 plans: -
- Trend: -

*Updated after each plan completion*
**Per-Plan Metrics:**

| Plan | Duration | Tasks | Files |
|------|----------|-------|-------|
| Phase 02 P01 | 25min | 2 tasks | 13 files |
| Phase 02 P02 | 12min | 2 tasks | 11 files |
| Phase 02 P03 | 10min | 2 tasks | 11 files |
| Phase 02 P04 | 8min | 2 tasks | 7 files |

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- Roadmap: Deploy en Hostinger (Payload + Next.js + Neon) se valida como Fase 1 aislada, antes de cualquier feature, porque es el mayor riesgo técnico del proyecto y nunca se probó con este stack (los repos hermanos apturio/aprendoclub despliegan en Vercel, no Hostinger).
- Roadmap: ESPC-02 (taxonomía de 8 especialidades) se agrupó en Fase 2 (Landing) en vez de Fase 4 (Especialistas), porque la sección "Especialidades" de la landing y el dropdown del formulario de prospección la necesitan antes que la colección completa de especialistas exista.
- Roadmap: Corrección de conteo — REQUIREMENTS.md tenía "24 total" en Coverage; el conteo real de requisitos v1 es 21. Corregido en la trazabilidad.

### Pending Todos

None yet.

### Blockers/Concerns

- Fase 1: falta acceso/login real a hPanel de Hostinger para ejecutar el deploy real (01-02 Task 2, checkpoint humano por diseño) — es lo único que queda pendiente de Fase 1.
- Preguntas reales del formulario de prospección (ClickUp) siguen pendientes de recibir — Fase 3 usa campos estándar y deja la estructura ampliable (FORM-04).
- La conexión a Neon desde la máquina de Juan es intermitente por su VPN (ProtonVPN activa) — Juan pidió explícitamente no desconectarla; los comandos que requieren DB (migrate/seed) a veces fallan con ECONNRESET y hay que reintentar. Se resuelve dándole a Juan los comandos exactos para que los corra él mismo cuando la conexión momentáneamente estabiliza.

### Resuelto en esta sesión

- Fase 1: DATABASE_URI real de Neon cargado en `.env.local`, migración inicial aplicada, primer admin creable desde `/admin`.
- Fase 1: bug real encontrado y arreglado — faltaba `src/app/(payload)/layout.tsx` (RootLayout de Payload), causaba que `/admin/create-first-user` tirara 500 (`Cannot destructure property 'config'...`). Sin este archivo el admin nunca iba a funcionar, ni en local ni en producción.
- Fase 2 — refactor de arquitectura (feedback directo de Juan tras revisar el admin): reemplazó 7 Globals de secciones fijas por una Collection `pages` genérica con campo `layout` de blocks (mismo patrón que apturio/website/src/blocks), para que Ari pueda agregar/quitar/reordenar secciones sin tocar código. Especialidades y Testimonios siguen siendo Collections separadas a propósito (se reutilizan en Fase 3 y 4 como relación, no se pueden embeber en bloques de una sola página). NavFooter sigue como Global (es de todo el sitio, no de una página).
- Fase 2 — migración `pages-blocks` aplicada y seed corrido contra Neon real; Juan confirmó visualmente que la landing y el admin (Collection Pages con doc "Home" editable por bloques) funcionan.
- Fase 2 — corregida jerarquía de encabezados (H1→H5 y H2→H4 rotos por el HTML de referencia original; ahora H1→H2→H3 sin saltos, mismo estilo visual vía CSS).
- Fase 2 — Global NavFooter renombrado a label "Navbar y Footer" en el admin para que sea obvio dónde editar la navegación (antes decía "Nav Footer" genérico).
- Fase 3 — flujo landing → form → lead capturado (core value de la v1) implementado y verificado contra Neon real: Collection `Leads`, página `/contratar` con Server Action, confirmación inline, validación server-side humanizada en español, honeypot + guardia de tiempo reales.
- Fase 3 — code review encontró y corrigió un blocker de seguridad real: `Leads.ts` no tenía `access` control, dejando PII de terceros (nombre, email, teléfono, descripción de necesidad) pública vía `GET /api/leads`, y permitiendo `POST`/`PATCH`/`DELETE` arbitrarios que se saltaban el honeypot/guardia de tiempo/status hardcodeado. Se agregó `access: { create: () => true, read/update/delete: solo autenticado }` — `create` queda público a propósito porque el Server Action usa la Local API (que bypassea `access` por diseño), así que el flujo del formulario público no se rompió; solo se cerró el acceso directo vía REST/GraphQL.
- Fase 3 — warnings también corregidos: guardia de tiempo anti-spam era evadible omitiendo el campo `renderedAt` (ahora un valor ausente/no numérico se rechaza como sospechoso), `catch{}` descartaba la excepción real (ahora loguea el error sin loguear PII), cast sin validar de `presupuestoEstimado` (ahora se valida contra el enum real antes de asignar), y `PRESUPUESTO_OPTIONS` duplicado entre Collection y componente (unificado en `src/lib/leadOptions.ts`).

## Deferred Verification

| Phase | State | Resume |
|-------|-------|--------|
| 1 | verification_deferred_human | /gsd-verify-work 1 (solo falta el deploy real a Hostinger — el resto ya está verificado) |

Fase 2 se retiró de esta tabla: quedó verificada de verdad (DB real, admin confirmado por Juan, bugs de heading/label corregidos).

## Deferred Items

Items acknowledged and carried forward from previous milestone close:

| Category | Item | Status | Deferred At |
|----------|------|--------|-------------|
| *(none)* | | | |

## Session Continuity

Last session: 2026-07-28T16:45:00.000Z
Stopped at: Fase 3 completa (código + migración real + code review corregido). Arrancando discuss/plan de Fase 4 (Especialistas y Aplica como Experto).
Resume file: .planning/phases/03-formulario-de-prospecci-n/03-01-SUMMARY.md
