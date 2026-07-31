# Project Research Summary

**Project:** ContrataUnMarketer — Milestone v1.1 (Mejoras Post-Lanzamiento)
**Domain:** Marketplace B2B de lead-gen (Next.js 16 App Router + Payload CMS 3.86 + Neon Postgres, self-hosted en Hostinger)
**Researched:** 2026-07-31
**Confidence:** MEDIUM

## Executive Summary

Este milestone no agrega una feature de producto nueva sino que cierra 4 gaps concretos sobre un marketplace ya construido y validado en v1.0: un selector de prefijo telefónico en el formulario de prospección, una notificación por email cuando entra un lead, micro-animaciones en la landing, y el primer deploy real a Hostinger. La investigación converge en un patrón claro: todas las features se insertan sobre la arquitectura monolítica existente (un solo proceso Node.js que sirve frontend, admin y API) sin requerir servicios nuevos, colas, ni cambios de infraestructura — solo un adapter de email (Resend, vía HTTPS) y componentes cliente puntuales y aislados.

El enfoque recomendado es deliberadamente conservador: para el teléfono, usar `react-phone-number-input` + `libphonenumber-js` (estándar de facto, ya soporta LATAM completo) con normalización y validación también en el servidor, nunca solo en cliente. Para el email, un hook `afterChange` fire-and-forget en la Collection `Leads` que nunca puede bloquear ni romper la creación del lead — el core value del producto ("form → lead capturado") no debe depender jamás de que un proveedor de correo responda. Para las animaciones, CSS puro + `IntersectionObserver` nativo, evitando sumar una librería de animación pesada que convertiría Server Components de la landing en Client Components innecesariamente. Para el deploy, ejecutar el runbook ya preparado en `DEPLOY.md` desde v1.0 — es un checkpoint operativo (login real de Juan a hPanel), no una decisión de arquitectura nueva.

El riesgo principal transversal a las 4 features es que un fallo silencioso en cualquiera de las piezas nuevas (email que no sale, campo de teléfono que no llega en `FormData`, animación que rompe accesibilidad, env var faltante en producción) puede "verse terminado" en desarrollo local y fallar recién en producción, sin que nadie se entere de inmediato porque no rompe el flujo visible del usuario. La mitigación común a todos estos riesgos es la misma: validar server-side (nunca confiar solo en el cliente), desacoplar efectos secundarios del camino crítico de creación del lead, y verificar explícitamente contra el deploy real (no solo contra el dashboard de un proveedor o el entorno local) antes de dar cada feature por cerrada.

## Key Findings

### Recommended Stack

El stack nuevo es mínimo y deliberadamente acotado: 3 dependencias nuevas de producción (`react-phone-number-input` + `libphonenumber-js` para el teléfono, `@payloadcms/email-resend` para el email) y opcionalmente `motion` solo si se necesita una física de resorte más viva en botones — para el resto de animaciones, CSS puro + `IntersectionObserver` nativo cubren el caso de uso sin agregar bundle. El deploy no requiere ningún paquete nuevo: usa los scripts de build/start ya presentes en `package.json` desde la Fase 1 de v1.0.

**Core technologies:**
- `react-phone-number-input` (3.4.17) + `libphonenumber-js` (1.13.10): selector de país con formateo E.164 — estándar de facto, motor de validación de Google, cubre LATAM completo (usar el import default, no la variante `/min` que excluye países LATAM).
- `@payloadcms/email-resend` (3.86.0, pin exacto con `payload`): adapter oficial de Payload para envío de correo — API HTTP (443), evita la incertidumbre de puertos SMTP bloqueados en hosting compartido.
- `resend` SDK / servicio: proveedor de email transaccional — tier gratuito (100/día) cubre el volumen esperado, requiere dominio verificado (SPF/DKIM) para no caer en spam.
- CSS puro + `IntersectionObserver` nativo: scroll-reveal de secciones de landing — cero dependencias nuevas, respeta la filosofía "CSS a mano, sin librería de UI" ya establecida en el proyecto.

### Expected Features

**Must have (P1 — table stakes / cierre de gap operativo):**
- Notificación por email al equipo cuando entra un lead nuevo (hoy nadie se entera sin entrar al admin de Payload).
- Deploy real a Hostinger (sin esto el producto no está en producción, checkpoint pendiente desde v1.0).

