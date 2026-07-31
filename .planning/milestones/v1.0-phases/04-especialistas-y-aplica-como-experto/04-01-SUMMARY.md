---
phase: 04-especialistas-y-aplica-como-experto
plan: 01
subsystem: database
tags: [payload, postgres, next-server-components, uploads]

requires:
  - phase: 02-especialidades-y-taxonomia
    provides: "Collection especialidades (8 roles) usada como relationship target"
  - phase: 03-prospeccion-y-leads
    provides: "Patrón de access control explícito de Leads.ts, replicado invertido en Especialistas/Media"
provides:
  - "Collection media (upload local, read público, write solo autenticado)"
  - "Collection especialistas (nombre, foto, especialidad, skills, disponibilidad, bioCorta)"
  - "Página /especialistas con fetch real vía local API, agrupado por especialidad"
  - "Link de footer '/especialistas' sembrado en nav-footer"
  - "Migración de schema para las tablas media/especialistas/especialistas_skills"
affects: [04-02-aplica-como-experto]

tech-stack:
  added: []
  patterns:
    - "Collection de contenido público de marketing: read público (() => true), write solo autenticado (Boolean(req.user)) — inverso al patrón de Leads"
    - "Server Component con Promise.all de dos payload.find en paralelo, agrupando en memoria por relationship id"

key-files:
  created:
    - src/collections/Media.ts
    - src/collections/Especialistas.ts
    - src/app/(frontend)/especialistas/page.tsx
    - src/migrations/20260728_214950.ts
  modified:
    - src/payload.config.ts
    - src/app/(frontend)/globals.css
    - src/seed/index.ts

key-decisions:
  - "Storage de uploads local (staticDir), sin S3/R2 — decisión ya fijada en 04-CONTEXT.md"
  - "disponibilidad como select de 2 opciones (disponible/ocupado), no boolean, para dejar espacio a estados futuros"

requirements-completed: [ESPC-01, ESPC-03]

coverage:
  - id: D1
    description: "Ari puede crear un especialista completo (nombre, foto, especialidad, skills, disponibilidad, bio) desde /admin"
    requirement: "ESPC-01"
    verification:
      - kind: unit
        ref: "grep -c 'read: () => true' src/collections/Especialistas.ts (access control) + npx payload generate:types (schema válido)"
        status: pass
    human_judgment: true
    rationale: "Requiere una sesión real en /admin con DATABASE_URI conectado a Neon para confirmar la UX de carga — no automatizable sin la DB en vivo."
  - id: D2
    description: "/especialistas lista especialistas reales agrupados por especialidad, con estado vacío cuando no hay datos"
    requirement: "ESPC-03"
    verification:
      - kind: integration
        ref: "npx next build (compila /especialistas sin conexión real a Neon) + grep de payload.find({collection:'especialistas'}) sin datos hardcodeados"
        status: pass
    human_judgment: true
    rationale: "El agrupamiento visual y el estado vacío requieren datos reales cargados en Neon para verse en el navegador; el build solo confirma que compila."
  - id: D3
    description: "especialistas y media rechazan create/update/delete anónimo vía REST/GraphQL"
    requirement: "ESPC-01"
    verification:
      - kind: unit
        ref: "grep -c 'Boolean(req.user)' src/collections/Especialistas.ts src/collections/Media.ts"
        status: pass
    human_judgment: false

duration: 8min
completed: 2026-07-28
status: complete
---

# Phase 4 Plan 1: Collections Especialistas/Media + página /especialistas Summary

**Collections `especialistas`/`media` con access control explícito (read público, write solo autenticado) y página `/especialistas` con fetch real vía Payload local API, agrupada por especialidad**

## Performance

- **Duration:** ~8 min
- **Started:** 2026-07-28T17:45:00-04:00 (aprox.)
- **Completed:** 2026-07-28T17:52:35-04:00
- **Tasks:** 2/2 completadas
- **Files modified:** 6 (4 creados, 2 extendidos) + 1 migración

