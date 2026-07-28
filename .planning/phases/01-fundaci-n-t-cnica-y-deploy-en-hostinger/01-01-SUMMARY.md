---
phase: 01-fundaci-n-t-cnica-y-deploy-en-hostinger
plan: 01
subsystem: infra
tags: [payload, nextjs, postgres, neon, typescript]

requires: []
provides:
  - "Scaffold completo de Payload CMS 3.86.0 embebido en Next.js 16 (App Router), estructura src/ con route groups app/(payload)/admin, app/(payload)/api, app/(frontend)"
  - "payload.config.ts con postgresAdapter (pool.max:3, push:false) listo para Neon vía DATABASE_URI, con validación de PAYLOAD_SECRET en build-time"
  - "Colección Users con auth:true"
  - ".env.example (placeholders) y .env.local (gitignored, PAYLOAD_SECRET real generado)"
  - "DEPLOY.md (runbook Path A/B Hostinger) y README.md (setup local)"
affects: [01-02, phase-2-landing]

tech-stack:
  added: [payload@3.86.0, "@payloadcms/next@3.86.0", "@payloadcms/db-postgres@3.86.0", "@payloadcms/richtext-lexical@3.86.0", next@16.2.12, react@19.2.8, sharp@0.35.3, graphql@16.14.2, typescript@6.0.3]
  patterns: ["migraciones trackeadas (payload migrate, push:false) desde el día uno", "build local + subida de artefacto standalone (nunca build en el hosting compartido)"]

key-files:
  created:
    - package.json
    - next.config.mjs
    - tsconfig.json
    - .gitignore
    - .env.example
    - .env.local
    - src/payload.config.ts
    - src/collections/Users.ts
    - "src/app/(payload)/admin/[[...segments]]/page.tsx"
    - "src/app/(payload)/admin/[[...segments]]/not-found.tsx"
    - "src/app/(payload)/admin/importMap.js"
    - "src/app/(payload)/api/[...slug]/route.ts"
    - "src/app/(frontend)/layout.tsx"
    - "src/app/(frontend)/page.tsx"
    - README.md
    - DEPLOY.md
  modified: []

key-decisions:
  - "graphql pineado a 16.14.2 (no 17.0.2 como sugería 01-RESEARCH.md) — payload@3.86.0 declara peerDependency ^16.8.1, la versión 17.x rompe npm install"
  - "package.json con \"type\": \"module\" — sin esto, el CLI de payload (tsx) intenta require() síncrono de @payloadcms/richtext-lexical (ESM con top-level await) y falla con ERR_REQUIRE_ASYNC_MODULE en Node 20 y 24"
  - "typescript pineado a 6.0.3 (no 7.0.2, que es la versión 'latest' real de npm) — TS7 no expone la compiler API que usa el resolver interno de Next.js 16 ('does not provide the compiler API required by Next.js')"
  - "Task 2 (migración real + primer admin contra Neon) NO se ejecutó — DATABASE_URI en .env.local sigue siendo el placeholder sintáctico del Task 1, no hay connection string real de Neon disponible en esta sesión. No se simuló ninguna conexión falsa."

requirements-completed: []