**Should have (P2 — mejora de calidad, no bloquea core value):**
- Selector de prefijo telefónico con bandera + código de país, país por defecto sensato para LATAM, formato en vivo.
- Micro-animaciones de scroll-reveal (fade/slide al entrar en viewport) y micro-feedback en botones (hover/press), 2-4 animaciones totales, con `prefers-reduced-motion` respetado.

**Defer (v2+):**
- Validación server-side estricta con `libphonenumber-js` más allá del formato visual — agregar solo si en la práctica llegan teléfonos inválidos.
- Payload Jobs Queue para el envío de email — agregar solo si el volumen de leads crece lo suficiente.
- Canal de notificación alternativo (Slack/SMS) si falla el email — diferir hasta tener evidencia real de insuficiencia.
- CI/CD automatizado hacia Hostinger — agregar si los deploys manuales se vuelven frecuentes.

### Architecture Approach

Las 4 features se insertan en 3 puntos concretos de la arquitectura existente sin requerir una capa de servicios nueva: (1) un client island (`PhonePrefixSelect`) dentro del formulario de `/contratar` que agrega campos a `FormData`, normalizados y validados en `submitLeadAction`; (2) un hook `afterChange` a nivel de Collection (`Leads.ts`) que dispara una llamada HTTP saliente a Resend de forma fire-and-forget, después de que el lead ya se guardó en Neon; (3) un wrapper client (`ScrollReveal`) que envuelve la salida ya renderizada de Server Components de la landing sin convertirlos en Client Components. El deploy no cambia nada de esto — es la infraestructura que hace correr ese mismo proceso único en Hostinger.

**Major components:**
1. `PhonePrefixSelect` (nuevo, client) — captura país + número, sincroniza con `FormData` nativo.
2. `Leads.hooks.afterChange → notifyNewLead` (nuevo) — dispara `payload.sendEmail()` sin bloquear el `create()`.
3. `ScrollReveal` (nuevo, client) — observa intersección y aplica clase CSS, envuelve Server Components sin convertirlos.
4. `payload.config.ts` — nuevo `email: resendAdapter(...)`, mismo archivo donde ya vive `postgresAdapter`.

### Critical Pitfalls

1. **El teléfono no llega en `FormData`** — muchas librerías de teléfono son controladas y no sincronizan con un `<input name>` nativo bajo el patrón Server Actions; verificar modo "uncontrolled" o usar `<input type="hidden">` sincronizado, y probar el submit real (no solo visualmente).
2. **Email bloqueante rompe el submit del lead** — un `await sendEmail()` dentro de `submitLeadAction` puede colgar o fallar y hacer que el usuario vea error aunque el lead ya se guardó; el envío debe ir en un `try/catch` propio, desacoplado, después de que el `create()` ya terminó (patrón `afterChange` fire-and-forget).
3. **SMTP bloqueado/limitado en hosting compartido + email cae en spam sin SPF/DKIM** — usar proveedor API HTTP (Resend) en vez de SMTP directo, y verificar el dominio de envío como parte de la misma fase, no como follow-up pospuesto.
4. **Animaciones con layout shift o sin `prefers-reduced-motion`** — animar solo `transform`/`opacity`, envolver todo en `@media (prefers-reduced-motion: reduce)`, medir Lighthouse CLS/INP antes/después.
5. **Env vars nuevas de email no documentadas ni dadas de alta en hPanel** — a diferencia de `PAYLOAD_SECRET` (que tiene `throw` explícito), un fallo de config de email es silencioso: el deploy "funciona" pero nunca llega notificación; actualizar `DEPLOY.md` y agregar validación temprana.

## Implications for Roadmap

Basado en la investigación combinada, estructura de fases sugerida (4 fases, alineadas 1:1 con las 4 features del milestone, en el orden de menor a mayor acoplamiento con infraestructura externa):

### Phase 1: Selector de prefijo telefónico
**Rationale:** Es la feature más autocontenida — solo toca el formulario de `/contratar` y el schema existente de `Leads.contactPhone` (sin migración necesaria, el campo `text maxLength: 30` ya soporta E.164). No depende de credenciales externas ni de infraestructura, por lo que puede ejecutarse y verificarse por completo en local antes de tocar nada de producción.
**Delivers:** `PhonePrefixSelect` component, normalización y validación de `contactPhone` en `submitLeadAction`, país por defecto sensato para LATAM.
**Addresses:** Selector de país con bandera+código, formato en vivo, número no se borra al cambiar país (Table Stakes de FEATURES.md).
**Avoids:** Pitfall 1 (teléfono no llega en FormData) y Pitfall 2 (validación solo en cliente) — criterio de aceptación explícito: lead real creado desde el form muestra `contactPhone` en E.164 completo en Payload admin.

