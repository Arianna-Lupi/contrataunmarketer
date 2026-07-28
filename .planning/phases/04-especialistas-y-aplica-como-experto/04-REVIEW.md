---
phase: 04-especialistas-y-aplica-como-experto
reviewed: 2026-07-28T22:16:52Z
depth: standard
files_reviewed: 9
files_reviewed_list:
  - src/collections/Media.ts
  - src/collections/Especialistas.ts
  - src/collections/AplicacionesEspecialista.ts
  - src/app/(frontend)/especialistas/page.tsx
  - src/app/(frontend)/aplica-como-experto/page.tsx
  - src/app/(frontend)/aplica-como-experto/ApplyForm.tsx
  - src/app/(frontend)/aplica-como-experto/actions.ts
  - src/lib/fieldValidators.ts
  - src/payload.config.ts
findings:
  critical: 1
  warning: 4
  info: 4
  total: 9
status: issues_found
---

# Phase 4: Code Review Report

**Reviewed:** 2026-07-28T22:16:52Z
**Depth:** standard (with targeted cross-file verification against `node_modules/payload` source for access-control claims)
**Files Reviewed:** 9
**Status:** issues_found

## Summary

All 8 collections (`Users`, `Especialidades`, `Testimonios`, `Pages`, `Leads`, `Media`, `Especialistas`, `AplicacionesEspecialista`) are correctly registered in `payload.config.ts`. The three new collections do carry an explicit `access` block (not the silent-default gap Phase 3 found), and the public/private split at first glance matches the plan: `Media`/`Especialistas` are `read: () => true` + auth-gated writes, `AplicacionesEspecialista` mirrors `Leads` with `create: () => true` + auth-gated read/update/delete. The anti-spam plumbing in `/aplica-como-experto` (honeypot + 2-second time guard) is copy-correct from `/contratar`, and `validateUrlFormat` was added to the shared `fieldValidators.ts` rather than duplicated inline — the explicit ask to reuse that module was honored for the validator *functions*.

However, tracing the actual access-control semantics against the installed Payload source (`payload@3.86.0`) turned up a real, exploitable gap: `create: () => true` is not just "public create for the Server Action" — it also opens a raw, unauthenticated `POST /api/aplicaciones-especialista` (and, identically, `POST /api/leads`) that completely bypasses the honeypot, the time guard, and the field-format validation, none of which exist inside Payload itself. Payload's Local API (used by both Server Actions) already bypasses `access` by default regardless of what `access.create` says, so this public REST door was opened for no functional reason and should be closed. This is the one BLOCKER in this phase. The `/especialistas` grouping logic also has a real "silent data disappearance" edge case, and there's a defense-in-depth gap on `portfolioUrl` plus some small duplication/consistency nits.

## Critical Issues

### CR-01: `access.create: () => true` on `AplicacionesEspecialista` (and identically `Leads`) exposes a raw, unauthenticated write endpoint that bypasses every anti-spam/validation check, and lets a caller set `status` directly

**File:** `src/collections/AplicacionesEspecialista.ts:16` (identical pattern already shipped at `src/collections/Leads.ts:27`)
**Issue:** The comment on this line (and on `Especialistas.ts:9`, `Media.ts:14`, and originally `Leads.ts:12`) asserts: *"Mismo patrón exacto de Leads.ts... la Local API bypassea `access` por defecto"* — that half is correct — but the underlying premise driving the `create: () => true` override ("sin este bloque, Payload defaultea a acceso público") is factually wrong for the installed Payload version. Confirmed directly in `node_modules/payload/dist/auth/defaultAccess.js`:
```js
export const defaultAccess = ({ req: { user } }) => Boolean(user);
```
and `node_modules/payload/dist/collections/config/defaults.js` (`addDefaultsToCollectionConfig`) applies this `Boolean(user)` function to **every** operation (`create`/`read`/`update`/`delete`/`unlock`) when a collection has no explicit `access` block. Payload's real default is "requires auth," not "public."

Separately, `node_modules/payload/dist/collections/operations/local/create.js` shows the Local API defaults `overrideAccess = true` unless a caller explicitly passes `overrideAccess: false`:
```js
const { ..., overrideAccess = true, ... } = options;
```
and `createOperation` only runs the access check `if (!overrideAccess)`. Neither `submitAplicacionAction` (`src/app/(frontend)/aplica-como-experto/actions.ts:80`) nor `submitLeadAction` passes `overrideAccess`, so both Server Actions' `payload.create()` calls **already bypass `access.create` entirely**, regardless of its value.