coverage:
  - id: D1
    description: "Scaffold de Payload+Next.js corre localmente: npm run dev responde 200 en / con el placeholder"
    requirement: "INFR-02"
    verification:
      - kind: integration
        ref: "curl http://localhost:3000/ tras npm run dev — HTTP 200, contiene 'ContrataUnMarketer'"
        status: pass
    human_judgment: false
  - id: D2
    description: "npx payload generate:importmap genera src/app/(payload)/admin/importMap.js sin necesitar DB"
    verification:
      - kind: integration
        ref: "npx payload generate:importmap — archivo generado, sin error"
        status: pass
    human_judgment: false
  - id: D3
    description: "TypeScript compila sin errores (npx tsc --noEmit) y next build (producción) type-checa y genera .next/standalone/server.js sin conexión real a Neon (rutas /admin y /api son dinámicas, no se prerenderizan)"
    verification:
      - kind: integration
        ref: "npx tsc --noEmit (exit 0); npx next build (Compiled successfully, .next/standalone/server.js generado)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Ningún secreto real commiteado — .env/.env.local excluidos por .gitignore, .env.example solo con placeholders"
    requirement: "CMS-02"
    verification:
      - kind: integration
        ref: "git ls-files | grep -E '^\\.env$|^\\.env\\.local$' — sin resultados"
        status: pass
    human_judgment: false
  - id: D5
    description: "Primera migración trackeada aplicada contra Neon real y primer usuario admin creado+logueado (lectura/escritura real)"
    requirement: "CMS-02"
    verification: []
    human_judgment: true
    rationale: "Bloqueado — requiere un DATABASE_URI real de Neon que no está disponible en esta sesión. No se puede verificar sin la credencial real; queda pendiente para cuando Juan provea la connection string pooler."
  - id: D6
    description: "DEPLOY.md documenta ambos paths de Hostinger (A/B) y README.md permite setup local sin preguntas adicionales"
    requirement: "INFR-01"
    verification:
      - kind: other
        ref: "grep -qi 'Path A' DEPLOY.md && grep -qi 'Path B' DEPLOY.md && grep -qi 'Checklist de verificaci' DEPLOY.md && grep -qi 'openssl rand' README.md"
        status: pass
    human_judgment: false

duration: 35min
completed: 2026-07-28
status: blocked
---

# Phase 1 Plan 1: Scaffold Payload+Next.js y runbook de deploy Summary

**Scaffold de Payload CMS 3.86.0 embebido en Next.js 16 (App Router), payload.config.ts wired para Neon Postgres (pool.max:3, push:false), corriendo localmente y compilando limpio — la migración real contra Neon y el primer usuario admin quedan pendientes por falta de connection string real.**

## Performance

- **Duration:** ~35 min
- **Completed:** 2026-07-28
- **Tasks:** 2/3 completados (Task 1 y Task 3); Task 2 bloqueado por precondición no cumplida
- **Files modified:** 16 archivos creados

## Accomplishments

- Scaffold completo de Payload 3.86.0 + Next.js 16 siguiendo el patrón `apturio/website` (route groups `app/(payload)/admin`, `app/(payload)/api`, `app/(frontend)`)
- `payload.config.ts` con `postgresAdapter` apuntando a `DATABASE_URI`/`PAYLOAD_SECRET` vía env vars, `pool.max: 3`, `push: false`
- Colección `Users` con `auth: true`
- `npm install` corrido con éxito (389 paquetes), `npx payload generate:importmap` genera el import map sin tocar la DB
- `npm run dev` levanta y `GET /` responde 200 con el placeholder ("ContrataUnMarketer")
- `npx tsc --noEmit` compila sin errores; `next build` (producción) compila, type-chequea y genera `.next/standalone/server.js` sin necesitar conexión real a Neon (verificación extra pedida explícitamente, más allá del `<verify>` del plan)
- `.gitignore` excluye `.env`/`.env.local`/`node_modules`; `.env.example` solo tiene placeholders; `git ls-files` confirma que ningún secreto real está commiteado
- `PAYLOAD_SECRET` real generado localmente con `openssl rand -base64 32` y guardado en `.env.local` (gitignored)
- `DEPLOY.md` (runbook Path A/B de Hostinger + gotchas + checklist) y `README.md` (setup local) completos

## Task Commits

1. **Task 1: Scaffold Payload 3.86.0 + Next.js 16 wired for real Postgres** - `35b4bd9` (feat)
2. **Task 2: Conectar a Neon real, migración y primer admin** - BLOQUEADO, sin commit (ver "Deviations"/"Issues Encountered")
3. **Task 3: DEPLOY.md y README.md** - `9d370eb` (docs)

_Nota: no hubo plan-metadata commit adicional en este momento — se hará junto con el cierre de fase, dado que el plan queda parcialmente bloqueado._

## Files Created/Modified

