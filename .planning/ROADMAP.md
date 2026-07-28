# Roadmap: ContrataUnMarketer

## Overview

ContrataUnMarketer pasa de cero a un marketplace de matching funcional en cuatro fases. Primero se valida el camino técnico más riesgoso — Payload CMS + Next.js corriendo en Hostinger (shared hosting, vía hPanel) y conectado a Neon Postgres — antes de invertir tiempo en features, porque ese despliegue nunca se ha probado con este stack y el plazo es de apenas una semana. Luego se construye la landing completa con la dirección visual A · Cobalto, con todo el contenido editable desde Payload. Con la landing en pie, se activa el formulario de prospección — el flujo landing → form → lead capturado que es el core value del proyecto. Por último se suma la colección de especialistas y el flujo "Aplica como experto", que habilitan el pivot a outsourcing individual estilo MarketerHire.

## Phases

**Phase Numbering:**

- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

- [ ] **Phase 1: Fundación Técnica y Deploy en Hostinger** - Payload + Next.js + Neon desplegado y accesible en Hostinger, de-riesgando el camino de infraestructura antes de construir features
- [ ] **Phase 2: Landing Page A · Cobalto** - Landing completa con todas las secciones, estilo A · Cobalto, contenido editable desde Payload
- [ ] **Phase 3: Formulario de Prospección** - Flujo de captura de leads (core value): empresa completa el form y queda como lead consultable en Payload
- [x] **Phase 4: Especialistas y Aplica como Experto** - Colección de especialistas y flujo de aplicación de talento, soportando el pivot a outsourcing individual

## Phase Details

### Phase 1: Fundación Técnica y Deploy en Hostinger

**Goal**: Una app mínima de Payload CMS + Next.js está desplegada y accesible en producción sobre Hostinger (Node.js app vía hPanel), conectada a Neon Postgres, antes de construir cualquier feature de producto. Este es el mayor riesgo técnico del proyecto (nunca se probó este stack en shared hosting) y el plazo es de ~1 semana, así que se valida primero.
**Depends on**: Nothing (first phase)
**Requirements**: CMS-02, INFR-01, INFR-02
**Success Criteria** (what must be TRUE):

  1. La app Next.js (aunque sea con una página placeholder) carga correctamente en la URL pública de Hostinger.
  2. El admin de Payload (`/admin`) carga, permite crear un usuario/login, y los datos se persisten en Neon Postgres vía `@payloadcms/db-postgres` (usando la URL pooler de Neon).
  3. `DATABASE_URI` y `PAYLOAD_SECRET` se leen desde variables de entorno configuradas en hPanel, sin ningún secreto hardcodeado en el repo.

**Plans**: 2 plans

Plans:

- [ ] 01-01-PLAN.md — Scaffold Payload 3.86.0 + Next.js 16 conectado a Neon real (migración + primer admin persistido), DEPLOY.md/README.md
- [ ] 01-02-PLAN.md — Build standalone + smoke test local + deploy real a Hostinger (checkpoint humano, requiere hPanel)

### Phase 2: Landing Page A · Cobalto

**Goal**: La landing completa se renderiza con la dirección visual A · Cobalto (Sora + Manrope, azul cobalto, layout de precisión suiza), responsive, con el contenido dinámico (stats, especialidades, testimonios, tabla comparativa) editable desde el admin de Payload sin tocar código.
**Depends on**: Phase 1
**Requirements**: LAND-01, LAND-02, LAND-03, LAND-04, LAND-05, LAND-06, LAND-07, LAND-08, LAND-09, CMS-01, ESPC-02
**Success Criteria** (what must be TRUE):

  1. Un visitante ve todas las secciones de la landing en orden — nav sticky, hero con 2 CTAs y 3 garantías, stats, especialidades (8 roles + tags), proceso (4 pasos), testimonios (3 casos), tabla comparativa, CTA final y footer — con el estilo visual A · Cobalto.
  2. Ari puede editar desde el admin de Payload los stats del hero, las especialidades (8 roles + tags), los testimonios y la tabla comparativa, y los cambios se reflejan en el sitio sin que nadie toque código.
  3. Los 8 roles de especialidad viven en una colección/global de Payload (no como texto fijo en el frontend), y esa taxonomía queda lista para ser reutilizada por la colección de especialistas y el formulario de prospección en fases posteriores.
  4. La landing se ve y funciona correctamente en mobile, tablet y desktop (el diseño de referencia es desktop 1440px).