### Phase 2: Notificación por email de leads nuevos
**Rationale:** Depende de una decisión de vendor (Resend) y de credenciales que Juan debe proveer (API key, dominio verificado) — es el primer punto donde aparece un checkpoint humano, pero es independiente del deploy en sí (se puede validar contra Resend sandbox en local antes del deploy real). Va después del teléfono porque el email de notificación va a incluir el dato de contacto ya normalizado.
**Delivers:** `resendAdapter` configurado en `payload.config.ts`, hook `afterChange` fire-and-forget en `Leads.ts`, plantilla de email con datos clave del lead y link al admin.
**Uses:** `@payloadcms/email-resend` (STACK.md), patrón `afterChange` no-blocking (ARCHITECTURE.md Pattern 2).
**Implements:** `Leads.hooks.afterChange → notifyNewLead`.
**Avoids:** Pitfall 3 (email bloqueante), Pitfall 4 (SMTP bloqueado), Pitfall 5 (spam por falta de SPF/DKIM), Pitfall 6 (inyección HTML no escapada) — criterio de aceptación: si el proveedor de email falla, el lead igual se crea y el usuario ve success; probar con un `descripcionNecesidad` que incluya markup.

### Phase 3: Micro-animaciones de landing
**Rationale:** Puramente frontend/CSS, sin dependencias con las otras 3 features (puede ejecutarse en paralelo según FEATURES.md, pero se ordena aquí porque no es bloqueante para nada y conviene cerrarla antes del deploy final para medir su impacto de performance junto con el resto de cambios).
**Delivers:** `ScrollReveal` component, clases `[data-reveal]`/`.is-visible` en `globals.css`, refinamiento de `:active` en botones, bloque `prefers-reduced-motion`.
**Addresses:** Animaciones de scroll sutiles y micro-feedback en botones (Table Stakes de FEATURES.md).
**Avoids:** Pitfall 7 (layout shift / accesibilidad) y Pitfall 8 (convertir Server Components en Client Components innecesariamente) — criterio de aceptación: correr Lighthouse antes/después sin regresión de CLS/INP, verificar con "Reduce motion" activado.

### Phase 4: Deploy real a Hostinger
**Rationale:** Va al final porque es donde convergen las variables de entorno nuevas de las fases 1-3 (ninguna nueva variable de teléfono, pero sí `RESEND_API_KEY` y `LEAD_NOTIFICATION_EMAIL` de la Fase 2) y es el único punto que requiere login real de Juan a hPanel — checkpoint humano ya identificado desde v1.0. El código en sí no cambia por este milestone (`output: 'standalone'` y scripts de build ya están listos desde Fase 1).
**Delivers:** App corriendo en producción en Hostinger, env vars completas dadas de alta en hPanel, `DEPLOY.md` actualizado con las variables nuevas de email.
**Avoids:** Pitfall 9 (env vars faltantes), Pitfall 10 (connection string directa vs pooler de Neon), Pitfall 11 (mezcla de datos dev/producción) — criterio de aceptación: checklist de `DEPLOY.md` ejecutado contra la URL pública real, incluyendo un lead de punta a punta (form → Neon → email recibido, no solo "delivered" en el dashboard del proveedor).

### Phase Ordering Rationale

- Teléfono primero por ser la feature más autocontenida y sin checkpoints humanos, permite ganar tracción rápido.
- Email segundo porque introduce el primer vendor externo y el primer checkpoint humano (credenciales), pero se puede validar completo en local/sandbox antes del deploy.
- Animaciones tercero porque es independiente y de bajo riesgo, conviene cerrarla antes de medir performance en el deploy final.
- Deploy al final porque es donde convergen todas las env vars nuevas y requiere el checkpoint humano más pesado (login real a hPanel) — ejecutarlo antes dejaría el resto de fases sin poder verificarse end-to-end en producción real de todos modos.
- Esta secuencia además minimiza el riesgo de "looks done but isn't": cada fase previa deja algo verificable en local antes de que el deploy exponga fallos silenciosos (email que no sale, env var faltante) en producción real.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 2 (Notificación por email):** decisión de adapter/dominio verificado y coordinación de DNS con Hostinger — la mecánica exacta de verificación SPF/DKIM en el dominio real de Juan no está confirmada, requiere `--research-phase` si aparecen dudas al configurar el DNS real.
- **Phase 4 (Deploy a Hostinger):** la mecánica exacta de hPanel (flujo managed "Node.js Web Apps" vs Passenger/cPanel Node Selector clásico) sigue sin confirmarse con login real — es el Open Question #1 heredado de la Fase 1 de v1.0, primer paso literal de ejecución de esta fase.

