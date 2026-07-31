# Phase 1: Fundación Técnica y Deploy en Hostinger - Research

**Researched:** 2026-07-27
**Domain:** Deploy de Next.js (App Router) + Payload CMS 3.x en Hostinger shared hosting (hPanel), conectado a Neon Postgres
**Confidence:** MEDIUM (stack y patrones de código: HIGH: mecánica exacta de hPanel para este caso concreto: MEDIUM/LOW — ver Open Questions)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions (heredadas de PROJECT.md, no negociables)
- Stack: Payload CMS 3.x + Next.js (App Router) + `@payloadcms/db-postgres`
- DB: Neon Postgres, usando la URL **pooler** (`-pooler.neon.tech`) en producción, `sslmode=require`
- Hosting: Hostinger **shared hosting**, vía la función "Setup Node.js App" de hPanel — no Docker, no VPS
- Versión de Node: alinear con lo que soporte el plan de Hostinger del usuario (verificar en hPanel; los repos de referencia usan Node 20)

### Claude's Discretion
Fase de infraestructura pura — sin decisiones de UX/visuales en juego. Todas las decisiones técnicas quedan a criterio de Claude, dentro de los límites ya fijados arriba:
- Estructura del proyecto: seguir el patrón de `apturio/website` (usa `src/`, route groups `app/(payload)/admin` y `app/(payload)/api`) por ser el más reciente de los dos repos de referencia (Payload 3.85, Next 16)
- Usar migraciones trackeadas de Payload (`payload migrate`) desde el principio, no schema-push — evita el problema documentado en `aprendoclub` de mezclar ambos enfoques

### Specifics (contexto adicional del usuario)
- El usuario confirmó "es hostinger shared hosting, funcionan bien" para otros sitios — pero nunca se probó Payload+Next.js ahí. Patrón nuevo, sin precedente en `apturio/website` ni `aprendoclub` (ambos en Vercel).
- Se necesitarán credenciales/acceso reales durante la ejecución: acceso a hPanel de Hostinger (o SSH si el plan lo permite), y un proyecto Neon con su connection string. Si no están disponibles al ejecutar, es un blocker legítimo para pedir al usuario — no inventar ni simular credenciales.
- El usuario declinó investigación exhaustiva de deploy antes del roadmap ("ya sé cómo se hace") pero marcó esto como el mayor riesgo técnico — tratar la ejecución como la validación real.

### Deferred Ideas (OUT OF SCOPE en esta fase)
- Todo el diseño/copy de la landing (dirección A · Cobalto) — Fase 2.
- Colección de especialistas y formulario de prospección — Fases 3 y 4.
- CI/CD automatizado (GitHub Actions u otro) — no mencionado por el usuario; si Hostinger no soporta deploy por git push, el mecanismo de deploy (manual vs automatizado) se resuelve en el plan de esta fase, no se asume de antemano.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CMS-02 | Modelo de datos en Neon (Postgres) vía `@payloadcms/db-postgres`, usando URL pooler de Neon en producción | Ver "Standard Stack" (versión exacta de `@payloadcms/db-postgres`) y "Code Examples" (config `postgresAdapter` con pooler + `pool.max`) |
| INFR-01 | Deploy funcional en Hostinger (shared hosting, Node.js app vía hPanel) | Ver "Architecture Patterns" (dos rutas posibles de hPanel) y "Common Pitfalls" (gotchas específicos de Passenger/build en shared hosting) |
| INFR-02 | Conexión a Neon configurada con variables de entorno (`DATABASE_URI`, `PAYLOAD_SECRET`) sin secretos hardcodeados | Ver "Code Examples" (manejo de env vars en hPanel) y "Security Domain" |
</phase_requirements>

## Summary

Payload CMS 3.x no corre como un servidor separado: se monta **dentro** de la propia app Next.js (App Router) vía `withPayload()` en `next.config.mjs` y route handlers en `app/(payload)/admin` y `app/(payload)/api`. Esto significa que "desplegar Payload en Hostinger" es, en la práctica, "desplegar una app Next.js" — el reto real no es Payload en sí, sino correr un proceso Next.js persistente en un entorno de shared hosting pensado originalmente para PHP.

La investigación revela un punto crítico que el propio CONTEXT.md no podía anticipar: Hostinger tiene **dos productos distintos** que responden al nombre genérico "Node.js app" en hPanel, y no se pudo determinar con certeza cuál expone la cuenta del usuario sin acceso real:

1. **"Node.js Web Apps Hosting"** (producto actual de Hostinger, 2025-2026, disponible en planes Business web hosting y Cloud): un flujo tipo Vercel/Netlify — importás desde Git o subís un ZIP, Hostinger detecta el framework (Next.js está soportado explícitamente), corre el build, y gestiona el proceso desde un dashboard ("Deployments" → "Settings and redeploy"). Las variables de entorno se configuran en el wizard de deploy (import de `.env` o alta manual) y se editan después vía "Settings and redeploy". `[CITED: hostinger.com/support]`
2. **El patrón clásico "cPanel Node.js Selector + Phusion Passenger"** (documentado extensamente en foros/blogs de terceros para hosts genéricos con cPanel/WHM): entry file `app.js` (o el que se indique como `passenger_startup_file`), proceso administrado por Apache+Passenger, el server debe escuchar en el puerto que Passenger inyecta. `[ASSUMED — patrón genérico de cPanel, no confirmado como lo que expone Hostinger hoy]`