Put together: `create: () => true` does nothing to make the public form work (the Local API bypass already does that) — its only real effect is to open `POST /api/aplicaciones-especialista` (and `POST /api/leads`) to anyone on the internet, with none of the app-layer protections applied:
- No honeypot check (only exists in `actions.ts`).
- No 2-second time-guard (only exists in `actions.ts`).
- No email/URL format validation (`validateEmailFormat`/`validateUrlFormat` only run in `actions.ts`).
- No lock on `status`: a raw POST body like `{"nombre":"x","especialidad":1,"email":"a@a.com","portfolioUrl":"http://a.com","status":"aceptada"}` is accepted as-is — there is no field-level `access` on `status` and no `beforeChange`/`beforeValidate` hook forcing it server-side, so an attacker can inject an application that already reads as pre-approved in Ari's `/admin` triage queue, undermining the entire "Ari reviews manually" design premise this collection exists for.

This is directly the "anti-spam bypass" and "unvalidated input reaching `payload.create`" category the review was asked to check, and it is real and currently exploitable with `curl`, not just a theoretical default.

**Fix:** Do not grant public REST/GraphQL `create`. Rely on Payload's real default (`Boolean(req.user)`) plus the Local API's `overrideAccess: true` default, which already lets the Server Action work unauthenticated:
```ts
// src/collections/AplicacionesEspecialista.ts
access: {
  // No override needed: Payload's own default already blocks anonymous
  // REST/GraphQL create; the Local API used by submitAplicacionAction
  // bypasses access checks by default (overrideAccess defaults to true
  // unless explicitly passed `false`), so the public form keeps working.
  create: ({ req }) => Boolean(req.user),
  read: ({ req }) => Boolean(req.user),
  update: ({ req }) => Boolean(req.user),
  delete: ({ req }) => Boolean(req.user),
},
```
Apply the identical fix to `src/collections/Leads.ts:27` (out of this phase's file list, but it is the same bug, already shipped). As a second layer of defense regardless of the access fix, add a hook that force-overwrites `status` server-side on create so it can never be attacker-controlled even via a future Local API call that does pass `overrideAccess: false`:
```ts
hooks: {
  beforeValidate: [({ data, operation }) => {
    if (operation === 'create') return { ...data, status: 'nueva' }
    return data
  }],
},
```

## Warnings

### WR-01: `/especialistas` can silently render zero cards (and skip the empty-state message) when an especialista's `especialidad` no longer matches any fetched taxonomy entry

**File:** `src/app/(frontend)/especialistas/page.tsx:34-45, 61-65`
**Issue:** Grouping is built by iterating `especialidades` and filtering `especialistas` whose `especialidad` id matches (lines 34-45), then groups with zero members are dropped (line 45). There is no "sin categoría" fallback bucket. Separately, the empty-state message is gated only on `especialistas.length === 0` (line 61) — it does **not** check whether `grupos` ended up empty after filtering. So if every fetched especialista has an `especialidad` reference that doesn't resolve (e.g. Ari deletes an Especialidad from `/admin` that specialists still point to — nothing in `Especialidades`/`Especialistas` enforces referential integrity or prevents that delete), the page renders the intro copy and then **nothing** — no cards, no "Pronto vamos a publicar..." message, no error. Ari has no signal from the public page that data drifted out of sync.
**Fix:** Add a catch-all group for unmatched especialistas and base the empty-state check on the actually-rendered set:
```tsx
const sinGrupo = especialistas.filter((esp) => {
  const id = typeof esp.especialidad === 'object' && esp.especialidad !== null ? esp.especialidad.id : esp.especialidad
  return !especialidades.some((e) => String(e.id) === String(id))
})
// render `sinGrupo` under an "Otros" heading if non-empty, and change the
// empty-state condition to `grupos.length === 0 && sinGrupo.length === 0`
```

### WR-02: `portfolioUrl` has no field-level `validate` on the collection — format enforcement lives only in the Server Action, breaking the Phase 2 defense-in-depth pattern

**File:** `src/collections/AplicacionesEspecialista.ts:50-55`; compare `src/lib/fieldValidators.ts:6-14` (`validateHref`, added specifically so Payload field `validate` options can reject unsafe values at the schema level)
**Issue:** `validateUrlFormat` (added to `fieldValidators.ts` for this phase) is only ever called from `submitAplicacionAction`. The `portfolioUrl` field itself has no `validate` function, unlike the pattern Phase 2's WR-06 fix established for `href`-style fields (`validateHref` wired directly into the Payload field config). Combined with CR-01, this means the *only* thing currently preventing garbage/unsafe values in `portfolioUrl` is a check that a raw REST `POST` completely bypasses.
**Fix:** Wire the existing validator into the field itself so it's enforced regardless of entry point:
```ts
{
  name: 'portfolioUrl',
  type: 'text',
  required: true,
  maxLength: 500,
  label: 'Portfolio o LinkedIn',
  validate: (value) => validateUrlFormat(String(value ?? '')) ?? true,
},
```

### WR-03: The "especialidad must be a valid integer id" check is duplicated verbatim between the two Server Actions instead of being extracted alongside the other shared validators

**File:** `src/app/(frontend)/aplica-como-experto/actions.ts:53-58` and `src/app/(frontend)/contratar/actions.ts:67-72`
**Issue:** Both blocks are identical except for the error-message label:
```ts
const especialidadError = validateRequiredText(especialidad, 'La especialidad')
if (especialidadError) {
  errors.especialidad = especialidadError
} else if (!Number.isInteger(Number(especialidad))) {
  errors.especialidad = 'La especialidad es un campo obligatorio.'
}
```
`04-CONTEXT.md` explicitly calls for reusing `fieldValidators.ts` "tal cual, sin duplicar" — this one check was missed. The honeypot markup (`<div className="form-honeypot">...</div>` + hidden `renderedAt` input) is also duplicated byte-for-byte between `ApplyForm.tsx:30-34` and `LeadForm.tsx:29-33`.
**Fix:** Extract a `validateRelationshipId(value, label)` helper into `fieldValidators.ts` and use it in both actions; consider a shared `<AntiSpamFields renderedAt={...} />` component for the honeypot + hidden-timestamp markup.

### WR-04: `AplicacionesEspecialista`/`Media` field comments assert an incorrect Payload default, which is what produced CR-01

**File:** `src/collections/AplicacionesEspecialista.ts:8-12`, `src/collections/Especialistas.ts:6-10`, `src/collections/Media.ts:14-17`
**Issue:** All three comments repeat the claim that omitting `access` makes Payload "defaultear a público." As shown in CR-01, the real default (`Boolean(req.user)`) is the safe one; Phase 2's own review (`02-REVIEW.md` summary) already correctly identified this. Leaving the incorrect claim in these comments risks the same unnecessary `create: () => true` mistake being copy-pasted into a future collection that doesn't actually need public create.
**Fix:** Correct the comments once CR-01 is fixed, e.g.: "Payload's own default (`Boolean(req.user)`) already blocks anonymous REST/GraphQL create; we rely on that instead of overriding it, since the Local API used by the Server Action bypasses `access` by default anyway."

## Info

### IN-01: `skills[].label` (`Especialistas.ts`) and `alt` (`Media.ts`) have no `maxLength`, unlike every other short text field added this phase

**File:** `src/collections/Especialistas.ts:53-55`, `src/collections/Media.ts:34-38`
**Issue:** `nombre` (200) and `bioCorta` (400) both carry `maxLength`, but `skills[].label` (rendered into a fixed-height `.tag` pill, `globals.css:201`) and `alt` do not. An overly long value would overflow the pill / degrade the `alt` attribute's usefulness — the same class of issue Phase 2's WR-06 flagged for unbounded short text fields. Low risk since both collections are write-restricted to Ari.
**Fix:** Add `maxLength: 60` (or similar) to `skills[].label`, and a reasonable `maxLength` to `alt`.

### IN-02: Redundant explicit `sort: 'nombre'` on `payload.find()` duplicates the collection's own `defaultSort`

**File:** `src/app/(frontend)/especialistas/page.tsx:31`, paired with `src/collections/Especialistas.ts:24` (`defaultSort: 'nombre'`)
**Issue:** Same pattern already called out as `IN-03` in `02-REVIEW.md` for `Especialidades`/`Testimonios` — the two could drift out of sync if one is changed without the other.
**Fix:** Rely on one source of truth; drop the explicit `sort` param or the `defaultSort` declaration.

### IN-03: `Media` upload config has no file-size limit

**File:** `src/collections/Media.ts:29-32`
**Issue:** `mimeTypes: ['image/*']` restricts type but Payload's `UploadConfig` (checked in `node_modules/payload/dist/uploads/types.d.ts`) has no per-collection file-size option in this version — there is nothing stopping an authenticated upload of an enormous image. Low severity today since `create` requires `Boolean(req.user)` (only Ari uploads), but worth a note for when Hostinger hosting/reverse-proxy limits are configured, since Payload itself won't enforce one.
**Fix:** Enforce a request body size cap at the Hostinger/nginx or Next.js `bodyParser` layer if this becomes a concern; not urgent given the auth gate.

### IN-04: `getInitials()` can render an empty avatar badge for a whitespace-only `nombre`

**File:** `src/app/(frontend)/especialistas/page.tsx:17-24`
**Issue:** Payload's `required: true` only checks that a text field is non-empty/non-undefined, not that it's non-whitespace, so an admin typing only spaces for `nombre` would pass collection validation and produce `getInitials('   ') === ''`, rendering a blank circle. Extremely low severity (admin-trusted content only).
**Fix:** Add a fallback, e.g. `getInitials(nombre) || '?'`, or add a `validate` on `nombre` requiring at least one non-whitespace character.

---

_Reviewed: 2026-07-28T22:16:52Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
