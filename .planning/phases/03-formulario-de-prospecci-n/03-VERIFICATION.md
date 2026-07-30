---
phase: 03-formulario-de-prospeccion
verified: 2026-07-30T00:00:00Z
status: human_needed
score: 7/7 must-haves verified (code-level)
behavior_unverified: 0
overrides_applied: 0
real_bug_found_and_fixed:
  description: "Juan probó /contratar en vivo (primer intento real de este ítem) y encontró un 500 real: 'A \"use server\" file can only export async functions, found object.' `actions.ts` (marcado 'use server') exportaba `LeadFormState` (type) e `initialLeadFormState` (const objeto) además de la función async — Next.js prohíbe cualquier export no-función en un archivo 'use server'. Mismo bug exacto en `aplica-como-experto/actions.ts` (Fase 4)."
  fix: "Se movieron el type y la const a un archivo nuevo sin 'use server' (`contratar/form-state.ts` y `aplica-como-experto/form-state.ts`), importados desde ahí en LeadForm.tsx/ApplyForm.tsx. `actions.ts` en ambas rutas ahora exporta únicamente la función async. Verificado: tsc limpio, `next build` limpio (69s, sin warnings de export)."
  commit: "9f9f2aa"
  reverification_status: "Juan optó por no re-probar en vivo de inmediato ('seguí sin esto por ahora, confío en el fix') — el fix está verificado a nivel de compilación/build pero el re-envío real en navegador queda como el punto #1 de human_verification, ahora con mayor prioridad al ser la segunda vez que se pide."
human_verification:
  - test: "Con `npm run dev` corriendo contra la Neon real (DATABASE_URI configurado), abrir http://localhost:3000/contratar, completar el formulario con datos válidos y enviarlo."
    expected: "El formulario es reemplazado inline por el panel '¡Listo! Ya tenemos tu solicitud.' sin redirect ni recarga, Y aparece un documento nuevo en /admin → Collection Leads (grupo 'Prospección') con status 'Nuevo', con la especialidad seleccionada correctamente relacionada."
    why_human: "Es el flujo de core value del proyecto entero (landing → form → lead capturado). PRIMER INTENTO REAL (2026-07-30): Juan probó este flujo y encontró un 500 real (ver `real_bug_found_and_fixed` arriba) — confirma que la verificación humana no era redundante, era necesaria. El bug ya está corregido y compila limpio, pero el re-envío real en navegador contra Neon aún no se confirmó tras el fix."
  - test: "Enviar el formulario con un campo requerido vacío (p.ej. dejar 'Nombre de empresa' en blanco) y confirmar el mensaje de error en español bajo ese campo, sin perder los demás valores ya escritos."
    expected: "Aparece `<p className=\"form-error\">` en español bajo el campo vacío; el resto de los campos conserva lo ya tecleado; no se crea ningún Lead."
    why_human: "Comportamiento de UX en tiempo real (persistencia de valores no controlados del formulario tras un `useActionState` fallido) — no verificable por grep/inspección estática."
  - test: "A 768px y 375px de ancho, confirmar que `.form-row` colapsa a una columna sin overflow horizontal, y que el honeypot ('website') sigue invisible y no alcanzable por Tab en los 3 breakpoints."
    expected: "Layout de una columna en mobile/tablet sin scroll horizontal; el campo honeypot nunca es visible ni focuseable via teclado."
    why_human: "Auditoría visual/responsive — el CSS estático confirma que las reglas existen y están en los bloques `@media` correctos, pero la ausencia de overflow y el comportamiento real de foco de teclado requieren inspección visual/manual, exactamente como quedó explícitamente diferido en el `<human-check>` de la Task 2 del plan (nunca documentado como ejecutado en el SUMMARY ni en el REVIEW-FIX)."
---

# Phase 3: Formulario de Prospección Verification Report