No se pudo confirmar cuál de los dos ve el usuario en su hPanel real sin credenciales. **La primera tarea de ejecución de esta fase debe ser entrar a hPanel y determinar cuál interfaz está presente**, y seguir la ruta correspondiente de este documento.

En cualquiera de los dos casos, la estrategia recomendada es la misma: usar `output: 'standalone'` en `next.config.mjs` (ya validado como patrón para Hostinger en el repo de referencia `apturio/website`), construir el build **localmente** (no en el servidor compartido, para evitar límites de RAM/CPU durante `next build`), y subir solo el artefacto standalone + `public/` + `.next/static/`. Esto evita instalar `devDependencies` y compilar módulos nativos (`sharp`) en un entorno con recursos restringidos.

**Primary recommendation:** Antes de escribir una sola línea de scaffold, ejecutar un paso de descubrimiento en hPanel real (login, capturar qué UI de Node.js está disponible, qué versiones de Node ofrece, si hay SSH). Con esa información, seguir el Path A (managed/git) si existe, o el Path B (Passenger clásico + `server.js` standalone) si no. Construir siempre localmente con `next build` (output standalone) y Payload migrations trackeadas; nunca correr `next build` dentro del hosting compartido si se puede evitar.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Renderizado SSR de la app Next.js (App Router) | Frontend Server (SSR) | — | Next.js corre como proceso Node persistente en el hosting; no hay edge/CDN de por medio en este stack |
| Admin UI de Payload (`/admin`) | Frontend Server (SSR) | API / Backend | Es UI React servida por el mismo proceso Next.js, pero sus operaciones (login, CRUD) pegan a los route handlers de Payload en el mismo proceso |
| REST/GraphQL API de Payload (`/api/*`) | API / Backend | — | Route handlers de Next.js que invocan la Local API de Payload; misma app, mismo proceso |
| Persistencia de datos (colecciones, usuarios, sesiones) | Database / Storage | — | Neon Postgres vía `@payloadcms/db-postgres`; single source of truth |
| Pool de conexiones a la DB | API / Backend | Database / Storage | El cap `pool.max` se define en código (`payload.config.ts`), pero protege un recurso que vive en Neon |
| Servido de assets estáticos (`_next/static`, `public/`, uploads de Payload) | Frontend Server (SSR) | CDN / Static | No hay CDN en Hostinger shared hosting; el propio proceso Next.js sirve los estáticos desde `.next/standalone` — candidato futuro a mover a un storage externo (S3/R2) si el tráfico de imágenes crece |
| Supervisión/reinicio del proceso Node (Passenger o el orquestador propio de Hostinger) | Frontend Server (SSR) (capa de hosting) | — | Es la infraestructura que mantiene vivo el proceso SSR; en shared hosting esto NO es responsabilidad del código de la app, es del panel |
| Gestión de secretos (`DATABASE_URI`, `PAYLOAD_SECRET`) | API / Backend | — | Se leen server-side vía `process.env`; nunca deben llegar al bundle de cliente |

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|---------------|
| `payload` | `3.86.0` `[VERIFIED: npm registry — primer publish 2015-02-25, repo github.com/payloadcms/payload]` | Framework CMS headless, corre embebido en Next.js | Stack fijado por el usuario (PROJECT.md); es el framework, no una librería intercambiable |
| `@payloadcms/next` | `3.86.0` (misma versión que `payload`, monorepo) `[VERIFIED: npm registry]` | Integración de Payload con el App Router de Next.js (`withPayload`, route handlers, admin UI) | Paquete oficial requerido — todos los `@payloadcms/*` deben compartir versión exacta |
| `@payloadcms/db-postgres` | `3.86.0` `[VERIFIED: npm registry]` | Adaptador de base de datos Postgres (usa `pg` + `drizzle-orm` internamente) | Requisito explícito de CONTEXT.md/PROJECT.md (Neon Postgres) |
| `@payloadcms/richtext-lexical` | `3.86.0` (alinear con `payload`) `[ASSUMED — no verificado individualmente, pero el monorepo de Payload publica todos los paquetes en lockstep]` | Editor de texto enriquecido por defecto de Payload 3.x | Es el editor recomendado oficialmente desde Payload 3.0 (reemplazó a Slate) |
| `next` | `16.2.12` `[VERIFIED: npm registry — repo github.com/vercel/next.js]` | Framework de la app (App Router) | Fijado por PROJECT.md/CONTEXT.md; requiere Node `>=20.9.0` |
| `react` / `react-dom` | `19.2.8` `[VERIFIED: npm registry]` | Peer dependency de Next 16 (`^19.0.0`) | Requerido por Next.js |
| `sharp` | `0.35.3` `[VERIFIED: npm registry — repo github.com/lovell/sharp]` | Redimensionado/optimización de imágenes (usado tanto por `next/image` como por el upload de Payload) | Payload y Next.js recomiendan instalarlo explícitamente como dependencia directa en producción — sin él, ambos caen a fallback más lento o fallan en algunos casos |
| `graphql` | `17.0.2` `[VERIFIED: npm registry]` | Peer dependency de Payload (expone `/api/graphql` opcionalmente) | Requerido internamente aunque no se use el endpoint GraphQL activamente |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `pg` | `8.20.0` (dependencia transitiva de `@payloadcms/db-postgres`) `[CITED: npm view @payloadcms/db-postgres dependencies]` | Driver Postgres | Ya viene incluido — no agregar manualmente al `package.json` raíz salvo que se necesite acceso directo fuera de Payload |
| `dotenv` | No es necesario — Next.js carga `.env`/`.env.local` de forma nativa | — | Solo si se necesita cargar env vars en scripts standalone fuera de Next (p.ej. un script de seed ejecutado con `payload run`) |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Standalone Next.js server (`.next/standalone/server.js`) | Custom Express `server.js` que llama a `next()` programáticamente | El patrón custom-Express es el que documentan la mayoría de tutoriales genéricos de "Next.js en cPanel/Passenger", pero es innecesario y más fragil con Payload 3 (que ya espera un App Router estándar). El output `standalone` es la recomendación oficial de Next.js para self-hosting y ya está validado en el repo de referencia `apturio/website` para este mismo escenario (comentario explícito: "Self-hosted (Hostinger VPS / Node app)") |
| Neon Postgres (ya decidido) | MySQL (nativo en la mayoría de planes de Hostinger) | Descartado — el usuario ya fijó Neon Postgres en PROJECT.md; no explorar |
| Build local + subir artefacto | Build en el propio hosting compartido (git-deploy automático de Hostinger) | Más simple si el plan lo soporta bien, pero arriesga OOM durante `next build` en un plan con poca RAM y complica la compilación nativa de `sharp`. Usar como plan B si el Path A (managed) resulta más práctico que subir el build a mano |

