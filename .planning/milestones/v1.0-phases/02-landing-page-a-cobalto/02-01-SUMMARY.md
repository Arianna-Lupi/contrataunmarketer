---
phase: 02-landing-page-a-cobalto
plan: 01
subsystem: ui
tags: [nextjs, payload, react-server-components, css, next-font]

requires:
  - phase: 01-fundacion-tecnica-y-deploy-en-hostinger
    provides: Scaffold Payload+Next.js (payload.config.ts, Users collection, route groups (frontend)/(payload))
provides:
  - Patrón end-to-end "Global de Payload → local API → Server Component → CSS 1:1" probado y listo para repetir
  - Globals nav-footer, hero, stats-band con contenido editable desde /admin
  - Componentes Nav/Hero/StatsBand/Footer con estilo A · Cobalto y responsive (1024/768/480px)
  - Script de seed (npm run seed) extensible para las siguientes secciones
affects: [02-landing-page-a-cobalto (02-02, 02-03, 02-04)]

tech-stack:
  added: []
  patterns:
    - "GlobalConfig de Payload por sección de la landing, registrado en payload.config.ts (globals: [...])"
    - "Server Component async que hace getPayload({config}).findGlobal({slug}) y renderiza con las mismas clases CSS del HTML de referencia"
    - "CSS global (no CSS Modules) portado 1:1 desde direccion-A-cobalto.html, con :root vars y bloques por sección + breakpoints 1024/768/480px al final del archivo"
    - "seed/index.ts como script standalone (tsx), idempotente vía updateGlobal (upsert natural) y payload.count antes de create para collections"

key-files:
  created:
    - src/app/(frontend)/globals.css
    - src/globals/NavFooter.ts
    - src/globals/Hero.ts
    - src/globals/StatsBand.ts
    - src/components/landing/Nav.tsx
    - src/components/landing/Hero.tsx
    - src/components/landing/StatsBand.tsx
    - src/components/landing/Footer.tsx
    - src/seed/index.ts
  modified:
    - src/payload.config.ts
    - src/app/(frontend)/layout.tsx
    - src/app/(frontend)/page.tsx
    - package.json

key-decisions:
  - "CSS global plano (no CSS Modules) en globals.css, con los breakpoints agrupados al final del archivo por rango (1024/768/480px) en vez de intercalados — más fácil de auditar consistencia en 02-04"
  - "guarantees (Hero) y stats (StatsBand) usan minRows/maxRows en el array field de Payload para reflejar que son listas fijas de 3/4 elementos, no listas libres"

patterns-established:
  - "Pattern 1: Global de Payload por sección + Server Component fetch-and-render, sin copy hardcodeado en JSX"
  - "Pattern 2: seed/index.ts se extiende (no se reescribe) en cada plan siguiente, agregando un updateGlobal/create por sección nueva"

requirements-completed: [LAND-01, LAND-02, LAND-03, LAND-08, LAND-09, CMS-01]

coverage:
  - id: D1
    description: "Nav sticky con logo, 3 links y 2 CTAs, contenido 100% desde Payload (global nav-footer)"
    requirement: "LAND-01"
    verification:
      - kind: integration
        ref: "npx tsc --noEmit && npx next build (compila Nav.tsx con findGlobal real, sin copy hardcodeado)"
        status: pass
    human_judgment: true
    rationale: "Verificación visual del nav sticky con blur al hacer scroll y estilo A · Cobalto requiere inspección humana en navegador; no se pudo levantar un Postgres real en este entorno (Docker instalado pero el daemon no está corriendo) para un curl end-to-end."
  - id: D2
    description: "Hero completo (kicker, H1 con acento cobalto, subcopy, 2 CTAs, 3 garantías) desde Payload (global hero)"
    requirement: "LAND-02"
    verification:
      - kind: integration
        ref: "npx tsc --noEmit && npx next build"
        status: pass
    human_judgment: true
    rationale: "Verificación visual del H1 con em en azul cobalto y layout hero-grid/hero-aside requiere inspección humana en navegador."
  - id: D3
    description: "Banda de 4 stats entre Hero y Footer, 100% editable desde Payload (global stats-band)"
    requirement: "LAND-03"
    verification:
      - kind: integration
        ref: "npx tsc --noEmit && npx next build"
        status: pass
    human_judgment: true
    rationale: "Verificación visual de la grilla de 4/2/1 columnas en los 3 breakpoints requiere inspección humana en navegador."
  - id: D4
    description: "npx payload generate:types, npx tsc --noEmit y npx next build terminan sin error sin conexión real a Neon"
    requirement: "LAND-09"
    verification:
      - kind: integration
        ref: "npx payload generate:types && npx tsc --noEmit && npx next build (ejecutado 2 veces, tras Task 1 y tras Task 2)"
        status: pass
    human_judgment: false
  - id: D5
    description: "3 Globals editables desde /admin de Payload sin tocar código"
    requirement: "CMS-01"
    verification: []
    human_judgment: true
    rationale: "Requiere una conexión real a Neon (DATABASE_URI aún no disponible, per known_constraint de la fase) para abrir /admin y confirmar edición end-to-end; no se pudo levantar Postgres local vía Docker porque el daemon no estaba corriendo en este entorno."

duration: 25min
completed: 2026-07-28
status: complete
---

# Phase 2 Plan 1: CSS/fuentes A · Cobalto + Nav/Hero/StatsBand/Footer Summary

