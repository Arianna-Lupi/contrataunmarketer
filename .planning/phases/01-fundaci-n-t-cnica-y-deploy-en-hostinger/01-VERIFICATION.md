---
phase: 01-fundaci-n-t-cnica-y-deploy-en-hostinger
verified: 2026-07-28T15:00:00Z
status: human_needed
score: 5/9 must-haves verified
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "Con una connection string pooler real de Neon Postgres pegada en DATABASE_URI (.env.local), correr `npm run migrate`, luego `npm run dev`, crear el primer usuario admin con `POST /api/users` y confirmar login con `POST /api/users/login`."
    expected: "`npm run migrate` termina sin error y deja al menos un archivo en `src/migrations/`; `POST /api/users` devuelve 201; `POST /api/users/login` devuelve un `token`, confirmando persistencia real en Neon (no local/mock)."
    why_human: "Requiere una credencial externa real (proyecto Neon Postgres nuevo, connection string pooler) que solo Juan puede proveer — Claude no tiene acceso a la Neon Console y no debe simular ni inventar una conexión. `src/migrations/` existe pero está vacío, confirmando que esta migración nunca corrió en esta sesión."
  - test: "Con la migración anterior ya aplicada, correr `npm run build` completo (incluye `payload migrate && payload generate:importmap && payload generate:types && next build`), reinstalar `sharp` para Linux dentro de `.next/standalone/` si el build se hizo en macOS, y hacer smoke test con `PORT=3001 node .next/standalone/server.js` contra `/` y `/admin`."
    expected: "`.next/standalone/server.js` arranca y responde 200 tanto en `/` como en `/admin` (pantalla de login de Payload, dado que ya existe un admin real en Neon)."
    why_human: "Encadenado al punto anterior (necesita una DB real migrada primero). Hay un artefacto `.next/standalone/` en el filesystem, pero es un residuo de un `next build` de sanity-check documentado en 01-01-SUMMARY.md — no tiene `public/`ni `.next/static/` copiados (el script `postbuild` no corrió) y no pasó por el smoke test del puerto 3001 de este plan. No sirve como evidencia del must-have de Plan 02 Task 1."
  - test: "Loguearse al hPanel real de Hostinger, seguir DEPLOY.md § Paso 0 y el Path (A o B) correspondiente, subir el artefacto/importar el repo, dar de alta DATABASE_URI/PAYLOAD_SECRET/NEXT_PUBLIC_SERVER_URL solo en la UI de hPanel, e iniciar la app."
    expected: "La URL pública real de Hostinger sirve `/` (200, placeholder) y `/admin` (login de Payload funcional con el usuario admin creado en el primer punto), sin 502/503, y ningún `.env`/`.env.local` fue subido junto al artefacto."
    why_human: "Requiere el login personal de Juan al hPanel de Hostinger — no existe API/CLI documentada para esta cuenta y es, por diseño del plan, un checkpoint humano bloqueante (`gate=\"blocking\"` en 01-02-PLAN.md Task 2)."
  - test: "Una vez desplegado en Hostinger, confirmar en el dashboard/UI de env vars de hPanel que `DATABASE_URI` y `PAYLOAD_SECRET` están dados de alta ahí (y no en ningún archivo subido junto al artefacto)."
    expected: "Las env vars de producción viven únicamente en hPanel; ningún archivo subido al hosting contiene los valores reales."
    why_human: "Depende del deploy real anterior — no verificable sin acceso al hPanel de la cuenta de Juan."
---

# Phase 1: Fundación Técnica y Deploy en Hostinger Verification Report

**Phase Goal:** Una app mínima de Payload CMS + Next.js está desplegada y accesible en producción sobre Hostinger (Node.js app vía hPanel), conectada a Neon Postgres, antes de construir cualquier feature de producto.
**Verified:** 2026-07-28
**Status:** human_needed
**Re-verification:** No — initial verification

## Goal Achievement