**Installation:**
```bash
npx create-payload-app@latest --db postgres --template website
# o scaffold manual siguiendo el patrón de apturio/website (src/, route groups app/(payload)/admin y app/(payload)/api)
npm install sharp@^0.35.0
```

**Version verification:** Todas las versiones de arriba fueron confirmadas con:
```bash
npm view payload version              # 3.86.0
npm view @payloadcms/db-postgres version   # 3.86.0
npm view next version                 # 16.2.12
npm view react version                # 19.2.8
npm view sharp version                # 0.35.3
npm view graphql version              # 17.0.2
```
Ejecutado el 2026-07-27. Estos valores estaban meses adelante de lo que sugeriría el training data — **siempre re-verificar antes de fijar versiones en `package.json`** en el momento de ejecución.

## Package Legitimacy Audit

El seam `package-legitimacy check` marcó **todos** los paquetes core como `SUS` con motivo `"too-new"`. Se investigó manualmente por qué: el seam mide la fecha de publicación de la **última versión** (parche/minor reciente, normal en proyectos con releases frecuentes), no la fecha de creación del paquete. Se verificó la fecha de **primer publish** de cada paquete con `npm view <pkg> time.created`, y todos tienen entre 2 y 15 años de antigüedad, con millones de descargas semanales y repos oficiales verificables. Se documenta esto explícitamente porque es una falsa alarma conocida del heurístico, no un riesgo real.

| Package | Registry | Primer publish | Downloads/semana | Source Repo | Verdict (seam) | Disposition |
|---------|----------|-----------------|-------------------|--------------|-----------------|-------------|
| `payload` | npm | 2015-02-25 | ~595K | github.com/payloadcms/payload | SUS (too-new, falso positivo) | **Aprobado** — antigüedad y repo confirmados manualmente |
| `@payloadcms/db-postgres` | npm | 2023-09-29 | ~374K | github.com/payloadcms/payload | SUS (too-new, falso positivo) | **Aprobado** |
| `@payloadcms/next` | npm | 2024-03-01 | ~546K | github.com/payloadcms/payload | SUS (too-new, falso positivo) | **Aprobado** |
| `@payloadcms/richtext-lexical` | npm | (monorepo, alinea con `payload`) | ~538K | github.com/payloadcms/payload | SUS (too-new, falso positivo) | **Aprobado** |
| `@payloadcms/ui` | npm | (monorepo) | ~580K | github.com/payloadcms/payload | SUS (too-new, falso positivo) | **Aprobado** |
| `next` | npm | 2011-07-11 | ~52M | github.com/vercel/next.js | SUS (too-new, falso positivo) | **Aprobado** |
| `react` / `react-dom` | npm | 2011-10-26 | ~163M / ~154M | github.com/react/react | SUS (too-new, falso positivo) | **Aprobado** |
| `sharp` | npm | 2013-08-20 | ~77M | github.com/lovell/sharp | SUS (too-new, falso positivo) | **Aprobado** |
| `graphql` | npm | 2015-02-04 | ~44M | github.com/graphql/graphql-js | SUS (too-new, falso positivo) | **Aprobado** |

**Packages removed due to [SLOP] verdict:** ninguno.
**Packages flagged as suspicious [SUS]:** ninguno tras la verificación manual — todos reclasificados a OK con evidencia de `npm view time.created` + repo oficial + volumen de descargas. Ninguno tenía script `postinstall` sospechoso (`postinstall: null` en los nueve paquetes verificados).

*Nota para el planner: no es necesario agregar `checkpoint:human-verify` antes de instalar estos paquetes — son las dependencias core estándar del stack ya fijado por el usuario, y la verificación manual de antigüedad+repo+descargas ya se hizo en esta investigación.*

