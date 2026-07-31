# Phase 3, Plan 01: Formulario de Prospección — Summary

**Completed:** 2026-07-28
**Requirements:** FORM-01, FORM-02, FORM-03, FORM-04

## Qué se construyó

### Task 1 — Camino feliz end-to-end
- `src/collections/Leads.ts`: Collection con los 7 campos de FORM-01 (companyName, contactName, contactEmail, contactPhone, especialidad [relationship a `especialidades`], descripcionNecesidad, presupuestoEstimado) + `status` (nuevo/contactado/descartado, default `nuevo`) para triage manual desde `/admin`. Comentario de header documentando FORM-04 (ampliable sin romper el modelo).
- `src/payload.config.ts`: `Leads` agregada a `collections`, preservando `Pages` (bug detectado por el plan-checker antes de ejecutar — el plan original tenía una referencia stale de antes del refactor de Fase 2 que hubiera roto la home).
- `src/app/(frontend)/contratar/page.tsx`: Server Component, fetch real de `especialidades` vía local API, reusa `Nav`/`Footer`.
- `src/app/(frontend)/contratar/actions.ts`: Server Action `submitLeadAction`, valida server-side, crea el Lead vía `payload.create`, `status` siempre hardcodeado a `'nuevo'` server-side (nunca leído del cliente).
- `src/app/(frontend)/contratar/LeadForm.tsx`: Client Component con `useActionState`, confirmación inline sin redirect (FORM-03).

### Task 2 — Endurecimiento
- `src/lib/fieldValidators.ts`: agregadas `validateRequiredText`, `validateEmailFormat`, `isHoneypotFilled`, `isSubmittedTooFast` (reutilizables, junto a `validateHref` ya existente).
- `actions.ts` reescrito para usar esas 4 funciones (sin validación inline duplicada) + guardia de tiempo real (`renderedAt`, rechaza <2000ms).
- `LeadForm.tsx`: input oculto `renderedAt`, mensajes de error en español bajo cada uno de los 5 campos requeridos.
- `globals.css`: `.form-row` colapsa a 1 columna en `@media (max-width: 768px)`, padding reducido de `.lead-card` en 768px/480px (dentro de los bloques `@media` ya existentes, no bloques nuevos).

## Verificado de verdad

- `npx payload generate:types` — limpio, `Lead` tipado correctamente (relationship a `Especialidade`, discriminated union de `presupuestoEstimado`).
- `npx tsc --noEmit` — limpio. Encontré y arreglé 3 errores de tipos reales durante la ejecución (no cosméticos): `data: Record<string, unknown>` no era asignable al overload de `payload.create` (resuelto con `RequiredDataFromCollectionSlug<'leads'>`), `especialidad` esperaba `number` no `string` (el `<select>` manda el `id` como string, se convierte con `Number()` + `Number.isInteger` para rechazar valores manipulados), y `status` es `required` en el tipo generado pese al `defaultValue` en el schema (se hardcodea explícitamente `status: 'nuevo'` server-side, mismo efecto de seguridad que "nunca dejar que el cliente lo mande").
- `npx next build` — limpio, `/contratar` genera como ruta dinámica.
- Greps de verificación del plan (Task 1 y Task 2): todos pasan (`collection: 'leads'`, `collection: 'especialidades'`, `useActionState(submitLeadAction`, `Pages` preservado en `collections`, `validateRequiredText|validateEmailFormat`, `isHoneypotFilled`, `isSubmittedTooFast`).
- Plan-checker corrido ANTES de ejecutar detectó un blocker real (referencia stale a la arquitectura pre-Pages/blocks en el plan) — corregido antes de tocar código, evitando romper la home.

## Pendiente

- **Migración `20260728_202626` (crea tabla `leads`) generada y commiteada, pero NO aplicada.** `npx payload migrate` falló con `ECONNRESET`/timeout en varios intentos — mismo patrón de conexión intermitente a Neon vía la VPN de Juan (documentado desde Fase 1/2). Comando exacto a correr cuando la conexión esté estable:
  ```
  npx payload migrate
  ```
- Tras aplicar la migración, verificación humana pendiente (mismo patrón que Fases 1/2): abrir `http://localhost:3000/contratar`, confirmar que el select de especialidad está poblado, enviar con un campo vacío y confirmar el mensaje de error en español, enviar válido y confirmar la confirmación inline, y revisar `/admin` → Collection `Leads` para confirmar que el documento quedó creado con `status: 'nuevo'`.

## Artifacts this phase produces

- `src/collections/Leads.ts` (nuevo)
- `src/app/(frontend)/contratar/page.tsx` (nuevo)
- `src/app/(frontend)/contratar/LeadForm.tsx` (nuevo)
- `src/app/(frontend)/contratar/actions.ts` (nuevo)
- `src/migrations/20260728_202626.ts` + `.json` (nuevo, pendiente de aplicar)
- Extensiones: `src/payload.config.ts`, `src/lib/fieldValidators.ts`, `src/app/(frontend)/globals.css`
