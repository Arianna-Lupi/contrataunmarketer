---
phase: 04-especialistas-y-aplica-como-experto
plan: 02
subsystem: api
tags: [payload, next-server-actions, react-useactionstate, form-validation]

requires:
  - phase: 04-especialistas-y-aplica-como-experto
    plan: 01
    provides: "Collections Media/Especialistas registradas en payload.config.ts"
  - phase: 03-prospeccion-y-leads
    provides: "fieldValidators.ts (validateRequiredText, validateEmailFormat, isHoneypotFilled, isSubmittedTooFast) y el patrón de Server Action de /contratar"
provides:
  - "Collection aplicaciones-especialista (nombre, especialidad, email, portfolioUrl, status)"
  - "Flujo /aplica-como-experto: page.tsx + ApplyForm.tsx + actions.ts"
  - "validateUrlFormat en fieldValidators.ts"
  - "Migración de schema para la tabla aplicaciones_especialista"
affects: []

tech-stack:
  added: []
  patterns:
    - "Collection de formulario público: create público (() => true) vía Local API del Server Action, read/update/delete solo autenticado — mismo patrón exacto de Leads.ts"
    - "Server Action con honeypot + guardia de tiempo desde el día uno (validadores ya existían de Fase 3, a diferencia de /contratar donde el endurecimiento fue un Task 2 separado)"

key-files:
  created:
    - src/collections/AplicacionesEspecialista.ts
    - src/app/(frontend)/aplica-como-experto/page.tsx
    - src/app/(frontend)/aplica-como-experto/ApplyForm.tsx
    - src/app/(frontend)/aplica-como-experto/actions.ts
    - src/migrations/20260728_215609.ts
  modified:
    - src/payload.config.ts
    - src/lib/fieldValidators.ts

key-decisions:
  - "Sin auto-alta a especialistas: la aplicación queda en status 'nueva', revisión 100% manual de Ari desde /admin (decisión ya fijada en 04-CONTEXT.md)"
  - "validateUrlFormat exige http:// o https:// explícito, sin normalizar ni autocompletar el protocolo"

requirements-completed: [EXPT-01]

coverage:
  - id: D1
    description: "Un especialista completa y envía nombre, especialidad, email y portfolio/LinkedIn en /aplica-como-experto"
    requirement: "EXPT-01"
    verification:
      - kind: integration
        ref: "npx next build (compila /aplica-como-experto sin conexión real a Neon) + grep de los 4 campos + honeypot en ApplyForm.tsx"
        status: pass
    human_judgment: true
    rationale: "El envío real end-to-end (creación del documento en Payload) requiere DATABASE_URI conectado a Neon; no verificable sin la DB en vivo."
  - id: D2
    description: "El envío crea un documento real en aplicaciones-especialista con status inicial 'nueva', sin auto-alta en especialistas"
    requirement: "EXPT-01"
    verification:
      - kind: unit
        ref: "grep -c \"collection: 'aplicaciones-especialista'\" src/app/(frontend)/aplica-como-experto/actions.ts + inspección de status hardcodeado ('nueva', nunca leído de formData)"
        status: pass
    human_judgment: true
    rationale: "Confirmar el documento consultable desde /admin requiere una escritura real contra Neon."
  - id: D3
    description: "aplicaciones-especialista rechaza lectura/escritura anónima salvo create"
    requirement: "EXPT-01"
    verification:
      - kind: unit
        ref: "grep -c 'create: () => true' y 'Boolean(req.user)' en src/collections/AplicacionesEspecialista.ts"
        status: pass
    human_judgment: false
  - id: D4
    description: "Honeypot y guardia de tiempo descartan bots sin crear documento"
    requirement: "EXPT-01"
    verification:
      - kind: unit
        ref: "grep -c isHoneypotFilled / isSubmittedTooFast en actions.ts"
        status: pass
    human_judgment: false
  - id: D5
    description: "Confirmación inline sin redirect tras envío exitoso"
    requirement: "EXPT-01"
    verification:
      - kind: unit
        ref: "ApplyForm.tsx: state.status === 'success' renderiza panel de confirmación en vez de <form>"
        status: pass
    human_judgment: false

duration: 8min
completed: 2026-07-28
status: complete
---

# Phase 4 Plan 2: Collection aplicaciones-especialista + flujo /aplica-como-experto Summary

**Server Action `submitAplicacionAction` con honeypot + guardia de tiempo desde el día uno, validador `validateUrlFormat` nuevo, y Collection `aplicaciones-especialista` con access control idéntico al de `Leads`**

## Performance

- **Duration:** ~8 min
- **Started:** 2026-07-28T17:52:35-04:00
- **Completed:** 2026-07-28T17:59:54-04:00
- **Tasks:** 2/2 completadas
- **Files modified:** 7 (5 creados, 2 extendidos) + 1 migración