Phases with standard patterns (skip research-phase):
- **Phase 1 (Selector de prefijo telefónico):** patrón bien documentado (`react-phone-number-input` + `libphonenumber-js`), código de ejemplo verificado contra el codebase real.
- **Phase 3 (Micro-animaciones):** patrón estándar (`IntersectionObserver` + CSS transitions), sin dependencias externas ni incertidumbre de plataforma.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | MEDIUM | Versiones y APIs verificadas vía Context7 + npm registry (HIGH); especificidades de plataforma Hostinger (planes, puertos, límites SMTP) basadas en páginas de soporte propias de Hostinger, sin doc oficial "Node.js on Business hosting" localizable (MEDIUM) |
| Features | MEDIUM | Cruce de múltiples fuentes web independientes sobre patrones de mercado (formularios B2B, notificaciones, animaciones de landing) + docs oficiales de Payload para el punto de notificaciones; sin fuente única autoritativa por tratarse de patrones de UX genéricos |
| Architecture | HIGH/MEDIUM | Patrones de código verificados directamente contra el repo real y docs oficiales de Payload (HIGH); mecánica exacta de hPanel de Hostinger heredada de research de Fase 1, aún sin confirmar con login real (MEDIUM) |
| Pitfalls | MEDIUM | Pitfalls de deploy ya validados con investigación previa del propio proyecto (`DEPLOY.md`, HIGH); pitfalls de email/animaciones/teléfono corroborados por múltiples fuentes de websearch consistentes entre sí, pero individualmente LOW por tratarse de websearch genérico |

**Overall confidence:** MEDIUM

### Gaps to Address

- **Flujo exacto de hPanel para Node.js (managed vs Passenger/cPanel clásico):** no se puede confirmar sin login real de Juan — primer paso de ejecución de la Fase 4, no bloquea el resto de fases.
- **Formato de almacenamiento de `contactPhone` (E.164 puro vs "bonito" con espacios):** decisión menor que debe resolverse explícitamente al planear la Fase 1, no bloquea la research.
- **Dominio verificado en Resend y acceso a DNS de `contrataunmarketer.com`:** checkpoint humano — Juan necesita crear la cuenta Resend y tener acceso al DNS del dominio antes de cerrar la Fase 2.
- **Confirmación de que `DATABASE_URI` en hPanel usa el host `-pooler.neon.tech`:** no hay verificación automática, debe confirmarse manualmente como parte del checklist de la Fase 4.
- **Separación de datos dev/producción en Neon (branch dedicada):** decisión a tomar antes del primer deploy real, no resuelta aún — recomendado crear una branch de Neon de producción separada de la usada en desarrollo local.

## Sources

### Primary (HIGH confidence)
- Código real del repo (`src/collections/Leads.ts`, `src/app/(frontend)/contratar/actions.ts`, `src/payload.config.ts`, `next.config.ts`, `package.json`, `DEPLOY.md`) — leído directamente en esta sesión.
- Context7 `/payloadcms/payload` — adapters de email, `payload.sendEmail()`, patrón `afterChange` no-blocking.
- `npm view <paquete> version` — versiones exactas de todas las dependencias nuevas al 2026-07-31.

### Secondary (MEDIUM confidence)
- Context7 `/catamphetamine/react-phone-number-input`, `/websites/resend`, `/websites/motion_dev`.
- Hostinger — páginas oficiales de soporte sobre Node.js Apps, planes soportados, límites SMTP.
- `.planning/milestones/v1.0-phases/01-fundaci-n-t-cnica-y-deploy-en-hostinger/01-RESEARCH.md` (research previa del propio proyecto, reusada).

### Tertiary (LOW confidence)
- Blogs y comparativas de terceros (Evil Martians, Croct Blog, LeadBoxer, Abmatic, Zach Sean, Vev) sobre patrones de UX de formularios B2B y animaciones de landing — consistentes entre sí pero sin fuente única autoritativa.
- GitHub community starter para deploy Next.js en Hostinger (repo oficial `hostinger/deploy-nextjs` no localizable, 404).
- Comparación Resend vs SendGrid vs Postmark — pricing verificado por terceros, no confirmado directamente en resend.com/pricing en esta sesión.

---
*Research completed: 2026-07-31*
*Ready for roadmap: yes*
