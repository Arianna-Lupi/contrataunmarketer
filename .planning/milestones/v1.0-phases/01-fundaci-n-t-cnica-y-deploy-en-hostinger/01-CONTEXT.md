# Phase 1: Fundación Técnica y Deploy en Hostinger - Context

**Gathered:** 2026-07-27
**Status:** Ready for planning
**Mode:** Smart discuss (autonomous) — classified as infrastructure-only phase (setup/config, all success criteria technical, no user-facing behavior)

<domain>
## Phase Boundary

Entregar una app mínima de Payload CMS + Next.js corriendo en producción en Hostinger (Node.js app vía hPanel/Passenger), conectada a Neon Postgres, antes de construir cualquier feature de producto (landing, form, especialistas). Es el mayor riesgo técnico del proyecto — nunca se probó este stack en Hostinger shared hosting — y debe validarse primero.

Alcance: scaffold del proyecto Payload+Next.js, conexión a Neon, deploy funcional accesible por URL pública en Hostinger, admin de Payload operativo. NO incluye ningún contenido/diseño real de la landing (eso es Fase 2).

</domain>

<decisions>
## Implementation Decisions

### Claude's Discretion
Fase de infraestructura pura — sin decisiones de UX/visuales en juego. Todas las decisiones técnicas quedan a criterio de Claude, dentro de estos límites ya fijados por el usuario (no negociables, ver PROJECT.md Constraints):
- Stack: Payload CMS 3.x + Next.js (App Router) + `@payloadcms/db-postgres`
- DB: Neon Postgres, usando la URL **pooler** (`-pooler.neon.tech`) en producción, `sslmode=require`
- Hosting: Hostinger **shared hosting**, vía la función "Setup Node.js App" de hPanel (Passenger) — no Docker, no VPS
- Versión de Node: alinear con lo que soporte el plan de Hostinger del usuario (verificar en hPanel; los repos de referencia usan Node 20)

### Claude's Discretion — estructura del proyecto
- Seguir el patrón de `apturio/website` (usa `src/`, route groups `app/(payload)/admin` y `app/(payload)/api`) por ser el más reciente de los dos repos de referencia (Payload 3.85, Next 16)
- Usar migraciones trackeadas de Payload (`payload migrate`) desde el principio, no schema-push — evita el problema documentado en `aprendoclub` de mezclar ambos enfoques

</decisions>

<code_context>
## Existing Code Insights

Fuente: agente Explore sobre `/Users/juan/Documents/Codigo/Arianna/apturio/website` y `/Users/juan/Documents/Codigo/Arianna/aprendoclub/aprendoclub` (ver resumen completo en el historial de `/gsd-new-project`).

### Reusable Assets
- Ninguno se copia directo (son repos de otro cliente/proyecto) — sirven como **referencia de patrón**, no como fuente a importar.

### Established Patterns
- `apturio/website/src/payload.config.ts`: `postgresAdapter({ pool: { max: 3 } })` — cap de conexiones bajo para no agotar el límite de Neon en serverless/shared hosting.
- `apturio/website/.env.example`: comentario explícito — "Dev: direct Neon URL. Production: use the -pooler.neon.tech URL with pool.max:3."
- `apturio/website/DEPLOY.md`: build command `payload migrate && payload generate:importmap && payload generate:types && next build`. Gotcha documentado: nunca correr `payload migrate` contra una DB armada con schema-push (colisiona).
- `aprendoclub/.../payload.config.ts`: `postgresAdapter({ pool: { connectionString: process.env.DATABASE_URI }, push: false })` — `push: false` fuerza a que las migraciones sean la única fuente de cambios de schema en producción.
- Env vars mínimas usadas en ambos: `DATABASE_URI`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL`.

### Integration Points
- Ninguno todavía — este es el primer código del proyecto. La app scaffold de esta fase es el punto de partida para Fase 2 (landing).

</code_context>

<specifics>
## Specific Ideas

- Hosting real: **Hostinger shared hosting** (no VPS/Docker) — el usuario confirmó "es hostinger shared hosting, funcionan bien". Esto es un patrón NUEVO: ni `apturio/website` ni `aprendoclub` (ambos en Vercel) documentan cómo correr Payload+Next ahí. Investigar en la fase de planning/research cómo Hostinger expone Node.js apps vía hPanel (Passenger) y qué limitaciones tiene (versión de Node disponible, manejo de proceso long-running, build step, variables de entorno desde el panel).
- DB: Neon Postgres — nueva instancia para este proyecto (no reutilizar la de aprendoclub/apturio).
- El usuario declinó investigación exhaustiva de deploy antes del roadmap ("ya sé cómo se hace") — pero SÍ marcó el deploy en Hostinger como el mayor riesgo técnico a validar primero (por eso es su propia fase). Tratar la ejecución de esta fase como la validación real: si algo no funciona como se espera, es información nueva y real, no un supuesto a asumir.
- Se necesitarán credenciales/acceso reales durante la ejecución: acceso a hPanel de Hostinger (o SSH si el plan lo permite), y un proyecto Neon creado con su connection string. Si no están disponibles al ejecutar, es un blocker legítimo para pedir al usuario — no inventar ni simular credenciales.

</specifics>

<deferred>
## Deferred Ideas

- Todo el diseño/copy de la landing (dirección A · Cobalto) — Fase 2.
- Colección de especialistas y formulario de prospección — Fases 3 y 4.
- CI/CD automatizado (GitHub Actions u otro) — no mencionado por el usuario; si Hostinger no soporta deploy por git push, el mecanismo de deploy (manual vs automatizado) se resuelve en el plan de esta fase, no se asume de antemano.

</deferred>
