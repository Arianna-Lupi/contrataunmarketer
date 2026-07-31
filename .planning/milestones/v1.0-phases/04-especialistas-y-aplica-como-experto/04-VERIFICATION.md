---
phase: 04-especialistas-y-aplica-como-experto
verified: 2026-07-28T23:15:00Z
status: human_needed
score: 11/11 truths verified
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "Entrar a /admin con sesión de Ari (Neon ya migrado) y crear un especialista completo (nombre, foto, especialidad, skills, disponibilidad, bio corta)."
    expected: "El documento se guarda sin error y aparece en la lista de la Collection 'Talento > especialistas'."
    why_human: "Requiere una sesión real en /admin contra la Neon en vivo; el build/tsc solo prueban que el schema compila, no la UX real de carga."
  - test: "Abrir /especialistas en el navegador con al menos un especialista cargado en cada una de dos especialidades distintas."
    expected: "Se ven dos grupos separados por especialidad, cada tarjeta muestra foto o iniciales, nombre, badge Disponible/Ocupado, bio y tags; con 0 especialistas se ve el mensaje de estado vacío."
    why_human: "El agrupamiento visual, el fallback de avatar y el estado vacío solo se confirman viendo el render real contra datos reales; grep solo prueba que el código está wireado, no el resultado visual."
  - test: "Completar y enviar el formulario en /aplica-como-experto con los 4 campos válidos."
    expected: "Se reemplaza el formulario por el panel de confirmación inline (sin redirect), y aparece un documento nuevo en /admin > Talento > aplicaciones-especialista con status 'nueva'."
    why_human: "La escritura real contra Payload/Neon y el swap de UI post-envío requieren ejecutar el flujo en un navegador contra la DB en vivo."
  - test: "Confirmar que el link 'Especialistas' aparece en el footer del sitio en producción/dev."
    expected: "El footer muestra un link 'Especialistas' que navega a /especialistas."
    why_human: "El código fuente (seed/index.ts) ya contiene el link, pero populate real del Global nav-footer en Neon requiere correr `npm run seed` — pendiente, documentado y no bloqueante — y solo se confirma visualmente en el sitio."
---

# Phase 4: Especialistas y Aplica como Experto — Verification Report

**Phase Goal:** El sitio soporta el pivot a outsourcing individual estilo MarketerHire: existe una colección de especialistas validados en Payload, una página que los lista agrupados por especialidad, y un flujo para que nuevos especialistas apliquen a la base de talento.
**Verified:** 2026-07-28T23:15:00Z
**Status:** human_needed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

