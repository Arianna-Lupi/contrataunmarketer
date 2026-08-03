---
phase: 05-selector-de-prefijo-telef-nico
verified: 2026-08-02T21:40:00Z
status: human_needed
score: 3/5 must-haves verified
behavior_unverified: 1 # TEL-02 (cambio de país no borra el número): código presente y wired, sin test que ejercite la transición
overrides_applied: 0
human_verification:
  - test: "Abrir /contratar en el navegador y confirmar que el campo de teléfono muestra bandera + código de país, con México (+52) preseleccionado por defecto."
    expected: "Se ve un selector de país (bandera MX + '+52') junto al input numérico, en vez del <input type=\"tel\"> crudo anterior."
    why_human: "Es una afirmación de apariencia visual renderizada en el navegador; el código fuente confirma los props correctos (defaultCountry=\"MX\", international, countryCallingCodeEditable={false}) pero esta sesión no tiene forma de renderizar y capturar el DOM real (sin servidor dev disponible / sin acceso a Postgres para levantar la app)."
  - test: "En /contratar, escribir varios dígitos en el campo de teléfono con México seleccionado, luego cambiar el país del selector (ej. a Colombia) y confirmar que los dígitos ya tipeados NO se borran."
    expected: "El número tipeado permanece visible (reformateado al nuevo país si aplica), no se resetea a vacío."
    why_human: "TEL-02 es una invariante de comportamiento en tiempo de ejecución (transición de estado al cambiar país). El código no agrega ningún useEffect que resetee el valor -- lo cual es correcto según el patrón documentado de la librería -- pero ningún test automatizado en el repo ejercita esta transición. Presencia + wiring confirmados; comportamiento no probado. El propio SUMMARY.md (D2) declara `human_judgment: true` con la misma razón."
  - test: "Comparar visualmente el campo de teléfono con el campo 'Email de contacto' en el mismo formulario: mismo borde, padding, tipografía y color de fondo/foco."
    expected: "El selector de teléfono se ve indistinguible del resto de los campos A·Cobalto -- ningún estilo 'de fábrica' de la librería visible."
    why_human: "El CSS en globals.css replica exactamente los valores de .form-input (padding: 12px 14px, border: 1px solid var(--line), border-radius: 8px, background: var(--bg); focus: border-color var(--cobalt), background var(--white)) y se confirmó en node_modules que la librería sí aplica la clase modificadora .PhoneInput--focus vía JS (línea 422-423 de PhoneInputWithCountry.js) -- coincidencia de código muy fuerte -- pero la identidad visual final (alineación de bandera, tamaño de ícono, fuente renderizada) solo se confirma mirando el navegador."
---

# Phase 5: Selector de Prefijo Telefónico Verification Report

**Phase Goal:** Usuario puede ingresar su número de teléfono con un selector de prefijo de país confiable en el formulario de prospección, y ese número llega completo y bien formado hasta el lead guardado en Payload.
**Verified:** 2026-08-02T21:40:00Z
**Status:** human_needed
**Re-verification:** No -- initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | TEL-01: en `/contratar`, el campo de teléfono muestra selector de país (bandera + código) con México por defecto | ? UNCERTAIN (visual) | `PhonePrefixSelect.tsx` usa `defaultCountry="MX"`, `international`, `countryCallingCodeEditable={false}` sobre `PhoneInput` de `react-phone-number-input` -- props correctos y wiring confirmado en `LeadForm.tsx`, pero el renderizado real en el navegador no se capturó en esta sesión (`npm run dev` no disponible en este entorno; SUMMARY.md D1 también declara `human_judgment: true`, sin captura) |
| 2 | TEL-02: cambiar de país después de escribir dígitos no borra el número ya tipeado | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Código no agrega ningún `useEffect` que resetee `value` al cambiar país (verificado leyendo `PhonePrefixSelect.tsx` completo, 21 líneas) -- comportamiento nativo documentado de la librería (confirmado vía Context7 en 05-RESEARCH.md). Ningún test automatizado en el repo ejercita esta transición de estado. SUMMARY.md D2 también declara `verification: []`, `human_judgment: true` |
| 3 | TEL-03: el teléfono llega completo en E.164 al Server Action y se guarda así en `Leads.contactPhone`, verificado con submit real | ✓ VERIFIED | Backstop `verify-tel-03.ts` (script temporal) ejecutado directamente por Juan contra la base Postgres/Neon real vía `submitLeadAction` real (no mock); salida documentada: `TEL-03 VERIFICADO: contactPhone guardado como +521234567890 via submitLeadAction real.`, exit code 0. El sandbox de esta sesión no tiene salida de red hacia Postgres (`ECONNRESET` confirmado al intentar `npm run build`, que falla en el paso `payload migrate` antes de llegar a `next build`) -- evidencia aceptada per instrucción explícita de la tarea, documentada en `05-01-SUMMARY.md` coverage block D3 (`status: pass`) |
| 4 | Teléfono con formato inválido (no vacío, no matchea E.164) se rechaza con mensaje de error en español neutro, mismo patrón que el resto del formulario | ✓ VERIFIED | Spot-check comportamental directo (`npx tsx`, ejecutado en esta sesión) sobre `validatePhoneFormat`: `"1234567890"` → `"Ingresa un teléfono válido con código de país."`, `"+52"` → mismo error, `"+521234567890"` → `null` (válido). `actions.ts` líneas 72-74 invoca el validador solo cuando `contactPhoneRaw.length > 0` y asigna a `errors.contactPhone`; `LeadForm.tsx` línea 82 renderiza `<p className="form-error">{state.errors.contactPhone}</p>`, mismo patrón que `contactEmail`/`companyName` |
| 5 | El selector no usa el CSS oficial de la librería y se ve visualmente idéntico al resto del formulario | ? UNCERTAIN (visual, parcial) | Parte verificable por código: `grep -rn "react-phone-number-input/style.css" src/` no devuelve archivos (0 resultados) -- CSS oficial nunca se importa. `globals.css` define `.PhoneInput`/`.PhoneInput--focus`/`.PhoneInputCountry`/`.PhoneInputCountryIcon`/`.PhoneInputCountrySelectArrow`/`.PhoneInputInput` con valores idénticos a `.form-input`/`.form-input:focus` (mismo padding, border, border-radius, background, tipografía). Se confirmó en `node_modules/react-phone-number-input/modules/PhoneInputWithCountry.js` (línea 422-423) que la librería sí aplica `PhoneInput--focus` como clase condicional en foco, así que el hook CSS existe y está bien apuntado. La identidad visual *final* renderizada no se confirmó con navegador en esta sesión |

