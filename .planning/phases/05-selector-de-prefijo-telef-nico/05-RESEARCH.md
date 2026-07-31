# Phase 5: Selector de Prefijo Telefónico - Research

**Researched:** 2026-07-31
**Domain:** Selector de prefijo de país en formulario React (Client Component controlado + Next.js Server Action), librería `react-phone-number-input` + `libphonenumber-js`
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Selector de país — UX**
- Librería: `react-phone-number-input` + `libphonenumber-js`, import default (no la variante `/min`, que excluye la mayoría de países LATOAM)
- País por defecto: México
- Sincronización con el Server Action: Client Component controlado que escribe a un `<input type="hidden" name="contactPhone">` en formato E.164 — el `name="contactPhone"` actual del `<input type="tel">` en `LeadForm.tsx` se reemplaza por este hidden
- Estilo visual: CSS propio del proyecto (A·Cobalto), sin el CSS default de la librería

**Validación y almacenamiento**
- Formato de guardado en `Leads.contactPhone`: E.164 puro (ej. `+521234567890`)
- Validación server-side en v1.1: básica — no vacío + formato E.164 con regex simple (`/^\+[1-9]\d{6,14}$/` o similar), NO validación estricta con `libphonenumber-js` en servidor (eso es TELV2-01, deferido)
- Si el hidden input no se llena (JS deshabilitado o bug de sincronización): el Server Action rechaza igual que hoy rechaza otros campos requeridos — mismo patrón de error humanizado
- Mensajes de error: español neutro, mismo estilo que el resto de `actions.ts`

> Nota de research: la justificación de "no la variante `/min`" en la decisión de arriba parte de una premisa incorrecta (ver Summary y Assumptions Log de este documento) — el import por defecto sin sufijo YA ES el bundle "min", no hay una variante distinta a evitar. La acción resultante (usar el import por defecto) sigue siendo la correcta.

### Claude's Discretion
- Nombre exacto del componente (`PhonePrefixSelect` u otro) y su ubicación en `src/app/(frontend)/contratar/`
- Detalle exacto del regex de validación básica server-side

### Deferred Ideas (OUT OF SCOPE)
- TELV2-01: Validación server-side estricta con `libphonenumber-js` — agregar solo si en la práctica llegan teléfonos inválidos (ya en REQUIREMENTS.md v2).
</user_constraints>

## Summary

Esta fase reemplaza el `<input type="tel" name="contactPhone">` actual de `LeadForm.tsx` por un componente controlado `PhonePrefixSelect` que envuelve `react-phone-number-input`, con `defaultCountry="MX"`, `international` y `countryCallingCodeEditable={false}`. El valor E.164 se sincroniza a un `<input type="hidden" name="contactPhone">`, así el path de lectura existente en `submitLeadAction` (`formData.get('contactPhone')`) no cambia. Todo esto ya está resuelto y locked en `05-CONTEXT.md`, `05-PATTERNS.md` y `05-UI-SPEC.md` — este documento verifica esas decisiones contra la documentación oficial de la librería (vía Context7) y el registro npm, y corrige una premisa incorrecta detectada en `05-CONTEXT.md`.

**Corrección importante:** `05-CONTEXT.md` justifica usar el import por defecto ("no la variante `/min`, que excluye la mayoría de países LATAM") con una premisa equivocada. Según la documentación oficial (README + autodocs vía Context7), el import por defecto `react-phone-number-input` (sin sufijo) **ES** el bundle "min" — no existe un `/min` más liviano y distinto que excluya países. La diferencia real entre `min` (default) y `max` (`react-phone-number-input/max`) es solo el nivel de validación (longitud básica vs. validación estricta de patrón + detección de tipo de número), no la lista de países: ambos incluyen los mismos ~240 países. La acción resultante (usar el import por defecto) sigue siendo correcta — solo cambia el motivo. Ver Assumptions Log.