Todo lo que **no depende de credenciales externas** (Neon, Hostinger) fue construido, compila y corre localmente, y fue re-verificado en esta sesión de forma independiente del SUMMARY.md (no se tomó ninguna afirmación del SUMMARY como evidencia sin comprobarla contra el filesystem/comandos reales). Lo que **sí depende** de esas credenciales (escritura real en Neon, deploy real en Hostinger) está genuinamente bloqueado — no hay ningún defecto de código detrás, es un blocker legítimo de infraestructura externa que el propio SUMMARY documenta con honestidad y que el usuario confirmó que se está posponiendo ("seguí sin esto por ahora").

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `npm run dev` levanta localmente y `/` responde 200 con el placeholder, sin tocar Neon | ✓ VERIFIED | Re-ejecutado en esta verificación (no solo leído del SUMMARY): `npm run dev` en background, `curl http://localhost:3000/` → `HTTP_CODE=200`, `grep -qi "ContrataUnMarketer"` → match. Servidor detenido al terminar. |
| 2 | El scaffold compila sin errores de tipos | ✓ VERIFIED | `npx tsc --noEmit` corrido en esta verificación → exit 0, sin output de error. |
| 3 | Ningún secreto real está commiteado en el repo | ✓ VERIFIED | `git ls-files \| grep -E '^\.env$\|^\.env\.local$'` → sin resultados (exit 1). `.env.example` (tracked, vía `git show HEAD:.env.example`) solo contiene placeholders (`USER:PASSWORD@ep-xxxx-pooler...`, `<string-largo-y-aleatorio>`). `.gitignore` excluye `.env`, `.env.local`, `.env*.local`. |
| 4 | `payload.config.ts` está wired correctamente para Neon (postgresAdapter, pool.max:3, push:false, secret desde env) | ✓ VERIFIED (a nivel código — ver Truth 5 para la conexión real) | Leído directamente: `postgresAdapter({ pool: { connectionString: process.env.DATABASE_URI, max: 3 }, push: false })`, guard explícito que revienta si falta `PAYLOAD_SECRET`. `admin/[[...segments]]/page.tsx` y `api/[...slug]/route.ts` importan `config from '@payload-config'` y lo usan (`RootPage(config,...)`, `REST_GET(config)`, etc.) — wiring real, no placeholder. |
| 5 | El primer usuario admin persiste realmente en Neon Postgres (escritura/lectura real) | ? UNCERTAIN — needs human | `src/migrations/` existe pero está **vacío** (`find src/migrations -type f` → sin resultados), confirmando que ninguna migración corrió contra una DB real. Bloqueado por falta de `DATABASE_URI` real de Neon (dato externo que solo Juan puede proveer). No se pudo verificar ni al leer `.env.local` directamente (bloqueado por permisos del entorno de verificación), pero la evidencia indirecta (migrations vacío) es concluyente. |
| 6 | `DEPLOY.md`/`README.md` cubren ambos paths de Hostinger + setup local sin preguntas adicionales | ✓ VERIFIED | Leídos completos: `DEPLOY.md` tiene "Paso 0", "Path A", "Path B", "Gotchas verificados en investigación" y "Checklist de verificación final" con los 3 Success Criteria textuales de ROADMAP.md. `README.md` cubre clonar, `.env.example`→`.env.local`, `openssl rand -base64 32`, `npm install`, `npm run migrate`, `npm run dev`, creación del primer admin (vía navegador o API). |
| 7 | El artefacto standalone (`.next/standalone/server.js`) arranca y responde 200 en `/` y `/admin` antes de subir a Hostinger | ? UNCERTAIN — needs human | Existe un `.next/standalone/` en el filesystem, pero es un residuo de un `next build` de sanity-check (documentado en 01-01-SUMMARY.md como verificación extra, sin `payload migrate` real). Confirmado: `.next/standalone/public` y `.next/standalone/.next/static` **no existen** (el script `postbuild` nunca corrió), por lo que este artefacto no sirve tal cual para producción y no fue smoke-testeado en el puerto 3001 exigido por Plan 02 Task 1. Encadenado a la Truth 5 (necesita DB real migrada primero). |
| 8 | La app queda accesible públicamente en una URL real de Hostinger | ? UNCERTAIN — needs human | Checkpoint humano por diseño (`type="checkpoint:human-action" gate="blocking"` en 01-02-PLAN.md Task 2) — requiere el login personal de Juan al hPanel, credencial que Claude no tiene. 01-02-SUMMARY.md documenta explícitamente que no se simuló ningún deploy. |
| 9 | Las env vars de producción (`DATABASE_URI`, `PAYLOAD_SECRET`) quedan configuradas solo en hPanel | ? UNCERTAIN — needs human | Depende del deploy real (Truth 8), que no ocurrió todavía. No verificable sin acceso al hPanel real. |

