---
phase: 05-selector-de-prefijo-telef-nico
plan: 01
subsystem: ui
tags: [react-phone-number-input, libphonenumber-js, payload, server-actions, e164]

requires:
  - phase: 03-formulario-de-prospeccion
    provides: submitLeadAction, LeadForm.tsx, Leads.contactPhone (text field)
provides:
  - Selector de país (bandera + código, MX por defecto) en /contratar
  - Sincronización controlada a input hidden en formato E.164
  - Validación server-side básica del formato E.164 en submitLeadAction
affects: [06-notificacion-de-leads-por-email]

tech-stack:
  added: [react-phone-number-input@3.4.17, libphonenumber-js@1.13.10]
  patterns: [hidden-input E.164 sync pattern for controlled 3rd-party form widgets]

key-files:
  created: [src/components/PhonePrefixSelect.tsx]
  modified: [src/app/(frontend)/contratar/LeadForm.tsx, src/app/(frontend)/contratar/actions.ts, src/lib/fieldValidators.ts, src/app/(frontend)/globals.css]

key-decisions:
  - "Import por defecto de react-phone-number-input (sin /min ni /max) — ambos incluyen los ~240 países, la diferencia es solo nivel de validación (corrección respecto a la premisa original de CONTEXT.md, confirmada vía Context7 durante research)."
  - "CSS propio re-skinneando .PhoneInput* en vez de importar react-phone-number-input/style.css, para mantener consistencia visual A·Cobalto."

patterns-established:
  - "Componente cliente controlado que espeja su valor a un <input type=\"hidden\"> con el mismo `name` que el Server Action ya lee — permite reemplazar un input nativo por un widget de terceros sin tocar el path de lectura server-side."

requirements-completed: [TEL-01, TEL-02, TEL-03]

coverage:
  - id: D1
    description: "Selector de país (bandera + código) visible en /contratar con México como default"
    requirement: "TEL-01"
    verification:
      - kind: unit
        ref: "tsc --noEmit (typecheck limpio, sin errores)"
        status: pass
    human_judgment: true
    rationale: "Renderizado visual del selector no se comprobó con captura de pantalla en esta sesión — queda como chequeo visual opcional pendiente (ver <verification> punto 4 del PLAN.md)."
  - id: D2
    description: "Cambiar de país no borra el número ya tipeado"
    requirement: "TEL-02"
    verification: []
    human_judgment: true
    rationale: "Comportamiento nativo de la librería (documentado y confirmado vía Context7), no se ejercitó con interacción real de UI en esta sesión."
  - id: D3
    description: "El teléfono llega en E.164 puro a Leads.contactPhone, verificado con un submit real contra la base de datos"
    requirement: "TEL-03"
    verification:
      - kind: integration
        ref: "verify-tel-03.ts (script temporal, ejecutado por el usuario contra la DB real vía submitLeadAction, luego eliminado)"
        status: pass
    human_judgment: false

duration: ~90min (incluye 2 pausas por checkpoints humanos)
completed: 2026-08-02
status: complete
---

# Phase 5: Selector de Prefijo Telefónico Summary

**Selector de país (react-phone-number-input + libphonenumber-js, MX default) reemplaza el input de teléfono crudo en /contratar, con validación E.164 server-side y verificación runtime real contra Payload/Postgres**

## Performance

- **Duration:** ~90 min (incluye tiempo de espera por 2 checkpoints humanos: legitimidad de paquete npm, y conectividad de base de datos)
- **Completed:** 2026-08-02
- **Tasks:** 3 (1 checkpoint + 1 tracer + 1 backstop)
- **Files modified:** 7 (6 código + 1 CSS)

## Accomplishments
- `PhonePrefixSelect.tsx`: Client Component controlado que envuelve `react-phone-number-input`, expone `<input type="hidden" name="contactPhone">` en E.164
- `validatePhoneFormat` en `fieldValidators.ts`: regex E.164 básica, mismo shape que los demás validadores del formulario
- `actions.ts` valida el teléfono solo cuando viene no vacío (campo opcional), sin tocar el path de lectura existente
- CSS `.PhoneInput*` en `globals.css` — visualmente idéntico al resto de campos A·Cobalto, sin importar el stylesheet oficial de la librería
- TEL-03 verificado con un submit real (`submitLeadAction` real, no mock) contra la base Postgres/Neon: `Leads.contactPhone` quedó guardado como `+521234567890` exacto; registro de prueba limpiado después