## Accomplishments
- Collection `aplicaciones-especialista` (nombre, especialidad, email, portfolioUrl, status con default `nueva`) con `access.create` público (vía Local API del Server Action) y `read/update/delete` solo autenticado — mismo patrón exacto que `Leads.ts`.
- `fieldValidators.ts` extendido con `validateUrlFormat`, sin tocar las 5 funciones ya existentes.
- Flujo `/aplica-como-experto` completo: `page.tsx` (fetch real de `especialidades`), `ApplyForm.tsx` (Client Component con `useActionState`, honeypot oculto, guardia de tiempo, confirmación inline sin redirect), `actions.ts` (Server Action que reutiliza los 5 validadores de Fase 3 + el nuevo `validateUrlFormat`, hardcodea `status: 'nueva'` server-side).
- Mensajes de error por campo en español bajo cada uno de los 4 inputs (`nombre`, `especialidad`, `email`, `portfolioUrl`), más un mensaje general para honeypot/guardia de tiempo/error de `payload.create`.
- Cierre de verificación de seguridad de la fase completa: confirmado por grep que las 3 Collections nuevas de la Fase 4 (`especialistas`, `media`, `aplicaciones-especialista`) tienen `access` control explícito.
- Migración de schema generada contra Neon (`20260728_215609`) creando la tabla `aplicaciones_especialista`.

## Task Commits

1. **Task 1: Collection `aplicaciones-especialista` + página /aplica-como-experto + Server Action** - `e38436e` (feat)
2. **Task 2: Errores por campo en español + migración + cierre de verificación** - `33bf4c2` (feat)

## Files Created/Modified
- `src/collections/AplicacionesEspecialista.ts` - Collection EXPT-01 con los 5 campos y access control (idéntico patrón a `Leads.ts`)
- `src/payload.config.ts` - registra `AplicacionesEspecialista` preservando `Media`/`Especialistas` de 04-01 y las 5 Collections previas
- `src/lib/fieldValidators.ts` - agrega `validateUrlFormat` (portfolio/LinkedIn)
- `src/app/(frontend)/aplica-como-experto/actions.ts` - Server Action `submitAplicacionAction`
- `src/app/(frontend)/aplica-como-experto/ApplyForm.tsx` - formulario con honeypot, guardia de tiempo y errores por campo
- `src/app/(frontend)/aplica-como-experto/page.tsx` - Server Component que fetchea `especialidades` reales
- `src/migrations/20260728_215609.ts` / `.json` - migración generada (creación de tabla `aplicaciones_especialista`)

## Decisions Made
- Sin auto-alta a `especialistas`: la aplicación queda en `status: 'nueva'` para revisión 100% manual de Ari desde `/admin` — decisión ya fijada en `04-CONTEXT.md`, no reabierta.
- `validateUrlFormat` exige `http://` o `https://` explícito en el string, sin autocompletar ni normalizar el protocolo por el usuario.

## Deviations from Plan

None - plan ejecutado exactamente como está escrito.

## Issues Encountered

**Migración generada pero no aplicada contra Neon.** `npx payload migrate:create --name aplicaciones-especialista` funcionó al primer intento. `npx payload migrate` (aplicar contra Neon, esta vez incluyendo también la migración pendiente de 04-01) falló con `ECONNRESET` en los 5 intentos realizados — mismo patrón de conexión intermitente por la VPN activa de Juan. **Pendiente para Juan:** correr `npx payload migrate` cuando la conexión a Neon esté estable; este único comando aplicará ambas migraciones pendientes (la de `media`/`especialistas` de 04-01 y la de `aplicaciones-especialista` de este plan) en orden, ya que `payload migrate` aplica todas las migraciones no aplicadas en secuencia.

## User Setup Required

**Pendiente: aplicar las migraciones de schema contra Neon (2 migraciones acumuladas de la Fase 4).**
```bash
npx payload migrate
```
Correr este comando una vez estable la conexión a Neon. Aplica en orden las migraciones `20260728_214950` (tablas `media`, `especialistas`, `especialistas_skills`, de Plan 04-01) y `20260728_215609` (tabla `aplicaciones_especialista`, de este plan). Ambos archivos de migración ya están commiteados — no requiere regenerarse, solo aplicarse.

**Opcional, recomendado tras aplicar la migración:** correr el seed para sembrar el link `/especialistas` en el footer real (si el seed no se ha vuelto a correr desde Fase 3):
```bash
npm run seed
```

## Next Phase Readiness
Los 21 requisitos v1 del proyecto quedan cubiertos a nivel de código: `ESPC-01`, `ESPC-03` (Plan 04-01) y `EXPT-01` (este plan). Las 3 Collections nuevas de la Fase 4 tienen `access` control explícito verificado por grep. Único bloqueante no crítico y ya documentado: aplicar `npx payload migrate` contra Neon cuando la conexión esté estable, antes de que Ari pueda cargar especialistas reales o recibir aplicaciones reales en producción.

---
*Phase: 04-especialistas-y-aplica-como-experto*
*Completed: 2026-07-28*
