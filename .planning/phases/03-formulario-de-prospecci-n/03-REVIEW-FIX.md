---
phase: 03-formulario-de-prospeccion
fixed_at: 2026-07-28T20:55:00Z
review_path: .planning/phases/03-formulario-de-prospecci-n/03-REVIEW.md
iteration: 1
findings_in_scope: 5
fixed: 5
skipped: 0
status: all_fixed
---

# Phase 3: Code Review Fix Report

**Fixed at:** 2026-07-28
**Source review:** .planning/phases/03-formulario-de-prospecci-n/03-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 5 (1 critical + 4 warnings; los 3 INFO se omitieron por indicación explícita del usuario)
- Fixed: 5
- Skipped: 0

## Fixed Issues

### CR-01: Collection `leads` sin `access` control — PII pública y bypass del hardcodeo de `status`

**Files modified:** `src/collections/Leads.ts`
**Commit:** d7962cd
**Applied fix:** Se agregó un bloque `access` explícito a la Collection: `create: () => true` (permanece público, requerido por el Server Action), `read`/`update`/`delete: ({ req }) => Boolean(req.user)` (solo usuarios autenticados). Se confirmó contra el código fuente de Payload (`node_modules/payload/dist/collections/operations/local/create.js`) que la Local API usa `overrideAccess = true` por defecto, y `actions.ts` no pasa `overrideAccess: false`, por lo que el flujo de creación de leads desde el Server Action sigue funcionando sin cambios — solo se cierra el `create`/`read`/`update`/`delete` público vía REST/GraphQL.

### WR-04: `PRESUPUESTO_OPTIONS` duplicado y campos sin `maxLength`

**Files modified:** `src/collections/Leads.ts`, `src/app/(frontend)/contratar/LeadForm.tsx`, `src/lib/leadOptions.ts` (nuevo)
**Commit:** bc6706d
**Applied fix:** Se creó `src/lib/leadOptions.ts` como fuente única de verdad para las 6 opciones de `presupuestoEstimado`, importada desde `Leads.ts` (Payload `options`) y `LeadForm.tsx` (render client-side). Se agregó `maxLength` a `companyName` (200), `contactName` (200), `contactPhone` (30) y `descripcionNecesidad` (2000) en `Leads.ts`.

### WR-01: Guard de tiempo (`renderedAt`) trivialmente evadible por omisión del campo

**Files modified:** `src/app/(frontend)/contratar/actions.ts`
**Commit:** 4e4e15d
**Applied fix:** Antes, `formData.get('renderedAt')` ausente devolvía `null` → `Number(null) === 0` → `isSubmittedTooFast(0)` siempre `false`, desactivando el guard por completo. Ahora se valida el valor crudo como string antes de convertir a número: si está ausente, vacío o no es una cadena numérica, se asigna `NaN`, que falla `Number.isFinite` y es rechazado.

### WR-02: `catch` genérico descarta la excepción real

**Files modified:** `src/app/(frontend)/contratar/actions.ts`
**Commit:** 4e4e15d
**Applied fix:** `catch {}` cambiado a `catch (error) { console.error('Error al crear un lead desde /contratar.', error) }` — se loguea el objeto de error real (nunca el `data` con PII) para poder diagnosticar fallos en producción.

### WR-03: Cast de tipo sin validación real para `presupuestoEstimado`

**Files modified:** `src/app/(frontend)/contratar/actions.ts` (más `src/lib/leadOptions.ts` como fuente de valores válidos, compartido con WR-04)
**Commit:** 4e4e15d
**Applied fix:** Antes de asignar `data.presupuestoEstimado`, se verifica que `presupuestoEstimadoRaw` esté incluido en `PRESUPUESTO_VALUES` (derivado de la misma fuente de verdad que usan `Leads.ts` y `LeadForm.tsx`). Si no coincide con ninguno de los 6 valores válidos, el campo se omite por completo en vez de confiar en el string sin validar o dejar que `payload.create` falle con el error genérico de WR-02.

## Skipped Issues

Ninguno — los 5 hallazgos en scope (1 crítico + 4 warnings) se corrigieron. Los 3 hallazgos INFO (IN-01, IN-02, IN-03) se omitieron por indicación explícita del usuario (no triviales / de refinamiento posterior, no bugs de seguridad).

## Verificación

- `npx tsc --noEmit`: sin errores (se generó `src/payload-types.ts` vía `npx payload generate:types`, conexión a Neon disponible en este run — sin el ECONNRESET intermitente mencionado como riesgo conocido).
- `npx next build`: build de producción exitoso, incluye la ruta `/contratar` y `/api/[...slug]`.
- Confirmado explícitamente: el flujo de creación de leads desde `submitLeadAction` (Local API, `overrideAccess` default `true` en Payload) sigue funcionando sin cambios tras agregar `access` a `Leads.ts` — verificado leyendo el código fuente de `payload/dist/collections/operations/local/create.js`.
- No se requirió ninguna migración de esquema/DB: los cambios de `access` son control a nivel de aplicación (Payload config), no tocan columnas ni tablas.

---

_Fixed: 2026-07-28_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