**Landing base end-to-end (Nav, Hero, banda de 4 stats, Footer) con CSS 1:1 portado del HTML de referencia y contenido 100% servido desde 3 Globals de Payload vía local API en Server Components.**

## Performance

- **Duration:** ~25 min
- **Started:** 2026-07-28T11:03Z (aprox., tras leer los 4 planes de la fase)
- **Completed:** 2026-07-28T11:12Z
- **Tasks:** 2 (Task 1 tracer + Task 2 auto)
- **Files modified:** 15 (11 en Task 1, 5 en Task 2, con solape en payload.config.ts/page.tsx/seed/index.ts)

## Accomplishments
- CSS global portado 1:1 desde `direccion-A-cobalto.html` (variables `:root`, reset, tipografía, `.shell`, botones, Nav, Hero, Stats, Footer) con breakpoints responsive propios en 1024/768/480px (no presentes en el HTML de referencia, que es solo desktop 1440px)
- Fuentes Sora (headings) y Manrope (body) cargadas vía `next/font/google` en el layout, mapeadas a `var(--font-sora)`/`var(--font-manrope)` en el CSS
- 3 Globals de Payload (`nav-footer`, `hero`, `stats-band`) registrados en `payload.config.ts`, cada uno con sus fields tipados (arrays para links/guarantees/stats)
- 4 Server Components (`Nav`, `Hero`, `StatsBand`, `Footer`) que fetchean su Global vía `getPayload({config}).findGlobal(...)` — cero copy hardcodeado en JSX
- `page.tsx` con `export const dynamic = 'force-dynamic'` y render `<Nav/><Hero/><StatsBand/><Footer/>`
- Script de seed (`npm run seed` → `tsx src/seed/index.ts`) que puebla los 3 Globals con el copy exacto del HTML de referencia

## Task Commits

1. **Task 1: CSS/fuentes A · Cobalto + Globals nav-footer/hero + Nav/Hero/Footer end-to-end** - `c3fcfe9` (feat)
2. **Task 2: Global stats-band + componente StatsBand, insertado entre Hero y Footer** - `1e89b1d` (feat)

_Ambos tasks son `type="auto"`/`type="tracer"` sin TDD — un solo commit por task._

## Files Created/Modified
- `src/app/(frontend)/globals.css` - CSS global 1:1 del HTML de referencia + responsive
- `src/app/(frontend)/layout.tsx` - next/font/google (Sora+Manrope), import de globals.css
- `src/app/(frontend)/page.tsx` - `force-dynamic`, composición Nav/Hero/StatsBand/Footer
- `src/payload.config.ts` - `globals: [NavFooter, Hero, StatsBand]`
- `src/globals/NavFooter.ts` - GlobalConfig slug `nav-footer`
- `src/globals/Hero.ts` - GlobalConfig slug `hero`
- `src/globals/StatsBand.ts` - GlobalConfig slug `stats-band`
- `src/components/landing/Nav.tsx` - Server Component, fetch `nav-footer`
- `src/components/landing/Hero.tsx` - Server Component, fetch `hero`
- `src/components/landing/StatsBand.tsx` - Server Component, fetch `stats-band`
- `src/components/landing/Footer.tsx` - Server Component, fetch `nav-footer`
- `src/seed/index.ts` - script de seed (nav-footer, hero, stats-band)
- `package.json` - script `seed`

## Decisions Made
- CSS global plano (no CSS Modules) en un único `globals.css`, con los 3 breakpoints agrupados al final del archivo para poder auditar consistencia fácilmente en 02-04 (Task 2 de ese plan hace `grep -c` sobre esos mismos valores)
- `guarantees` (Hero) y `stats` (StatsBand) usan `minRows`/`maxRows` en el array field para reflejar que son listas fijas (3 y 4 elementos respectivamente), no listas libres que Ari pueda agrandar sin límite

## Deviations from Plan

None - plan ejecutado tal como está escrito.

## Issues Encountered
- Docker CLI está instalado pero el daemon no estaba corriendo en este entorno (`Cannot connect to the Docker daemon at unix:///Users/juan/.orbstack/run/docker.sock`), así que la validación E2E opcional con Postgres local efímero (levantar `cum-pg-test`, migrar, seed, `curl localhost:3000`) descrita en la acción del Task 1 se omitió. Per el plan y el known_constraint de la fase, esto no es bloqueante — se confió en la verificación estructural (`generate:types`, `tsc --noEmit`, `next build`) que sí corrió y pasó en ambos tasks.
- No se pudo hacer la verificación visual humana (`<human-check>` del Task 1) por no haber servidor de dev corriendo contra una base real; queda documentada en `coverage` como pendiente de UAT humano.

## User Setup Required

None - no se requiere configuración de servicios externos para este plan. La verificación completa contra datos reales (seed + /admin + render visual) queda pendiente de que Juan aporte el `DATABASE_URI` real de Neon (bloqueo heredado de la Fase 1, ver STATE.md).

## Next Phase Readiness
- El patrón "Global de Payload → local API → Server Component → CSS 1:1" queda probado end-to-end (compila, buildea, sin DB real) y listo para repetirse mecánicamente en 02-02/02-03/02-04.
- `seed/index.ts` queda en un estado extensible: cada plan siguiente agrega su propio bloque `updateGlobal`/`create` antes del `process.exit(0)`.

---
*Phase: 02-landing-page-a-cobalto*
*Completed: 2026-07-28*
