# Roadmap: ContrataUnMarketer

## Milestones

- ✅ **v1.0 MVP** — Phases 1-4 (shipped 2026-07-30)
- 🚧 **v1.1 Mejoras Post-Lanzamiento** — Phases 5-7 (in progress)

## Phases

<details>
<summary>✅ v1.0 MVP (Phases 1-4) — SHIPPED 2026-07-30</summary>

- [x] Phase 1: Fundación Técnica y Deploy en Hostinger (2/2 plans, código completo — deploy real a Hostinger queda como checkpoint humano pendiente, INFR-01)
- [x] Phase 2: Landing Page A · Cobalto (4/4 plans) — completed 2026-07-28
- [x] Phase 3: Formulario de Prospección (1/1 plan) — completed 2026-07-30
- [x] Phase 4: Especialistas y Aplica como Experto (2/2 plans) — completed 2026-07-30

</details>

### 🚧 v1.1 Mejoras Post-Lanzamiento (In Progress)

**Milestone Goal:** Sumar las mejoras pedidas por Juan tras el lanzamiento de v1.0: selector de prefijo telefónico en `/contratar`, notificación por email al equipo cuando entra un lead nuevo (vía Resend), y micro-animaciones en la landing. El deploy real a Hostinger y la integración con un CRM externo quedan explícitamente fuera de este roadmap — ambos están bloqueados por decisiones/insumos pendientes de Juan (ver REQUIREMENTS.md v2) y se retoman en un milestone futuro.

- [ ] **Phase 5: Selector de Prefijo Telefónico** - Usuario elige país (bandera + código) al ingresar su teléfono en `/contratar` y el número llega completo en E.164 al lead guardado
- [ ] **Phase 6: Notificación de Leads por Email** - El equipo recibe un email automático y confiable cuando entra un lead nuevo, sin arriesgar el flujo de captura
- [ ] **Phase 7: Micro-animaciones de Landing** - La landing tiene scroll-reveal y feedback en botones, respetando accesibilidad y performance

## Phase Details

### Phase 5: Selector de Prefijo Telefónico

**Goal**: Usuario puede ingresar su número de teléfono con un selector de prefijo de país confiable en el formulario de prospección, y ese número llega completo y bien formado hasta el lead guardado en Payload.
**Depends on**: Phase 3 (Formulario de Prospección, v1.0 — el campo `contactPhone` y el Server Action `submitLeadAction` ya existen)
**Requirements**: TEL-01, TEL-02, TEL-03
**Success Criteria** (what must be TRUE):

  1. Usuario ve un selector de país (bandera + código) junto al campo de teléfono en `/contratar`, con un país por defecto sensato para LATAM.
  2. Al cambiar de país mientras llena el formulario, el número que ya escribió no se borra ni se resetea.
  3. Al enviar el formulario, el teléfono llega completo en formato E.164 al Server Action y queda guardado así en `Leads.contactPhone` — verificado con un submit real, no solo visualmente.

**Plans**: 1/1 plans executed

Plans:

- [x] 05-01-PLAN.md — Selector de país (react-phone-number-input) end-to-end hasta Leads.contactPhone en E.164, con checkpoint de legitimidad de paquete y verificación runtime real de TEL-03

**UI hint**: yes

### Phase 6: Notificación de Leads por Email

**Goal**: El equipo se entera de forma inmediata y confiable cuando entra un lead nuevo, sin que ese aviso ponga en riesgo la creación del lead ni exponga al equipo a spam o inyección de contenido.
**Depends on**: Phase 5 (el email de notificación incluye el teléfono ya normalizado en E.164)
**Requirements**: NOTIF-01, NOTIF-02, NOTIF-03, NOTIF-04
**Success Criteria** (what must be TRUE):

  1. Cuando se crea un lead nuevo, el equipo recibe un email automático con los datos clave del lead y un link directo al admin de Payload.
  2. Si el envío de email falla por cualquier motivo, el lead se guarda igual y el usuario ve la confirmación de éxito — el email nunca bloquea ni rompe el flujo de captura.
  3. El dominio de envío está verificado con SPF/DKIM en Resend, así el email de notificación no cae en spam.
  4. El contenido del lead (ej. descripción de la necesidad) aparece escapado correctamente en el email — sin permitir inyección de HTML.

**Plans**: 2/3 plans executed

Plans:
**Wave 1**

- [x] 06-01-PLAN.md — Checkpoints de setup: legitimidad de resend/@react-email/render + recolección de RESEND_API_KEY, destinatarios y SITE_URL

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 06-02-PLAN.md — Envío de notificación end-to-end (NOTIF-01/02/04): template JSX, wiring en submitLeadAction, backstop con envío real y fallo forzado

**Wave 3** *(blocked on Wave 2 completion)*

- [ ] 06-03-PLAN.md — Verificación SPF/DKIM del dominio (NOTIF-03): alta en Resend, entrega de registros DNS a Juan, intento de verificación real

**Checkpoint humano**: Juan necesita crear la cuenta de Resend y dar acceso al DNS de `contrataunmarketer.com` antes de poder cerrar el criterio 3 (verificación SPF/DKIM).

### Phase 7: Micro-animaciones de Landing

**Goal**: La landing se siente pulida y viva al navegarla, sin sacrificar accesibilidad ni performance.
**Depends on**: Phase 2 (Landing Page A · Cobalto, v1.0 — las 9 secciones ya existen y son las que se animan)
**Requirements**: ANIM-01, ANIM-02, ANIM-03
**Success Criteria** (what must be TRUE):

  1. Las secciones de la landing aparecen con una animación sutil de scroll-reveal al entrar en el viewport.
  2. Los botones dan micro-feedback visual al pasar el mouse o hacer click (hover/press).
  3. Con "reduce motion" activado en el sistema, las animaciones se desactivan, y Lighthouse no muestra layout shift (CLS) medible causado por ellas.

**Plans**: 0/2 plans executed

Plans:
**Wave 1**

- [ ] 07-01-PLAN.md — Scroll-reveal (7 secciones) + micro-feedback de botones + media query prefers-reduced-motion

**Wave 2** *(blocked on Wave 1 completion)*

- [ ] 07-02-PLAN.md — Backstop ANIM-03: Lighthouse CLI real (CLS ≤ 0.1) + checkpoint humano de reduce-motion/no-JS en DevTools

**UI hint**: yes

## Progress

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|-----------------|--------|-----------|
| 1. Fundación Técnica y Deploy en Hostinger | v1.0 | 2/2 | Código completo — deploy real pendiente (checkpoint humano) | 2026-07-30 |
| 2. Landing Page A · Cobalto | v1.0 | 4/4 | Complete | 2026-07-28 |
| 3. Formulario de Prospección | v1.0 | 1/1 | Complete | 2026-07-30 |
| 4. Especialistas y Aplica como Experto | v1.0 | 2/2 | Complete | 2026-07-30 |
| 5. Selector de Prefijo Telefónico | v1.1 | 1/1 | In Progress|  |
| 6. Notificación de Leads por Email | v1.1 | 2/3 | In Progress|  |
| 7. Micro-animaciones de Landing | v1.1 | 0/2 | In Progress | - |

---
*Roadmap created: 2026-07-27*
*Milestone v1.0 completed: 2026-07-30*
*Milestone v1.1 roadmap created: 2026-07-31*