## Task Commits

1. **Checkpoint: legitimidad de libphonenumber-js** — sin cambios de archivo (gate humano). Aprobado directamente por Juan en el chat, tras verificación cruzada en npm registry (maintainer `catamphetamine`, 22.67M descargas/semana, `1.13.10` = latest).
2. **Tracer: selector end-to-end** — `658f8d8` (feat)
3. **Backstop: verificación TEL-03 real** — sin commit propio (script temporal `verify-tel-03.ts`, nunca entró al repo; creado, ejecutado por Juan contra la DB real, y eliminado sin dejar rastro en `git status`)

**Plan metadata:** `5a34563` (docs: plan 05-01 + COVERAGE.md, generado por el planner)

## Files Created/Modified
- `src/components/PhonePrefixSelect.tsx` - Nuevo Client Component, selector de país controlado
- `src/lib/fieldValidators.ts` - Nueva función `validatePhoneFormat`
- `src/app/(frontend)/contratar/LeadForm.tsx` - Reemplaza `<input type="tel">` por `<PhonePrefixSelect />` + bloque de error
- `src/app/(frontend)/contratar/actions.ts` - Invoca `validatePhoneFormat` antes de `payload.create`
- `src/app/(frontend)/globals.css` - Clases `.PhoneInput*` (re-skin sin CSS oficial)
- `package.json` / `package-lock.json` - Nuevas dependencias

## Decisions Made
- Import por defecto de `react-phone-number-input` (no `/min`) — decisión de CONTEXT.md se mantuvo, pero el research corrigió la justificación original (no existe un `/min` separado más pobre en países; la diferencia real es solo nivel de validación).
- Verificación runtime (build + backstop TEL-03) delegada al entorno de Juan: el sandbox de ejecución de esta sesión no tiene salida de red hacia Postgres/Neon (`ECONNRESET` persistente, confirmado con y sin sandbox de red deshabilitado). El build y el script de verificación corrieron en la máquina de Juan con resultado exitoso.

## Deviations from Plan

### Auto-fixed Issues

Ninguno — plan ejecutado como estaba escrito. La única desviación operativa fue **quién** ejecutó los comandos DB-dependientes (Juan, no el agente), por la limitación de red del sandbox — no una desviación del contenido del plan.

---

**Total deviations:** 0
**Impact on plan:** Ninguno. Cobertura de requisitos sin cambios respecto al plan original.

## Issues Encountered
- El sandbox de ejecución de esta sesión no puede conectar a Postgres/Neon (`ECONNRESET` en `payload migrate` y en cualquier llamada a `getPayload()`), incluso con el sandbox de red deshabilitado explícitamente. Se resolvió pidiéndole a Juan que corriera `npm run build` y el script `verify-tel-03.ts` directamente en su máquina — ambos con resultado exitoso, confirmando que el código funciona correctamente contra la base real.
- `npm run build` mostró un error no relacionado en el hook `postbuild` (`cp: public: No such file or directory`) — la carpeta `public/` no existe en el repo y no tiene historial de git. Preexistente, fuera del alcance de esta fase; no bloqueó el build en sí (`next build` compiló exitosamente antes del postbuild).

## Next Phase Readiness
- Fase 6 (Notificación de Leads por Email) puede asumir que `Leads.contactPhone` llega siempre en E.164 puro cuando está presente — el email de notificación puede mostrarlo directamente sin reformateo.
- Pendiente fuera de v1.1: `public/` folder ausente rompe el paso `postbuild` (`cp -r public .next/standalone/`) — no afecta `next build`/`next dev`, pero sí un deploy `start:standalone`. Anotado como hallazgo, no como blocker de esta fase.

---
*Phase: 05-selector-de-prefijo-telef-nico*
*Completed: 2026-08-02*