- `package.json` - dependencias core (9) + scripts build/migrate/postbuild/start:standalone, `"type": "module"`
- `next.config.mjs` - `withPayload` + `output: 'standalone'`
- `tsconfig.json` - paths `@payload-config`/`@/*`, strict mode
- `.gitignore` - excluye `.env*`, `node_modules`, `.next`, `payload-types.ts`
- `.env.example` - nombres de env vars, sin valores reales
- `.env.local` (gitignored) - `PAYLOAD_SECRET` real + `DATABASE_URI` placeholder + `NEXT_PUBLIC_SERVER_URL=http://localhost:3000`
- `src/payload.config.ts` - `postgresAdapter`, valida `PAYLOAD_SECRET` en build-time
- `src/collections/Users.ts` - colección auth
- `src/app/(payload)/admin/[[...segments]]/page.tsx`, `not-found.tsx`, `importMap.js` - UI admin de Payload
- `src/app/(payload)/api/[...slug]/route.ts` - handlers REST de Payload
- `src/app/(frontend)/layout.tsx`, `page.tsx` - placeholder público
- `README.md` - setup local completo
- `DEPLOY.md` - runbook de deploy Hostinger (Path A/B)

## Decisions Made

- **graphql 16.14.2 en vez de 17.0.2**: 01-RESEARCH.md documentó `graphql@17.0.2` como versión verificada, pero al correr `npm install` real, `payload@3.86.0` exige `peerDependencies: { graphql: "^16.8.1" }` — la 17.x rompe la instalación. Se usó la última versión 16.x compatible.
- **`"type": "module"` en package.json**: sin este campo, el CLI de `payload` (que usa `tsx` para transpilar `payload.config.ts` on-the-fly) intenta un `require()` síncrono de `@payloadcms/richtext-lexical` (paquete ESM puro con top-level await), y Node lanza `ERR_REQUIRE_ASYNC_MODULE`. Se reprodujo tanto en Node 24.13.0 como en Node 20.20.0 (instalado vía nvm específicamente para alinear con el runtime esperado de Hostinger). Agregar `"type": "module"` hace que tsx cargue el config como ESM real, resolviendo el problema de raíz.
- **typescript 6.0.3 en vez de 7.0.2**: `npm view typescript version` devuelve `7.0.2` como "latest" real en esta fecha, pero Next.js 16.2.12 todavía no soporta la nueva compiler API de TypeScript 7 (mensaje explícito: "TypeScript 7.0.2 does not provide the compiler API required by Next.js. ... install TypeScript 6 instead"). Se fijó la última 6.x estable (6.0.3).
- **`payload.config.ts` valida `PAYLOAD_SECRET` explícitamente**: `process.env.PAYLOAD_SECRET` tipa como `string | undefined`; con TypeScript strict, `buildConfig({ secret: ... })` no compilaba. Se agregó un guard que lanza un error claro si falta la variable, en vez de un `!` de aserción ciega — esto también documenta el requisito para cualquier developer nuevo.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] graphql 17.0.2 rompe `npm install` — peer dependency real de payload es ^16.8.1**
- **Found during:** Task 1
- **Issue:** `01-RESEARCH.md` verificó `graphql@17.0.2` vía `npm view`, pero no verificó el peerDependency real de `payload@3.86.0` contra esa versión. `npm install` fallaba con `ERESOLVE`.
- **Fix:** Se fijó `graphql@16.14.2` (última 16.x, satisface `^16.8.1`).
- **Files modified:** `package.json`
- **Verification:** `npm install` corre sin errores de resolución.
- **Committed in:** `35b4bd9`

**2. [Rule 1 - Bug] `ERR_REQUIRE_ASYNC_MODULE` al correr `payload generate:importmap`**
- **Found during:** Task 1
- **Issue:** El CLI de payload usa `tsx` para cargar `payload.config.ts`; sin `"type": "module"` en `package.json`, Node trata el archivo como CommonJS, y el `require()` interno de un paquete ESM con top-level await (`@payloadcms/richtext-lexical`) falla. Reproducido en Node 24.13.0 y en Node 20.20.0 (instalado explícitamente vía nvm para simular el runtime esperado de Hostinger).
- **Fix:** Se agregó `"type": "module"` a `package.json`.
- **Files modified:** `package.json`
- **Verification:** `npx payload generate:importmap` corre y genera el archivo; `npm run dev` sigue funcionando.
- **Committed in:** `35b4bd9`

