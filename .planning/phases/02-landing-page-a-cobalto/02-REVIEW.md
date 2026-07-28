---
phase: 02-landing-page-a-cobalto
reviewed: 2026-07-28T15:37:28Z
depth: standard
files_reviewed: 24
files_reviewed_list:
  - src/app/(frontend)/page.tsx
  - src/app/(frontend)/layout.tsx
  - src/app/(frontend)/globals.css
  - src/components/landing/Nav.tsx
  - src/components/landing/Hero.tsx
  - src/components/landing/StatsBand.tsx
  - src/components/landing/Especialidades.tsx
  - src/components/landing/Proceso.tsx
  - src/components/landing/Testimonios.tsx
  - src/components/landing/Comparacion.tsx
  - src/components/landing/CtaFinal.tsx
  - src/components/landing/Footer.tsx
  - src/collections/Especialidades.ts
  - src/collections/Testimonios.ts
  - src/globals/NavFooter.ts
  - src/globals/Hero.ts
  - src/globals/StatsBand.ts
  - src/globals/EspecialidadesSection.ts
  - src/globals/Proceso.ts
  - src/globals/TestimoniosSection.ts
  - src/globals/Comparacion.ts
  - src/globals/CtaFinal.ts
  - src/seed/index.ts
  - src/payload.config.ts
findings:
  critical: 0
  warning: 6
  info: 4
  total: 10
status: issues_found
---

# Phase 2: Code Review Report

**Reviewed:** 2026-07-28T15:37:28Z
**Depth:** standard
**Files Reviewed:** 24
**Status:** issues_found

## Summary

Reviewed the 9 landing sections (Nav, Hero, StatsBand, Especialidades, Proceso, Testimonios, Comparacion, CtaFinal, Footer), their Payload Globals/Collections, the seed script and `payload.config.ts`. No SQL/command injection, no `dangerouslySetInnerHTML`/`eval`, no hardcoded secrets, and no type mismatches between `payload-types.ts` and component usage were found. All array fields are consistently guarded with `?? []`, so there are no `.map`-on-null crashes. Payload's default access control (`Boolean(req.user)` for read/create/update/delete) is silently inherited by every Global/Collection in this phase, which is actually the *safe* default (blocks anonymous writes/reads over REST/GraphQL) — not a vulnerability, though it is undocumented/implicit and worth calling out for future collections that may need public read.

The real defects found are concentrated in two places: (1) two concrete, provable CSS/markup bugs that break pixel-perfect fidelity and mobile responsiveness (an explicit hard requirement of this phase), and (2) one clear CMS-01 violation (a hardcoded table header that Ari cannot edit from the admin). No BLOCKER-tier issues (no crash, data loss, or security bypass), but several WARNINGs should be fixed before calling this phase done, given the phase's explicit "pixel-perfect fidelity" and "everything editable via Payload" requirements.

## Warnings

### WR-01: Comparison table "cross" cells render with no space before the text (visual regression vs. reference)

**File:** `src/components/landing/Comparacion.tsx:36-42` and `src/app/(frontend)/globals.css:260-261`
**Issue:** The design reference (`direccion-A-cobalto.html`) renders cross-icon cells with a literal space between the icon and the text: `<span class="cross">—</span> Sin validar`, and relies on that literal space for visual separation since `.cross` (unlike `.check`) has no `margin-right`. The React implementation drops that space:
```tsx
{cell.icon === 'check' && <span className="check">✓</span>}
{cell.icon === 'cross' && <span className="cross">—</span>}
{cell.text}
```
JSX collapses the newline/indentation between these three expression containers to nothing, so for every "cross" row (8 cells across the table: "Sin validar", "Tú validas", "No" x3, etc.) the rendered output is a cramped `—Sin validar` with the em-dash butted up against the word — `.check` cells look fine only because `.check` happens to carry `margin-right: 6px`, but `.cross` does not. This directly contradicts the phase's explicit pixel-perfect fidelity requirement.
**Fix:** Add the missing spacing in CSS (matches how `.check` already does it) rather than relying on JSX whitespace:
```css
.cross { color: var(--faint); margin-right: 6px; }
```

