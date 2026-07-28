---
phase: 02-landing-page-a-cobalto
plan: 03
subsystem: ui
tags: [payload, nextjs, react-server-components, collections]

requires:
  - phase: 02-landing-page-a-cobalto
    provides: "02-01/02-02: patrón Global/Collection de Payload → local API → Server Component → CSS 1:1, seed/index.ts extensible"
provides:
  - Collection testimonios (3 casos) editable desde /admin
  - Global comparacion-section (tabla 6x4 con array anidado rows→cells) editable desde /admin
  - Secciones Testimonios y Comparación renderizadas entre Proceso y Footer
affects: [02-landing-page-a-cobalto (02-04)]

tech-stack:
  added: []
  patterns:
    - "Array anidado en GlobalConfig: rows (array de 6) con sub-field cells (array de 4), cada cell con select icon (check/cross/none) — evita texto libre para el ícono, cerrando cualquier vector de inyección en esa parte del render"

key-files:
  created:
    - src/collections/Testimonios.ts
    - src/globals/TestimoniosSection.ts
    - src/globals/Comparacion.ts
    - src/components/landing/Testimonios.tsx
    - src/components/landing/Comparacion.tsx
  modified:
    - src/payload.config.ts
    - src/app/(frontend)/globals.css
    - src/app/(frontend)/page.tsx
    - src/seed/index.ts

key-decisions:
  - "El header 'Criterio' de la tabla comparativa se hardcodea en Comparacion.tsx (no viene de columnHeaders, que son solo los 4 competidores) — es una etiqueta estructural de la tabla, no contenido editable de marketing"
  - "Testimonios.tsx sigue el patrón literal del plan (breakpoint 680px para .testi-grid a 1 columna, en vez de 768px) — 02-04 Task 2 unifica explícitamente este valor a los 3 breakpoints estándar"

patterns-established: []

requirements-completed: [LAND-06, LAND-07, LAND-09, CMS-01]

coverage:
  - id: D1
    description: "3 testimonios con badge de resultado, cita, iniciales+nombre+rol/empresa (María Rodríguez, Jorge Leal, Andrea Pérez)"
    requirement: "LAND-06"
    verification:
      - kind: integration
        ref: "npx tsc --noEmit && npx next build (Testimonios.tsx compila con payload.find({collection:'testimonios'}) real)"
        status: pass
    human_judgment: true
    rationale: "Verificación visual del grid de 3/2/1 columnas y el diseño de las tarjetas requiere inspección humana en navegador; no hay Postgres real disponible en este entorno."
  - id: D2
    description: "Tabla comparativa de 6 filas x 4 competidores con check/cross exactamente donde el diseño de referencia los pone"
    requirement: "LAND-07"
    verification:
      - kind: integration
        ref: "src/seed/index.ts (las 6 rows con icon check/cross/none verificadas fila por fila contra direccion-A-cobalto.html) + npx next build"
        status: pass
    human_judgment: true
    rationale: "Verificación visual de que el ícono correcto se renderiza en cada celda y que el scroll horizontal en mobile no rompe el layout requiere inspección humana en navegador."
  - id: D3
    description: "tsc/build siguen pasando sin DB real tras agregar Testimonios+Comparación"
    requirement: "LAND-09"
    verification:
      - kind: integration
        ref: "npx payload generate:types && npx tsc --noEmit && npx next build (corrido 2 veces, tras cada task)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Ari puede editar testimonios y tabla comparativa desde /admin sin tocar código"
    requirement: "CMS-01"
    verification: []
    human_judgment: true
    rationale: "Requiere DATABASE_URI real de Neon para abrir /admin y confirmar edición end-to-end (bloqueo heredado de Fase 1)."

duration: 10min
completed: 2026-07-28
status: complete
---

# Phase 2 Plan 3: Testimonios + Comparación Summary

**Collection Testimonios (3 casos) y Global Comparación (tabla 6x4 con array anidado rows→cells e íconos check/cross vía select) renderizados entre Proceso y Footer.**

## Performance

