---
phase: 03-formulario-de-prospeccion
reviewed: 2026-07-28T00:00:00Z
depth: deep
files_reviewed: 6
files_reviewed_list:
  - src/collections/Leads.ts
  - src/app/(frontend)/contratar/page.tsx
  - src/app/(frontend)/contratar/LeadForm.tsx
  - src/app/(frontend)/contratar/actions.ts
  - src/lib/fieldValidators.ts
  - src/payload.config.ts
findings:
  critical: 1
  warning: 4
  info: 3
  total: 8
status: issues_found
---

# Phase 3: Code Review Report

**Reviewed:** 2026-07-28
**Depth:** deep
**Files Reviewed:** 6
**Status:** issues_found

## Summary

Se revisó el flujo completo del formulario de prospección (`/contratar`): registro de la Collection `Leads`, Server Component de la página, Server Action (`actions.ts`), validadores compartidos (`fieldValidators.ts`) y el registro global en `payload.config.ts`.

`Leads` y `Pages` están correctamente registradas en `payload.config.ts` (`collections: [Users, Especialidades, Testimonios, Pages, Leads]`), y el patrón `useActionState` en `LeadForm.tsx` está bien implementado (estados `idle/success/error`, `isPending`, errores por campo). El honeypot está correctamente oculto con CSS (`position: absolute; left: -9999px` en `globals.css:342`), no solo con `aria-hidden`, así que no hay fuga visual para usuarios reales.

Sin embargo, se encontró un hallazgo **crítico**: la Collection `Leads` no define ningún control `access`, lo que en Payload significa acceso público (`() => true`) para `create`, `read`, `update` y `delete` vía el API REST/GraphQL expuesto en `src/app/(payload)/api/[...slug]/route.ts`. Esto anula por completo la premisa de que hardcodear `status: 'nuevo'` en el Server Action "cierra" el riesgo de escalación de privilegios: ese hardcodeo solo protege la ruta del formulario público; cualquiera puede llamar directamente a `POST /api/leads` (o `GET /api/leads`) sin pasar por `actions.ts`, filtrando el PII de todos los leads y/o insertando `status: 'contactado'` a mano. Este es el hallazgo prioritario del reporte.

También se identificaron problemas de robustez en el guard anti-spam por tiempo (trivialmente evadible con un `renderedAt` ausente o falsificado), manejo de errores que descarta toda información diagnóstica, un cast de tipo sin validación real para `presupuestoEstimado`, y duplicación de contenido hardcodeado (`PRESUPUESTO_OPTIONS`) entre la Collection y el componente cliente.

## Critical Issues

### CR-01: Collection `leads` sin `access` control — PII pública y bypass del hardcodeo de `status`

**File:** `src/collections/Leads.ts:8-80` (falta la propiedad `access`), confirmado contra `src/payload.config.ts:24-25` y `src/app/(payload)/api/[...slug]/route.ts`

**Issue:**
`Leads` no define `access` en su `CollectionConfig`. Cuando una Collection de Payload no especifica `access`, el default es `() => true` para `create`, `read`, `update` y `delete` — es decir, acceso público sin autenticación para todas las operaciones vía el API REST/GraphQL, que en este proyecto está montado en `src/app/(payload)/api/[...slug]/route.ts` (catch-all, sin ningún override de `disableEndpoints` o `access` global).

Consecuencias concretas:
1. **Fuga de PII:** cualquiera puede hacer `GET /api/leads` (o `GET /api/leads?limit=1000`) sin autenticación y obtener `companyName`, `contactName`, `contactEmail`, `contactPhone` y `descripcionNecesidad` de **todos** los leads capturados.
2. **El hardcodeo de `status: 'nuevo'` en `actions.ts:80` NO cierra el riesgo que se le atribuye.** Ese hardcodeo solo evita que un cliente manipule el `formData` enviado al Server Action. Pero como la Collection es de escritura pública, un atacante puede saltarse `actions.ts` por completo y hacer `POST /api/leads` directamente con `{"status": "contactado", ...}`, o incluso `PATCH /api/leads/:id` para modificar leads existentes, o `DELETE /api/leads/:id` para borrarlos.
3. El honeypot y el guard de tiempo en `actions.ts` (WR-01) son controles que **solo existen en la capa del Server Action**; se evaden por completo llamando directamente al API REST, así que el "anti-spam" del formulario no protege en absoluto contra un bot que apunte a `/api/leads`.

Es la misma falta de `access` que existe en `Users.ts`, `Especialidades.ts`, `Testimonios.ts` y `Pages.ts` (ninguna de las 5 Collections del proyecto define `access`), pero en `Leads` es crítico porque es la única que almacena PII de terceros (no contenido de marketing propio).