Merged from ROADMAP.md Phase 4 Success Criteria + both plans' `must_haves.truths`.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Ari puede crear un documento en `especialistas` desde /admin con nombre, foto, especialidad, skills/tags, disponibilidad y bio corta (ESPC-01) | ✓ VERIFIED | `src/collections/Especialistas.ts` defines all 6 fields exactly as specified (`nombre`, `foto`→`media`, `especialidad`→`especialidades`, `skills` array, `disponibilidad` select, `bioCorta` textarea); schema compiles via `npx payload generate:types` into `src/payload-types.ts` (`export interface Especialista` at line 361); migration `20260728_214950.ts` creates the `especialistas`/`especialistas_skills` tables, confirmed applied by the user against real Neon. |
| 2 | Un visitante que abre /especialistas ve los especialistas agrupados por especialidad, sin login (ESPC-03) | ✓ VERIFIED | `src/app/(frontend)/especialistas/page.tsx` does a real `payload.find({ collection: 'especialistas', ... })` + `payload.find({ collection: 'especialidades', ... })` via Local API (no hardcoded data), groups in memory by relationship id, and `access.read: () => true` on both `Especialistas` and `Media` collections means no auth is required to read. `npx next build` compiles `/especialistas` as a dynamic route with exit 0. |
| 3 | Si no hay especialistas cargados, /especialistas muestra un estado vacío claro | ✓ VERIFIED | Line 105: `{grupos.length === 0 && sinGrupo.length === 0 ? <p className="especialistas-empty">Pronto vamos a publicar los primeros especialistas validados.</p> : ...}` — condition covers both the zero-especialistas case and the "all especialistas orphaned from taxonomy" edge case fixed in review (WR-01). |
| 4 | Las Collections `especialistas` y `media` rechazan create/update/delete anónimos vía REST/GraphQL | ✓ VERIFIED | `src/collections/Especialistas.ts` and `src/collections/Media.ts`: `access: { read: () => true, create: ({req}) => Boolean(req.user), update: ({req}) => Boolean(req.user), delete: ({req}) => Boolean(req.user) }` — confirmed by direct file read, not just grep count. |
| 5 | El campo `especialidad` apunta a la misma Collection `especialidades` de Fase 2/3 (taxonomía no duplicada) | ✓ VERIFIED | `especialidad: { type: 'relationship', relationTo: 'especialidades', ... }` in both `Especialistas.ts` and `AplicacionesEspecialista.ts`; `src/collections/Especialidades.ts` is unmodified and still the single source of the 8-role taxonomy. |
| 6 | /especialistas es alcanzable desde el footer sin que Ari tenga que agregarlo a mano desde /admin | ✓ VERIFIED (code) | `src/seed/index.ts` line 33: `{ label: 'Especialistas', href: '/especialistas' }` inside `footerNavLinks` passed to `payload.updateGlobal({ slug: 'nav-footer', ... })`. Code-level truth holds; whether the seed has actually been *run* against the live Neon footer Global since this change is a pending, documented, non-blocking step (see Human Verification #4). |
| 7 | Un especialista que abre /aplica-como-experto puede completar nombre, especialidad, email y portfolio/LinkedIn, y enviarlo (EXPT-01) | ✓ VERIFIED | `ApplyForm.tsx` renders all 4 required inputs (`nombre`, `especialidad` select populated from real `payload.find`, `email`, `portfolioUrl`) inside `<form action={formAction}>` wired to `useActionState(submitAplicacionAction, ...)`. |
| 8 | Al enviar el formulario se crea un documento real en `aplicaciones-especialista`, status inicial 'nueva', sin alta automática en `especialistas` | ✓ VERIFIED | `actions.ts` line 80: `await payload.create({ collection: 'aplicaciones-especialista', data })` where `data.status` is hardcoded to `'nueva'` (line 75, never read from `formData`). No code path anywhere writes to the `especialistas` collection from this flow. Migration `20260728_215609.ts` creates the `aplicaciones_especialista` table, confirmed applied against real Neon. |
| 9 | `aplicaciones-especialista` rechaza lectura/escritura anónima salvo `create` vía Local API del Server Action | ✓ VERIFIED | `src/collections/AplicacionesEspecialista.ts`: `access: { create: () => false, read: ({req}) => Boolean(req.user), update: ({req}) => Boolean(req.user), delete: ({req}) => Boolean(req.user) }`. Confirmed this is the **post-fix** state — code review (04-REVIEW.md CR-01) found `create: () => true` opened an unauthenticated `POST /api/aplicaciones-especialista` bypassing all validation, and 04-REVIEW-FIX.md commit `3baa6a0` changed it to `() => false`; Local API's `overrideAccess: true` default (not passed as `false` in `actions.ts`) means the public Server Action still works. Verified this claim directly against the file (not just trusting the fix report) — matches. |
| 10 | Honeypot y guardia de tiempo descartan envíos de bot sin crear documento | ✓ VERIFIED | `actions.ts` lines 29-44: `isHoneypotFilled(formData.get('website'))` returns early with a faked success before touching Payload; `isSubmittedTooFast` + `Number.isFinite` guard rejects submissions <2000ms or missing `renderedAt`, before any `payload.create` call. |
| 11 | Tras un envío exitoso, la página reemplaza el formulario por una confirmación inline, sin redirect ni recarga | ✓ VERIFIED | `ApplyForm.tsx` lines 18-28: `if (state.status === 'success') return <div className="lead-card lead-success">...</div>` — no `redirect()`, no `router.push`, no full-page reload; pure client-side state swap via `useActionState`. |

**Score:** 11/11 truths verified at the code level (0 present-but-behavior-unverified). All 11 truths are additionally routed to human verification below because their *runtime* confirmation (actual admin session, actual browser render, actual DB write) requires a live session against Neon that this verifier cannot execute — this does not demote any truth's code-level status, per the decision tree in Step 9 (human items take priority for overall phase status even when every truth is independently VERIFIED).

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/collections/Media.ts` | Upload collection, public read, authenticated write | ✓ VERIFIED | Exists, substantive (41 lines, real `upload.staticDir`/`mimeTypes`), wired (imported and registered in `payload.config.ts`) |
| `src/collections/Especialistas.ts` | 6-field collection, read público / write autenticado | ✓ VERIFIED | Exists, substantive (77 lines, all 6 fields present), wired (imported, registered, referenced from `especialistas/page.tsx`) |
| `src/collections/AplicacionesEspecialista.ts` | 5-field collection, create público (fixed to `false` post-review) / read-update-delete autenticado | ✓ VERIFIED | Exists, substantive (84 lines), wired (imported, registered, referenced from `actions.ts`), field-level `validateUrlFormatField` wired on `portfolioUrl` (WR-02 fix) |
| `src/app/(frontend)/especialistas/page.tsx` | Server Component, real fetch + grouping + empty state | ✓ VERIFIED | 138 lines, real `Promise.all` of two `payload.find` calls, no hardcoded data, `EspecialistaCard` extracted, `sinGrupo`/"Otros" fallback present (WR-01 fix) |
| `src/app/(frontend)/aplica-como-experto/page.tsx` | Server Component, real fetch of especialidades, renders ApplyForm | ✓ VERIFIED | Real `payload.find({collection:'especialidades'})`, renders `<ApplyForm especialidades={especialidades} />` |
| `src/app/(frontend)/aplica-como-experto/ApplyForm.tsx` | Client Component, useActionState, honeypot, per-field errors, inline confirmation | ✓ VERIFIED | All present; per-field `state.errors?.X` under each of the 4 inputs, `HoneypotField` shared component |
| `src/app/(frontend)/aplica-como-experto/actions.ts` | Server Action reusing fieldValidators, real payload.create | ✓ VERIFIED | Imports and calls all 5 validators (`validateRequiredText`, `validateEmailFormat`, `validateUrlFormat`, `validateEspecialidadId`, plus honeypot/time-guard), real `payload.create` call |
| `src/migrations/20260728_214950.ts` / `.json` | Schema for `media`, `especialistas`, `especialistas_skills` | ✓ VERIFIED | Content matches Collections exactly (FKs to `especialidades`/`media`, enum for `disponibilidad`); registered in `src/migrations/index.ts`; user confirmed applied against real Neon |
| `src/migrations/20260728_215609.ts` / `.json` | Schema for `aplicaciones_especialista` | ✓ VERIFIED | Content matches Collection exactly (FK to `especialidades`, enum for `status`); registered in `src/migrations/index.ts`; user confirmed applied against real Neon |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `especialistas/page.tsx` | `Especialistas.ts` | `payload.find({ collection: 'especialistas', depth: 1 })` | ✓ WIRED | Line 64, `depth: 1` present so `foto`/`especialidad` come populated |
| `Especialistas.ts` | `Media.ts` | `foto` field `relationTo: 'media'` | ✓ WIRED | Confirmed line 36 |
| `Especialistas.ts` | `Especialidades.ts` | `especialidad` field `relationTo: 'especialidades'` | ✓ WIRED | Confirmed line 42 |
| `payload.config.ts` | `Media.ts` / `Especialistas.ts` / `AplicacionesEspecialista.ts` | `buildConfig({ collections: [...] })` | ✓ WIRED | All 8 collections present, none of the 5 pre-existing ones dropped |
| `ApplyForm.tsx` | `actions.ts` | `useActionState(submitAplicacionAction, ...)` + `<form action={formAction}>` | ✓ WIRED | Confirmed lines 12-15, 31 |
| `actions.ts` | `AplicacionesEspecialista.ts` | `payload.create({ collection: 'aplicaciones-especialista', data })` | ✓ WIRED | Confirmed line 80 |
| `actions.ts` | `fieldValidators.ts` | `validateRequiredText/validateEmailFormat/validateUrlFormat/validateEspecialidadId/isHoneypotFilled/isSubmittedTooFast` imports | ✓ WIRED | Confirmed lines 6-13, all used, no inline duplication remaining (WR-03 fix extracted `validateEspecialidadId`) |
| `payload.config.ts` | `AplicacionesEspecialista.ts` | `buildConfig({ collections: [..., AplicacionesEspecialista] })` | ✓ WIRED | Confirmed line 28 |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|---------------------|--------|
| `especialistas/page.tsx` | `especialistas`, `especialidades` | `payload.find` against Postgres via Payload Local API (no static fallback, no hardcoded array) | Yes (schema/query confirmed real; live row count depends on Ari populating /admin, which is expected v1 launch behavior, not a code defect) | ✓ FLOWING |
| `aplica-como-experto/page.tsx` | `especialidades` (dropdown options) | `payload.find({collection: 'especialidades'})` | Yes | ✓ FLOWING |
| `ApplyForm.tsx` submission | `data` object in `actions.ts` | Built field-by-field from `formData.get(...)`, never a raw spread; `status` hardcoded server-side | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| TypeScript compiles cleanly across the whole phase's changes | `npx tsc --noEmit` | exit 0 | ✓ PASS |
| Next.js (Turbopack) production build compiles all 3 new/touched routes (`/especialistas`, `/aplica-como-experto`, plus pre-existing `/contratar`) | `npx next build` | exit 0; route table shows `ƒ /aplica-como-experto`, `ƒ /especialistas` as dynamic routes | ✓ PASS |
| No debt-marker comments (`TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/`PLACEHOLDER`) in any phase-modified file | `grep -inE "TBD|FIXME|XXX|TODO|HACK|PLACEHOLDER|..."` per file | Only false positives: substring "todo" incidentally inside `fotoDoc` variable name, and the legitimate HTML `placeholder="https://"` UX attribute on the portfolio URL input | ✓ PASS (no real markers) |
| Real end-to-end write against live Neon (admin creates especialista; visitor submits application) | N/A — requires a live browser session against Neon | Not run by this verifier | ? SKIP (routed to human verification) |

