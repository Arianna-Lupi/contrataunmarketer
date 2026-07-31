# Phase 5: Selector de Prefijo Telefónico - Pattern Map

**Mapped:** 2026-07-31
**Files analyzed:** 4 (1 new component, 3 modified)
**Analogs found:** 4 / 4

**Note on library choice:** `05-CONTEXT.md` locks `react-phone-number-input` + `libphonenumber-js` as the implementation library (superseding the static-list approach originally proposed in `ARCHITECTURE.md` Pattern 1). Patterns below follow `05-CONTEXT.md` and `05-UI-SPEC.md` (both more recent/specific than `ARCHITECTURE.md`), while reusing this codebase's existing form/validation conventions for everything around the library (imports, error handling, CSS class naming, server validation style).

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|--------------------|------|-----------|-----------------|----------------|
| `src/components/PhonePrefixSelect.tsx` (new) | component (form control, client) | request-response (controlled input → hidden field) | `src/components/HoneypotField.tsx` | role-match (form-field component pattern; not a controlled-input analog, but closest existing client form component) |
| `src/app/(frontend)/contratar/LeadForm.tsx` (modify) | component (form, client) | request-response | itself (existing file, same file modified) | exact |
| `src/app/(frontend)/contratar/actions.ts` (modify) | server action | request-response / CRUD (validate + create) | itself (existing file, same file modified) | exact |
| `src/lib/fieldValidators.ts` (modify — add phone validator) | utility (validation) | transform | `validateEmailFormat` / `validateUrlFormat` in same file | exact |
| `src/app/(frontend)/globals.css` (modify — add `.PhoneInput*` classes) | config/style | n/a | `.form-input`/`.form-select` block, same file lines 321-346 | exact |

## Pattern Assignments

### `src/components/PhonePrefixSelect.tsx` (new component, client)