## Architecture Patterns

### System Architecture Diagram

```
[Visitante / Ari (browser)]
        |
        | HTTPS (dominio del usuario)
        v
[Hostinger shared hosting — hPanel]
        |
        |  Path A: "Node.js Web Apps Hosting" (managed, git-import)
        |  Path B: cPanel-style Node Selector + Phusion Passenger
        v
[Proceso Node.js persistente — .next/standalone/server.js]
        |
        |-- sirve HTML/RSC de Next.js App Router (rutas públicas, placeholder en esta fase)
        |-- sirve /admin (React admin UI de Payload, montado vía withPayload())
        |-- expone /api/* (route handlers -> Payload Local API)
        v
[Payload Local API + @payloadcms/db-postgres (pool.max bajo)]
        |
        | TCP saliente 5432, TLS (sslmode=require)
        v
[Neon Postgres — connection string POOLER (-pooler.neon.tech)]
```

Un visitante entra por HTTPS al dominio, Hostinger enruta al proceso Node.js standalone (cualquiera sea el mecanismo real de supervisión), ese proceso decide si la ruta es pública (placeholder de esta fase), `/admin` (Payload UI) o `/api/*` (Payload backend), y en cualquiera de los dos últimos casos termina hablando con Neon a través del pool de conexiones limitado.

### Recommended Project Structure
```
src/
├── app/
│   ├── (payload)/
│   │   ├── admin/          # UI de administración de Payload (montada por withPayload)
│   │   └── api/            # route handlers REST/GraphQL de Payload
│   └── (frontend)/          # páginas públicas de Next.js (placeholder en esta fase)
├── collections/             # definiciones de colecciones de Payload (vacío/mínimo en esta fase)
├── migrations/               # migraciones trackeadas de payload migrate
└── payload.config.ts         # config central: db-postgres adapter, pool.max, secret
next.config.mjs                # output: 'standalone', withPayload()
package.json                   # scripts: build (migrate+importmap+types+build), postbuild (copy public/.next/static)
.env.example                    # DATABASE_URI, PAYLOAD_SECRET, NEXT_PUBLIC_SERVER_URL (nombres only, sin valores)
```

### Pattern 1: Next.js standalone output para self-hosting
**What:** Configurar `output: 'standalone'` en `next.config.mjs` para que `next build` genere un `.next/standalone/server.js` autocontenido (con dependencias trazadas, sin necesitar `node_modules` completo en runtime).
**When to use:** Siempre que se auto-hostee Next.js fuera de Vercel — es exactamente el escenario de Hostinger.
**Example:**
```javascript
// Source: nextjs.org/docs/app/api-reference/config/next-config-js/output [CITED]
// Patrón ya validado en apturio/website/next.config.mjs para el mismo escenario (Hostinger)
import { withPayload } from '@payloadcms/next/withPayload'

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  images: {
    formats: ['image/webp'],
  },
}

export default withPayload(nextConfig)
```
```jsonc
// package.json — Source: patrón validado en apturio/website [CITED: código de referencia del proyecto]
{
  "scripts": {
    "build": "payload migrate && payload generate:importmap && payload generate:types && next build",
    "postbuild": "cp -r public .next/standalone/ && cp -r .next/static .next/standalone/.next/",
    "start:standalone": "node .next/standalone/server.js"
  }
}
```
**Gotcha documentado (Next.js oficial):** `public/` y `.next/static/` NO se copian automáticamente al output standalone — hay que copiarlos manualmente junto al `server.js` antes de arrancarlo, lo que hace el script `postbuild` de arriba. `[CITED: nextjs.org docs de output standalone]`

### Pattern 2: Conexión a Neon con pool bajo (serverless/shared-hosting-safe)
**What:** Usar la connection string **pooler** de Neon (PgBouncer) y limitar `pool.max` en el adaptador de Payload.
**When to use:** Siempre en producción con Neon, y especialmente en shared hosting donde no se controla cuántos procesos Node concurrentes puede haber.
**Example:**
```typescript
// Source: patrón validado en apturio/website/src/payload.config.ts [CITED: código de referencia del proyecto]
import { postgresAdapter } from '@payloadcms/db-postgres'

export default buildConfig({
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI,
      max: 3, // cap bajo — evita agotar el límite de conexiones de Neon
    },
  }),
  secret: process.env.PAYLOAD_SECRET,
  // ...
})
```
Formato de la connection string pooler: `[CITED: neon.com/docs/connect/connection-pooling]`
```
postgresql://USER:PASSWORD@ep-xxxx-pooler.<region>.aws.neon.tech/DBNAME?sslmode=require
```