**Fix:**
```ts
// src/collections/Leads.ts
import type { CollectionConfig } from 'payload'

export const Leads: CollectionConfig = {
  slug: 'leads',
  access: {
    // Crear: solo vía el Server Action (que corre con Local API / usuario
    // implícito del servidor) o público si de verdad se quiere permitir
    // create anónimo — pero entonces status/campos sensibles deben quedar
    // fuera de lo que el cliente puede enviar vía API directo. Como mínimo,
    // restringir lectura/edición/borrado a usuarios autenticados:
    create: () => true, // el form público necesita crear leads sin sesión
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  admin: { /* ... */ },
  fields: [ /* ... */ ],
}
```
Si se quiere blindar también `create` para que ni siquiera acepte `status` u otros campos fuera del set esperado desde el API directo, considerar un `beforeChange` hook que fuerce `status = 'nuevo'` a nivel de Collection (no solo en el Server Action), o mover la escritura a un endpoint custom autenticado por header/secreto en vez de exponer el `create` público del REST estándar.

## Warnings

### WR-01: Guard de tiempo (`renderedAt`) trivialmente evadible, incluyendo por omisión del campo

**File:** `src/app/(frontend)/contratar/actions.ts:34-37`, `src/lib/fieldValidators.ts:34-36`

**Issue:** `renderedAt` es un valor que el propio cliente controla y envía sin firma ni verificación server-side de que corresponda al momento real de render:

```ts
const renderedAt = Number(formData.get('renderedAt'))
if (!Number.isFinite(renderedAt) || isSubmittedTooFast(renderedAt)) { ... }
```

Un bot que arme el POST directamente (sin ejecutar el JS del formulario) puede:
- Omitir el campo `renderedAt` por completo: `formData.get('renderedAt')` devuelve `null`, `Number(null) === 0`, `Number.isFinite(0)` es `true`, y `isSubmittedTooFast(0)` evalúa `Date.now() - 0 < 2000` → siempre `false` (la diferencia es de ~1.7 billones de ms). **El guard queda completamente desactivado con solo no enviar el campo.**
- O enviar cualquier timestamp antiguo arbitrario (`renderedAt=1`) para el mismo efecto.

Esto significa que el guard de tiempo solo detiene a los bots más rudimentarios que reproducen literalmente el HTML del formulario sin tocar los valores de los campos ocultos; cualquier bot que arme su propio payload (algo trivial dado que `especialidad` ya requiere leer el HTML para tomar un ID válido) lo evade sin esfuerzo.

**Fix:** No usar como única defensa un timestamp no firmado. Opciones: (a) firmar `renderedAt` con un HMAC server-side (generado en el Server Component al renderizar y verificado en la Action), (b) complementar con rate-limiting por IP a nivel de middleware/Server Action, (c) aceptar que esto es solo defensa de "costo mínimo" contra bots no dirigidos y no depender de él para nada crítico — pero entonces no presentarlo como cierre del vector de spam.

### WR-02: `catch` genérico descarta toda información de diagnóstico del error real

**File:** `src/app/(frontend)/contratar/actions.ts:87-96`

**Issue:**
```ts
try {
  const payload = await getPayload({ config })
  await payload.create({ collection: 'leads', data })
} catch {
  console.error('Error al crear un lead desde /contratar.')
  return { status: 'error', message: '...' }
}
```
El `catch {}` no captura la excepción en ninguna variable, así que se pierde por completo el motivo real del fallo (error de conexión a Neon, timeout, validación de Payload rechazando `presupuestoEstimado` o `especialidad` por un valor fuera de rango, etc.). El único log es un string estático sin contexto, lo que hace imposible diagnosticar en producción por qué está fallando la creación de leads — el core value de la v1 según `CLAUDE.md`.

**Fix:**
```ts
} catch (error) {
  console.error('Error al crear un lead desde /contratar:', error instanceof Error ? error.message : error)
  return {
    status: 'error',
    message: 'Ocurrió un error al enviar tu solicitud. Intenta de nuevo en unos minutos.',
  }
}
```
(Loguear `error.message`/`error.name`, no el objeto `data` ni el `error` completo si pudiera incluir el payload de entrada, para no filtrar PII a logs.)

### WR-03: Cast de tipo sin validación real para `presupuestoEstimado`

**File:** `src/app/(frontend)/contratar/actions.ts:83-85`

**Issue:**
```ts
if (presupuestoEstimadoRaw.length > 0) {
  data.presupuestoEstimado = presupuestoEstimadoRaw as RequiredDataFromCollectionSlug<'leads'>['presupuestoEstimado']
}
```
`presupuestoEstimadoRaw` es un string arbitrario tomado de `formData` sin verificar que pertenezca al set de opciones válidas (`menos-500`, `500-1500`, etc. — definido en `Leads.ts:59-64` y duplicado en `LeadForm.tsx:9-16`). El `as` silencia el chequeo de TypeScript pero no valida nada en runtime; toda la seguridad de tipos para este campo recae exclusivamente en que Payload rechace el valor en `payload.create` (lo cual sí ocurre, pero termina en el mensaje genérico de WR-02 en vez de un error de validación claro).