**Phase Goal:** Una empresa puede completar el formulario de prospección desde la landing y quedar como lead consultable en el admin de Payload — este es el flujo (landing → form → lead capturado) que constituye el core value de la v1.
**Verified:** 2026-07-29
**Status:** human_needed
**Re-verification:** No — initial verification (retroactive; no prior 03-VERIFICATION.md existed)

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Un visitante que abre `/contratar` ve un formulario con los 7 campos de FORM-01 | ✓ VERIFIED | `LeadForm.tsx` renderiza `companyName`, `contactName`, `contactEmail`, `contactPhone`, `especialidad`, `descripcionNecesidad`, `presupuestoEstimado` — nombres exactos, todos con `name=` real (no placeholders) |
| 2 | El select de especialidad muestra las especialidades reales de la Collection `especialidades`, no una lista hardcodeada | ✓ VERIFIED | `page.tsx:20` — `payload.find({ collection: 'especialidades', sort: 'order', limit: 100 })`, mapea `id`/`name` reales de `Especialidades.ts` (campo `name` confirmado); `LeadForm.tsx` renderiza `especialidades.map(...)`, cero opciones hardcodeadas de especialidad |
| 3 | Al enviar el formulario con datos válidos se crea un documento real en `leads` (local API), consultable desde `/admin`, con status inicial `nuevo`, sin depender de email | ✓ VERIFIED (código) / requiere confirmación humana en vivo | `actions.ts:107-109` — `getPayload({config}).create({ collection: 'leads', data })` real dentro de `try/catch`; `data.status` está hardcodeado a `'nuevo'` (línea 91), nunca leído de `formData`; migración `20260728_202626.ts` crea la tabla `leads` con columnas 1:1 con `Leads.ts` (incluye `especialidad_id` FK a `especialidades`, `status` enum `DEFAULT 'nuevo'`); usuario confirmó por terminal que la migración fue aplicada ("Migrated: 20260728_202626 ... Done."). El verificador no pudo confirmar en vivo el conteo de filas en Neon (ver human_verification) |
| 4 | Tras un envío exitoso, el formulario es reemplazado inline por una confirmación en la misma página, sin redirect ni recarga | ✓ VERIFIED | `LeadForm.tsx:16-26` — `if (state.status === 'success') return <div className="lead-card lead-success">...</div>`, mismo componente cliente, sin `redirect()`/`router.push`/`window.location` en ningún archivo del flujo |
| 5 | La Collection `leads` acepta agregar campos nuevos sin rehacer la Collection ni su slug | ✓ VERIFIED | `Leads.ts` es un array `fields` plano con comentario de header documentando explícitamente FORM-04 ("se agregan como entradas nuevas al array `fields`, sin cambiar el `slug`") |
| 6 | Honeypot invisible + guardia de tiempo mínimo descartan bots obvios sin crear documento ni exponer fricción | ✓ VERIFIED | `actions.ts:27-51` — `isHoneypotFilled` chequeado primero (retorna `{status:'success'}` sin `payload.create` si el honeypot viene lleno); `renderedAt` crudo se valida como string ANTES de convertir a número (fix real de WR-01: ausencia/valor no numérico → `NaN` → rechazado, en vez del bug original donde `Number(null)===0` desactivaba el guard); CSS `.form-honeypot { position:absolute; left:-9999px; ... }` (no `display:none`), consistente con la técnica estándar anti-bot y sin fricción para usuarios legítimos |
| 7 | Ningún email/teléfono de contacto se loguea en texto plano; solo mensajes de error genéricos | ✓ VERIFIED | `actions.ts:110-119` — `catch (error) { console.error('Error al crear un lead desde /contratar.', error) ... }` — se loguea el objeto de excepción (fix real de WR-02), nunca el objeto `data` ni `contactEmail`/`contactPhone` de forma explícita en ningún `console.*` del archivo |

