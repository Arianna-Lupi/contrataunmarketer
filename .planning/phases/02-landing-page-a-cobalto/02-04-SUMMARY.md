---
phase: 02-landing-page-a-cobalto
plan: 04
subsystem: ui
tags: [payload, nextjs, react-server-components, css, responsive]

requires:
  - phase: 02-landing-page-a-cobalto
    provides: "02-01/02-02/02-03: 8 de 9 secciones renderizadas, patrón Global→local API→Server Component→CSS 1:1 establecido"
provides:
  - Global cta-final + componente CtaFinal, completando las 9 secciones de la landing
  - globals.css con breakpoints responsive unificados (1024px/768px/480px) en toda la hoja
  - Landing A · Cobalto completa (9/9 secciones) en pie, sin necesitar conexión real a Neon
affects: [03-formulario-de-prospeccion, 04-especialistas-y-aplica-como-experto]

tech-stack:
  added: []
  patterns: []

key-files:
  created:
    - src/globals/CtaFinal.ts
    - src/components/landing/CtaFinal.tsx
  modified:
    - src/payload.config.ts
    - src/app/(frontend)/globals.css
    - src/app/(frontend)/page.tsx
    - src/seed/index.ts

key-decisions:
  - "Se corrigió el breakpoint suelto de .testi-grid (680px, introducido literal en 02-03 por indicación explícita de ese plan) a 768px como parte de la auditoría de este plan, unificando toda la hoja a los 3 breakpoints estándar (1024/768/480px)"

patterns-established: []

requirements-completed: [LAND-08, LAND-09]

coverage:
  - id: D1
    description: "Banda CTA final oscura antes del footer, con heading (acento en azul claro), subcopy y 2 botones, editable desde Payload"
    requirement: "LAND-08"
    verification:
      - kind: integration
        ref: "npx tsc --noEmit && npx next build (CtaFinal.tsx compila con findGlobal({slug:'cta-final'}) real)"
        status: pass
    human_judgment: true
    rationale: "Verificación visual del contraste de la banda oscura y el acento en #7B90FF requiere inspección humana en navegador; no hay Postgres real disponible en este entorno."
  - id: D2
    description: "Las 9 secciones se ven y funcionan correctamente en mobile (~375px), tablet (~768px) y desktop (1440px), sin overflow horizontal ni elementos superpuestos"
    requirement: "LAND-09"
    verification:
      - kind: integration
        ref: "npx tsc --noEmit && npx next build && grep -c 'max-width: 1024px'/'768px'/'480px' src/app/(frontend)/globals.css (los 3 grep devuelven 2 cada uno — 1 comentario + 1 @media, sin breakpoints sueltos)"
        status: pass
    human_judgment: true
    rationale: "El <human-check> del plan (probar 375px/768px/1440px en DevTools con npm run dev corriendo) requiere inspección visual humana en navegador; no se pudo levantar un servidor de dev contra datos reales en este entorno (Docker instalado pero el daemon no está corriendo)."

duration: 8min
completed: 2026-07-28
status: complete
---

# Phase 2 Plan 4: CTA Final + Auditoría Responsive Summary

**Banda CTA final (Global `cta-final` + componente) completando las 9/9 secciones de la landing, con breakpoints responsive unificados a 1024/768/480px en toda la hoja de estilos.**

## Performance

- **Duration:** ~8 min
- **Started:** 2026-07-28T11:25Z (aprox.)
- **Completed:** 2026-07-28T11:27Z
- **Tasks:** 2 (Task 1 + Task 2, ambos `type="auto"`)
- **Files modified:** 7 (6 en Task 1, 1 en Task 2)

## Accomplishments
- `CtaFinal` (GlobalConfig, slug `cta-final`) con headline+accent, subcopy y 2 CTAs (label+href)
- `CtaFinal.tsx`, Server Component sin heading/subcopy hardcodeado
- `page.tsx` ahora renderiza las 9 secciones en el orden exacto: Nav, Hero, StatsBand, Especialidades, Proceso, Testimonios, Comparacion, CtaFinal, Footer
- Auditoría completa de `globals.css`: se corrigió el único breakpoint suelto (`.testi-grid` a `680px`, introducido literal en 02-03) unificándolo a `768px`
- Se agregaron 3 reglas responsive que faltaban: `.section` a `padding: 64px 0` en ≤768px, `.shell` a `padding: 0 20px` en ≤480px, `.nav-inner` con `flex-wrap: wrap; row-gap: 8px` en ≤480px
- Se confirmaron presentes y correctas todas las reglas responsive de los planes anteriores (hero-grid, stats, role-row, steps, testi-grid, compare-wrap, cta h2)
- `seed/index.ts` extendido con el copy exacto del CTA final

## Task Commits

1. **Task 1: Global cta-final + componente, insertado antes del Footer** - `3b702d5` (feat)
2. **Task 2: Auditoría responsive de las 9 secciones combinadas** - `f266c07` (fix)

## Files Created/Modified
- `src/globals/CtaFinal.ts` - GlobalConfig slug `cta-final`
- `src/components/landing/CtaFinal.tsx` - Server Component, fetch `cta-final`
- `src/payload.config.ts` - `globals` extendido con `CtaFinal`
- `src/app/(frontend)/globals.css` - CSS de CTA (ya portado en 02-01) + responsive final + corrección de breakpoint suelto
- `src/app/(frontend)/page.tsx` - inserta `<CtaFinal/>`, orden final de las 9 secciones
- `src/seed/index.ts` - seed de `cta-final`

## Decisions Made
- El breakpoint `680px` de `.testi-grid` (introducido en 02-03 siguiendo el texto literal de ese plan) se corrigió aquí a `768px`, tal como el propio 02-04-PLAN.md anticipaba explícitamente ("por ejemplo 680px en vez de 768px"). Ahora toda la hoja usa únicamente los 3 breakpoints estándar.

## Deviations from Plan

None - plan ejecutado tal como está escrito (la corrección del breakpoint 680px→768px es exactamente lo que el Task 2 de este plan pedía hacer, no una desviación).

## Issues Encountered
- Igual que en 02-01: Docker CLI está instalado pero el daemon no está corriendo en este entorno, así que la validación E2E opcional recomendada (repetir el flujo con Postgres local efímero, ahora con las 9 secciones completas) se omitió. Se confió en la verificación estructural (`tsc`, `build`, `grep -c` de breakpoints) que sí corrió y pasó.
- El `<human-check>` de DevTools en 375px/768px/1440px no se pudo ejecutar por no haber servidor de dev corriendo contra una base real; queda documentado en `coverage` como pendiente de UAT humano.

## User Setup Required

None - no se requiere configuración de servicios externos para este plan. La landing completa (9/9 secciones) está lista para verse en un navegador en cuanto Juan aporte el `DATABASE_URI` real de Neon y se corra `npm run seed`.

## Next Phase Readiness
- La landing A · Cobalto completa (9/9 secciones) está en pie, con todo el contenido dinámico editable desde Payload y sin necesitar conexión real a Neon para compilar/buildear.
- Los 4 Success Criteria de la Fase 2 en ROADMAP.md quedan cubiertos a nivel de código; falta únicamente la verificación visual humana y de /admin, bloqueada por el mismo `DATABASE_URI` pendiente de Fase 1.
- Fase 3 (Formulario de Prospección) puede empezar reutilizando la Collection `especialidades` (dropdown del form) sin cambios de esquema.

---
*Phase: 02-landing-page-a-cobalto*
*Completed: 2026-07-28*