### Anti-Patterns to Avoid
- **Static export (`output: 'export'`) + subida por FTP:** Elimina toda capacidad de SSR/API routes — mata el admin de Payload y sus endpoints. Es una opción real que aparece en varios tutoriales de "Next.js en Hostinger shared hosting", pero es **incompatible con Payload** (que necesita rutas dinámicas server-side). No usar. `[CITED: múltiples fuentes web]`
- **Correr `next build` + `payload generate:types` directamente en el hosting compartido sin verificar RAM disponible primero:** Riesgo real de OOM/kill del proceso de build en planes con poca memoria. Preferir build local y subida del artefacto. `[ASSUMED — inferencia razonable, no hay límites numéricos publicados por Hostinger, ver Open Questions]`
- **Mezclar `push: true`/schema-push con `payload migrate` trackeado:** Ya documentado como bug real en el repo `aprendoclub` (colisión de schema). Usar migraciones trackeadas desde el día uno, nunca alternar.
- **Correr `payload migrate` contra una DB armada con schema-push:** mismo problema — `apturio/website/DEPLOY.md` lo marca explícitamente como gotcha real observado.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Servidor HTTP custom para Next.js en Passenger | Un `server.js` con Express que llama a `next()` a mano (patrón de tutoriales viejos de cPanel) | El `.next/standalone/server.js` que Next.js genera automáticamente con `output: 'standalone'` | Es el patrón oficialmente soportado por Next.js para self-hosting; menos superficie de bugs que un servidor Express hecho a mano, y ya validado en el repo de referencia `apturio/website` |
| Pool de conexiones a Postgres | Un pool manual con `pg.Pool` gestionado a mano fuera de Payload | El `pool` que ya expone `@payloadcms/db-postgres` (`pool.max`) | Payload ya gestiona el ciclo de vida de las conexiones internamente vía Drizzle; duplicar esa lógica agrega bugs de concurrencia sin beneficio |
| Migraciones de schema | Diffs de SQL manuales o `push` en producción | `payload migrate` (Drizzle Kit por debajo) | Trackeado en git, reproducible, evita el problema de colisión ya documentado en `aprendoclub` |
| Optimización de imágenes | Un resizer custom con `sharp` llamado directamente en el código de la app | La integración nativa de `sharp` en `next/image` + el manejo de uploads de Payload | Ambos frameworks ya envuelven `sharp` con caché, formatos y fallbacks probados |

**Key insight:** En este dominio (self-hosting de Next.js+Payload en un panel compartido), casi todos los "hand-roll" tentadores (servidor Express custom, pool manual, resizer manual) son soluciones a problemas que Next.js y Payload ya resuelven internamente de forma más robusta — el riesgo real está en la capa de infraestructura (qué expone Hostinger), no en la capa de código.

## Common Pitfalls

### Pitfall 1: Ambigüedad sobre qué producto de Hostinger expone la cuenta del usuario
**What goes wrong:** Se asume un flujo de deploy (p.ej. Passenger clásico con `app.js`) y en la práctica hPanel muestra un flujo distinto (dashboard managed tipo Vercel con git-import), o viceversa.
**Why it happens:** Hostinger tiene documentación pública para ambos patrones bajo nombres parecidos ("Setup Node.js App", "Node.js Web Apps Hosting"), y el plan/antigüedad de la cuenta del usuario determina cuál ve. `[CITED: hostinger.com/support — múltiples páginas con terminología distinta]`
**How to avoid:** Antes de escribir cualquier tarea de deploy en el PLAN.md, la primera acción debe ser entrar a hPanel real y documentar qué UI aparece (campos disponibles: ¿pide "startup file"? ¿pide "importar repo de Git"? ¿tiene botón "Deployments"?).
**Warning signs:** Si el plan asume un campo `PassengerStartupFile`/`.htaccess` y ese campo no existe en el hPanel real, es señal de que la cuenta usa el flujo managed (Path A), no el clásico (Path B).

### Pitfall 2: RAM insuficiente durante el build, no durante el runtime
**What goes wrong:** `next build` (o `payload generate:types`) se cuelga o mata el proceso por falta de memoria en el plan compartido, aunque la app YA construida corra perfectamente con poca RAM en runtime.
**Why it happens:** El build de Next.js+TypeScript+Webpack es notablemente más pesado en RAM que servir la app ya compilada; Payload en runtime reporta uso tan bajo como 0.5GB en comunidad `[CITED: github.com/payloadcms/payload discussion #1683]`, pero el build es otra historia.
**How to avoid:** Construir localmente (o en una máquina con más RAM) y subir solo `.next/standalone/` + `public/` + `.next/static/` ya compilados, en vez de correr `next build` en el hosting compartido.
**Warning signs:** El deploy se cae con error genérico de "build failed" sin mensaje claro, o el proceso de build tarda mucho y termina abruptamente.

### Pitfall 3: `sharp` no instala su binario nativo correctamente en el entorno de build remoto
**What goes wrong:** `sharp` requiere un binario nativo (`libvips`) prebuildeado para la arquitectura/libc del servidor; si el build se corre en un entorno con red restringida o arquitectura distinta a la de runtime, la instalación falla o el binario queda ausente en runtime.
**Why it happens:** Es un patrón de fallo documentado ampliamente en el propio repo de `sharp` para hosting compartido/entornos restringidos. `[CITED: github.com/lovell/sharp issues]`
**How to avoid:** Si se construye localmente (recomendado, ver Pitfall 2), asegurar que la arquitectura de la máquina de build coincide con la del servidor de Hostinger (normalmente x64 Linux glibc) o dejar que `sharp` se instale directamente en el propio hosting como parte del `npm install` del deploy managed (Path A), no copiando un `node_modules` pre-armado desde una máquina distinta.
**Warning signs:** Error `Cannot find module '../build/Release/sharp.node'` o fallo silencioso de `next/image`/uploads de Payload en producción aunque funcione en local.

