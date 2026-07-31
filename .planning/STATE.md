---
gsd_state_version: 1.0
milestone: v1.0
milestone_name: milestone
current_phase: 4
current_phase_name: Especialistas y Aplica como Experto
status: in_progress
stopped_at: Las 4 fases de la v1 están completas en código y verificadas contra Neon real. Solo quedan 2 pendientes puntuales, ninguno bloqueante de código — correr `npm run seed` (link de footer) y el deploy real a Hostinger (Fase 1, checkpoint humano).
last_updated: "2026-07-28T19:15:00.000Z"
last_activity: 2026-07-28
last_activity_desc: Fase 4 (Especialistas y Aplica como Experto) completa — migraciones aplicadas, code review encontró y corrigió un segundo blocker de seguridad (create público en REST para Leads/AplicacionesEspecialista), verificación sin gaps de código
progress:
  total_phases: 4
  completed_phases: 4
  total_plans: 9
  completed_plans: 9
---

# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-07-27)

**Core value:** Que una empresa pueda completar el formulario de prospección y quedar en proceso de matching con un especialista validado (landing → form → lead capturado)
**Current focus:** Phase 4 — Especialistas y Aplica como Experto

## Current Position

Phase: 4 of 4 (Especialistas y Aplica como Experto) — ÚLTIMA FASE, completa
Plan: 04-01 y 04-02 completos y verificados
Status: Las 21 requisitos v1 están cubiertos y las 4 fases completas en código, contra Neon real. Solo quedan 2 pendientes puntuales sin relación con calidad de código: (1) `npm run seed` para poblar el link "Especialistas" del footer, (2) deploy real a Hostinger (Fase 1, checkpoint humano de hPanel). El core value (landing → form → lead capturado) y el pivot de especialistas (MarketerHire-style) funcionan de punta a punta contra la DB real.
Last activity: 2026-07-28 — Fase 4 completa: Collections Especialistas/Media/AplicacionesEspecialista, páginas /especialistas y /aplica-como-experto, migraciones aplicadas, code review encontró y corrigió un segundo blocker de seguridad real

Progress: [██████████] 100%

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
- Fase 3 — code review encontró y corrigió un blocker de seguridad real: `Leads.ts` no tenía `access` control, dejando PII de terceros (nombre, email, teléfono, descripción de necesidad) pública vía `GET /api/leads`, y permitiendo `POST`/`PATCH`/`DELETE` arbitrarios que se saltaban el honeypot/guardia de tiempo/status hardcodeado. Se agregó `access: { create: () => true, read/update/delete: solo autenticado }` — corrección posterior en Fase 4 (ver abajo): ese `create: () => true` en sí mismo resultó ser un segundo bug, ya cerrado.
- Fase 3 — warnings también corregidos: guardia de tiempo anti-spam era evadible omitiendo el campo `renderedAt` (ahora un valor ausente/no numérico se rechaza como sospechoso), `catch{}` descartaba la excepción real (ahora loguea el error sin loguear PII), cast sin validar de `presupuestoEstimado` (ahora se valida contra el enum real antes de asignar), y `PRESUPUESTO_OPTIONS` duplicado entre Collection y componente (unificado en `src/lib/leadOptions.ts`).
- Fase 4 — Collections `especialistas`/`media` (read público, write solo autenticado) y `aplicaciones-especialista` (mismo patrón que Leads), páginas `/especialistas` (agrupada por especialidad, con fallback "Otros" para especialistas huérfanos) y `/aplica-como-experto` (mismo patrón de form/Server Action que `/contratar`, reutilizando validadores de Fase 3). Migraciones aplicadas contra Neon real por Juan.
- Fase 4 — code review encontró un **segundo blocker de seguridad relacionado con el de Fase 3, más sutil**: `access.create: () => true` en `Leads` y `AplicacionesEspecialista` dejaba el `POST /api/leads` y `POST /api/aplicaciones-especialista` públicos vía REST/GraphQL, saltándose por completo el honeypot/guardia de tiempo (que solo viven en el Server Action, no en Payload) y permitiendo inyectar un `status` arbitrario (ej. `"aceptada"`) directo, contaminando la cola de revisión de Ari. Se corrigió a `create: () => false` en ambas Collections — verificado explícitamente que el flujo público de `/contratar` y `/aplica-como-experto` sigue funcionando igual, porque la Local API que usan los Server Actions bypassea `access` por defecto (`overrideAccess: true`), así que nunca dependió de que `create` fuera público. **Lección para futuras Collections con formularios públicos: `create: () => false` es lo correcto, no `() => true` — el Local API ya cubre el caso de uso legítimo.**
- Fase 4 — warnings también corregidos: especialistas con especialidad huérfana ya no desaparecen silenciosamente (grupo "Otros"), `portfolioUrl` ahora valida también a nivel de campo de Payload (no solo en el Server Action), y se extrajo `validateEspecialidadId` + `<HoneypotField />` compartidos entre `/contratar` y `/aplica-como-experto` para eliminar duplicación.

## Deferred Verification

Ninguna fase queda con verificación diferida por falta de código o migración — las 4 están completas y con código verificado. Los únicos 2 pendientes son puramente operativos:

| Item | Comando/Acción | Bloqueante |
|------|-----------------|------------|
| Seed no corrido tras Fase 4 (link "Especialistas" en footer) | `npm run seed` | No — cosmético, resto del sitio funciona |
| Deploy real a Hostinger (Fase 1) | Seguir runbook de `DEPLOY.md`, login real a hPanel | Sí, para tener el sitio público — checkpoint humano por diseño desde la Fase 1 |

## Deferred Items

Items acknowledged and deferred at milestone close on 2026-07-30:

| Category | Item | Status |
|----------|------|--------|
| verification_gap | Phase 01 — 01-VERIFICATION.md | human_needed (deploy real a Hostinger, checkpoint humano) |
| verification_gap | Phase 03 — 03-VERIFICATION.md | human_needed (re-confirmación de /contratar tras fix de bug 'use server') |
| verification_gap | Phase 04 — 04-VERIFICATION.md | human_needed (carga real de especialista desde /admin) |

## Session Continuity

Last session: 2026-07-28T19:15:00.000Z
Stopped at: Las 4 fases de la v1 completas en código y verificadas contra Neon real. 21/21 requisitos cubiertos. Pendiente correr /gsd-audit-milestone → /gsd-complete-milestone → /gsd-cleanup para cerrar formalmente el milestone v1.0.
Resume file: .planning/phases/04-especialistas-y-aplica-como-experto/04-VERIFICATION.md
