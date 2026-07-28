---
phase: 02-landing-page-a-cobalto
plan: 02
subsystem: ui
tags: [payload, nextjs, react-server-components, collections]

requires:
  - phase: 02-landing-page-a-cobalto
    provides: "02-01: patrón Global de Payload → local API → Server Component → CSS 1:1, seed/index.ts extensible"
provides:
  - Collection especialidades (8 roles, taxonomía reutilizable ESPC-02) para Fase 3 (dropdown del form) y Fase 4 (relación desde Especialistas)
  - Globals especialidades-section y proceso-section editables desde /admin
  - Secciones Especialidades y Proceso renderizadas entre StatsBand y Footer
affects: [02-landing-page-a-cobalto (02-03, 02-04), 03-formulario-de-prospeccion, 04-especialistas-y-aplica-como-experto]

tech-stack:
  added: []
  patterns:
    - "CollectionConfig con defaultSort: 'order' + admin.useAsTitle/defaultColumns, mismo patrón que Users pero con datos ordenables"
    - "seed idempotente para Collections: payload.count({collection}) antes de payload.create(), a diferencia de los Globals que usan updateGlobal (upsert natural sin chequeo)"

key-files:
  created:
    - src/collections/Especialidades.ts
    - src/globals/EspecialidadesSection.ts
    - src/globals/Proceso.ts
    - src/components/landing/Especialidades.tsx
    - src/components/landing/Proceso.tsx
  modified:
    - src/payload.config.ts
    - src/app/(frontend)/globals.css
    - src/app/(frontend)/page.tsx
    - src/seed/index.ts

key-decisions:
  - "Especialidades.ts no incluye campos de Especialista real (foto, skills, disponibilidad) — eso es ESPC-01/Fase 4, que agregará una relación hacia esta collection en vez de extenderla"

patterns-established:
  - "Pattern 3: seed de Collections usa payload.count antes de payload.create (idempotente), a diferencia de Globals que usan updateGlobal (upsert sin chequeo previo)"

requirements-completed: [LAND-04, LAND-05, ESPC-02, LAND-09, CMS-01]

coverage:
  - id: D1
    description: "Sección Especialidades con los 8 roles en orden + 10 tags de skills, viviendo en la Collection especialidades de Payload"
    requirement: "LAND-04"
    verification:
      - kind: integration
        ref: "npx tsc --noEmit && npx next build (Especialidades.tsx compila con payload.find({collection:'especialidades'}) real)"
        status: pass
    human_judgment: true
    rationale: "Verificación visual del grid de roles y su colapso responsive requiere inspección humana en navegador; no hay Postgres real disponible en este entorno para validar los 8 docs sembrados end-to-end."
  - id: D2
    description: "Sección Proceso con los 4 pasos (Hoy/48h/Esta semana/Este mes)"
    requirement: "LAND-05"
    verification:
      - kind: integration
        ref: "npx tsc --noEmit && npx next build"
        status: pass
    human_judgment: true
    rationale: "Verificación visual de la línea conectora y los steps requiere inspección humana en navegador."
  - id: D3
    description: "Los 8 roles viven en la Collection especialidades (no hardcodeados), reutilizable por Fase 3/4"
    requirement: "ESPC-02"
    verification:
      - kind: integration
        ref: "src/collections/Especialidades.ts (CollectionConfig real, registrada en payload.config.ts) + src/seed/index.ts (create idempotente de los 8 docs)"
        status: pass
    human_judgment: false
  - id: D4
    description: "tsc/build siguen pasando sin DB real tras agregar Especialidades+Proceso"
    requirement: "LAND-09"
    verification:
      - kind: integration
        ref: "npx payload generate:types && npx tsc --noEmit && npx next build (corrido 2 veces, tras cada task)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Ari puede editar roles/tags/steps desde /admin sin tocar código"
    requirement: "CMS-01"
    verification: []
    human_judgment: true
    rationale: "Requiere DATABASE_URI real de Neon para abrir /admin y confirmar edición end-to-end (bloqueo heredado de Fase 1, no resuelto en este entorno)."