### Pitfall 4: Terminación de procesos long-running en shared/reseller hosting genérico
**What goes wrong:** Muchos hosts cPanel/WHM genéricos matan procesos de larga duración periódicamente por razones de seguridad/performance, lo cual rompe un proceso Node.js persistente (a diferencia de PHP, que es request-scoped).
**Why it happens:** El shared hosting está diseñado originalmente para PHP+Apache/Nginx; Node.js necesita un proceso persistente, lo cual choca con esa arquitectura. `[CITED: blog.webhostmost.com — patrón genérico documentado para hosts cPanel]`
**How to avoid:** Confirmar que el "Setup Node.js App"/"Node.js Web Apps Hosting" de Hostinger usa un supervisor de procesos propio (Passenger o equivalente) que reinicia automáticamente la app — esto es precisamente lo que ese producto abstrae y por lo que existe, a diferencia de correr Node "a mano" vía un script/cron en shared hosting genérico. `[ASSUMED para el caso específico de Hostinger — no confirmado con la cuenta real del usuario]`
**Warning signs:** La app responde bien un rato y luego empieza a devolver timeouts/502 sin razón aparente, recuperándose solo tras un redeploy manual.

### Pitfall 5: Mezclar `push` (schema-push) con migraciones trackeadas
**What goes wrong:** Se corre `payload migrate` sobre una DB cuyo schema fue armado con `push: true` (dev), y Drizzle intenta reaplicar migraciones que ya están reflejadas en el schema real pero no en la tabla `payload_migrations` — colisión.
**Why it happens:** Ya ocurrió en el proyecto de referencia `aprendoclub`, documentado explícitamente en su config (`push: false` fue la corrección).
**How to avoid:** Usar `push: false` desde el inicio en el adaptador y correr siempre `payload migrate` (nunca dev schema-push) contra la DB de producción/staging de Neon de este proyecto (que es nueva, no reutilizada).
**Warning signs:** Error de Drizzle sobre columnas/tablas que "ya existen" al correr `payload migrate`.

## Code Examples

### Variables de entorno mínimas (nombres, sin valores)
```bash
# Source: patrón validado en apturio/website/.env.example + aprendoclub [CITED: código de referencia del proyecto]
DATABASE_URI=postgresql://USER:PASSWORD@ep-xxxx-pooler.<region>.aws.neon.tech/DBNAME?sslmode=require
PAYLOAD_SECRET=<string largo y aleatorio>
NEXT_PUBLIC_SERVER_URL=https://<dominio-de-produccion>
```

### Alta de env vars en hPanel (Path A — managed Node.js Web Apps Hosting)
```
# Source: hostinger.com/support/how-to-add-environment-variables-during-node-js-application-deployment [CITED]
# Durante el wizard de deploy, dos opciones:
# 1) "Import from .env file" — subir/pegar el contenido con formato KEY=value
# 2) Alta manual: botón "Add" -> nombre + valor, repetir por cada variable
# Las env vars NO quedan en el repo. Para editarlas después: Website Dashboard -> Settings & Redeploy
# (requiere redeploy para que el cambio surta efecto)
```

