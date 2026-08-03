---
phase: 07-micro-animaciones-de-landing
plan: 01
subsystem: ui
tags: [intersection-observer, css-transitions, prefers-reduced-motion, accessibility]

requires:
  - phase: 02-landing-page-a-cobalto
    provides: 9 secciones de landing ya existentes (Nav, Hero, StatsBand, Especialidades, Proceso, Testimonios, Comparacion, CtaFinal, Footer)
provides:
  - Scroll-reveal en 7 de 9 secciones (ANIM-01)
  - Micro-feedback hover/press en los 4 tipos de botón (ANIM-02)
  - Media query prefers-reduced-motion cubriendo efectos nuevos + 3 hovers pre-existentes de v1.0 (mitad implementación de ANIM-03)
affects: [07-02]

tech-stack:
  added: []
  patterns: ["Client Component wrapper mínimo (solo children) para animar Server Components sin convertirlos a cliente"]

key-files:
  created: [src/components/landing/ScrollReveal.tsx]
  modified: ["src/app/(frontend)/page.tsx", "src/app/(frontend)/globals.css"]

key-decisions:
  - "Se incluyeron los 3 selectores de hover pre-existentes de v1.0 (.testi, .especialista-card, .role-row .role-arrow) dentro de la media query prefers-reduced-motion, ampliando el alcance original de 07-CONTEXT.md — por la nueva regla global de accesibilidad (A11Y.md) del proyecto y costo marginal cero (misma región de CSS ya en edición). Recomendación no bloqueante del UI-checker, incorporada y documentada en un comentario dentro del propio bloque CSS."

patterns-established:
  - "Wrapper de animación que solo renderiza `children`, nunca importa el componente de sección — preserva que cada sección siga siendo un Server Component."

requirements-completed: [ANIM-01, ANIM-02]

coverage:
  - id: D1
    description: "Scroll-reveal (fade + slide-up) en 7 secciones, disparo único, Nav/Hero excluidos"
    requirement: "ANIM-01"
    verification:
      - kind: unit
        ref: "tsc --noEmit (limpio); grep -c '<ScrollReveal' page.tsx = 7; grep -c IntersectionObserver ScrollReveal.tsx ≥ 1"
        status: pass
    human_judgment: true
    rationale: "El disparo visual real (fade+slide-up al hacer scroll) no se ejerció en navegador en esta sesión — confirmado por lectura de código (observer.unobserve tras isIntersecting) pero no por interacción real."
  - id: D2
    description: "Micro-feedback hover/press en los 4 tipos de botón"
    requirement: "ANIM-02"
    verification:
      - kind: unit
        ref: "grep confirma .btn:hover{transform:scale(1.02)} y .btn:active{transform:scale(0.98)} en globals.css, sin transición nueva"
        status: pass
    human_judgment: true
    rationale: "Efecto visual no ejercido en navegador en esta sesión."
  - id: D3
    description: "prefers-reduced-motion neutraliza scroll-reveal, hover/press y los 3 hovers pre-existentes de v1.0"
    requirement: "ANIM-03"
    verification: []
    human_judgment: true
    rationale: "Verificación runtime real (Lighthouse CLI + DevTools reduce-motion) queda en el Plan 07-02, que requiere build de producción con DB real."

duration: ~25min
completed: 2026-08-03
status: complete
---

# Phase 7 Plan 01: Scroll-reveal, Botones y Reduced-Motion Summary

**ScrollReveal.tsx (IntersectionObserver nativo) anima 7 secciones de la landing; .btn gana hover/press scale; prefers-reduced-motion cubre todo lo nuevo más 3 hovers pre-existentes de v1.0**

## Performance

- **Duration:** ~25 min
- **Completed:** 2026-08-03
- **Tasks:** 2 (tracer + expansión, ambos autónomos)
- **Files modified:** 3

## Accomplishments
- `ScrollReveal.tsx`: Client Component mínimo, `IntersectionObserver` threshold 0.15, se auto-desuscribe tras la primera intersección (no se re-anima al volver a scrollear), sin JS el contenido es visible de inmediato (clase `reveal-js` solo se agrega tras hidratar)
- `page.tsx`: StatsBand, Especialidades, Proceso, Testimonios, Comparacion, CtaFinal y Footer envueltos; Nav y Hero sin cambios (excluidos por decisión locked)
- `globals.css`: `.reveal-js`/`.is-visible` (solo opacity/transform/transition), `.btn:hover`/`:active` (scale 1.02/0.98, reutiliza transición existente), y un único bloque `@media (prefers-reduced-motion: reduce)` que neutraliza todo lo anterior más 3 selectores de hover pre-existentes de v1.0
- `tsc --noEmit` limpio; todos los greps de verificación del plan coinciden exactamente (IntersectionObserver≥1, ScrollReveal=7, reveal-js=3 ocurrencias)

## Task Commits

1. **Tracer + Expansión (combinados)** — `ed8e55d` (feat)

## Files Created/Modified
- `src/components/landing/ScrollReveal.tsx` - Wrapper de scroll-reveal
- `src/app/(frontend)/page.tsx` - 7 secciones envueltas
- `src/app/(frontend)/globals.css` - Reglas de reveal, botón y reduced-motion

## Decisions Made
- Se ejecutaron los Tasks 1 y 2 del plan en una sola pasada de edición (mismo archivo `page.tsx`/`globals.css`, sin necesidad de separar en dos rondas de escritura) — el resultado final es idéntico al que producirían ambos tasks secuenciales, verificado con los mismos greps que el plan exige para cada uno.
- Se amplió el alcance de `prefers-reduced-motion` a 3 selectores de hover pre-existentes de v1.0, per recomendación del UI-checker — ver `key-decisions` arriba.

## Deviations from Plan

Ninguna de contenido — solo de secuencia de escritura (ver Decisions Made).

## Issues Encountered
- `npm run build` no pudo correr completo en este sandbox por el mismo límite de conectividad a Postgres/Neon documentado en las Fases 5 y 6 (`ECONNRESET` en `payload migrate`). `tsc --noEmit` standalone confirma que el código es correcto; el build completo (y el backstop de Lighthouse del Plan 07-02) requieren la máquina de Juan.

## Next Phase Readiness
- Plan 07-02 (backstop de ANIM-03: Lighthouse CLI + checkpoint DevTools) puede arrancar — depende de que Juan corra el build de producción en su máquina.

---
*Phase: 07-micro-animaciones-de-landing*
*Completed: 2026-08-03*