**3. [Rule 1 - Bug] TypeScript 7.0.2 (latest real) incompatible con la compiler API de Next.js 16**
- **Found during:** Task 1 (al levantar `npm run dev`)
- **Issue:** `npm view typescript version` devuelve `7.0.2` como latest; Next.js 16.2.12 tira `Unhandled Rejection` en dev porque no soporta la nueva arquitectura de TS7.
- **Fix:** Se fijó `typescript@6.0.3` (última estable de la serie 6.x).
- **Files modified:** `package.json`
- **Verification:** `npm run dev` levanta sin error y `GET /` responde 200.
- **Committed in:** `35b4bd9`

**4. [Rule 1 - Bug] Error de tipos en `payload.config.ts` (`secret: string | undefined`)**
- **Found during:** Task 1 (al correr `npx tsc --noEmit` como verificación adicional)
- **Issue:** `process.env.PAYLOAD_SECRET` es `string | undefined`; con `strict: true`, `buildConfig({ secret: ... })` exige `string`.
- **Fix:** Se agregó un guard explícito que lanza `Error` con mensaje accionable si `PAYLOAD_SECRET` falta, antes de llamar `buildConfig`.
- **Files modified:** `src/payload.config.ts`
- **Verification:** `npx tsc --noEmit` sale con exit code 0.
- **Committed in:** `35b4bd9`

---

**Total deviations:** 4 auto-fixed (Rule 1 — todas correcciones de bugs reales descubiertos al ejecutar, no supuestos de research que no se pudieron verificar sin correr los comandos de verdad).
**Impact on plan:** Ninguna de estas correcciones cambia el alcance ni la arquitectura del plan — todas son fixes de compatibilidad de versiones descubiertos al ejecutar realmente `npm install`/`tsc`/`next build`, exactamente el tipo de validación real que esta fase busca (ver framing del Walking Skeleton).

## Issues Encountered

**Task 2 (migración real + primer usuario admin) quedó bloqueado — no es un issue resuelto, es un blocker legítimo pendiente de credencial externa.** Ver sección siguiente.

## User Setup Required

**Bloqueante — requiere una connection string real de Neon Postgres.**

Pendiente (Task 2 de este plan, no ejecutado):

1. Crear (o confirmar) un proyecto Neon Postgres nuevo para este proyecto (no reutilizar el de `aprendoclub`/`apturio`).
2. En Neon Console → tu proyecto → Connection Details → activar el toggle **"Pooled connection"** → copiar la connection string completa (host termina en `-pooler.<region>.aws.neon.tech`, incluye `sslmode=require`).
3. Reemplazar el placeholder de `DATABASE_URI` en `.env.local` (actualmente `postgresql://placeholder:placeholder@localhost:5432/placeholder`) por esa connection string real.
4. Correr:
   ```bash
   npm run migrate
   npm run dev
   ```
5. Crear el primer usuario admin — opción rápida vía API (ver `README.md` § "Crear el primer usuario admin"):
   ```bash
   curl -X POST http://localhost:3000/api/users \
     -H 'Content-Type: application/json' \
     -d '{"email":"admin@contrataunmarketer.local","password":"<password-fuerte>"}'

   curl -X POST http://localhost:3000/api/users/login \
     -H 'Content-Type: application/json' \
     -d '{"email":"admin@contrataunmarketer.local","password":"<password-fuerte>"}'
   ```
   Una respuesta con `token` en el login confirma persistencia real en Neon.

`PAYLOAD_SECRET` **no** requiere ninguna acción — ya está generado y en `.env.local`.

## Next Phase Readiness

- El scaffold, `payload.config.ts`, `DEPLOY.md` y `README.md` están listos para que Plan 01-02 (build standalone + deploy Hostinger) avance en cuanto Task 2 se complete con una `DATABASE_URI` real.
- **Bloqueante para Plan 01-02:** su Task 1 tiene como precondición explícita que `npm run migrate` ya haya corrido con éxito contra una DB real — eso todavía no pasó.
- **Bloqueante para Plan 01-02 Task 2:** requiere login real a hPanel de Hostinger (checkpoint humano, ya lo era desde el diseño del plan).

---
*Phase: 01-fundaci-n-t-cnica-y-deploy-en-hostinger*
*Completed: 2026-07-28 (parcial — Task 2 pendiente de credencial real)*