**Fix:** Validar explícitamente contra la lista conocida antes de asignar, igual que se hace con `especialidad`:
```ts
const VALID_PRESUPUESTOS = ['menos-500', '500-1500', '1500-3000', '3000-6000', 'mas-6000', 'prefiero-conversarlo'] as const
if (presupuestoEstimadoRaw.length > 0) {
  if (!VALID_PRESUPUESTOS.includes(presupuestoEstimadoRaw as typeof VALID_PRESUPUESTOS[number])) {
    errors.presupuestoEstimado = 'Selecciona una opción válida.'
  } else {
    data.presupuestoEstimado = presupuestoEstimadoRaw as RequiredDataFromCollectionSlug<'leads'>['presupuestoEstimado']
  }
}
```

### WR-04: `PRESUPUESTO_OPTIONS` duplicado y sin cota de tamaño en campos de texto (`Leads.ts` sin `maxLength`)

**File:** `src/collections/Leads.ts:56-66`, `src/app/(frontend)/contratar/LeadForm.tsx:9-16`, `src/collections/Leads.ts:18-53`

**Issue:**
1. Las 6 opciones de `presupuestoEstimado` están hardcodeadas por duplicado: una vez como `options` del `select` en la Collection (fuente de verdad para Payload) y otra vez como `PRESUPUESTO_OPTIONS` en `LeadForm.tsx`. Si se agrega/renombra un tier en el admin, el formulario público queda desincronizado sin que nada lo señale (un valor que el form ofrece podría no existir en el enum de Payload, o viceversa).
2. `companyName`, `contactName`, `descripcionNecesidad` y `contactPhone` no tienen `maxLength` en `Leads.ts`, a diferencia de otros campos del proyecto que sí lo usan como convención (`Testimonios.ts:32`, `authorInitials` con `maxLength: 4`). Al ser un formulario público (y con `create` efectivamente abierto, ver CR-01), nada impide el envío de textos arbitrariamente largos.

**Fix:**
- Extraer las opciones de presupuesto a un módulo compartido (p. ej. `src/lib/leadOptions.ts`) e importarlo tanto en `Leads.ts` como en `LeadForm.tsx`, o generar las opciones del formulario a partir de la config de Payload en tiempo de build/request.
- Agregar `maxLength` razonable a los campos de texto libres de `Leads.ts` (p. ej. 200 para nombres, 2000 para `descripcionNecesidad`).

## Info

### IN-01: Límite hardcodeado sin nombre en el `find` de especialidades

**File:** `src/app/(frontend)/contratar/page.tsx:20`

**Issue:** `payload.find({ collection: 'especialidades', sort: 'order', limit: 100 })` — el `100` es un número mágico. Con las 8 especialidades actuales no hay riesgo, pero si la lista creciera y superara el límite, el `<select>` perdería opciones en silencio, sin error visible.

**Fix:** Extraer a una constante nombrada (`const MAX_ESPECIALIDADES = 100`) con un comentario explicando por qué ese número es suficiente hoy.

### IN-02: Validación de email duplicada entre `fieldValidators.ts` y el tipo `email` de Payload

**File:** `src/lib/fieldValidators.ts:25-28`, `src/collections/Leads.ts:30-34`

**Issue:** El campo `contactEmail` ya es `type: 'email'` en Payload, que trae su propia validación de formato de email a nivel de Collection. `validateEmailFormat` reimplementa una versión más permisiva del mismo chequeo en el Server Action. No es incorrecto, pero es lógica duplicada que puede divergir (p. ej. si en el futuro se ajusta el regex en un lado y no en el otro).

**Fix:** Documentar explícitamente que la validación client-side es solo para dar feedback temprano en la UI, y que Payload es la fuente de verdad final — o eliminar la duplicación confiando en el error que devuelve Payload.

### IN-03: `descripcionNecesidad` y otros campos de texto no tienen protección contra contenido puramente numérico/vacío tras `trim`

**File:** `src/lib/fieldValidators.ts:21-23`

**Issue:** `validateRequiredText` solo verifica longitud > 0 tras `trim()`. Un envío como `"   .   "` o `"1"` pasa la validación sin problema. Esto es aceptable para un MVP (no es un bug de seguridad), pero vale la pena señalarlo si en una fase posterior se quiere mejorar la calidad de los leads capturados (p. ej. exigir longitud mínima de unos pocos caracteres para `descripcionNecesidad`).

**Fix:** Opcional para v1; considerar un mínimo de caracteres (p. ej. 10) para `descripcionNecesidad` en una fase de refinamiento.

---

_Reviewed: 2026-07-28_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: deep_