**Primary recommendation:** Instalar `react-phone-number-input@^3.4.17` + `libphonenumber-js@^1.13.10`, usar el import por defecto (`import PhoneInput from 'react-phone-number-input'`, sin `/min` ni `/max`), NO importar `react-phone-number-input/style.css`, y re-skinnear con las clases `.PhoneInput`/`.PhoneInputCountry`/`.PhoneInputCountryIcon`/`.PhoneInputCountrySelectArrow`/`.PhoneInputInput` ya definidas en `05-UI-SPEC.md` (verificadas contra el `style.css` real de la librería, no solo el resumen de autodocs).

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| TEL-01 | Usuario elige un prefijo de país (bandera + código) con país por defecto sensato para LATAM | `defaultCountry="MX"` prop verificado vía Context7; librería trae flags SVG embebidas por defecto, sin paquete de iconos adicional |
| TEL-02 | El número no se borra ni se resetea al cambiar de país durante el llenado | Comportamiento nativo confirmado en `05-UI-SPEC.md`/`05-PATTERNS.md`: cambiar `country` reformatea el "national significant number" existente sin resetear `value`; no requiere estado adicional en `PhonePrefixSelect` |
| TEL-03 | El teléfono llega completo en E.164 al Server Action y se guarda así en `Leads.contactPhone` | `value`/`onChange` de `PhoneInput` ya produce E.164 (string) o `undefined` cuando está vacío — verificado vía Context7 (docs oficiales: "`value` for the E.164 formatted phone number"); se mapea 1:1 al hidden input `name="contactPhone"` que ya lee `actions.ts` |
</phase_requirements>

## Project Constraints (from CLAUDE.md)

- **Stack fijo:** Payload CMS + Neon (Postgres) + Hostinger — no explorar alternativas. Esta fase no toca infraestructura, solo frontend/Server Action, así que no hay conflicto.
- **Diseño:** Debe respetar la dirección visual A · Cobalto ya validada; no rediseñar desde cero. Cumplido — `05-UI-SPEC.md` reutiliza `.form-input`/`.form-label`/`.form-error` y solo agrega clases `.PhoneInput*` con los mismos tokens de color/tipografía/spacing existentes.
- **Copy:** El copy de la landing ya está aprobado — usar tal cual. No aplica cambio de copy en esta fase (label "Teléfono de contacto (opcional)" se mantiene sin cambios).
- **GSD Workflow Enforcement:** Todo cambio de archivo debe pasar por un comando GSD (`/gsd-execute-phase` para esta fase) — no ediciones directas fuera del flujo.
- **CSS hand-rolled, sin Tailwind ni librería de UI:** confirmado en el repo (no hay `tailwind.config.*` ni `components.json`) — el override de `react-phone-number-input` debe seguir este mismo patrón (CSS puro en `globals.css`), sin introducir CSS-in-JS ni CSS Modules.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Selección de país + formateo E.164 en vivo | Browser / Client | — | `PhonePrefixSelect` es un Client Component controlado (`'use client'`); toda la lógica de país/formato corre en el navegador vía `react-phone-number-input` + `libphonenumber-js`, sin red |
| Serialización del valor hacia el submit del form | Browser / Client | — | El hidden input mirror (`<input type="hidden" name="contactPhone">`) es puramente cliente; el navegador lo incluye en el `FormData` nativo al hacer submit |
| Validación básica de formato (no vacío + regex E.164) | API / Backend | — | `submitLeadAction` (Server Action) es la única fuente de verdad server-side; el cliente no bloquea el submit con validación en vivo (decisión ya locked: "sin estado invalid-mientras-tipea") |
| Persistencia del teléfono en E.164 puro | Database / Storage | API / Backend | `Leads.contactPhone` (`text`, `maxLength: 30`) ya soporta E.164 sin migración; el Server Action solo pasa el string validado a `payload.create` |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `react-phone-number-input` | 3.4.17 [VERIFIED: npm registry] | Componente `PhoneInput` (selector de país + input de número) | Librería de referencia del ecosistema React para este problema — 2.66M descargas semanales [VERIFIED: npm registry], mantenida activamente (última publicación 2026-05-29), repo público en GitLab, `OK` en el gate de legitimidad |
| `libphonenumber-js` | 1.13.10 [VERIFIED: npm registry] | Motor de parsing/formateo E.164 usado internamente por `react-phone-number-input` y disponible para validación estricta futura (TELV2-01) | Port JS del `libphonenumber` de Google, 22.6M descargas semanales [VERIFIED: npm registry], ya es dependencia transitiva de `react-phone-number-input` (`^1.13.4`) — instalarlo explícito solo fija la versión y prepara TELV2-01, no cambia el runtime actual |

