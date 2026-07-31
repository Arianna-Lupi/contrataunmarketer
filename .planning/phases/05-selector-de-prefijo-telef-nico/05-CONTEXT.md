# Phase 5: Selector de Prefijo Telefónico - Context

**Gathered:** 2026-07-31
**Status:** Ready for planning
**Mode:** Autonomous smart discuss

<domain>
## Phase Boundary

Usuario puede ingresar su número de teléfono con un selector de prefijo de país confiable en el formulario de prospección (`/contratar`), y ese número llega completo y bien formado hasta el lead guardado en Payload. No incluye validación server-side estricta con `libphonenumber-js` (deferida a TELV2-01).

</domain>

<decisions>
## Implementation Decisions

### Selector de país — UX
- Librería: `react-phone-number-input` + `libphonenumber-js`, import default (no la variante `/min`, que excluye la mayoría de países LATOAM)
- País por defecto: México
- Sincronización con el Server Action: Client Component controlado que escribe a un `<input type="hidden" name="contactPhone">` en formato E.164 — el `name="contactPhone"` actual del `<input type="tel">` en `LeadForm.tsx` se reemplaza por este hidden
- Estilo visual: CSS propio del proyecto (A·Cobalto), sin el CSS default de la librería

### Validación y almacenamiento
- Formato de guardado en `Leads.contactPhone`: E.164 puro (ej. `+521234567890`)
- Validación server-side en v1.1: básica — no vacío + formato E.164 con regex simple (`/^\+[1-9]\d{6,14}$/` o similar), NO validación estricta con `libphonenumber-js` en servidor (eso es TELV2-01, deferido)
- Si el hidden input no se llena (JS deshabilitado o bug de sincronización): el Server Action rechaza igual que hoy rechaza otros campos requeridos — mismo patrón de error humanizado
- Mensajes de error: español neutro, mismo estilo que el resto de `actions.ts`

### Claude's Discretion
- Nombre exacto del componente (`PhonePrefixSelect` u otro) y su ubicación en `src/app/(frontend)/contratar/`
- Detalle exacto del regex de validación básica server-side

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/app/(frontend)/contratar/actions.ts` — `submitLeadAction`, ya lee `contactPhone` de `FormData` (línea 51), trim + asignación condicional (línea 86). Este es el punto de integración server-side.
- `src/app/(frontend)/contratar/LeadForm.tsx` — línea 77-80, campo `<input type="tel" name="contactPhone">` actual a reemplazar por el selector + hidden input.
- `src/collections/Leads.ts` — línea 59, campo `contactPhone` (`text`, `maxLength: 30`) ya soporta E.164 sin migración.

### Established Patterns
- Validación server-side humanizada en español ya establecida en `actions.ts` (Fase 3) — seguir el mismo patrón de mensajes de error.
- CSS a mano, sin librería de UI ni Tailwind — todo el proyecto sigue este patrón, el selector de teléfono debe respetarlo visualmente.

### Integration Points
- `LeadForm.tsx` (client) — reemplazo del input de teléfono.
- `actions.ts` (`submitLeadAction`) — validación básica del formato E.164 antes de guardar.

</code_context>

<specifics>
## Specific Ideas

No specific requirements adicionales — decisiones ya cerradas en discuss.

</specifics>

<deferred>
## Deferred Ideas

- TELV2-01: Validación server-side estricta con `libphonenumber-js` — agregar solo si en la práctica llegan teléfonos inválidos (ya en REQUIREMENTS.md v2).

</deferred>