**Plans**: 4/4 plans executed

Plans:

- [x] 02-01-PLAN.md — Foundation: CSS/fuentes A · Cobalto + Globals nav-footer/hero/stats-band + Nav/Hero/Stats/Footer end-to-end (tracer)
- [x] 02-02-PLAN.md — Especialidades (Collection, 8 roles + tags) + Proceso (4 pasos)
- [x] 02-03-PLAN.md — Testimonios (3 casos) + Comparación (tabla 6x4)
- [x] 02-04-PLAN.md — CTA final + auditoría responsive de las 9 secciones combinadas

**UI hint**: yes

### Phase 3: Formulario de Prospección

**Goal**: Una empresa puede completar el formulario de prospección desde la landing y quedar como lead consultable en el admin de Payload — este es el flujo (landing → form → lead capturado) que constituye el core value de la v1.
**Depends on**: Phase 2
**Requirements**: FORM-01, FORM-02, FORM-03, FORM-04
**Success Criteria** (what must be TRUE):

  1. Un visitante puede completar el formulario con nombre de empresa, contacto (nombre, email, teléfono), especialidad buscada, descripción de la necesidad y presupuesto estimado, y enviarlo desde la landing.
  2. Al enviar el formulario, el lead aparece como una entrada nueva consultable en el admin de Payload (sin depender de notificaciones por email, que son v2).
  3. El usuario ve una confirmación visual clara tras enviar el formulario, sin depender de las preguntas finales de ClickUp (pendientes).
  4. El modelo de datos del formulario está estructurado para poder agregar campos nuevos fácilmente cuando lleguen las preguntas reales de ClickUp, sin rehacer la colección.

**Plans**: 1 plan

Plans:

- [ ] 03-01-PLAN.md — Collection `leads` + página /contratar (Server Action + confirmación inline) + validación/anti-spam humanizados (tracer + endurecimiento)

**UI hint**: yes

### Phase 4: Especialistas y Aplica como Experto

**Goal**: El sitio soporta el pivot a outsourcing individual estilo MarketerHire: existe una colección de especialistas validados en Payload, una página que los lista agrupados por especialidad, y un flujo para que nuevos especialistas apliquen a la base de talento.
**Depends on**: Phase 2
**Requirements**: ESPC-01, ESPC-03, EXPT-01
**Success Criteria** (what must be TRUE):

  1. Ari puede cargar especialistas en el admin de Payload con nombre, foto, especialidad (relacionada a la taxonomía de Fase 2), skills/tags, disponibilidad y bio corta.
  2. Un visitante puede ver una página que lista los especialistas disponibles, agrupados o filtrables por especialidad.
  3. Un especialista puede completar el formulario "Aplica como experto" (nombre, especialidad, email, portfolio/LinkedIn) para sumarse a la base de talento.

**Plans**: 2 plans

Plans:

- [ ] 04-01-PLAN.md — Collection `especialistas` + `media` (upload) + página /especialistas agrupada por especialidad (tracer + responsive/migración)
- [ ] 04-02-PLAN.md — Collection `aplicaciones-especialista` + página/formulario /aplica-como-experto (tracer + validación por campo/migración)

**UI hint**: yes

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Fundación Técnica y Deploy en Hostinger | 0/2 (parcial) | Blocked — falta DATABASE_URI real de Neon y login a hPanel de Hostinger | - |
| 2. Landing Page A · Cobalto | 4/4 | In Progress|  |
| 3. Formulario de Prospección | 0/1 | Not started | - |
| 4. Especialistas y Aplica como Experto | 0/2 | Not started | - |

---
*Roadmap created: 2026-07-27*