**Score:** 5/9 truths verified (4 legítimamente bloqueadas por credenciales externas — Neon y Hostinger — no por defectos de código)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `package.json` | 9 dependencias core exactas + 7 scripts (dev/build/postbuild/migrate/migrate:create/start/start:standalone) | ✓ VERIFIED | Las 9 dependencias presentes (`payload`, `@payloadcms/next`, `@payloadcms/db-postgres`, `@payloadcms/richtext-lexical`, `next`, `react`, `react-dom`, `sharp`, `graphql`) + los 7 scripts exactos. `"type": "module"` agregado (deviation documentada y justificada en SUMMARY, necesaria para que `tsx`/CLI de payload no truene con `ERR_REQUIRE_ASYNC_MODULE`). |
| `src/payload.config.ts` | `postgresAdapter` wired con `pool.connectionString=DATABASE_URI`, `pool.max=3`, `push:false`, `secret=PAYLOAD_SECRET` | ✓ VERIFIED | Contenido leído íntegro, coincide exactamente con lo especificado en el plan. |
| `src/collections/Users.ts` | Colección `auth:true` | ✓ VERIFIED | `slug: 'users'`, `auth: true`, `admin.useAsTitle: 'email'`. |
| `.env.example` | Nombres de env vars sin valores reales | ✓ VERIFIED | Vía `git show HEAD:.env.example` (tracked) — solo placeholders (`USER:PASSWORD@ep-xxxx-pooler...`, `<string-largo-y-aleatorio>`, `<dominio-de-produccion>`). |
| `DEPLOY.md` | Runbook Path A/B de Hostinger | ✓ VERIFIED | Existe, 68 líneas, cubre ambos paths + gotchas + checklist. |
| `.next/standalone/server.js` (Plan 02) | Servidor standalone listo para producción, con `public/`/`.next/static` copiados y sharp corregido para Linux si aplica | ⚠️ INCOMPLETO | Existe un `server.js` en el filesystem, pero es un residuo de sanity-check sin `postbuild` corrido (`public/` y `.next/static/` no copiados dentro de `.next/standalone/`) — no es el artefacto de producción real que exige Plan 02 Task 1. No cuenta como cumplido. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `src/payload.config.ts` | Neon Postgres (`DATABASE_URI` pooler) | `postgresAdapter({ pool: { connectionString: process.env.DATABASE_URI, max: 3 }, push: false })` | ✓ WIRED (código) / ? UNVERIFIED (runtime) | Patrón `postgresAdapter\(` presente y con la config exacta pedida. La conexión real contra Neon no se pudo ejercitar (sin credencial). |
| `src/app/(payload)/admin/[[...segments]]/page.tsx` | `src/payload.config.ts` | `import config from '@payload-config'` + `RootPage(config,...)` | ✓ WIRED | Confirmado leyendo el archivo — import y uso reales, no solo declarado. |
| `src/app/(payload)/api/[...slug]/route.ts` | `src/payload.config.ts` | `REST_GET/POST/DELETE/PATCH/PUT/OPTIONS(config)` | ✓ WIRED | Los 6 handlers HTTP están construidos con `config`, no stubs. |
| `.next/standalone/server.js` (Plan 02) | Neon Postgres | Config empaquetada dentro del standalone | ? UNVERIFIED | No aplica todavía — el artefacto de producción real (con migración aplicada) no fue construido en esta sesión. |
| URL pública de Hostinger | `.next/standalone/server.js` | Passenger / supervisor de Hostinger | ? UNVERIFIED | Deploy no ejecutado — checkpoint humano pendiente. |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| `npm run dev` sirve `/` con el placeholder | `npm run dev` (background) + `curl -s -o home.html -w '%{http_code}' http://localhost:3000/` | `HTTP_CODE=200`, contenido incluye "ContrataUnMarketer" | ✓ PASS |
| TypeScript compila sin errores | `npx tsc --noEmit` | Exit 0, sin output | ✓ PASS |
| Migraciones trackeadas contra Neon real | `find src/migrations -type f` | Directorio existe, 0 archivos | ✗ FAIL (evidencia confirmatoria del blocker — no un defecto de código) |
| Artefacto standalone completo (`public/`, `.next/static` copiados) | `test -d .next/standalone/public`, `test -d .next/standalone/.next/static` | Ambos ausentes | ✗ FAIL (evidencia confirmatoria del blocker de Plan 02) |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|--------------|------------|-------------|--------|----------|
| CMS-02 | 01-01 | Modelo de datos en Neon (Postgres) vía `@payloadcms/db-postgres`, URL pooler en producción | ? NEEDS HUMAN | Código wired correctamente (`postgresAdapter`, `push:false`); conexión real contra Neon no verificada — falta `DATABASE_URI` real. |
| INFR-01 | 01-02 | Deploy funcional en Hostinger | ? NEEDS HUMAN | Runbook (`DEPLOY.md`) completo y listo; deploy real no ejecutado — checkpoint humano bloqueante por diseño. |
| INFR-02 | 01-01, 01-02 | Conexión a Neon con env vars (`DATABASE_URI`, `PAYLOAD_SECRET`) sin secretos hardcodeados | ✓ SATISFIED (parte "sin hardcodear") / ? NEEDS HUMAN (parte "conexión real") | `.env.example` solo placeholders, `.gitignore` excluye `.env*`, código lee siempre de `process.env.*` — nunca un valor literal. La conexión real en producción aún no existe. |