### WR-02: Mobile `.role-row` grid-template-areas has no effect — Especialidades rows break at ≤768px

**File:** `src/app/(frontend)/globals.css:325-330` (paired with `src/components/landing/Especialidades.tsx:24-31`)
**Issue:** The reference design has no mobile mockup; the responsive breakpoints here were authored freehand for this phase (per CONTEXT.md). The 768px rule is:
```css
.role-row {
  grid-template-columns: 32px 1fr;
  grid-template-areas: "idx name" "desc desc";
  row-gap: 6px;
}
```
But none of `.role-idx`, `.role-name`, `.role-desc` (the actual children rendered in `Especialidades.tsx`) ever get a `grid-area` assigned anywhere in the stylesheet. `grid-template-areas` only affects items that are explicitly placed via `grid-area`; without that, the grid falls back to auto-placement using the 2-column track list (`32px 1fr`). With `.role-arrow` hidden (`display: none`) at this breakpoint, the 3 remaining children (`role-idx`, `role-name`, `role-desc`) auto-flow: row 1 gets `idx` (32px) + `name` (1fr), then `role-desc` — the longest text of the three — gets auto-placed alone into row 2's 32px column, causing severe text-wrapping/overflow on every mobile viewport ≤768px.
**Fix:** Explicitly assign grid areas to the actual elements:
```css
.role-idx { grid-area: idx; }
.role-name { grid-area: name; }
.role-desc { grid-area: desc; }
```

### WR-03: "Criterio" column header is hardcoded, not editable from Payload (CMS-01 violation)

**File:** `src/components/landing/Comparacion.tsx:26`, `src/globals/Comparacion.ts:1-59`
**Issue:** The comparison table's first header cell is hardcoded in the component: `<th>Criterio</th>`. The `Comparacion` Global only exposes `columnHeaders` (the 4 competitor columns) and `rows[].criterio` (per-row labels) — there is no field backing the "Criterio" header text itself. Every other visible string in this section comes from Payload, but this one requires a code change + redeploy to edit or translate, violating the phase's CMS-01 requirement that "todo el copy editable" live in Payload.
**Fix:** Add a field to the Global (e.g. `criterioColumnLabel`) and read it in the component:
```ts
// src/globals/Comparacion.ts
{ name: 'criterioColumnLabel', type: 'text', defaultValue: 'Criterio' },
```
```tsx
<th>{section.criterioColumnLabel}</th>
```

### WR-04: No `error.tsx` boundary for `(frontend)` — a Payload/DB failure produces a generic unstyled crash page

**File:** `src/app/(frontend)/` (missing `error.tsx`); all 9 components (e.g. `src/components/landing/Hero.tsx:4-6`) call `getPayload`/`findGlobal`/`find` with no `try/catch`
**Issue:** Every landing section is an `async` Server Component that awaits Payload calls directly with zero error handling. If the Postgres connection drops, `PAYLOAD_SECRET`/`DATABASE_URI` misconfigures at runtime, or any Global/Collection query throws, Next.js will fall through to its default (unstyled, unbranded) error page for the whole `/` route, since there's no `error.tsx` in `src/app/(frontend)/` to catch it. On a public marketing landing page this means any transient DB hiccup shows visitors a raw stack-trace-style error screen instead of a graceful fallback.
**Fix:** Add `src/app/(frontend)/error.tsx` with a branded fallback (client component per Next.js convention), and/or wrap the riskiest fetches in `try/catch` with sensible fallback content.

### WR-05: Nav links fully disappear on mobile with no alternative (no hamburger menu)

**File:** `src/app/(frontend)/globals.css:321`
**Issue:** `@media (max-width: 768px) { .nav-links { display: none; } }` removes the only navigation to `#como-funciona`, `#especialidades`, `#resultados` with no replacement (no hamburger/menu toggle implemented). Mobile visitors lose the ability to jump to those sections via nav entirely — they can still scroll manually, but the intended in-page navigation UX is gone below 768px, which is a meaningful chunk of real-world traffic for a landing page.
**Fix:** Either keep a minimal mobile nav (e.g., condensed anchor list) or add a hamburger toggle that reveals `.nav-links` in an off-canvas/dropdown panel.

