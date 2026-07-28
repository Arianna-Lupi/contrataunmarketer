# Phase 4: Especialistas y Aplica como Experto - Context

**Gathered:** 2026-07-28
**Status:** Ready for planning
**Mode:** Smart discuss (autonomous, batch tables)

<domain>
## Phase Boundary

El sitio soporta el pivot a outsourcing individual estilo MarketerHire: existe una colección de especialistas validados en Payload, una página que los lista agrupados por especialidad, y un flujo para que nuevos especialistas apliquen a la base de talento. Esta es la última fase de la v1 — al terminar, los 21 requisitos v1 quedan cubiertos.

</domain>

<decisions>
## Implementation Decisions

### Carga de especialistas
- Carga manual desde `/admin` — Ari agrega cada especialista uno por uno, como cualquier otro contenido de Payload. No se construye ningún flujo de importación masiva (CSV, etc.) para v1.

### Página de listado
- Una sola página `/especialistas` con todos los especialistas, agrupados/filtrables por las 8 especialidades ya existentes (misma taxonomía de `src/collections/Especialidades.ts` de Fase 2/3) — consistente con el patrón de una página por sección ya usado (`/contratar`).
- No se crean rutas dinámicas por especialidad (`/especialistas/seo`, etc.) en v1.

### Aplica como experto
- Mismo patrón que `/contratar` (Fase 3): un formulario que crea una entrada consultable en `/admin` — una Collection nueva `aplicaciones-especialista` (o nombre similar), NO auto-alta directa a la Collection de Especialistas públicos.
- Ari revisa manualmente cada aplicación desde `/admin` y decide si promueve a alguien a la Collection de Especialistas (proceso manual, fuera del alcance de esta fase — la fase solo entrega el formulario + la entrada consultable).
- El botón "Aplica como experto" del Nav/Footer (ya wireado en Fase 2 a `/aplica-como-experto` como placeholder) se implementa de verdad en esta fase.

### Modelo de datos — Especialistas (ESPC-01)
- Nueva Collection `especialistas`: nombre, foto (upload/media), especialidad (relationship a `especialidades`, mismo patrón que `Leads.especialidad` de Fase 3), skills/tags (array de texto libre, reutilizar patrón de tags ya usado en `especialidades-section` de Fase 2), disponibilidad (select: disponible/ocupado, o similar), bio corta (textarea).

### Modelo de datos — Aplicaciones (EXPT-01)
- Nueva Collection `aplicaciones-especialista`: nombre, especialidad (relationship a `especialidades`), email, portfolio/LinkedIn (url), status (select: nueva/revisada/aceptada/rechazada, default nueva) — mismo patrón de `status` que `Leads` de Fase 3 para triage manual.
- Igual que Leads, `access` control explícito desde el inicio (create público vía Server Action/Local API, read/update/delete solo autenticado) — mismo bug que se encontró y corrigió en Fase 3, no repetirlo aquí.

### Claude's Discretion
- Campo exacto de "disponibilidad" (select con 2-3 opciones vs. boolean) — usar criterio, algo simple.
- Copy exacto de labels/placeholders de ambos formularios y de la página de listado — no hay copy específico en el diseño de referencia más allá de lo ya usado en Fase 2/3.
- Si upload de foto de especialista requiere configurar storage (Payload upload local por defecto alcanza para v1; no instalar S3/R2 en esta fase — eso es infraestructura de Hostinger, no de esta fase de producto).

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/collections/Especialidades.ts` (Fase 2) — reutilizar como relationship target para el campo especialidad de `especialistas` y `aplicaciones-especialista`.
- `src/collections/Leads.ts` + `src/app/(frontend)/contratar/{page.tsx,LeadForm.tsx,actions.ts}` (Fase 3) — patrón de referencia directo para el formulario "Aplica como experto": misma estructura (Collection con `access` control explícito desde el día uno, Server Action con validación server-side humanizada, honeypot + guardia de tiempo, confirmación inline, Client Component con `useActionState`).
- `src/lib/fieldValidators.ts` — reutilizar `validateRequiredText`, `validateEmailFormat`, `isHoneypotFilled`, `isSubmittedTooFast` tal cual, sin duplicar.
- `src/components/landing/Nav.tsx` / `Footer.tsx` — ya tienen el link a `/aplica-como-experto` wireado (Fase 2), no requieren cambios.

### Established Patterns
- Todas las Collections nuevas de esta fase DEBEN definir `access` explícito desde el inicio (lección de Fase 3: sin esto, Payload defaultea a público en REST/GraphQL, exponiendo PII). `create: () => true` (público, vía Local API desde el Server Action) + `read/update/delete: ({req}) => Boolean(req.user)`.
- Patrón de página + form + Server Action de `/contratar` es el molde a seguir para `/aplica-como-experto`.

### Integration Points
- La Collection `especialistas` es de solo-lectura pública para armar `/especialistas` (fetch vía Server Component, mismo patrón que `payload.find({collection: 'especialidades'})` de Fase 2/3) — sin formulario público de escritura hacia esta Collection (eso es lo que la separa de `aplicaciones-especialista`).

</code_context>

<specifics>
## Specific Ideas

Ninguna referencia visual específica más allá de mantener la identidad A · Cobalto ya establecida (mismas variables CSS, mismos componentes `.section`, `.shell`, `.btn`, etc. de Fase 2/3).

</specifics>

<deferred>
## Deferred Ideas

- Importación masiva de especialistas (CSV u otro) — v2, no se construye ahora.
- Rutas dinámicas por especialidad (`/especialistas/seo`) — v2 si se necesita SEO por especialidad.
- Auto-alta de aplicaciones a la Collection de Especialistas — permanece manual, decisión explícita de Ari vía /admin.
- Perfiles públicos detallados de especialistas con case studies (MTCH-02 de REQUIREMENTS.md v2) — fuera de esta fase.

</deferred>