### Supporting
No se requieren librerías adicionales. `react-phone-number-input` trae sus propias dependencias transitivas (`classnames`, `country-flag-icons`, `input-format`, `prop-types`) — no se instalan a mano.

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `react-phone-number-input` (with country select) | Lista estática de prefijos hardcodeada (propuesta original en `ARCHITECTURE.md` Pattern 1, superada por `05-CONTEXT.md`) | Requiere mantener a mano ~240 países, banderas y validación de formato; ya descartada por decisión explícita del usuario |
| Import por defecto (`react-phone-number-input`) | `react-phone-number-input/max` | `max` agrega validación estricta de patrón + detección de tipo de número (+65KB), innecesario en v1.1 porque la validación server-side es solo regex básica (TELV2-01 deferida) |
| `react-phone-number-input/style.css` (CSS oficial) | CSS propio (locked) | El CSS oficial no respeta A·Cobalto; `05-UI-SPEC.md` ya define el override completo con las clases reales de la librería |

**Installation:**
```bash
npm install react-phone-number-input libphonenumber-js
```

**Version verification:** Verificado contra el registro npm en esta sesión:
```bash
npm view react-phone-number-input version   # → 3.4.17 (publicado 2026-05-29)
npm view libphonenumber-js version           # → 1.13.10 (publicado 2026-07-30)
```
`react-phone-number-input` declara `libphonenumber-js: ^1.13.4` como dependencia interna — instalar `libphonenumber-js@1.13.10` explícitamente no genera conflicto (npm deduplica a una sola copia que satisface ambos rangos).

## Package Legitimacy Audit

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| `react-phone-number-input` | npm | última versión publicada 2026-05-29 | 2.67M/semana | `gitlab.com/catamphetamine/react-phone-number-input` | OK | Aprobado |
| `libphonenumber-js` | npm | última versión publicada 2026-07-30 (ayer) | 22.7M/semana | `gitlab.com/catamphetamine/libphonenumber-js` | SUS (`too-new`) | Flagged — planner debe agregar `checkpoint:human-verify` antes de instalar |

**Nota sobre el verdict SUS de `libphonenumber-js`:** el flag `too-new` se dispara únicamente porque la última versión se publicó hace 1 día. Este es un patrón de falso positivo esperable para esta librería específica: publica releases muy frecuentes (semanales o más seguido) porque su contenido principal son metadatos de numeración telefónica por país, que cambian con regularidad — no es indicativo de riesgo de supply-chain. Con todo, el gate exige mantener el disposition `SUS` de forma no condicional: el plan debe incluir un `checkpoint:human-verify` antes de `npm install libphonenumber-js` (confirmar visualmente en npmjs.com/package/libphonenumber-js que la versión y el mantenedor — `catamphetamine`, el mismo autor de `react-phone-number-input`, con 22M+ descargas/semana sostenidas históricamente — no cambiaron de forma sospechosa).

**Packages removed due to [SLOP] verdict:** ninguno
**Packages flagged as suspicious [SUS]:** `libphonenumber-js` — ver nota arriba, checkpoint humano requerido antes de instalar

## Architecture Patterns

### System Architecture Diagram