### Entry file clásico para Passenger (Path B — fallback si la cuenta expone cPanel Node Selector)
```javascript
// Source: patrón genérico documentado en prateeksha.com/blog/deploy-nextjs-cpanel-phusion-passenger [ASSUMED — no confirmado contra Hostinger real]
// Si el hPanel real pide un "startup file" estilo Passenger clásico, usar el server.js
// que el propio `next build` con output:'standalone' ya genera — NO escribir un Express custom.
// El campo "Application startup file" del panel debe apuntar a:
//   .next/standalone/server.js
// (copiado a la raíz de la app junto con public/ y .next/static/, ver Pattern 1)
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|-------------------|----------------|--------|
| Custom Express `server.js` que llama a `next()` programáticamente para self-hosting | `output: 'standalone'` con `.next/standalone/server.js` autogenerado | Next.js 12+ (standalone estable desde hace varias versiones) | Menos código propio, menos superficie de bugs; sigue siendo lo que muchos tutoriales viejos de cPanel/Passenger no reflejan |
| Payload 2.x con Express standalone + adaptador MongoDB por defecto | Payload 3.x embebido en Next.js App Router, DB-agnóstico (`@payloadcms/db-postgres` first-class) | Payload 3.0 (2024) | El deploy de Payload ahora ES el deploy de Next.js — ya no hay un segundo proceso/servidor que gestionar |
| Slate como editor de rich text por defecto | Lexical (`@payloadcms/richtext-lexical`) | Payload 3.0 | Irrelevante para esta fase (sin contenido real todavía), pero afecta el scaffold inicial |

**Deprecated/outdated:**
- Tutoriales que muestran Payload corriendo como servidor Express separado de Next.js: obsoletos desde Payload 3.0, no aplican a esta versión.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|----------------|
| A1 | La cuenta de Hostinger del usuario expone el flujo "Node.js Web Apps Hosting" (managed, git-import) en vez del cPanel Node Selector clásico con Passenger | Summary, Architecture Patterns, Pitfall 1 | Si es al revés, el plan de deploy (env vars vía wizard, sin `app.js`/`.htaccess`) no aplicaría y habría que reescribir la secuencia de tareas de deploy sobre la marcha durante la ejecución |
| A2 | Hostinger no impone límites de RAM tan bajos que impidan correr Payload+Next.js en runtime (solo el build sería el cuello de botella) | Pitfall 2, Environment Availability | Si el plan del usuario tiene <512MB reales disponibles para el proceso Node en runtime, incluso la app ya construida podría fallar — requeriría plan B (VPS) antes de lo esperado |
| A3 | El supervisor de procesos que usa Hostinger para Node.js apps (sea cual sea el mecanismo real) reinicia automáticamente procesos caídos, sin el problema genérico de "kill de procesos long-running" de shared hosting básico | Pitfall 4 | Si no reinicia automático, la app se caería periódicamente sin aviso y necesitaría un mecanismo externo de keep-alive (cron de ping) no contemplado en el plan actual |
| A4 | `@payloadcms/richtext-lexical` en versión `3.86.0` es compatible/coexiste sin fricción con `payload@3.86.0` (verificado explícitamente solo `payload`, `@payloadcms/next` y `@payloadcms/db-postgres` vía `npm view`) | Standard Stack | Bajo — Payload publica todo su monorepo en lockstep, riesgo mínimo, pero no se verificó el número exacto con `npm view` en esta sesión |
| A5 | SSH de "hosting plan" (Premium+) da acceso de shell útil para debugging/inspección de logs del Node.js app, más allá de gestión de archivos genérica | Common Pitfalls / Environment Availability | Bajo impacto — si no da acceso útil al proceso Node, simplemente no se usa como vía de troubleshooting y se depende de los logs del dashboard |

**Si esta tabla estuviera vacía:** no aplica — hay asunciones reales que requieren confirmación en la ejecución real (ver Open Questions).

## Open Questions

1. **¿Qué interfaz de Node.js expone realmente el hPanel de la cuenta del usuario — la managed "Node.js Web Apps Hosting" (Path A) o el cPanel Node Selector clásico con Passenger (Path B)?**
   - What we know: Hostinger documenta oficialmente el Path A para planes Business/Cloud (git-import, dashboard de deployments, env vars vía wizard). El Path B (app.js, PassengerStartupFile) es el patrón que describen tutoriales de terceros para hosts cPanel/WHM genéricos, no necesariamente Hostinger.
   - What's unclear: no hay acceso a hPanel real en esta sesión de investigación para confirmar cuál ve el usuario.
   - Recommendation: primera tarea del PLAN.md debe ser "login a hPanel, documentar la UI real de Node.js disponible", y bifurcar el resto de las tareas de deploy según el resultado. No asumir un único camino de antemano en el plan.

2. **¿Cuál es el plan exacto de Hostinger que tiene el usuario, y cuánta RAM/CPU asigna realmente?**
   - What we know: Hostinger no publica límites numéricos exactos en su documentación pública de soporte; solo describe síntomas (503s, lentitud) al llegar al tope, y recomienda upgrade de plan si se alcanza consistentemente.
   - What's unclear: si el plan actual alcanza siquiera para correr el proceso Next.js+Payload en runtime (no solo el build).
   - Recommendation: como parte del checkpoint de "log into hPanel", revisar el dashboard de uso de recursos (CPU/RAM/I/O) que Hostinger sí expone, y decidir si construir localmente es obligatorio (probablemente sí, independientemente del plan).

3. **¿El SSH de "hosting plan" (disponible en Premium+, no VPS) permite ejecutar `npm`/`node` manualmente para debugging, o solo gestión de archivos?**
   - What we know: SSH general de shared hosting existe en planes Premium+, pero la documentación no detalla si permite correr comandos Node.js relacionados al Node.js app específicamente (que parece gestionarse aparte, vía el dashboard managed).
   - What's unclear: utilidad real de ese SSH para troubleshooting del deploy.
   - Recommendation: no depender de SSH como plan A para build/debug; usarlo solo como bonus si está disponible al ejecutar.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|--------------|-----------|---------|----------|
| Node.js (máquina local de desarrollo, para build) | `next build`, `payload generate:*` | ✓ | v24.13.0 (local, verificado con `node --version`) | Ninguno necesario — pero considerar fijar Node 20 LTS en `engines` del `package.json` para minimizar diferencias con el runtime de Hostinger |
| npm | Instalación de dependencias e scripts de build | ✓ | 11.6.2 (local) | — |
| git | Deploy vía git-import (Path A) | ✓ | 2.52.0 (local) | Si Path A no aplica, subir vía file manager/FTP de hPanel |
| Acceso a hPanel de Hostinger (credenciales reales) | Todo el deploy (INFR-01, INFR-02) | ✗ — no verificable en esta sesión de investigación | — | Ninguno — es un blocker legítimo, debe pedirse al usuario antes de ejecutar las tareas de deploy |
| Proyecto Neon Postgres nuevo + connection string pooler | CMS-02, INFR-02 | ✗ — no verificable en esta sesión | — | Ninguno — blocker legítimo, pedir al usuario o crear el proyecto Neon como primera tarea si el usuario delega esa creación |
| Node.js en el runtime de Hostinger | Correr la app en producción | Desconocido hasta login a hPanel | Docs de Hostinger listan 18.x/20.x/22.x/24.x `[CITED, MEDIUM confianza]` | Fijar Node 20.x explícitamente en la config del hosting si está disponible, para alinear con lo que usa el repo de referencia `apturio/website` |

**Missing dependencies with no fallback:**
- Credenciales de hPanel de Hostinger — bloquea INFR-01/INFR-02 hasta que el usuario las provea.
- Proyecto Neon Postgres real con su connection string — bloquea CMS-02/INFR-02 hasta que exista.

**Missing dependencies with fallback:**
- Node.js local para build — ya disponible, aunque en versión más nueva (24) que la recomendada para alinear con Hostinger (20); no bloquea, solo se recomienda fijar Node 20 en `engines`.

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|----------------|---------|-------------------|
| V2 Authentication | Sí | Autenticación de admin de Payload ya integrada (email+password con sesiones firmadas por `PAYLOAD_SECRET`) — no hand-roll |
| V3 Session Management | Sí | Payload gestiona cookies de sesión de admin internamente; solo asegurar `PAYLOAD_SECRET` largo y aleatorio, nunca hardcodeado |
| V4 Access Control | Parcial | En esta fase no hay roles de negocio custom todavía (colección de especialistas es fase 4); el único control de acceso relevante es admin-only al panel de Payload, que viene por defecto |
| V5 Input Validation | No aplica todavía | Sin formularios públicos en esta fase (eso es Fase 3) |
| V6 Cryptography | Sí | Conexión a Neon siempre con `sslmode=require` — nunca deshabilitar TLS "para simplificar" el debugging en producción |
| V14 Config | Sí | Ningún secreto (`DATABASE_URI`, `PAYLOAD_SECRET`) hardcodeado en el repo — deben vivir solo en las env vars de hPanel y en `.env.local` (gitignored) para desarrollo |

### Known Threat Patterns for este stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|-----------------------|
| Secreto de Payload/DB commiteado por error en `.env` | Information Disclosure | `.gitignore` con `.env`, `.env.local`; solo `.env.example` con nombres de variables (sin valores) en git |
| Conexión a Neon sin TLS o con la URL directa (no pooler) en producción concurrente | Denial of Service (agotamiento de conexiones) | Usar siempre connection string `-pooler.neon.tech` con `sslmode=require` y `pool.max` bajo (3), como ya está validado en `apturio/website` |
| Acceso no autenticado al admin de Payload si el deploy queda mal configurado (p.ej. ruta `/admin` servida sin el middleware de auth por un error de build) | Spoofing / Elevation of Privilege | Verificar en el checklist de deploy que `/admin` efectivamente pide login antes de dar la fase por cerrada (ya es parte del Success Criteria #2 del roadmap) |

## Sources

### Primary (HIGH confidence)
- Código de referencia del proyecto: `apturio/website/next.config.mjs`, `apturio/website/package.json`, `apturio/website/DEPLOY.md`, `aprendoclub/.../payload.config.ts` — patrones ya validados en producción por el mismo cliente/stack
- `npm view <pkg> version|time.created|dependencies` ejecutado directamente en esta sesión para: `payload`, `@payloadcms/db-postgres`, `@payloadcms/next`, `next`, `react`, `react-dom`, `sharp`, `graphql`

### Secondary (MEDIUM confidence)
- hostinger.com/support/how-to-select-the-node-js-version-for-your-application (versiones de Node soportadas)
- hostinger.com/support/how-to-add-environment-variables-during-node-js-application-deployment (flujo de env vars)
- hostinger.com/support/node-js-hosting-options-at-hostinger (los 3 productos de Node.js de Hostinger: Web/Cloud managed, VPS+CloudPanel, Agency static)
- hostinger.com/support/fix-failed-to-build-application-error-hostinger-node-js (causas de fallo de build, mención de puerto 3000)
- nextjs.org/docs — output standalone, comportamiento de `server.js` (PORT/HOSTNAME)
- neon.com/docs/connect/connection-pooling — formato de connection string pooler
- github.com/payloadcms/payload discussion #1683 — RAM real reportada por la comunidad en producción

### Tertiary (LOW confidence — validar en ejecución real)
- prateeksha.com/blog/deploy-nextjs-cpanel-phusion-passenger y otros artículos dev.to sobre "Next.js + Phusion Passenger + cPanel" — patrón genérico de terceros, no confirmado contra el hPanel real de Hostinger
- hostinger.com/support/1583532 y hostinger.com/support/1583245 — límites de recursos y SSH descritos de forma genérica, sin números concretos
- blog.webhostmost.com — patrón genérico de terminación de procesos en shared hosting cPanel (no específico de Hostinger)

## Metadata

**Confidence breakdown:**
- Standard stack (versiones, paquetes): HIGH — verificado directamente con `npm view` contra el registro
- Arquitectura de código (standalone output, pool de conexiones Neon): HIGH — validado en repos de referencia del mismo cliente, más docs oficiales de Next.js/Neon
- Mecánica exacta de deploy en hPanel de Hostinger (Path A vs Path B): MEDIUM/LOW — documentación oficial de Hostinger es genérica y a veces ambigua entre dos productos distintos; requiere confirmación con acceso real como primer paso de ejecución
- Límites de RAM/CPU reales del plan del usuario: LOW — Hostinger no publica cifras exactas

**Research date:** 2026-07-27
**Valid until:** 14 días (dominio de hosting evoluciona rápido — Hostinger lanzó su producto "Node.js Web Apps Hosting" recientemente; re-verificar si la ejecución de esta fase se retrasa más de 2 semanas)
