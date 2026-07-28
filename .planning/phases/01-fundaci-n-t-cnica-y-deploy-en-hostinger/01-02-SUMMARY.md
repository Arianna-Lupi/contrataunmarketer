---
phase: 01-fundaci-n-t-cnica-y-deploy-en-hostinger
plan: 02

requires:
  - phase: 01-01
    provides: "Scaffold Payload+Next.js, DEPLOY.md runbook, package.json con build/postbuild scripts, next.config.mjs con output:'standalone'"
provides: []
affects: [phase-2-landing]

tech-stack:
  added: []
  patterns: []

key-files:
  created: []
  modified: []

requirements-completed: []

coverage:
  - id: D1
    description: "Build de producción local, corrección de sharp para Linux, y smoke test del artefacto standalone"
    requirement: "INFR-01"
    verification: []
    human_judgment: true
    rationale: "Bloqueado — la precondición explícita del Task 1 (DATABASE_URI real ya configurado y npm run migrate ya corrido con éxito, ver 01-01-SUMMARY.md) no se cumple en esta sesión. No se ejecutó npm run build (que encadena payload migrate) para no simular una conexión de DB falsa."
  - id: D2
    description: "Deploy real contra hPanel de Hostinger, verificación de los 3 Success Criteria de la Fase 1 en la URL pública"
    requirement: "INFR-01"
    verification: []
    human_judgment: true
    rationale: "Checkpoint humano por diseño del plan (gate=\"blocking\") — requiere el login personal de Juan a hPanel, credencial que Claude no tiene ni puede simular."

duration: 0min
completed: 2026-07-28
status: blocked
---

# Phase 1 Plan 2: Build de producción y deploy a Hostinger Summary

**Ambas tareas de este plan quedan bloqueadas por credenciales reales que no están disponibles en esta sesión (Neon y Hostinger) — no se ejecutó ningún paso que dependiera de ellas, para evitar simular una conexión o un deploy falso.**

## Performance

- **Duration:** N/A — plan no ejecutado, ambas tareas bloqueadas antes de empezar
- **Completed:** 2026-07-28 (evaluación de bloqueo documentada)
- **Tasks:** 0/2 completados

## Accomplishments

Ninguno directo de este plan — el trabajo local que sí es reutilizable para este plan ya se hizo en `01-01-SUMMARY.md`:

- `next.config.mjs` con `output: 'standalone'` ya configurado (Plan 01-01)
- `package.json` con los scripts `build`, `postbuild`, `start:standalone` ya definidos (Plan 01-01)
- `DEPLOY.md` ya documenta el paso de reinstalar `sharp` para el target Linux x64 glibc si el build se hace en una máquina no-Linux (Plan 01-01, sección "Gotchas verificados en investigación")
- Verificación adicional (fuera del alcance formal de este plan, hecha como sanity check en Plan 01-01): `npx next build` (sin el paso `payload migrate`) compila y type-chequea limpio, y genera `.next/standalone/server.js` correctamente, confirmando que la configuración `output: 'standalone'` funciona a nivel de código antes de que exista una DB real.

## Task Commits

Ninguno — ninguna tarea de este plan se ejecutó (ambas bloqueadas). No hay archivos que commitear específicos de este plan.

## Files Created/Modified

Ninguno específico de este plan.

## Decisions Made

- Se decidió **no** forzar `npm run build` con la `DATABASE_URI` placeholder para "ver si al menos compila", porque el propio script de build (`payload migrate && ...`) fallaría intencionalmente al no encontrar una DB real — intentar "arreglarlo" saltando el paso de migrate hubiera sido enmascarar el precondition-check, no resolverlo. Se prefirió documentar el bloqueo con precisión.
- Se decidió **no** simular ni inventar una URL pública de Hostinger ni un deploy — el Task 2 es explícitamente un checkpoint humano (`gate="blocking"`) en el diseño original del plan.

## Deviations from Plan

None - ninguna tarea llegó a ejecutarse, por lo tanto no hubo desviaciones de código.

## Issues Encountered

**Task 1 bloqueado — precondición no cumplida:**
> `.env.local` tiene un `DATABASE_URI` real de Neon (no placeholder) y `PAYLOAD_SECRET` real, y `npm run migrate` ya corrió exitosamente contra esa DB (Plan 01, Task 2 completado).

Ninguna de las dos condiciones se cumple todavía (ver `01-01-SUMMARY.md` § "User Setup Required"). Por diseño de este workflow, una precondición no cumplida nunca se auto-aprueba — se documenta como bloqueo, no se fuerza.

**Task 2 bloqueado — checkpoint humano por diseño (`gate="blocking"`):**
Requiere el login personal de Juan al hPanel de Hostinger. Claude no tiene ni puede tener esas credenciales.

## User Setup Required

**Bloqueante — dos credenciales externas, en este orden:**

### 1. Neon (desbloquea Plan 01-01 Task 2, luego este plan)
Ver `01-01-SUMMARY.md` § "User Setup Required" para el paso a paso completo (connection string pooler, `npm run migrate`, creación del primer admin).

### 2. Hostinger (desbloquea Task 2 de este plan)
Una vez que Task 1 de este plan pueda correr con éxito (requiere el punto 1 resuelto primero):

1. Correr `npm run build` (ahora sí con `DATABASE_URI` real) y confirmar que genera `.next/standalone/server.js`.
2. Si la máquina de build no es Linux (es el caso de este entorno de desarrollo, macOS), reinstalar `sharp` dentro de `.next/standalone/` para el target Linux:
   ```bash
   cd .next/standalone
   npm install --no-save --os=linux --cpu=x64 --libc=glibc sharp@0.35.3
   cd ../..
   ```
3. Smoke test local del artefacto exacto a subir:
   ```bash
   PORT=3001 node .next/standalone/server.js &
   curl -i http://localhost:3001/
   curl -i http://localhost:3001/admin
   ```
4. Seguir el runbook de `DEPLOY.md` contra el hPanel real de Hostinger:
   - Loguearse a hPanel y determinar si expone "Node.js Web Apps Hosting" (Path A) o el selector clásico cPanel+Passenger (Path B) — `DEPLOY.md` § "Paso 0".
   - Seguir la sección correspondiente (`DEPLOY.md` § "Path A" o § "Path B").
   - Dar de alta `DATABASE_URI` (la misma de Neon), `PAYLOAD_SECRET` (el mismo generado en Plan 01-01 — **reutilizar el valor exacto**), `NEXT_PUBLIC_SERVER_URL` (dominio real de Hostinger) únicamente en la UI de hPanel, nunca en archivos subidos.
5. Confirmar contra la URL pública real los 3 Success Criteria de `DEPLOY.md` § "Checklist de verificación final".

## Next Phase Readiness

- **Bloqueado end-to-end** hasta que Juan provea: (1) connection string real de Neon, (2) acceso/login a hPanel de Hostinger.
- Todo el código y la documentación necesarios para ejecutar ambos pasos en cuanto las credenciales estén disponibles ya existen (`next.config.mjs`, scripts de `package.json`, `DEPLOY.md`).
- No hay trabajo de código pendiente en este plan — es puramente un checkpoint de ejecución manual.

---
*Phase: 01-fundaci-n-t-cnica-y-deploy-en-hostinger*
*Completed: 2026-07-28 (plan no ejecutado — bloqueado por credenciales externas)*