No hay requisitos huérfanos: los 3 requirements mapeados a la Fase 1 en `REQUIREMENTS.md` (CMS-02, INFR-01, INFR-02) están declarados en los frontmatter de 01-01-PLAN.md y 01-02-PLAN.md.

### Anti-Patterns Found

Ninguno. Se escaneó cada archivo creado en esta fase (`package.json`, `next.config.mjs`, `tsconfig.json`, `src/payload.config.ts`, `src/collections/Users.ts`, ambos route groups, `DEPLOY.md`, `README.md`) buscando `TBD|FIXME|XXX|TODO|HACK|PLACEHOLDER` y variantes de "coming soon"/"not implemented". Las únicas menciones de "placeholder" encontradas son las esperadas y explícitas por diseño del plan (la página `/` de esta fase es intencionalmente un placeholder textual — el contenido real de la landing es Fase 2, no un stub oculto) y las 3 checklist items sin marcar de `DEPLOY.md` (que reflejan honestamente que el deploy real no ocurrió, no un anti-patrón).

Sin debt markers (`TBD`/`FIXME`/`XXX`) sin referencia — cero blockers de este tipo.

### Human Verification Required

Ver los 4 ítems en el frontmatter `human_verification:` arriba (Neon: migrar + crear admin; build standalone completo + smoke test; deploy real en hPanel; confirmación de env vars solo en hPanel). Los tres primeros están encadenados en ese orden (Neon → build standalone → deploy Hostinger).

### Gaps Summary

**No se encontraron gaps de código.** Todo lo verificable sin credenciales externas — scaffold de Payload+Next.js, wiring a Neon a nivel de configuración, ausencia de secretos en el repo, `DEPLOY.md`/`README.md` — está presente, es sustantivo (no stub) y está correctamente conectado, y fue re-comprobado en esta sesión con comandos reales (no solo leyendo el SUMMARY.md): `npm run dev` responde 200 en vivo, `npx tsc --noEmit` compila limpio, `git ls-files` confirma cero secretos commiteados.

Lo que falta —escritura real en Neon, artefacto de producción completo, y deploy público en Hostinger— depende exclusivamente de dos credenciales externas que Juan todavía no proveyó (connection string pooler de Neon, login a hPanel de Hostinger) y que, según el contexto de esta verificación, se están posponiendo deliberadamente ("seguí sin esto por ahora"). El propio equipo de ejecución documentó esto con honestidad en ambos SUMMARY.md (statuses `blocked`), sin simular ninguna conexión ni deploy falso — postura confirmada correcta en esta verificación.

**Siguiente paso cuando Juan quiera cerrar la fase de verdad:** proveer la connection string pooler de Neon en `.env.local`, y luego el login a hPanel de Hostinger, siguiendo `README.md` y `DEPLOY.md` respectivamente (ambos ya listos y verificados).

---

_Verified: 2026-07-28_
_Verifier: Claude (gsd-verifier)_