### Probe Execution

No `scripts/*/tests/probe-*.sh` files exist in this repository and neither plan declares a probe-based verification step. Step 7c: SKIPPED (no probes declared or found).

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|--------------|--------|----------|
| ESPC-01 | 04-01 | Colección "Especialistas" con nombre, foto, especialidad, skills/tags, disponibilidad, bio corta | ✓ SATISFIED | `src/collections/Especialistas.ts`, migration `20260728_214950` |
| ESPC-03 | 04-01 | Página que lista especialistas por especialidad | ✓ SATISFIED | `src/app/(frontend)/especialistas/page.tsx` |
| EXPT-01 | 04-02 | Flujo "Aplica como experto" (nombre, especialidad, email, portfolio/LinkedIn) | ✓ SATISFIED | `src/collections/AplicacionesEspecialista.ts`, `/aplica-como-experto` flow, migration `20260728_215609` |

No orphaned requirements — REQUIREMENTS.md maps only ESPC-01, ESPC-03, EXPT-01 to Phase 4, and both plans declare exactly these three IDs between them.

### Anti-Patterns Found

None blocking. No unresolved `TBD`/`FIXME`/`XXX` markers in any phase-modified file. The one prior BLOCKER (CR-01: public `create` on `AplicacionesEspecialista`/`Leads` bypassing anti-spam) was found by code review and confirmed fixed in this verification pass by direct file inspection — `access.create` is `() => false` on both `AplicacionesEspecialista.ts` and `Leads.ts`, and the Server Actions (`aplica-como-experto/actions.ts`, `contratar/actions.ts`) do not pass `overrideAccess`, so the public form flows remain functional per Payload's Local API default. The 4 code-review warnings (WR-01 through WR-04) were also confirmed fixed by direct inspection: `sinGrupo`/"Otros" fallback present in `especialistas/page.tsx`, `validateUrlFormatField` wired onto the `portfolioUrl` field, misleading access-default comments corrected in `Especialistas.ts`/`Media.ts`/`AplicacionesEspecialista.ts`/`Leads.ts`, and `validateEspecialidadId`/`HoneypotField` extracted to remove duplication.