```
Usuario en /contratar
      │
      ▼
LeadForm.tsx (Client Component, form action={formAction})
      │
      ├─▶ PhonePrefixSelect (Client Component, 'use client')
      │       │
      │       ├─ PhoneInput (react-phone-number-input)
      │       │     ├─ selección de país (dropdown nativo invisible
      │       │     │   superpuesto sobre bandera + código)
      │       │     └─ AsYouType formatting (libphonenumber-js, en cliente)
      │       │
      │       └─ onChange(value: string | undefined) ──▶ setState(value)
      │                                                        │
      │                                                        ▼
      │                                   <input type="hidden" name="contactPhone"
      │                                          value={value ?? ''} />
      │
      ▼ (submit nativo del <form>, FormData incluye el hidden input)
submitLeadAction (Server Action, actions.ts)
      │
      ├─ formData.get('contactPhone') → contactPhoneRaw (sin cambios)
      ├─ contactPhoneRaw.length > 0 ? validatePhoneFormat(contactPhoneRaw) : skip
      │       │
      │       └─ regex /^\+[1-9]\d{6,14}$/ (nueva función en fieldValidators.ts)
      │
      ├─ si falla → errors.contactPhone → state.errors.contactPhone (re-render con .form-error)
      │
      └─ si pasa → data.contactPhone = contactPhoneRaw ──▶ payload.create('leads', data)
                                                                    │
                                                                    ▼
                                                        Leads.contactPhone (text, E.164 puro)
```

### Recommended Project Structure
```
src/
├── components/
│   └── PhonePrefixSelect.tsx   # nuevo — Client Component controlado, mismo nivel que HoneypotField.tsx
├── app/(frontend)/contratar/
│   ├── LeadForm.tsx             # modificar — swap del <input type="tel"> por <PhonePrefixSelect />
│   └── actions.ts                # modificar — agregar validatePhoneFormat al flujo existente
├── lib/
│   └── fieldValidators.ts        # modificar — agregar validatePhoneFormat
└── app/(frontend)/globals.css    # modificar — agregar bloque .PhoneInput* bajo "LEAD FORM (Fase 3)"
```
(Estructura ya resuelta en `05-PATTERNS.md`; se repite aquí solo como confirmación de que no requiere carpetas nuevas.)

### Pattern 1: Controlled PhoneInput + hidden input mirror
**What:** `PhonePrefixSelect` mantiene el estado (`useState<string | undefined>`) y refleja el valor E.164 en un `<input type="hidden">` con el mismo `name` que ya lee el Server Action.
**When to use:** Cuando el componente de UI no puede (o no debe) ser un `<input>` nativo compatible con `FormData` por sí mismo — patrón estándar para integrar librerías de terceros con Server Actions basados en `<form action={...}>` nativo de Next.js.
**Example:**
```tsx
// Source: Context7 /catamphetamine/react-phone-number-input (README + api-reference/phone-input.md)
'use client'
import { useState } from 'react'
import PhoneInput from 'react-phone-number-input'

export function PhonePrefixSelect() {
  const [value, setValue] = useState<string | undefined>()
  return (
    <>
      <PhoneInput
        defaultCountry="MX"
        international
        countryCallingCodeEditable={false}
        value={value}
        onChange={setValue}
      />
      <input type="hidden" name="contactPhone" value={value ?? ''} />
    </>
  )
}
```

### Pattern 2: Cambio de país no resetea el número (TEL-02)
**What:** Es comportamiento nativo de `react-phone-number-input` — al cambiar `country` (vía el dropdown), la librería reformatea el "national significant number" ya tipeado hacia el nuevo país en lugar de vaciar `value`.
**When to use:** No requiere código adicional; NO implementar un `useEffect` que resetee `value` al detectar cambio de país (sería contraproducente y rompería TEL-02).
**Example:** No aplica código — es responsabilidad interna de la librería. Confirmado como comportamiento de referencia en `05-UI-SPEC.md`/`05-PATTERNS.md`.

