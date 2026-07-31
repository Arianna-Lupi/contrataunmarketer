# Walking Skeleton — ContrataUnMarketer

**Phase:** 1
**Generated:** 2026-07-28

## Capability Proven End-to-End

Un administrador (Ari/Juan) puede loguearse en el panel de Payload de la app desplegada públicamente en Hostinger y confirmar que ese usuario fue creado y persiste en Neon Postgres — el frontend placeholder responde públicamente en la misma URL.

## Architectural Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Framework | Next.js 16 (App Router) + Payload CMS 3.86.0 embebido vía `@payloadcms/next` | Stack fijado por el usuario en PROJECT.md; Payload 3.x se monta dentro del propio proceso Next.js, no como servidor separado — "desplegar Payload" es, en la práctica, "desplegar Next.js" |
| Data layer | Neon Postgres vía `@payloadcms/db-postgres`, connection string **pooler**, `pool.max: 3`, `push: false` + `payload migrate` trackeado | Neon fijado por el usuario; pool bajo evita agotar conexiones en shared hosting; migraciones trackeadas evitan la colisión de schema-push ya documentada en el repo hermano `aprendoclub` |
| Auth | Colección `users` de Payload con `auth: true`, sesión firmada con `PAYLOAD_SECRET` | Autenticación nativa de Payload — no se hand-rollea; `PAYLOAD_SECRET` se genera localmente (`openssl rand -base64 32`), no viene de ningún dashboard externo |
| Deployment target | Hostinger shared hosting vía hPanel — Path A ("Node.js Web Apps Hosting" managed) o Path B (cPanel Node Selector + Passenger clásico), a determinar con acceso real (ver `DEPLOY.md` § Paso 0); build siempre local + subida del artefacto `output: 'standalone'` | Hosting fijado por el usuario; construir localmente evita el riesgo de OOM durante `next build` en el plan compartido y problemas de compilación nativa de `sharp` documentados en investigación |
| Directory layout | `src/` con route groups `app/(payload)/admin`, `app/(payload)/api`, `app/(frontend)`; `src/collections/`, `src/migrations/`, `src/payload.config.ts` | Patrón validado en el repo de referencia `apturio/website` (el más reciente de los dos disponibles: Payload 3.85, Next 16) |

## Stack Touched in Phase 1

- [x] Project scaffold (Next.js 16 App Router + Payload 3.86.0, build/lint vía TypeScript+Next, sin test runner en esta fase — no hay lógica de negocio testeable todavía)
- [x] Routing — ruta pública `/` (placeholder), `/admin` (Payload UI), `/api/*` (Payload REST)
- [x] Database — lectura Y escritura real: `payload migrate` crea el schema en Neon; `POST /api/users` + `POST /api/users/login` prueban escritura y lectura reales
- [x] UI — el login de `/admin` es la interacción real wireada contra `/api/users/login`
- [x] Deployment — runbook documentado en `DEPLOY.md` (Path A/B) + artefacto standalone smoke-testeado localmente; ejecución real contra hPanel queda como checkpoint humano en Plan 02 Task 2 (requiere el login personal de Juan a Hostinger)

## Out of Scope (Deferred to Later Slices)

- Todo el diseño/copy real de la landing (dirección A · Cobalto, Sora+Manrope, azul cobalto) — Fase 2
- Colección de especialistas (`ESPC-01`) y taxonomía de 8 especialidades (`ESPC-02`) — Fase 2 (taxonomía) y Fase 4 (colección completa)
- Formulario de prospección y flujo "Aplica como experto" — Fases 3 y 4
- Colección `Media`/uploads de Payload — no necesaria para probar el esqueleto (ninguna imagen real en esta fase)
- Roles/permisos más allá del admin por defecto de Payload
- CI/CD automatizado (GitHub Actions u otro) — el deploy de esta fase es un runbook manual documentado en `DEPLOY.md`, no un pipeline

## Subsequent Slice Plan

- Phase 2: Landing Page A · Cobalto — todas las secciones de la landing, con contenido dinámico (stats, especialidades, testimonios, tabla comparativa) editable desde el admin de Payload, sobre el mismo scaffold de esta fase
- Phase 3: Formulario de Prospección — flujo landing → form → lead capturado en Payload (core value del proyecto)
- Phase 4: Especialistas y Aplica como Experto — colección de especialistas + flujo de aplicación de talento, soportando el pivot a outsourcing individual
