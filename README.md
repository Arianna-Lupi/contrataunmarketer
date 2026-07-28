# ContrataUnMarketer

Marketplace/matching que conecta empresas con especialistas de marketing, desarrollo y automatización con IA validados en LATAM. Construido con Payload CMS 3.x embebido en Next.js 16 (App Router), Neon Postgres como base de datos, y Hostinger shared hosting como destino de deploy.

## Stack

- **Framework**: Next.js 16 (App Router) + Payload CMS 3.86.0 (montado dentro del propio proceso Next.js vía `@payloadcms/next`, no como servidor separado)
- **Base de datos**: Neon Postgres vía `@payloadcms/db-postgres`, usando siempre la connection string **pooler** en cualquier entorno compartido (`pool.max: 3`)
- **Migraciones**: trackeadas con `payload migrate` (Drizzle Kit por debajo) — nunca schema-push en este proyecto
- **Hosting**: Hostinger shared hosting, vía hPanel (ver `DEPLOY.md`)

## Setup local

### 1. Clonar y entrar al proyecto

```bash
git clone <repo-url>
cd contrataunmarketer
```

### 2. Configurar variables de entorno

```bash
cp .env.example .env.local
```

Completar en `.env.local`:

- `DATABASE_URI`: connection string **pooler** de tu proyecto Neon. En Neon Console → tu proyecto → Connection Details → activá el toggle "Pooled connection" → copiá la connection string completa (el host termina en `-pooler.<region>.aws.neon.tech`, incluye `sslmode=require`).
- `PAYLOAD_SECRET`: generalo localmente, nunca lo copies de ningún dashboard:
  ```bash
  openssl rand -base64 32
  ```
- `NEXT_PUBLIC_SERVER_URL`: `http://localhost:3000` para desarrollo local.

### 3. Instalar dependencias

```bash
npm install
```

Nota de versión de Node: el proyecto fija `engines.node >= 20.9.0` en `package.json` para alinear con el runtime de Hostinger. Si usás `nvm`:

```bash
nvm install 20.20.0
nvm use 20.20.0
```

### 4. Correr la primera migración contra Neon

```bash
npm run migrate
```

Esto crea la tabla `payload_migrations` en tu instancia Neon y aplica el schema inicial (colección `users`). Si ves un error de columnas/tablas "ya existentes", es señal de que la DB fue armada con schema-push en vez de migraciones trackeadas — no debería pasar en un proyecto Neon nuevo.

### 5. Levantar el servidor de desarrollo

```bash
npm run dev
```

- `http://localhost:3000/` — placeholder público (contenido real de la landing en Fase 2).
- `http://localhost:3000/admin` — admin de Payload.

### 6. Crear el primer usuario admin

Payload permite crear el primer usuario de la colección `users` sin autenticación **solo mientras esa colección está vacía** (comportamiento estándar de bootstrap). Dos formas:

**Opción A — vía navegador:** entrar a `http://localhost:3000/admin`, Payload va a mostrar el formulario de creación del primer usuario directamente.

**Opción B — vía API REST** (útil para scripting/CI):

```bash
curl -X POST http://localhost:3000/api/users \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@contrataunmarketer.local","password":"<password-fuerte>"}'
```

Confirmar el login:

```bash
curl -X POST http://localhost:3000/api/users/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@contrataunmarketer.local","password":"<password-fuerte>"}'
```

Una respuesta con `token` confirma que el usuario persiste realmente en Neon.

## Scripts

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo (`next dev`) |
| `npm run build` | `payload migrate && payload generate:importmap && payload generate:types && next build` — requiere `DATABASE_URI` real |
| `npm run postbuild` | Copia `public/` y `.next/static/` dentro de `.next/standalone/` (corre automáticamente después de `build`) |
| `npm run migrate` | Aplica migraciones trackeadas de Payload contra la DB configurada en `DATABASE_URI` |
| `npm run migrate:create` | Genera un nuevo archivo de migración a partir de cambios en las colecciones |
| `npm run start` | `next start` (modo no-standalone, para pruebas locales del build) |
| `npm run start:standalone` | `node .next/standalone/server.js` — el artefacto que se sube a Hostinger |

## Deploy a producción

Ver `DEPLOY.md` para el runbook completo de Hostinger (dos caminos posibles según qué expone tu hPanel).

## Estructura del proyecto

```
src/
├── app/
│   ├── (payload)/
│   │   ├── admin/          # UI de administración de Payload
│   │   └── api/            # route handlers REST de Payload
│   └── (frontend)/          # páginas públicas de Next.js
├── collections/             # definiciones de colecciones de Payload
├── migrations/               # migraciones trackeadas de payload migrate
└── payload.config.ts         # config central: db-postgres adapter, pool.max, secret
```