### Anti-Patterns to Avoid
- **Importar `react-phone-number-input/style.css`:** rompe la decisión locked de CSS propio A·Cobalto — el override completo ya está en `05-UI-SPEC.md`, no se debe importar el CSS oficial ni siquiera "temporalmente".
- **Usar `react-phone-number-input/max` "para más seguridad":** no aporta nada en v1.1 (la validación estricta está deferida a TELV2-01) y agrega ~65KB sin beneficio — ver corrección de la premisa min/max abajo.
- **Estilizar `.PhoneInputCountrySelect` quitándole `opacity: 0` o `position: absolute`:** ese elemento es el `<select>` nativo invisible superpuesto sobre la bandera+flecha para mantener accesibilidad de teclado/click; cambiar su posicionamiento rompe la interacción sin cambiar visualmente nada.
- **Validar el teléfono en vivo mientras el usuario tipea:** `05-UI-SPEC.md` decide explícitamente no hacerlo (consistente con el resto de `LeadForm.tsx`, donde toda la validación es post-submit vía `state.errors`).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Lista de países + banderas + códigos de marcado | Array hardcodeado de ~240 países con SVGs propios | `react-phone-number-input` (trae flags embebidas) | Mantener esa lista a mano es exactamente el tipo de problema "deceptively complex" que ya descartó `05-CONTEXT.md` al elegir la librería sobre el enfoque original de `ARCHITECTURE.md` |
| Formateo AsYouType / normalización a E.164 en cliente | Regex propio de formateo por país | `libphonenumber-js` (vía `react-phone-number-input`) | Cada país tiene reglas de formato distintas (longitud, agrupación de dígitos); reimplementar esto es propenso a errores y ya está resuelto por Google's libphonenumber (que es lo que porta esta librería) |

**Key insight:** El único código nuevo "hand-rolled" que sí corresponde a este proyecto es la validación server-side básica (`validatePhoneFormat`, un regex simple) — eso es intencional y locked (v1.1 no necesita más), no un caso de reinventar la rueda.

## Common Pitfalls

### Pitfall 1: Confundir `/min` con "excluye países LATAM"
**What goes wrong:** Asumir que hay que evitar `react-phone-number-input/min` porque "excluye la mayoría de países LATAM" (como dice literalmente `05-CONTEXT.md`) y, por confusión, terminar importando `/max` pensando que es necesario para cobertura de países.
**Why it happens:** El nombre "min" sugiere (incorrectamente) un catálogo de países reducido; en realidad "min" se refiere solo al nivel de metadata de validación, no a qué países aparecen en el dropdown.
**How to avoid:** Usar el import por defecto (`import PhoneInput from 'react-phone-number-input'`, sin sufijo) — que YA ES el bundle "min" y ya incluye los ~240 países. No existe un import separado `/min` que sea "peor"; el nombre del import por defecto y "min" son la misma cosa.
**Warning signs:** Si en algún momento el código importa desde `react-phone-number-input/max` o `/min` explícitamente, es una señal de que alguien intentó "corregir" esto sin conocer el detalle — no hace falta ningún sufijo.

### Pitfall 2: El hidden input no se actualiza a tiempo para el submit
**What goes wrong:** En teoría, si `onChange` fuera asíncrono o debounced, el `<input type="hidden">` podría no reflejar el último valor tipeado al momento del submit.
**Why it happens:** No aplica aquí — `onChange` de `PhoneInput` es síncrono y dispara `setValue` inmediatamente, y React garantiza que el re-render (con el hidden input actualizado) ocurre antes de que el usuario pueda hacer submit en una interacción normal de UI.
**How to avoid:** No agregar `debounce`/`throttle` al `onChange` de `PhonePrefixSelect`. Mantenerlo como está en el patrón (`onChange={setValue}` directo).
**Warning signs:** Si un submit real (TEL-03, verificado en el criterio de éxito) guarda un valor distinto al último mostrado en el input — señal de que se introdujo algún retraso en la sincronización.

### Pitfall 3: `countryCallingCodeEditable={false}` mal combinado con `international`
**What goes wrong:** Si se omite `international` pero se deja `countryCallingCodeEditable={false}`, el campo puede no mostrar el prefijo (`+52`) de forma consistente, generando confusión visual sobre el país seleccionado.
**Why it happens:** Ambos props trabajan juntos: `international` fuerza el formato con `+CC` visible; `countryCallingCodeEditable={false}` bloquea que el usuario lo borre a mano.
**How to avoid:** Usar ambos props juntos, exactamente como locked en `05-CONTEXT.md`/`05-UI-SPEC.md` — no omitir ninguno.
**Warning signs:** El campo muestra solo el número nacional sin el `+52` visible pese a tener un país seleccionado.