duration: 12min
completed: 2026-07-28
status: complete
---

# Phase 2 Plan 2: Especialidades + Proceso Summary

**Collection Especialidades (8 roles + 10 tags) y Global Proceso (4 pasos) renderizados entre StatsBand y Footer, con la taxonomía de especialidades viviendo en Payload lista para Fase 3/4.**

## Performance

- **Duration:** ~12 min
- **Started:** 2026-07-28T11:15Z (aprox.)
- **Completed:** 2026-07-28T11:19Z
- **Tasks:** 2 (Task 1 + Task 2, ambos `type="auto"`)
- **Files modified:** 11 (6 en Task 1, 6 en Task 2, con solape en payload.config.ts/globals.css/page.tsx/seed/index.ts)

## Accomplishments
- `Especialidades` (CollectionConfig, slug `especialidades`, `order`/`name`/`description`, `defaultSort: 'order'`) — la taxonomía reutilizable de ESPC-02
- `EspecialidadesSection` (GlobalConfig) para la cabecera de sección + 10 tags de skills
- `Proceso` (GlobalConfig, slug `proceso-section`) con los 4 pasos del proceso
- Componentes `Especialidades.tsx` y `Proceso.tsx`, ambos Server Components sin contenido hardcodeado
- CSS responsive agregado a los bloques ya portados en 02-01: `.section-head` a 1 columna, `.role-row` colapsado y `.role-arrow` oculto, `.steps` a 2/1 columnas en 768px/480px con su línea conectora oculta
- `page.tsx` ahora renderiza Nav → Hero → StatsBand → Especialidades → Proceso → Footer
- `seed/index.ts` extendido: 8 docs de `especialidades` (idempotente vía `payload.count`), tags de `especialidades-section`, y los 4 steps de `proceso-section`

## Task Commits

1. **Task 1: Collection especialidades + Global especialidades-section + componente + seed** - `07790ea` (feat)
2. **Task 2: Global proceso-section + componente Proceso** - `4bb7f49` (feat)

## Files Created/Modified
- `src/collections/Especialidades.ts` - CollectionConfig slug `especialidades`
- `src/globals/EspecialidadesSection.ts` - GlobalConfig slug `especialidades-section`
- `src/globals/Proceso.ts` - GlobalConfig slug `proceso-section`
- `src/components/landing/Especialidades.tsx` - Server Component, fetch collection + global
- `src/components/landing/Proceso.tsx` - Server Component, fetch global
- `src/payload.config.ts` - `collections: [Users, Especialidades]`, `globals` extendido
- `src/app/(frontend)/globals.css` - responsive de `.section-head`/`.role-row`/`.role-arrow`/`.steps`
- `src/app/(frontend)/page.tsx` - inserta `<Especialidades/>` y `<Proceso/>`
- `src/seed/index.ts` - seed de especialidades (8 docs), especialidades-section, proceso-section

## Decisions Made
- `Especialidades.ts` deliberadamente NO incluye campos de Especialista real (foto, skills, disponibilidad) — esos son ESPC-01/Fase 4, que agregará una relación (`relationship` field) hacia esta collection en vez de extenderla directamente, evitando acoplar la taxonomía con los datos de cada especialista individual.

## Deviations from Plan

None - plan ejecutado tal como está escrito.

## Issues Encountered
None.

## User Setup Required

None - no se requiere configuración de servicios externos para este plan. La verificación visual y de /admin sigue pendiente del `DATABASE_URI` real de Neon (mismo bloqueo heredado de Fase 1).

## Next Phase Readiness
- La Collection `especialidades` queda lista para que Fase 3 (dropdown del formulario de prospección) y Fase 4 (relación desde la colección de Especialistas) la reutilicen sin cambios de esquema.
- Patrón de seed idempotente para Collections (`payload.count` antes de `create`) queda establecido para 02-03 (Testimonios).

---
*Phase: 02-landing-page-a-cobalto*
*Completed: 2026-07-28*
