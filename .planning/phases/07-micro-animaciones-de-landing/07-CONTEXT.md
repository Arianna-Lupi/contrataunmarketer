# Phase 7: Micro-animaciones de Landing - Context

**Gathered:** 2026-08-03
**Status:** Ready for planning
**Mode:** Autonomous smart discuss

<domain>
## Phase Boundary

La landing (`/`, 9 secciones ya existentes de v1.0: Nav, Hero, StatsBand, Especialidades, Proceso, Testimonios, Comparacion, CtaFinal, Footer) se siente pulida y viva al navegarla — scroll-reveal sutil al entrar en viewport y micro-feedback en botones — sin sacrificar accesibilidad (`prefers-reduced-motion`) ni performance (sin CLS medible).

</domain>

<decisions>
## Implementation Decisions

### Scroll-reveal — mecanismo y alcance
- Mecanismo: `IntersectionObserver` (JS) que agrega una clase `.is-visible` disparando una transición CSS — soporte universal, no scroll-driven animations nativas (Safari/Firefox no las soportan aún)
- Efecto: fade + slide-up sutil (`opacity 0→1`, `translateY 16px→0`), ~550ms ease-out, se dispara una sola vez por sección (no se re-anima al volver a scrollear hacia arriba)
- Nivel de aplicación: por sección completa (9 secciones), sin stagger interno de tarjetas — mantiene el efecto "sutil"
- Nav y Hero quedan excluidos del scroll-reveal — están visibles al cargar la página, animarlos causaría un "pop-in" visible. Solo StatsBand en adelante (StatsBand, Especialidades, Proceso, Testimonios, Comparacion, CtaFinal, Footer)

### Micro-feedback en botones
- Alcance: todas las clases `.btn` existentes (`.btn-solid`, `.btn-ghost`, `.btn-white`, `.btn-dark-ghost`) — ya tienen `transition: transform 0.15s` en la regla base `.btn`, falta agregar el estado `:active`
- Hover: `transform: scale(1.02)` sutil, sumado al cambio de color/borde que ya existe por variante
- Press (`:active`): `transform: scale(0.98)`
- Timing: reutilizar el `transition: transform 0.15s` ya existente en `.btn` — no crear una transición nueva

### Accesibilidad y performance (ANIM-03)
- `prefers-reduced-motion: reduce` anula tanto el scroll-reveal como el hover/press scale (`transition: none`, `transform: none` vía media query global)
- CLS: solo se anima `opacity`/`transform` (nunca `height`/`margin`/`display`); el contenido ya está en el DOM vía SSR (Server Components), así Lighthouse CLS se mantiene en 0
- Sin JS: contenido visible por defecto en CSS base (`opacity: 1`); JS agrega la clase que aplica el estado oculto inicial solo si carga — sin JS, nada se pierde ni queda invisible
- Verificación: Lighthouse real (CLI) + chequeo manual con "reduce motion" emulado en DevTools, documentado como backstop en el plan — no solo lectura de código

### Claude's Discretion
- Nombre exacto del hook/componente de scroll-reveal (ej. `useScrollReveal` o un Client Component wrapper) y su ubicación
- Threshold exacto del IntersectionObserver (valor sensato ~0.15)
- Estructura exacta de la media query de reduced-motion (una sola regla global vs. por selector)

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/app/(frontend)/page.tsx` — orquesta las 9 secciones vía `home.layout.map(...)`, cada bloque es un Server Component (`Hero`, `StatsBand`, `Especialidades`, `Proceso`, `Testimonios`, `Comparacion`, `CtaFinal`) + `Nav`/`Footer` fuera del layout dinámico
- `src/app/(frontend)/globals.css` — `.btn` base ya tiene `transition: background 0.2s, color 0.2s, border-color 0.2s, transform 0.15s;` (línea 81) — la base para el hover/press scale ya existe, solo falta agregar las reglas de `transform` en `:hover`/`:active`
- Patrones de hover ya existentes: `.testi:hover { transform: translateY(-3px); }`, `.especialista-card:hover { transform: translateY(-3px); }`, `.role-arrow` hover con `translateX(4px)` — dan pistas del lenguaje visual ya establecido (movimiento sutil, no flashy)

### Established Patterns
- Todo el CSS es escrito a mano, custom properties en `:root`, sin librería de animación (Framer Motion, GSAP, etc.) — este proyecto no usa ninguna, y esta fase tampoco debería introducir una para un efecto tan simple
- Todas las secciones de landing son Server Components — el scroll-reveal necesita un wrapper Client Component (`'use client'`) mínimo que las envuelva sin romper el server-rendering del contenido interno

### Integration Points
- `src/app/(frontend)/page.tsx` — punto de integración del wrapper de scroll-reveal alrededor de cada sección (excepto Nav/Hero)
- `src/app/(frontend)/globals.css` — nuevas reglas `.reveal`/`.is-visible`, `:active` en `.btn*`, media query `prefers-reduced-motion`

</code_context>

<specifics>
## Specific Ideas

No hay referencias específicas adicionales — decisiones ya cerradas en discuss.

</specifics>

<deferred>
## Deferred Ideas

Ninguna — discusión se mantuvo dentro del alcance de la fase.

</deferred>