### WR-06: No field-level validation on short-form/href Payload fields — layout breakage and unsafe `href` values possible

**File:** `src/collections/Testimonios.ts:28-31` (`authorInitials`), `src/globals/Hero.ts` (`kicker`, `headline`, `ctaPrimaryHref`, etc.), `src/globals/NavFooter.ts` (`ctaPrimaryHref`, `ctaSecondaryHref`, `navLinks[].href`), and generally every `text`/`textarea` field across `src/globals/*.ts`
**Issue:** None of the text fields carry `maxLength`, and none of the `href`-style text fields validate the value is a safe relative path or `http(s)://` URL. Two concrete failure modes:
1. `authorInitials` is rendered inside a fixed 38×38px circular `.avatar` with no `overflow: hidden` (`globals.css:235-241`) and no `maxLength` on the field — an editor entering more than ~2-3 characters (e.g. a full name instead of initials) overflows the circle.
2. `href`/`ctaPrimaryHref`/`ctaSecondaryHref`/`navLinks[].href` fields are plain `text` with no format validation, so a value like `javascript:alert(1)` would be accepted and rendered straight into an `<a href={...}>` (e.g. `Nav.tsx:23`, `Nav.tsx:26`, `Footer.tsx:17`), executing on click. This requires Payload admin access to exploit (not remotely exploitable by anonymous visitors), but with multiple admin users this is a real self-XSS/social-engineering vector Payload's `validate` option can close cheaply.
**Fix:** Add `maxLength` to short display fields, and a `validate` function on href fields, e.g.:
```ts
{
  name: 'ctaPrimaryHref',
  type: 'text',
  validate: (value) =>
    !value || /^(\/|#|https?:\/\/)/.test(value)
      ? true
      : 'Debe ser una ruta relativa, ancla (#) o URL http(s).',
},
```

## Info

### IN-01: `Nav.tsx` and `Footer.tsx` independently fetch the identical `nav-footer` Global

**File:** `src/components/landing/Nav.tsx:6`, `src/components/landing/Footer.tsx:6`
**Issue:** Both components call `payload.findGlobal({ slug: 'nav-footer' })` separately, doubling the DB round-trip for identical data on every page render.
**Fix:** Extract a small `getNavFooter()` helper wrapped in React's `cache()` so both components share one fetch per request.

### IN-02: Page `<title>`/meta description are hardcoded in `layout.tsx`, not sourced from Payload

**File:** `src/app/(frontend)/layout.tsx:17-21`
**Issue:** `export const metadata = { title: '...', description: '...' }` is static in code. This wasn't part of this phase's explicit content model (no SEO Global was scoped in CONTEXT.md), but it is technically editable copy that Ari cannot change without a deploy — worth flagging for a future SEO Global if that matters to her.
**Fix:** Out of this phase's scope per CONTEXT.md; flagged for awareness only.

### IN-03: Redundant explicit `sort: 'order'` on `payload.find()` calls

**File:** `src/components/landing/Especialidades.tsx:6`, `src/components/landing/Testimonios.tsx:6`
**Issue:** Both collections already declare `defaultSort: 'order'` (`src/collections/Especialidades.ts:13`, `src/collections/Testimonios.ts:10`), making the explicit `sort: 'order'` argument redundant. Harmless, but the duplication could drift out of sync if one is changed without the other.
**Fix:** Drop the explicit `sort` param and rely on `defaultSort`, or remove `defaultSort` and keep the explicit param — pick one source of truth.

### IN-04: `order` field has no `unique` constraint on `Especialidades`/`Testimonios`

**File:** `src/collections/Especialidades.ts:15-19`, `src/collections/Testimonios.ts:13-16`
**Issue:** Nothing prevents an editor from saving two documents with the same `order` value, which would produce unpredictable/unstable sort ordering between them.
**Fix:** Add `unique: true` to the `order` field on both collections, or accept the risk given the small, curated dataset (8 and 3 docs respectively) maintained by a trusted editor.

---

_Reviewed: 2026-07-28T15:37:28Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