- **Duration:** ~10 min
- **Started:** 2026-07-28T11:20Z (aprox.)
- **Completed:** 2026-07-28T11:24Z
- **Tasks:** 2 (Task 1 + Task 2, ambos `type="auto"`)
- **Files modified:** 11 (6 en Task 1, 6 en Task 2, con solape en payload.config.ts/globals.css/page.tsx/seed/index.ts)

## Accomplishments
- `Testimonios` (CollectionConfig, slug `testimonios`, 6 fields, `defaultSort: 'order'`) y `TestimoniosSection` (GlobalConfig, cabecera de sección)
- `Comparacion` (GlobalConfig, slug `comparacion-section`) con `columnHeaders` (4) y `rows` (6, cada uno con `criterio` + `cells` array de 4, cada cell con `text` + `icon` select `check|cross|none`)
- Componentes `Testimonios.tsx` y `Comparacion.tsx`, ambos Server Components sin contenido hardcodeado (salvo el header estructural "Criterio")
- CSS responsive: `.testi-grid` a 2 columnas (1024px) y 1 columna (680px, valor literal del plan — pendiente de unificar en 02-04); `.compare-wrap` con scroll horizontal a 768px
- `page.tsx` ahora renderiza Nav → Hero → StatsBand → Especialidades → Proceso → Testimonios → Comparación → Footer
- `seed/index.ts` extendido: 3 testimonios (idempotente), cabecera `testimonios-section`, y las 6 filas exactas de `comparacion-section` con el patrón de íconos verificado fila por fila contra el HTML de referencia

## Task Commits

1. **Task 1: Collection testimonios + componente Testimonios** - `6c32b61` (feat)
2. **Task 2: Global comparacion-section (tabla 6x4 con iconos check/cross) + componente** - `20472e1` (feat)

## Files Created/Modified
- `src/collections/Testimonios.ts` - CollectionConfig slug `testimonios`
- `src/globals/TestimoniosSection.ts` - GlobalConfig slug `testimonios-section`
- `src/globals/Comparacion.ts` - GlobalConfig slug `comparacion-section` (array anidado)
- `src/components/landing/Testimonios.tsx` - Server Component, fetch collection + global
- `src/components/landing/Comparacion.tsx` - Server Component, fetch global, render de tabla con íconos condicionales
- `src/payload.config.ts` - `collections: [Users, Especialidades, Testimonios]`, `globals` extendido con `TestimoniosSection`/`Comparacion`
- `src/app/(frontend)/globals.css` - responsive de `.testi-grid` y `.compare-wrap`
- `src/app/(frontend)/page.tsx` - inserta `<Testimonios/>` y `<Comparacion/>`
- `src/seed/index.ts` - seed de testimonios (3 docs), testimonios-section, comparacion-section (6 filas)

## Decisions Made
- El header "Criterio" de la primera columna de la tabla se hardcodea en `Comparacion.tsx` en vez de venir de `columnHeaders` (que solo tiene los 4 nombres de competidores) — es la etiqueta estructural de esa columna, no copy de marketing editable por fila.
- Se siguió el plan literal para el breakpoint de `.testi-grid` a 1 columna (`680px`, no `768px` como el resto de la hoja) porque así lo especifica 02-03-PLAN.md explícitamente, sabiendo que 02-04 Task 2 corrige esta inconsistencia como parte de su auditoría de breakpoints.

## Deviations from Plan

None - plan ejecutado tal como está escrito (incluyendo el breakpoint 680px, que es intencional del plan y se corrige en 02-04).

## Issues Encountered
None.

## User Setup Required

None - no se requiere configuración de servicios externos para este plan. La verificación visual y de /admin sigue pendiente del `DATABASE_URI` real de Neon.

## Next Phase Readiness
- Quedan 8 de las 9 secciones de la landing en pie (falta solo CTA Final, 02-04).
- 02-04 debe: (1) agregar el Global `cta-final` + componente, (2) unificar breakpoints — en particular corregir `.testi-grid` de `680px` a `768px` como se indica explícitamente en 02-04-PLAN.md.

---
*Phase: 02-landing-page-a-cobalto*
*Completed: 2026-07-28*
