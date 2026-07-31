---
phase: 04-especialistas-y-aplica-como-experto
fixed_at: 2026-07-28T22:30:55Z
review_path: .planning/phases/04-especialistas-y-aplica-como-experto/04-REVIEW.md
iteration: 1
findings_in_scope: 5
fixed: 5
skipped: 0
status: all_fixed
---

# Phase 4: Code Review Fix Report

**Fixed at:** 2026-07-28T22:30:55Z
**Source review:** .planning/phases/04-especialistas-y-aplica-como-experto/04-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 5 (1 critical, 4 warning; the 4 Info findings were left out of scope per explicit instruction)
- Fixed: 5
- Skipped: 0

## Fixed Issues

### CR-01: `access.create: () => true` on `AplicacionesEspecialista` and `Leads` exposed a raw, unauthenticated write endpoint

**Files modified:** `src/collections/AplicacionesEspecialista.ts`, `src/collections/Leads.ts`
**Commit:** 3baa6a0
**Applied fix:** Changed `access.create` from `() => true` to `() => false` on both collections. `read`/`update`/`delete` untouched (already `Boolean(req.user)`). Rewrote the misleading code comments in both files that incorrectly claimed Payload defaults to public access without an explicit `access` block — the real default is `Boolean(req.user)` (confirmed against `payload@3.86.0` source, matching the reviewer's citation). Verified `src/app/(frontend)/aplica-como-experto/actions.ts` and `src/app/(frontend)/contratar/actions.ts` before applying: neither passes `overrideAccess` to `payload.create()`, so both Server Actions keep bypassing `access` via the Local API's `overrideAccess: true` default — the public form flow is unaffected. `POST /api/aplicaciones-especialista` and `POST /api/leads` via raw REST/GraphQL are now blocked for anonymous callers.

### WR-04: Misleading access-default comments in `Especialistas.ts` and `Media.ts`

**Files modified:** `src/collections/Especialistas.ts`, `src/collections/Media.ts`
**Commit:** 0854e5e
**Applied fix:** Corrected the comments in both files that repeated the same incorrect claim about Payload's access default (same root misconception behind CR-01). No behavioral change — `create`/`update`/`delete` in these two files were already correctly `Boolean(req.user)`; only documentation was fixed to prevent the mistake from being copy-pasted into a future collection.

### WR-01: `/especialistas` could silently render zero cards for orphaned especialistas

**Files modified:** `src/app/(frontend)/especialistas/page.tsx`
**Commit:** 1f9317b
**Applied fix:** Added a `sinGrupo` bucket that collects any especialista whose `especialidad` doesn't match any fetched `Especialidad` (deleted category, data drift), rendered under an "Otros" heading instead of disappearing silently. Changed the empty-state condition from `especialistas.length === 0` to `grupos.length === 0 && sinGrupo.length === 0`, so the "Pronto vamos a publicar..." message only shows when nothing at all would render. Extracted the repeated card markup into a local `EspecialistaCard` component to avoid duplicating it between the grouped and "Otros" rendering paths. Confirmed the zero-especialistas empty state still works: when `especialistas` is empty, both `grupos` and `sinGrupo` are necessarily empty too, so the message still renders exactly as before.

### WR-02: `portfolioUrl` had no field-level `validate` on the Payload Collection

**Files modified:** `src/lib/fieldValidators.ts`, `src/collections/AplicacionesEspecialista.ts`
**Commit:** 74d8810
**Applied fix:** Added `validateUrlFormatField` to `fieldValidators.ts`, adapting the existing `validateUrlFormat` (which returns `string | null`) to Payload's field `validate` signature (`true | string`), following the same pattern already used by `validateHref` elsewhere in the codebase. Wired it into the `portfolioUrl` field's `validate` option in `AplicacionesEspecialista.ts`. Empty values are passed through (`true`) since `required: true` on the field already covers that case; format is now enforced at the schema level regardless of entry point (admin UI edits, future direct API use), not just inside the Server Action.

### WR-03: Duplicated especialidad-id validation and honeypot markup

**Files modified:** `src/lib/fieldValidators.ts`, `src/app/(frontend)/aplica-como-experto/actions.ts`, `src/app/(frontend)/contratar/actions.ts`, `src/components/HoneypotField.tsx` (new), `src/app/(frontend)/aplica-como-experto/ApplyForm.tsx`, `src/app/(frontend)/contratar/LeadForm.tsx`
**Commit:** 5e788e5
**Applied fix:** Extracted a `validateEspecialidadId(value, label)` helper into `fieldValidators.ts` that combines the required-text check and the `Number.isInteger` check, returning `{ error, id }`; both Server Actions now call this instead of duplicating the inline check, and reuse the returned `id` when building the `data` object passed to `payload.create()`. Also extracted the honeypot markup (hidden "website" trap + hidden `renderedAt` timestamp input) into a small `<HoneypotField renderedAt={...} />` component under `src/components/`, used by both `ApplyForm.tsx` and `LeadForm.tsx` — the duplication was trivial to remove cleanly, so it was not skipped.

## Skipped Issues

None — all 5 in-scope findings (CR-01, WR-01 through WR-04) were fixed. The 4 Info-severity findings (IN-01 through IN-04) were intentionally left out of scope per explicit task instruction ("skip unless trivial") and are not reflected above.

---

_Fixed: 2026-07-28T22:30:55Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