**Score:** 3/5 truths verified (1 present + wired, comportamiento no ejercitado por test; 2 requieren confirmación visual humana antes de poder marcarse VERIFIED)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/components/PhonePrefixSelect.tsx` | Client Component que envuelve `PhoneInput` y sincroniza a hidden input E.164 | ✓ VERIFIED | 21 líneas, `'use client'`, `useState<string \| undefined>`, `defaultCountry="MX"`, `international`, `countryCallingCodeEditable={false}`, `<input type="hidden" name="contactPhone" value={value ?? ''} />`. Importado y usado en `LeadForm.tsx` línea 6/81 |
| `src/lib/fieldValidators.ts` (`validatePhoneFormat`) | `(value: string) => string \| null`, regex E.164 | ✓ VERIFIED | Función exportada líneas 63-67, regex `/^\+[1-9]\d{6,14}$/`, mismo shape que `validateEmailFormat`/`validateUrlFormat`. Spot-check comportamental confirma comportamiento correcto |
| `src/app/(frontend)/contratar/LeadForm.tsx` | Reemplaza `<input type="tel">` por `<PhonePrefixSelect />` + bloque de error | ✓ VERIFIED | Línea 81: `<PhonePrefixSelect />`; línea 82: bloque `.form-error`. No queda ningún `<input type="tel" name="contactPhone">` crudo en el archivo |
| `src/app/(frontend)/contratar/actions.ts` | Invoca `validatePhoneFormat` antes de `payload.create`, solo si no vacío | ✓ VERIFIED | Líneas 72-74: `contactPhoneRaw.length > 0 ? validatePhoneFormat(contactPhoneRaw) : null`; línea 90: `data.contactPhone = contactPhoneRaw` sin cambios en el path de lectura (línea 52, `formData.get('contactPhone')`) |
| `src/app/(frontend)/globals.css` (`.PhoneInput*`) | 6 clases, valores idénticos a `.form-input` | ✓ VERIFIED | Líneas 348-394: las 6 clases (`.PhoneInput`, `.PhoneInput--focus`, `.PhoneInputCountry`, `.PhoneInputCountryIcon`, `.PhoneInputCountrySelectArrow`, `.PhoneInputInput`) presentes con valores que replican exactamente `.form-input`/`.form-input:focus` |
| `package.json` (`react-phone-number-input`, `libphonenumber-js`) | Dependencias nuevas, versiones verificadas en checkpoint humano | ✓ VERIFIED | `package.json` declara `^3.4.17`/`^1.13.10` (rango caret, no pin exacto -- desviación menor respecto al plan que pedía versión fijada); `package-lock.json` resuelve exactamente a `3.4.17`/`1.13.10` (mismas versiones aprobadas en el checkpoint humano). `npm ls` confirma instalación real sin drift |
| `verify-tel-03.ts` | Script temporal, eliminado al final del backstop | ✓ VERIFIED (ausente, como se espera) | No existe en el repo; `git status --short` no lo muestra |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `PhonePrefixSelect` hidden input `name="contactPhone"` | `submitLeadAction` | `formData.get('contactPhone')` | ✓ WIRED | Mismo `name`, mismo path de lectura sin cambios (`actions.ts` línea 52) |
| `validatePhoneFormat` (`fieldValidators.ts`) | `actions.ts` | invocación condicional antes de `payload.create` | ✓ WIRED | Líneas 72-74, solo cuando `contactPhoneRaw.length > 0`; confirmado además con spot-check comportamental directo |
| Import default `react-phone-number-input` (sin `/min`/`/max`) | `.PhoneInput*` en `globals.css` | sin `style.css` oficial importado | ✓ WIRED | `PhonePrefixSelect.tsx` línea 4: `import PhoneInput from 'react-phone-number-input'` (sin sufijo); `grep -rn "style.css" src/` → 0 resultados |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| `validatePhoneFormat` acepta E.164 válido | `npx tsx` script directo invocando la función con `"+521234567890"` | `null` (válido) | ✓ PASS |
| `validatePhoneFormat` rechaza formato inválido con mensaje en español neutro | mismo script, casos `"1234567890"`, `"+52"`, `"not-a-phone"` | `"Ingresa un teléfono válido con código de país."` en los 3 casos | ✓ PASS |
| Typecheck del código modificado en esta fase | `npx tsc --noEmit` | Exit 0, sin output/errores | ✓ PASS |
| Build completo (`payload migrate && ... && next build`) | `npm run build` | Falla en `payload migrate` con `ECONNRESET` contra Postgres/Neon | ? SKIP (limitación de entorno documentada, no error de código -- confirmado idéntico al patrón reportado en 05-01-SUMMARY.md) |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| TEL-01 | 05-01-PLAN.md | Selector de país (bandera+código), default LATAM sensato | ? NEEDS HUMAN | Wiring y props correctos en código; render visual no confirmado en esta sesión |
| TEL-02 | 05-01-PLAN.md | No se borra el número al cambiar de país | ? NEEDS HUMAN | Código presente y correcto (sin `useEffect` que rompa el comportamiento nativo); comportamiento no ejercitado por ningún test |
| TEL-03 | 05-01-PLAN.md | Teléfono llega en E.164 puro a `Leads.contactPhone`, verificado con submit real | ✓ SATISFIED | Backstop ejecutado exitosamente por Juan contra la DB real (evidencia documentada, exit 0) |

Sin requisitos huérfanos: REQUIREMENTS.md mapea únicamente TEL-01/02/03 a Phase 5, coincide 1:1 con `requirements: [TEL-01, TEL-02, TEL-03]` en el frontmatter del plan.

### Anti-Patterns Found

Ninguno. Se escaneraron los 5 archivos modificados/creados en esta fase (`PhonePrefixSelect.tsx`, `fieldValidators.ts`, `LeadForm.tsx`, `actions.ts`, `globals.css`) buscando `TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/`PLACEHOLDER`/handlers vacíos/datos hardcodeados. Único match fue el atributo HTML legítimo `placeholder="Describe el reto..."` en un `<textarea>` no relacionado con esta fase -- no es un marcador de deuda técnica.

