# Milestones

## v1.0 MVP (Shipped: 2026-07-30)

**Phases completed:** 4 phases, 9 plans, 16 tasks

**Key accomplishments:**

- Scaffold de Payload CMS 3.86.0 embebido en Next.js 16 (App Router), payload.config.ts wired para Neon Postgres (pool.max:3, push:false), corriendo localmente y compilando limpio — la migración real contra Neon y el primer usuario admin quedan pendientes por falta de connection string real.
- Ambas tareas de este plan quedan bloqueadas por credenciales reales que no están disponibles en esta sesión (Neon y Hostinger) — no se ejecutó ningún paso que dependiera de ellas, para evitar simular una conexión o un deploy falso.
- Landing base end-to-end (Nav, Hero, banda de 4 stats, Footer) con CSS 1:1 portado del HTML de referencia y contenido 100% servido desde 3 Globals de Payload vía local API en Server Components.
- Collection Especialidades (8 roles + 10 tags) y Global Proceso (4 pasos) renderizados entre StatsBand y Footer, con la taxonomía de especialidades viviendo en Payload lista para Fase 3/4.
- Collection Testimonios (3 casos) y Global Comparación (tabla 6x4 con array anidado rows→cells e íconos check/cross vía select) renderizados entre Proceso y Footer.
- Banda CTA final (Global `cta-final` + componente) completando las 9/9 secciones de la landing, con breakpoints responsive unificados a 1024/768/480px en toda la hoja de estilos.
- 2026-07-28
- Collections `especialistas`/`media` con access control explícito (read público, write solo autenticado) y página `/especialistas` con fetch real vía Payload local API, agrupada por especialidad
- Server Action `submitAplicacionAction` con honeypot + guardia de tiempo desde el día uno, validador `validateUrlFormat` nuevo, y Collection `aplicaciones-especialista` con access control idéntico al de `Leads`

---
