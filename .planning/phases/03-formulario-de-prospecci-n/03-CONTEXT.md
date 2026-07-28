# Phase 3: Formulario de Prospección - Context

**Gathered:** 2026-07-28
**Status:** Ready for planning
**Mode:** Smart discuss (autonomous, batch tables)

<domain>
## Phase Boundary

Una empresa puede completar el formulario de prospección desde la landing y quedar como lead consultable en el admin de Payload — el flujo (landing → form → lead capturado) es el core value de la v1. Esta fase entrega el formulario funcional, el modelo de datos del lead, y la confirmación al usuario. NO incluye las preguntas reales de calificación de ClickUp (v2, aún no llegan) ni notificaciones automáticas por email (v2).

</domain>

<decisions>
## Implementation Decisions

### Ubicación y flujo
- Página propia en `/contratar` (la Fase 2 ya wireó los CTAs "Buscar mi especialista" hacia esa ruta como placeholder — esta fase la implementa de verdad)
- Confirmación **inline**: al enviar, el form se reemplaza por un mensaje de éxito en la misma página, sin redirect ni recarga

### Campos del formulario (FORM-01)
- Nombre de empresa (texto, requerido)
- Nombre de contacto (texto, requerido)
- Email de contacto (email, requerido, validado)
- Teléfono de contacto (texto, opcional)
- Especialidad buscada (select, requerido) — **reutiliza la Collection `especialidades`** ya creada en Fase 2 (mismos 8 roles), no una lista separada
- Descripción de la necesidad (textarea, requerido)
- Presupuesto estimado (texto o select de rangos, opcional — a discreción del planner, algo simple tipo select de rangos es razonable)

### Modelo de datos
- Nueva Collection `leads` en Payload: guarda los campos de arriba + `especialidad` (relationship a `especialidades`) + `status` (select: nuevo/contactado/descartado, default nuevo, para que Ari pueda triage manual desde el admin) + timestamp automático
- Estructura pensada para ampliar campos fácilmente (FORM-04) cuando lleguen las preguntas de ClickUp — no hardcodear supuestos de esas preguntas futuras

### Claude's Discretion
- Mecanismo anti-spam básico (honeypot field es suficiente para v1 — no sobre-ingenierizar con captcha real)
- Validación exacta de formato de teléfono/presupuesto
- Server Action vs API route para el submit — usar el patrón más idiomático de Next.js App Router (Server Actions es razonable en Next 16)
- Mensajes de error de validación (campo requerido, email inválido, etc.)

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/collections/Especialidades.ts` (Fase 2) — reutilizar como relationship target del campo "especialidad buscada"
- Patrón de referencia de `apturio/website`: `src/blocks/StrategyFormBlock/` es un form de captura de leads análogo (nombre, empresa, email) usando `plugin-form-builder` — sirve de inspiración de estructura, aunque para v1 con un solo form fijo alcanza con una Collection `leads` simple sin instalar el plugin completo (no sobre-ingenierizar para un solo formulario).
- CSS/estilo de la landing (`globals.css`, variables `--cobalt` etc.) ya existe — la página `/contratar` debe mantener la misma identidad visual.

### Established Patterns
- Server Components + Payload local API (`getPayload().find()`) ya establecido en Fase 2 para leer Especialidades — reusar el mismo patrón para poblar el select.

### Integration Points
- CTAs de la landing (`/contratar`) de Fase 2 ya apuntan aquí — no requiere cambios en Fase 2.
- Collection `especialidades` de Fase 2 se reutiliza como fuente del select — no duplicar taxonomía.

</code_context>

<specifics>
## Specific Ideas

- Ninguna copy específica del form estaba en el diseño de referencia original más allá de "Cuéntanos qué necesitas" (paso 1 del proceso) — el planner tiene libertad razonable para el copy de labels/placeholders del form, manteniendo tono profesional consistente con el resto del sitio.

</specifics>

<deferred>
## Deferred Ideas

- Preguntas de calificación reales de ClickUp (FORMV2-01) — pendientes de recibir, no se asumen ni se inventan.
- Notificaciones automáticas por email al equipo cuando entra un lead (FORMV2-02).
- Dashboard/backoffice de matching — el admin crudo de Payload alcanza para v1.

</deferred>