### Human Verification Required

Ver frontmatter `human_verification` -- 3 ítems, resumidos:

1. **Renderizado visual del selector (TEL-01)** -- confirmar bandera + "+52" visibles por defecto en `/contratar`.
2. **Comportamiento al cambiar de país (TEL-02)** -- escribir dígitos, cambiar país, confirmar que no se borran.
3. **Identidad visual con el resto del formulario** -- comparar el campo de teléfono contra `contactEmail` (mismo borde/padding/tipografía).

### Gaps Summary

No hay gaps que bloqueen el objetivo de la fase -- todo el código, wiring y validación server-side están presentes, correctos y, donde fue posible, comprobados con evidencia comportamental directa (TEL-03 vía backstop real contra DB, validación de formato vía spot-check). Lo que falta es exclusivamente confirmación visual/interactiva en navegador de TEL-01 y TEL-02, algo que ni esta sesión de verificación ni la sesión de ejecución (por la misma limitación de conectividad a Postgres/Neon que impide levantar `npm run dev`/`next build` completo) pudieron ejercitar directamente. El propio `05-01-SUMMARY.md` ya declara esto explícitamente en su bloque `coverage` (D1 y D2 con `human_judgment: true`), así que no hay discrepancia entre lo reportado y lo verificado -- solo falta el paso humano final antes de dar la fase por completamente cerrada.

---

*Verified: 2026-08-02T21:40:00Z*
*Verifier: Claude (gsd-verifier)*