## Code Examples

Patrones verificados vía Context7 (`/catamphetamine/react-phone-number-input`):

### Import correcto (sin `/min` ni `/max`, sin CSS oficial)
```tsx
// Source: Context7 /catamphetamine/react-phone-number-input, README.md
import PhoneInput from 'react-phone-number-input'
// NO: import 'react-phone-number-input/style.css'  ← visuales vienen de globals.css (05-UI-SPEC.md)
```

### Estructura HTML real renderizada (para el CSS override)
```html
<!-- Source: style.css real del paquete (verificado vía WebFetch del archivo fuente en GitHub,
     NO coincide con el resumen de autodocs que menciona .PhoneInputContainer como raíz) -->
<div class="PhoneInput">
  <div class="PhoneInputCountry">
    <div class="PhoneInputCountryIcon"><img class="PhoneInputCountryIconImg" /></div>
    <select class="PhoneInputCountrySelect"><!-- opciones de país --></select>
    <div class="PhoneInputCountrySelectArrow"></div>
  </div>
  <input class="PhoneInputInput" type="tel" />
</div>
```
Esto confirma que las clases usadas en `05-UI-SPEC.md` (`.PhoneInput` como raíz, no `.PhoneInputContainer`) son correctas.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|---------------|--------|
| Lista estática de prefijos hardcodeada (propuesta original en `ARCHITECTURE.md` Pattern 1) | `react-phone-number-input` + `libphonenumber-js` | Decisión tomada en `05-CONTEXT.md` (2026-07-31) | Menos mantenimiento manual de la lista de países, formateo E.164 correcto garantizado por la librería en vez de un regex casero |

**Deprecated/outdated:** ninguno relevante para esta fase — librería activa, sin avisos de deprecación (`deprecated: false` en el registro npm para ambos paquetes).

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `libphonenumber-js@1.13.10` es una versión legítima pese al flag `SUS` por "too-new" (publicada hace 1 día) | Package Legitimacy Audit | Bajo — el patrón de releases frecuentes de esta librería específica es conocido y el paquete tiene 22.7M descargas/semana sostenidas; aun así, requiere `checkpoint:human-verify` antes de instalar por protocolo |
| A2 | No hay incompatibilidades conocidas entre `react-phone-number-input` y React 19 / Next.js 16 App Router | Architecture Patterns / State of the Art | Bajo-Medio — no se encontraron issues reportados en búsqueda web (confianza LOW por ser solo WebSearch sin fuente oficial), pero los peer deps son permisivos (`react: >=16.8`) y el patrón es un Client Component controlado estándar sin APIs de navegador problemáticas para SSR |

**Nota:** El error de premisa original en `05-CONTEXT.md` sobre "`/min` excluye países LATAM" NO se lista aquí como assumption pendiente de confirmar — ya fue corregido con evidencia HIGH-confidence en este documento (ver Summary). Se documenta ahí, no aquí, porque ya está resuelto, no pendiente.

## Open Questions

Ninguna — las tres decisiones de `05-CONTEXT.md` (librería, país default, patrón de sincronización, formato de guardado) están completas y verificadas contra documentación oficial. La única corrección necesaria (premisa min/max) no cambia ninguna acción del plan, solo su justificación.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| npm registry access | `npm install react-phone-number-input libphonenumber-js` | ✓ | npm 11.6.2 | — |
| Node.js | build/dev del proyecto | ✓ | v24.13.0 (proyecto requiere `>=20.9.0`) | — |