**Score:** 7/7 truths verified a nivel de código y build; 3 de esos 7 (truths con impacto de UX/producción real) requieren confirmación humana en vivo antes de dar la fase por completamente cerrada (ver Human Verification Required).

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/collections/Leads.ts` | `CollectionConfig` slug `leads`, 8 fields exactos, `access` control | ✓ VERIFIED | Los 8 fields coinciden exacto con el plan; `access: { create: () => false, read/update/delete: Boolean(req.user) }` — estado CORREGIDO tras el hallazgo de Fase 4 (ver Anti-Patterns / nota de seguridad abajo) |
| `src/app/(frontend)/contratar/page.tsx` | Server Component, fetch real de especialidades, renderiza Nav+LeadForm+Footer | ✓ VERIFIED | `payload.find({collection:'especialidades'...})` real, `dynamic = 'force-dynamic'`, reusa `Nav`/`Footer` sin modificarlos |
| `src/app/(frontend)/contratar/LeadForm.tsx` | Client Component, `useActionState`, 7 campos + honeypot, swap inline | ✓ VERIFIED | `useActionState(submitLeadAction, initialLeadFormState)` presente; honeypot vía `<HoneypotField>` extraído (Fase 4); swap `state.status==='success'` real |
| `src/app/(frontend)/contratar/actions.ts` | Server Action, valida server-side, honeypot+time-guard, `payload.create` | ✓ VERIFIED | Todo el flujo de validación + creación real, sin stubs; usa `validateEspecialidadId` (extraído en Fase 4, compartido con `/aplica-como-experto`) |
| `src/lib/fieldValidators.ts` | `validateRequiredText`/`validateEmailFormat`/`isHoneypotFilled`/`isSubmittedTooFast` + `validateHref` intacto | ✓ VERIFIED | Las 4 funciones existen con la firma exacta del plan; `validateHref` no fue tocado; además se agregó `validateEspecialidadId` (extracción de Fase 4, no rompe nada de Fase 3) |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `LeadForm.tsx` | `actions.ts` | `useActionState(submitLeadAction...)` + `<form action={formAction}>` | ✓ WIRED | Confirmado por grep e inspección |
| `actions.ts` | `Leads.ts` (Collection) | `getPayload({config}).create({collection:'leads', data})` | ✓ WIRED | Confirmado; `data` nunca incluye `status` leído del cliente |
| `page.tsx` | `Especialidades.ts` (Collection) | `payload.find({collection:'especialidades'...})` | ✓ WIRED | Confirmado; campo `name` de `Especialidades.ts` coincide con lo consumido en `page.tsx`/`LeadForm.tsx` |
| `payload.config.ts` | `Leads.ts` | `collections: [Users, Especialidades, Testimonios, Pages, Leads, ...]` | ✓ WIRED | `Pages` preservado (riesgo real detectado por el plan-checker antes de ejecutar, según SUMMARY), `Leads` registrada |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|---------------------|--------|
| `page.tsx` → `LeadForm` prop `especialidades` | `docs.map((doc) => ({id, name}))` | `payload.find({collection:'especialidades', sort:'order', limit:100})` | Sí — Collection real, sin fallback estático | ✓ FLOWING |
| `actions.ts` → `payload.create` | `data` (7 campos + `status` fijo) | Construido campo por campo desde `formData`, nunca spread crudo | Sí — persistencia real vía local API, coincide con schema de la migración aplicada | ✓ FLOWING (código) — confirmación de fila real en Neon pendiente de verificación humana |

### Migration / DB Schema Verification

- `src/migrations/20260728_202626.ts` (`up`) crea `CREATE TABLE "leads"` con columnas `company_name`, `contact_name`, `contact_email`, `contact_phone`, `especialidad_id` (FK a `especialidades`), `descripcion_necesidad`, `presupuesto_estimado` (enum de 6 valores), `status` (enum de 3 valores, `DEFAULT 'nuevo'`) — coincide campo por campo con `src/collections/Leads.ts` actual.
- `src/migrations/index.ts` registra la migración en la cadena (`migrations` array), sin gaps.
- Usuario confirmó por terminal la aplicación real contra Neon: "Migrated: 20260728_202626 ... Done."
- El verificador intentó confirmar en vivo (conteo de filas / `information_schema.columns`) contra la Neon real y recibió `ECONNRESET` en 3 intentos — consistente con el patrón de conectividad intermitente vía VPN ya documentado en Fases 1-3 de este proyecto, no un hallazgo de código.

### Security Finding Resolution (CR-01, tracked across Phase 3 → Phase 4)

`src/collections/Leads.ts` actual tiene `access: { create: () => false, read/update/delete: ({req}) => Boolean(req.user) }`. Esto es el estado FINAL correcto:
- La corrección original de Fase 3 (03-REVIEW-FIX.md, commit `d7962cd`) dejó `create: () => true` para no romper el formulario público, asumiendo que eso era necesario.
- La revisión de Fase 4 encontró que `create: () => true` seguía exponiendo `POST /api/leads` público vía REST/GraphQL, permitiendo saltarse honeypot/guardia de tiempo e inyectar un `status` arbitrario.
- El código actual corrige esto a `create: () => false`, y el comentario en el archivo documenta correctamente que la Local API de Payload usa `overrideAccess: true` por defecto (confirmado contra `payload/dist/collections/operations/local/create.js`), por lo que el Server Action sigue funcionando sin cambios.
- Verificado leyendo el archivo real en disco — coincide exactamente con lo que las instrucciones de esta verificación describen como el estado correcto post-Fase-4.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| FORM-01 | 03-01-PLAN.md | Formulario con 7 campos estándar | ✓ SATISFIED | `LeadForm.tsx` renderiza los 7 campos exactos |
| FORM-02 | 03-01-PLAN.md | Envío crea lead consultable desde admin | ✓ SATISFIED (código) / confirmación en vivo pendiente | `payload.create` real + migración aplicada; ver human_verification |
| FORM-03 | 03-01-PLAN.md | Confirmación visual sin depender de preguntas ClickUp | ✓ SATISFIED | Panel `lead-success` inline, sin redirect |
| FORM-04 | 03-01-PLAN.md | Estructura ampliable sin rehacer la Collection | ✓ SATISFIED | Array `fields` + comentario explícito |

No hay requirements huérfanos: FORM-01 a FORM-04 están mapeados en el plan y todos tienen evidencia.

### Anti-Patterns Found

Ningún `TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/`PLACEHOLDER` encontrado en los 8 archivos modificados por la fase (`Leads.ts`, `page.tsx`, `LeadForm.tsx`, `actions.ts`, `fieldValidators.ts`, `leadOptions.ts`, `HoneypotField.tsx`, `payload.config.ts`). El único match de la palabra "placeholder" es el atributo HTML legítimo `placeholder="Describe el reto..."` en un `<textarea>`, no un marcador de deuda técnica.

