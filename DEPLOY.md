# DEPLOY.md — Runbook de deploy a Hostinger

Este runbook cubre el deploy de la app Next.js + Payload CMS (embebida en el mismo proceso) a Hostinger shared hosting. Payload 3.x no corre como servidor separado: "desplegar Payload" es, en la práctica, "desplegar Next.js".

Hostinger tiene **dos productos distintos** que responden al nombre genérico "Node.js app" en hPanel, y no se puede saber con certeza cuál expone la cuenta sin acceso real. Por eso el primer paso siempre es identificar cuál aplica.

---

## Paso 0 — Identificar qué interfaz de Node.js expone hPanel

1. Loguearse al hPanel real de Hostinger de la cuenta del proyecto.
2. Ir a Websites → Manage → buscar la sección de Node.js (el nombre exacto de la sección varía según el plan; puede aparecer como "Node.js", "Avanzado", o dentro de "Setup Node.js App").
3. Determinar cuál de las dos interfaces aparece:
   - **Aparece "Node.js Web Apps Hosting"** con un dashboard de "Deployments", opción de importar desde Git o subir un ZIP → es **Path A** (managed).
   - **Aparece el selector clásico de cPanel** con un campo "Application startup file" / mención a Passenger → es **Path B** (cPanel Node Selector + Passenger clásico).
4. Documentar cuál de los dos apareció (esto resuelve la Assumption A1 / Open Question 1 de `01-RESEARCH.md`) — anotarlo en el SUMMARY del plan de deploy la primera vez que se ejecute este runbook, para que las próximas iteraciones no tengan que re-descubrirlo.

No asumir de antemano cuál camino aplica — seguir solo la sección correspondiente una vez confirmado.

---

## Path A — Node.js Web Apps Hosting (managed)

1. Crear la app Node.js desde hPanel (botón de "Crear aplicación" / "New Node.js App").
2. Seleccionar la versión de Node **20.x** si está disponible en el selector (alineado con `engines.node >= 20.9.0` de `package.json`).
3. Importar el proyecto:
   - Si el wizard soporta importar desde Git, apuntar al repo y a la rama de producción.
   - Si no, subir un ZIP del build ya generado localmente (ver Plan 02 Task 1 — el artefacto `.next/standalone/` con `public/` y `.next/static/` ya copiados adentro).
4. Dar de alta las variables de entorno de producción, usando el wizard de deploy:
   - Opción "Import from .env file" (pegar/subir el contenido con formato `KEY=value`), o
   - Alta manual campo por campo (botón "Add" → nombre + valor, repetir por cada variable).
   - Variables requeridas: `DATABASE_URI` (la misma connection string pooler de Neon usada en desarrollo), `PAYLOAD_SECRET` (el mismo valor generado en Plan 01 Task 1 — **reutilizar el valor exacto**, no generar uno nuevo, o los tokens de sesión ya emitidos dejarían de validar), `NEXT_PUBLIC_SERVER_URL` (el dominio/subdominio real que asigne Hostinger).
5. Lanzar el deploy / redeploy desde el dashboard.
6. Para editar env vars después del primer deploy: Website Dashboard → "Settings and redeploy" (requiere redeploy para que el cambio surta efecto).

---

## Path B — cPanel Node Selector + Passenger clásico

1. Crear la app Node.js desde el selector clásico de cPanel.
2. Fijar la versión de Node **20.x**.
3. Subir el contenido de `.next/standalone/` (generado localmente en Plan 02 Task 1, ya incluye `public/` y `.next/static/` copiados por el script `postbuild`) a la raíz de la app.
4. Configurar el campo **"Application startup file"** apuntando a `server.js` — el que genera `next build` con `output: 'standalone'`. **Nunca escribir un `server.js`/Express custom a mano** (ver "Don't Hand-Roll" en `01-RESEARCH.md`): el standalone output de Next.js ya resuelve esto de forma oficial y más robusta.
5. Dar de alta las mismas variables de entorno (`DATABASE_URI`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL`) vía la UI de variables de entorno de cPanel.
6. Reiniciar/restart la app desde el panel.

---

## Gotchas verificados en investigación

Citando `01-RESEARCH.md`:

- **Nunca usar `output: 'export'`** en `next.config.mjs` — elimina toda capacidad de SSR/API routes, mata el admin de Payload y sus endpoints. Es una opción que aparece en varios tutoriales genéricos de "Next.js en Hostinger", pero es incompatible con este stack.
- **Construir siempre localmente**, nunca correr `next build`/`payload generate:types` directamente en el hosting compartido — riesgo real de OOM/kill del proceso de build en planes con poca RAM (Pitfall 2). Subir solo el artefacto ya compilado.
- **Si el build se hizo en una máquina no-Linux** (por ejemplo macOS, como en el entorno de desarrollo de este proyecto), reinstalar `sharp` para el target Linux x64 glibc antes de subir el artefacto (Pitfall 3 — se resuelve en Plan 02 Task 1 con `npm install --no-save --os=linux --cpu=x64 --libc=glibc sharp@0.35.3` dentro de `.next/standalone/`).
- **Nunca mezclar `push`/schema-push con `payload migrate` trackeado** en la misma DB de producción (Pitfall 5) — este proyecto usa `push: false` desde el día uno y solo migraciones trackeadas.
- **Terminación de procesos long-running**: algunos hosts cPanel/WHM genéricos matan procesos Node de larga duración periódicamente (Pitfall 4, no confirmado específicamente contra Hostinger). Si aparecen 502/503 recurrentes en producción, revisar si el supervisor de procesos de Hostinger reinicia automáticamente o si hace falta un mecanismo externo de keep-alive.

---

## Checklist de verificación final

Success Criteria de la Fase 1 (`ROADMAP.md`), a confirmar contra la URL pública real de Hostinger:

- [ ] 1. La app Next.js (aunque sea con una página placeholder) carga correctamente en la URL pública de Hostinger.
- [ ] 2. El admin de Payload (`/admin`) carga, permite crear un usuario/login, y los datos se persisten en Neon Postgres vía `@payloadcms/db-postgres` (usando la URL pooler de Neon).
- [ ] 3. `DATABASE_URI` y `PAYLOAD_SECRET` se leen desde variables de entorno configuradas en hPanel, sin ningún secreto hardcodeado en el repo.