**Missing dependencies with no fallback:** ninguna.
**Missing dependencies with fallback:** ninguna — esta fase no depende de servicios externos en runtime (todo el procesamiento de teléfono ocurre en cliente/servidor propio, sin llamadas a APIs de terceros).

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-------------------|
| V2 Authentication | No | No aplica — este formulario es público, sin auth |
| V3 Session Management | No | No aplica |
| V4 Access Control | No | `Leads.create` ya está bloqueado (`access.create: () => false`) — el Server Action usa la Local API con `overrideAccess` implícito, sin cambios en esta fase |
| V5 Input Validation | Sí | Regex acotado con cuantificador finito `{6,14}` (`/^\+[1-9]\d{6,14}$/`) — sin riesgo de ReDoS (sin backtracking catastrófico posible: no hay grupos anidados ni cuantificadores superpuestos); patrón consistente con `validateEmailFormat`/`validateUrlFormat` ya existentes en `fieldValidators.ts` |
| V6 Cryptography | No | No aplica — el teléfono se guarda en texto plano en `Leads.contactPhone` (mismo tratamiento que hoy, sin cambio de sensibilidad de dato) |

### Known Threat Patterns for este stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|-----------------------|
| ReDoS vía regex de validación de teléfono | Denial of Service | Regex con cuantificador acotado (`{6,14}`, máx. 15 caracteres), sin grupos anidados — ya cumplido por el regex locked en `05-CONTEXT.md` |
| Bypass de validación cliente enviando un `POST` directo sin pasar por `PhonePrefixSelect` (ej. `contactPhone` con HTML/script embebido) | Tampering | `submitLeadAction` es la única fuente de verdad — valida `contactPhoneRaw` server-side antes de persistir, igual que ya hace con `companyName`/`contactEmail`; Payload además trata `contactPhone` como `text` plano (sin `richText`), por lo que no hay riesgo de inyección de HTML renderizado en el admin |
| Reflejo de valor previo sin sanitizar en el hidden input al cambiar de país (XSS reflejado en el DOM) | Tampering / Info Disclosure | `value` viene siempre de `libphonenumber-js` (motor determinístico de formateo numérico) — nunca de un string arbitrario del usuario sin procesar; no hay superficie de inyección aquí |

## Sources

### Primary (HIGH confidence)
- Context7 `/catamphetamine/react-phone-number-input` — props API (`defaultCountry`, `international`, `countryCallingCodeEditable`, `value`/`onChange`), estructura de metadata (`min`/`max`/`mobile`), estructura de clases CSS
- `npm view react-phone-number-input` / `npm view libphonenumber-js` — versión, fecha de publicación, dependencias, peer dependencies, ausencia de `postinstall` script
- WebFetch directo de `style.css` fuente en GitHub (`catamphetamine/react-phone-number-input`) — confirmación de que `.PhoneInput` (no `.PhoneInputContainer`) es la clase raíz real
- `gsd-tools query package-legitimacy check` — verdicts OK/SUS para ambos paquetes

### Secondary (MEDIUM confidence)
- Context7 autodocs (`_autodocs/styling-and-customization.md`) — mencionaba `.PhoneInputContainer` como raíz, contradicho por el `style.css` real; se prioriza la fuente primaria (código) sobre el resumen autogenerado

### Tertiary (LOW confidence)
- WebSearch sobre compatibilidad React 19 / Next.js App Router — sin resultados específicos, solo ausencia de issues reportados

## Metadata

**Confidence breakdown:**
- Standard Stack: HIGH — versiones verificadas en npm registry esta sesión, props API confirmada vía Context7 oficial
- Architecture: HIGH — patrón ya validado en `05-PATTERNS.md`/`05-UI-SPEC.md` (previamente aprobados) y confirmado contra fuente real de la librería
- Pitfalls: HIGH para el pitfall de min/max (verificado contra README oficial); LOW para compatibilidad React 19 (solo WebSearch, sin issues negativos encontrados)

**Research date:** 2026-07-31
**Valid until:** 2026-08-14 (14 días — librería de metadata telefónica con releases frecuentes; revalidar versión de `libphonenumber-js` si el plan se ejecuta después de esa fecha)