**Analog:** `src/components/HoneypotField.tsx` (structural pattern: small, focused, reusable client-side form-field component that plugs into `LeadForm.tsx`'s native `<form action={formAction}>` via a plain HTML input) + `05-UI-SPEC.md` Component Contract (authoritative prop/behavior spec) + `05-CONTEXT.md` (library choice).

**Structural pattern from `HoneypotField.tsx`** (full file, 16 lines):
```tsx
export function HoneypotField({ renderedAt }: { renderedAt: number }) {
  return (
    <>
      <div className="form-honeypot" aria-hidden="true">
        <label htmlFor="website-hp">No completar este campo</label>
        <input id="website-hp" type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="renderedAt" value={renderedAt} />
    </>
  )
}
```
Takeaway: small standalone component exported by name, no default export, colocated in `src/components/` (not a feature folder) because it is a pure, reusable client-side form fragment — same placement logic applies to `PhonePrefixSelect`.

**Required implementation shape** (from `05-CONTEXT.md` + `05-UI-SPEC.md` Component Contract, lines 169-175 of UI-SPEC):
```tsx
'use client'
import { useState } from 'react'
import PhoneInput from 'react-phone-number-input' // default import, NOT '/min'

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
        // No react-phone-number-input/style.css import — all visuals come
        // from the .PhoneInput* classes added to globals.css (see below).
      />
      <input type="hidden" name="contactPhone" value={value ?? ''} />
    </>
  )
}
```
- The component is controlled and mirrors its value into `<input type="hidden" name="contactPhone">` so `submitLeadAction`'s existing `formData.get('contactPhone')` read path (line 51 of `actions.ts`) needs no change.
- `value` from the library is already E.164 or `undefined` when empty — matches `05-CONTEXT.md`'s "Formato de guardado ... E.164 puro."

---

### `src/app/(frontend)/contratar/LeadForm.tsx` (modify)

**Analog:** itself — lines 76-81 is the exact block to replace.

**Current block being replaced** (lines 76-81):
```tsx
<div className="form-group">
  <label className="form-label" htmlFor="contactPhone">
    Teléfono de contacto (opcional)
  </label>
  <input className="form-input" id="contactPhone" type="tel" name="contactPhone" />
</div>
```

**Replacement pattern** (keep the same `.form-group`/`.form-label` wrapper — per `05-UI-SPEC.md` the label copy and `.form-error` placement are unchanged, only the input itself is swapped for `<PhonePrefixSelect />`):
```tsx
<div className="form-group">
  <label className="form-label" htmlFor="contactPhone">
    Teléfono de contacto (opcional)
  </label>
  <PhonePrefixSelect />
  {state.errors?.contactPhone && (
    <p className="form-error">{state.errors.contactPhone}</p>
  )}
</div>
```

**Error-display pattern to copy** — every other field in this file follows the same `state.errors?.<field>` convention (e.g. lines 45-47 for `companyName`, lines 72-74 for `contactEmail`, lines 96-98 for `especialidad`, lines 113-115 for `descripcionNecesidad`):
```tsx
{state.errors?.companyName && (
  <p className="form-error">{state.errors.companyName}</p>
)}
```
`contactPhone` must follow this exact same shape so `LeadFormState.errors` (already a `Record<string,string>` per `actions.ts` line 54 / `form-state.ts`) needs no type change — just a new optional key.

**Import to add** (top of file, alongside existing `HoneypotField` import at line 5):
```tsx
import { HoneypotField } from '@/components/HoneypotField'
import { PhonePrefixSelect } from '@/components/PhonePrefixSelect'
```

---

### `src/app/(frontend)/contratar/actions.ts` (modify)

**Analog:** itself — existing `contactPhone` read (line 51) and conditional assign (line 86), plus the validation pattern already used for `companyName`/`contactEmail`/`especialidad`/`descripcionNecesidad` (lines 55-70).

**Current read + conditional assign** (lines 51, 86):
```ts
const contactPhoneRaw = String(formData.get('contactPhone') ?? '').trim()
// ...
if (contactPhoneRaw.length > 0) data.contactPhone = contactPhoneRaw
```
This read path stays unchanged — `PhonePrefixSelect`'s hidden input keeps `name="contactPhone"`, so `formData.get('contactPhone')` still works.

**Validation pattern to copy** (`validateEmailFormat` call site, lines 59-60 — same shape as needed for phone):
```ts
const contactEmailError = validateEmailFormat(contactEmail)
if (contactEmailError) errors.contactEmail = contactEmailError
```
Apply identically for phone (optional field — only validate format if non-empty, matching `05-CONTEXT.md`'s "no vacío + formato E.164" rule, i.e. skip the check entirely when the field is empty since it's optional):
```ts
const contactPhoneError = contactPhoneRaw.length > 0 ? validatePhoneFormat(contactPhoneRaw) : null
if (contactPhoneError) errors.contactPhone = contactPhoneError
```

**Error handling / try-catch pattern** (lines 100-112) — unaffected by this phase, no changes needed here, just noted as the existing convention any new error path must stay consistent with:
```ts
try {
  const payload = await getPayload({ config })
  await payload.create({ collection: 'leads', data })
} catch (error) {
  console.error('Error al crear un lead desde /contratar.', error)
  return {
    status: 'error',
    message: 'Ocurrió un error al enviar tu solicitud. Intenta de nuevo en unos minutos.',
  }
}
```

---

### `src/lib/fieldValidators.ts` (modify — add `validatePhoneFormat`)

**Analog:** `validateEmailFormat` (lines 25-28) and `validateUrlFormat` (lines 61-66) in the same file — both are the "optional-aware format validator returning `string | null`, Spanish error message" pattern to copy verbatim.

```ts
export function validateEmailFormat(value: string): string | null {
  if (value.trim().length === 0) return 'El email de contacto es un campo obligatorio.'
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? null : 'Ingresa un email válido.'
}
```
```ts
export function validateUrlFormat(value: string): string | null {
  if (value.trim().length === 0) return 'El portfolio o LinkedIn es un campo obligatorio.'
  return /^https?:\/\/.+/i.test(value)
    ? null
    : 'Ingresa una URL válida (debe empezar con http:// o https://).'
}
```

**New function to add**, following the exact same shape (per `05-CONTEXT.md`'s locked regex and `05-UI-SPEC.md`'s locked copy):
```ts
/**
 * Validador server-side básico del teléfono de contacto (Fase 5, TEL-03).
 * Campo opcional: solo se invoca cuando el valor no está vacío (ver
 * actions.ts). No usa libphonenumber-js en servidor — validación estricta
 * diferida a TELV2-01.
 */
export function validatePhoneFormat(value: string): string | null {
  return /^\+[1-9]\d{6,14}$/.test(value)
    ? null
    : 'Ingresa un teléfono válido con código de país.'
}
```

---

### `src/app/(frontend)/globals.css` (modify — add `.PhoneInput*` classes)

**Analog:** existing `.form-input`/`.form-select`/`.form-textarea` block, same file, lines 321-346 (the "LEAD FORM (Fase 3)" section this phase's classes must be added directly beneath).

```css
/* lines 334-342, existing */
.form-input, .form-select, .form-textarea {
  font-family: var(--font-manrope), sans-serif;
  font-size: 15px; color: var(--ink);
  border: 1px solid var(--line); border-radius: 8px;
  padding: 12px 14px; background: var(--bg);
}
.form-input:focus, .form-select:focus, .form-textarea:focus {
  outline: none; border-color: var(--cobalt); background: var(--white);
}
```

**New CSS to add** — exact block specified in `05-UI-SPEC.md` Component Contract (lines 118-167), append immediately after line 346 (`.form-error`) and before line 350's `/* ── ESPECIALISTAS (Fase 4) ── */` comment:
```css
.PhoneInput {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-manrope), sans-serif;
  font-size: 15px;
  color: var(--ink);
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 12px 14px;
  background: var(--bg);
}
.PhoneInput--focus {
  border-color: var(--cobalt);
  background: var(--white);
}
.PhoneInputCountry {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  padding-right: 10px;
  border-right: 1px solid var(--line);
}
.PhoneInputCountryIcon {
  width: 20px;
  height: 15px;
  border-radius: 2px;
}
.PhoneInputCountrySelectArrow {
  width: 6px;
  height: 6px;
  margin-left: 2px;
  color: var(--faint);
  opacity: 1;
}
.PhoneInputInput {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  font-family: inherit;
  font-size: inherit;
  color: inherit;
  padding: 0;
}
```
Do **not** import `react-phone-number-input/style.css` anywhere — visuals come entirely from the above, per `05-UI-SPEC.md` Design System table.

## Shared Patterns

### Server-side validation (optional-field, format-only)
**Source:** `src/lib/fieldValidators.ts` (`validateEmailFormat`, `validateUrlFormat`)
**Apply to:** `validatePhoneFormat` (new) — same `string | null` return, same Spanish error message tone, same call-and-assign-to-`errors` pattern in `actions.ts`.

### Error display in form JSX
**Source:** `src/app/(frontend)/contratar/LeadForm.tsx`, repeated 4x (companyName, contactName, contactEmail, especialidad, descripcionNecesidad)
**Apply to:** the new `contactPhone` error block — `{state.errors?.contactPhone && <p className="form-error">{state.errors.contactPhone}</p>}`, placed directly after `<PhonePrefixSelect />` inside the same `.form-group`.

### FormData → server action data mapping
**Source:** `src/app/(frontend)/contratar/actions.ts` lines 46-52 (raw reads) and line 86 (conditional assign for the currently-optional `contactPhone`)
**Apply to:** unchanged read path (`formData.get('contactPhone')`) since `PhonePrefixSelect`'s hidden input preserves the same `name` attribute — this is the key reason the executor should NOT rename the form field.

### CSS class naming convention (component-scoped, hand-rolled)
**Source:** `src/app/(frontend)/globals.css`, "LEAD FORM (Fase 3)" section (`.form-input`, `.form-group`, `.form-error`, etc.)
**Apply to:** the new `.PhoneInput*` classes — same file section, same hand-rolled-CSS approach (no Tailwind, no CSS modules), padding/border/radius values copied 1:1 from `.form-input` so the phone field is pixel-aligned with its siblings.

## No Analog Found

None — all 4 files/areas in scope have a strong analog (mostly the files themselves, since 3 of 4 are modifications of existing, previously-mapped Phase 3 code).

## Metadata

**Analog search scope:** `src/app/(frontend)/contratar/`, `src/components/`, `src/lib/`, `src/collections/`, `src/app/(frontend)/globals.css`
**Files scanned:** `actions.ts` (contratar + aplica-como-experto), `LeadForm.tsx`, `fieldValidators.ts`, `HoneypotField.tsx`, `Leads.ts`, `globals.css` (LEAD FORM section)
**Pattern extraction date:** 2026-07-31