## Accomplishments
- Collection `media` (upload local, `mimeTypes: ['image/*']`) con `read` público y `create/update/delete` restringido a Ari autenticada.
- Collection `especialistas` (nombre, foto, especialidad, skills, disponibilidad, bioCorta) con el mismo patrón de access control, apuntando por relationship a la `especialidades` ya existente de Fase 2 (sin duplicar taxonomía).
- Página `/especialistas` (Server Component, `force-dynamic`) que hace fetch real vía `payload.find` de `especialidades` y `especialistas` en paralelo, agrupa en memoria por especialidad, maneja el estado vacío y renderiza avatar-fallback con iniciales cuando no hay foto.
- Responsive en los 3 breakpoints existentes del sitio (1024px vía grid ya heredado, 768px → 2 columnas, 480px → 1 columna).
- Link `Especialistas` agregado a `footerNavLinks` del seed — la página es alcanzable desde el footer sin intervención manual de Ari.
- Migración de schema generada contra Neon (`20260728_214950`) creando las tablas `media`, `especialistas`, `especialistas_skills`.

## Task Commits

1. **Task 1: Collection `media` + `especialistas` + página /especialistas** - `33a9166` (feat)
2. **Task 2: Responsive + link de navegación + migración del schema nuevo** - `0a726fb` (feat) — nota: el prefijo del mensaje de commit dice "04-02" por error de tipeo, pero el contenido corresponde íntegramente a la Task 2 de este plan (04-01): CSS responsive, seed y migración de `media`/`especialistas`.

## Files Created/Modified
- `src/collections/Media.ts` - Collection de uploads local para fotos de especialista
- `src/collections/Especialistas.ts` - Collection ESPC-01 con los 6 campos y access control
- `src/payload.config.ts` - registra `Media` y `Especialistas` preservando las 5 Collections previas
- `src/app/(frontend)/especialistas/page.tsx` - página ESPC-03 con fetch real y agrupamiento
- `src/app/(frontend)/globals.css` - bloque `ESPECIALISTAS (Fase 4)` + reglas responsive en los bloques `@media` existentes + variables `--success`/`--success-wash`
- `src/seed/index.ts` - `footerNavLinks` incluye `{ label: 'Especialistas', href: '/especialistas' }`
- `src/migrations/20260728_214950.ts` / `.json` - migración generada (creación de tablas `media`, `especialistas`, `especialistas_skills`)

## Decisions Made
- Upload local (`staticDir`) sin S3/R2, según lo ya fijado en `04-CONTEXT.md` ("Claude's Discretion").
- `disponibilidad` como `select` de 2 opciones en vez de `boolean`, dejando espacio para estados futuros sin migrar el tipo de columna.

## Deviations from Plan

None - plan ejecutado exactamente como está escrito. Único ajuste cosmético: el array `collections` en `payload.config.ts` se mantuvo en una sola línea (en vez de formatearse multilínea) para que el `grep -E "collections:\s*\["` de la verificación automatizada del plan siguiera funcionando tal como está especificado.

## Issues Encountered

**Migración generada pero no aplicada contra Neon.** `npx payload migrate:create --name especialistas` funcionó al primer intento (no requiere conexión viva, solo introspecciona el config en memoria). `npx payload migrate` (aplicar contra Neon) falló con `ECONNRESET` en los 5 intentos realizados (patrón de conexión intermitente por la VPN activa de Juan, ya documentado en Fases 1-3). **Pendiente para Juan:** correr `npx payload migrate` cuando la conexión a Neon esté estable. El archivo de migración (`src/migrations/20260728_214950.ts`) ya está commiteado y listo para aplicarse — no requiere regenerarse.

## User Setup Required

**Pendiente: aplicar la migración de schema contra Neon.**
```bash
npx payload migrate
```
Este comando debe correr cuando la VPN/conexión a Neon esté estable. Crea las tablas `media`, `especialistas` y `especialistas_skills`. No requiere ningún cambio de código adicional — el archivo de migración ya existe y está commiteado.

## Next Phase Readiness
Listo para Plan 04-02 (`aplica-como-experto`): la Collection `especialidades` sigue intacta, `Media`/`Especialistas` ya están registradas en `payload.config.ts`, y el patrón de access control está establecido para que 04-02 lo replique en `aplicaciones-especialista`. Bloqueante no crítico: la migración de este plan y la de 04-02 deben aplicarse juntas contra Neon (ver ambos SUMMARY).

---
*Phase: 04-especialistas-y-aplica-como-experto*
*Completed: 2026-07-28*