Los 3 hallazgos INFO del `03-REVIEW.md` (IN-01, IN-02, IN-03) quedaron explícitamente sin resolver por decisión del usuario, documentada en `03-REVIEW-FIX.md` ("se omitieron por indicación explícita del usuario... no triviales / de refinamiento posterior, no bugs de seguridad"). No son bloqueantes.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| `npx tsc --noEmit` | compila sin error | exit 0, sin output | ✓ PASS |
| `npx next build` | `/contratar` compila como ruta dinámica | `✓ Compiled successfully`, ruta `ƒ /contratar` listada | ✓ PASS |
| Greps estructurales del plan (`collection: 'leads'`, `collection: 'especialidades'`, `useActionState(submitLeadAction`, `Pages` preservado, `validateRequiredText\|validateEmailFormat`, `isHoneypotFilled`, `isSubmittedTooFast`) | conteo ≥ 1 cada uno | todos ≥ 1 | ✓ PASS |
| Conexión directa a Neon (`information_schema.columns` de `leads`) | `node --env-file=.env.local` + `pg` | `ECONNRESET` en 3 intentos | ? SKIP — conectividad intermitente documentada, no se pudo confirmar el conteo de filas en vivo |
| Envío real del formulario vía navegador (dev server) | N/A (requiere servidor corriendo + interacción humana) | no ejecutado | ? SKIP — routed to human verification |

No existe framework de tests (`package.json` no tiene `test` script, no hay archivos `*.test.*`/`*.spec.*`) — consistente con el resto del proyecto en esta etapa; no hay pruebas unitarias que ejecutar para este phase.

### Probe Execution

No aplica — no existen `scripts/*/tests/probe-*.sh` ni probes declarados en el plan/summary de esta fase.

### Human Verification Required

Ver el bloque `human_verification` del frontmatter para el detalle completo. Resumen:

1. **Envío real end-to-end contra Neon** — abrir `/contratar` con dev server + `DATABASE_URI` real, enviar datos válidos, confirmar swap a confirmación inline Y confirmar que el documento aparece en `/admin` → `Leads` con `status: nuevo`. Este es el único ítem que cierra de verdad el core value del proyecto; todo lo demás ya está confirmado a nivel de código/schema/build.
2. **Validación de error en vivo** — enviar con un campo requerido vacío y confirmar el mensaje en español sin pérdida de los demás valores.
3. **Auditoría responsive/honeypot** — confirmar visualmente a 768px/375px que `.form-row` colapsa a una columna sin overflow, y que el honeypot es inalcanzable por teclado.

### Gaps Summary

No se encontraron gaps de código: todos los artefactos son reales (no stubs), están correctamente conectados, compilan limpio (`tsc`, `next build`), y el modelo de datos en la migración aplicada coincide exactamente con la Collection actual. El hallazgo crítico de seguridad (CR-01, acceso público a `leads` vía REST) fue corregido en Fase 3 y luego refinado correctamente en Fase 4 (`create: () => false`), confirmado leyendo el archivo real en disco.

La razón por la que el status no es `passed` es la ausencia de una confirmación humana en vivo del flujo completo (navegador real + Neon real + revisión de `/admin`). **Esta cautela resultó justificada**: en el primer intento real (2026-07-30), Juan encontró un 500 genuino (export inválido en un archivo `'use server'`) que ningún chequeo estático (`tsc`, `next build`, greps) había detectado, porque TypeScript no marca ese patrón como error de tipos — es una restricción específica del runtime de Next.js sobre archivos `'use server'`. El bug ya está corregido (commit `9f9f2aa`) y verificado a nivel de compilación, pero el re-envío real en navegador aún no se confirmó tras el fix — se mantiene como el ítem #1 de human_verification, ahora con evidencia directa de que "no se anticipa que vaya a fallar" fue una expectativa incorrecta la primera vez.

---

_Verified: 2026-07-29_
_Verifier: Claude (gsd-verifier)_