### Human Verification Required

1. **Test:** Log into `/admin` with a real Ari session (Neon migrations already applied) and create a full especialista record (nombre, foto, especialidad, skills, disponibilidad, bio corta).
   **Expected:** Document saves without error and shows up under the "Talento > especialistas" list in the admin UI.
   **Why human:** Requires a live authenticated admin session against Neon; static analysis only proves the schema is correct, not the admin UX.

2. **Test:** Open `/especialistas` in a browser with specialists loaded across at least two different especialidades.
   **Expected:** Two separate groups rendered by specialty, each card shows photo-or-initials, name, availability badge, bio, and skill tags; with zero specialists the empty-state message appears instead.
   **Why human:** Visual grouping, avatar fallback, and empty-state rendering can only be confirmed by viewing the actual rendered page against real data.

3. **Test:** Complete and submit the `/aplica-como-experto` form with all 4 fields valid.
   **Expected:** Form is replaced inline by the confirmation panel (no redirect, no reload), and a new document appears in `/admin > Talento > aplicaciones-especialista` with `status: 'nueva'`.
   **Why human:** The real write against Payload/Neon and the client-side UI swap require running the flow in a live browser against the live database.

4. **Test:** Confirm the footer on the live/dev site shows an "Especialistas" link pointing to `/especialistas`.
   **Expected:** Link is visible and navigates correctly.
   **Why human:** The seed source (`src/seed/index.ts`) already contains this link, but it only reaches the live `nav-footer` Global in Neon once `npm run seed` is run — this is documented as a pending, non-blocking content step for Juan, not a code gap. Visual confirmation on the real site is the only way to close this loop.

### Gaps Summary

No code-level gaps found. All must-have truths, artifacts, and key links from both 04-01-PLAN.md and 04-02-PLAN.md (and the ROADMAP.md Phase 4 Success Criteria) are present, substantive, and correctly wired. `npx tsc --noEmit` and `npx next build` both pass with exit 0, confirmed independently by this verifier (not just trusted from SUMMARY.md). The one BLOCKER found during code review (public `create` access on `AplicacionesEspecialista`/`Leads`) was independently re-confirmed as fixed by direct file inspection, not just trusted from 04-REVIEW-FIX.md's narrative.

The phase status is `human_needed` rather than `passed` solely because the runtime behavior of these flows (admin document creation, real page rendering with live data, real form submission creating a live document, footer link population via `npm run seed`) cannot be exercised without a live browser session against the already-migrated Neon database — this is expected for a phase whose final proof is inherently a manual "log in and look at it" step, not a sign of incomplete work.

---

_Verified: 2026-07-28T23:15:00Z_
_Verifier: Claude (gsd-verifier)_
