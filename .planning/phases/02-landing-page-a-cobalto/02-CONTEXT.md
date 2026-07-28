# Phase 2: Landing Page A · Cobalto - Context

**Gathered:** 2026-07-28
**Status:** Ready for planning
**Mode:** Smart discuss (autonomous, batch tables)

<domain>
## Phase Boundary

Entregar la landing completa con la dirección visual A · Cobalto (Sora + Manrope, azul cobalto), responsive, con el contenido dinámico (stats, especialidades, testimonios, tabla comparativa) editable desde el admin de Payload sin tocar código. El copy y el diseño visual están ya aprobados y fijos — esta fase es implementación fiel, no exploración de diseño.

Fuente de verdad visual/copy: `.planning/design-reference/direccion-A-cobalto.html` (HTML/CSS completo de la dirección elegida).

</domain>

<decisions>
## Implementation Decisions

### Modelo de contenido en Payload
- Mixto: **Globals** para secciones únicas de la landing (Hero, Statsband, Proceso, CTA final, configuración de Nav/Footer) y **Collections** para listas repetibles: `Especialidades` (los 8 roles + tags), `Testimonios` (3 casos), y una tabla/Global `Comparacion` para la sección comparativa (filas fijas, no repetible por el usuario — puede ser Global con array field)
- Elegido para que Ari pueda agregar/quitar testimonios o especialidades desde el admin sin tocar código, sin sobre-ingenierizar una tabla comparativa que no necesita ser una collection completa

### Stack visual / CSS
- Portar el CSS del archivo de referencia **casi 1:1** (CSS Modules o global CSS, a discreción del planner/executor según convención de Next.js App Router) — NO reescribir a Tailwind
- Prioridad: fidelidad pixel-perfect al diseño ya aprobado por Ari sobre "estandarización" del código
- Variables CSS (`--ink`, `--cobalt`, `--bg`, etc.) del archivo de referencia se mantienen tal cual

### Responsive
- El diseño de referencia es desktop 1440px únicamente — no hay mockup mobile
- Adaptar con criterio propio: breakpoints estándar (768px tablet, 1024px desktop pequeño), colapsar grids multi-columna (stats, roles, testimonios, steps) a 1-2 columnas en mobile, mantener misma paleta/tipografía/spacing relativo (no reinventar la identidad visual en mobile)
- No se requiere mockup mobile explícito — usar buen criterio de diseño responsive estándar

### Claude's Discretion
- Elección exacta entre CSS Modules vs CSS global vs styled-jsx para portar los estilos — cualquiera que mantenga fidelidad visual y sea idiomático en Next.js App Router
- Estructura interna de componentes React (un componente por sección: Hero, Stats, Especialidades, Proceso, Testimonios, Comparacion, CTA, Nav, Footer)
- Nombres exactos de campos en Payload (slugs, labels) mientras cubran el contenido visible en el HTML de referencia

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- Scaffold de Fase 1 ya existe: `src/payload.config.ts`, `src/collections/Users.ts`, route groups `(payload)/admin`, `(payload)/api`, `(frontend)` — esta fase construye DENTRO de `(frontend)`.
- `.planning/design-reference/direccion-A-cobalto.html` — HTML/CSS completo, es la fuente de verdad para copy exacto y estilos exactos de todas las secciones (Nav, Hero, Stats, Especialidades, Proceso, Testimonios, Comparación, CTA, Footer).

### Established Patterns
- Referencia de repos hermanos (apturio/website): usa `src/blocks/` con `Component.tsx` + `config.ts` por bloque, y `plugin-seo` — útil como patrón si el planner decide usar un page-builder de bloques, aunque para v1 con una sola landing fija puede alcanzar con Globals+Collections simples sin block-builder completo (usar criterio: no sobre-ingenierizar para una sola página).

### Integration Points
- Nav de la landing debe linkear a anchors de la propia página (`#como-funciona`, `#especialidades`, `#resultados`) — ya así en el HTML de referencia, no requiere routing adicional
- El botón "Contratar ahora" del nav y los CTAs de "Buscar mi especialista" apuntan al formulario de prospección (Fase 3 — aún no existe). Por ahora, estos CTAs pueden apuntar a un anchor placeholder (`#prospeccion`) o a una ruta `/contratar` que se implementará en Fase 3 — no bloquear esta fase por eso.
- El botón "Aplica como experto" apunta al flujo de Fase 4 (aún no existe) — mismo tratamiento: placeholder de ruta, no bloqueante.

</code_context>

<specifics>
## Specific Ideas

- Todo el copy exacto (headlines, subcopy, los 8 roles de especialidad con sus descripciones, los 3 testimonios con nombre/rol/empresa, las 6 filas de la tabla comparativa, los 4 pasos del proceso, los 4 stats) está en `.planning/design-reference/direccion-A-cobalto.html` — usar tal cual, no parafrasear.
- Fuentes: Google Fonts Sora (h1-h4) + Manrope (body) — mismas que en el HTML de referencia.
- Paleta: `--cobalt: #2342E8` como color de acento principal.

</specifics>

<deferred>
## Deferred Ideas

- Formulario de prospección real (Fase 3) — los CTAs de esta fase solo enlazan hacia donde vivirá ese formulario, sin implementarlo.
- Colección de especialistas y su página de listado (Fase 4) — la sección "Especialidades" de esta fase muestra los 8 roles como contenido estático de Payload, sin vincular aún a especialistas individuales.
- Página "Aplica como experto" (Fase 4).

</deferred>
