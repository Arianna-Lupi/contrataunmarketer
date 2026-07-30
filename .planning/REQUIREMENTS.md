# Requirements: ContrataUnMarketer

**Defined:** 2026-07-27
**Core Value:** Que una empresa pueda completar el formulario de prospección y quedar en proceso de matching con un especialista validado

## v1 Requirements

### Landing

- [x] **LAND-01**: Nav sticky con logo, links (Cómo funciona, Especialidades, Resultados) y CTAs (Aplica como experto / Contratar ahora), estilo dirección A · Cobalto
- [x] **LAND-02**: Hero con kicker, H1, subcopy, 2 CTAs y aside de 3 garantías (solo pagas si contratas / prueba 2 semanas / rematch sin costo)
- [x] **LAND-03**: Banda de stats (500+ especialistas, 48h match, 95% tasa contratación, 60% ahorro) editable desde Payload
- [x] **LAND-04**: Sección Especialidades — 8 roles (SEO, Paid Media, Desarrollo Web, Automatización e IA, Contenido, Analytics, Growth Marketing, E-commerce) + tags de skills, gestionados como contenido de Payload (no hardcodeados)
- [x] **LAND-05**: Sección Proceso — 4 pasos (Hoy / 48h / Esta semana / Este mes)
- [x] **LAND-06**: Sección Testimonios (3 casos con resultado destacado, nombre, rol, empresa)
- [x] **LAND-07**: Tabla comparativa (Contrataunmarketer vs. freelancer sin filtro vs. agencia tradicional vs. contratación interna)
- [x] **LAND-08**: CTA final + footer con nav secundaria
- [x] **LAND-09**: Sitio responsive (el diseño de referencia es desktop 1440px; adaptar a mobile/tablet)

### Especialistas (colección Payload)

- [x] **ESPC-01**: Colección "Especialistas" en Payload con campos: nombre, foto, especialidad (relación a categorías de especialidad), skills/tags, disponibilidad, bio corta
- [x] **ESPC-02**: Los 8 roles de especialidad son un contenido gestionable (colección o global), no texto fijo en el frontend
- [x] **ESPC-03**: Página o sección que liste especialistas disponibles por especialidad (para soportar el pivot de outsourcing individual estilo MarketerHire)

### Formulario de prospección

- [x] **FORM-01**: Formulario de prospección con campos estándar: nombre de empresa, contacto (nombre, email, teléfono), especialidad buscada, descripción de la necesidad, presupuesto estimado
- [x] **FORM-02**: Envío del formulario crea un lead/entrada consultable desde el admin de Payload
- [x] **FORM-03**: Confirmación visual al usuario tras enviar el formulario (sin depender de las preguntas finales de ClickUp, que se integrarán después)
- [x] **FORM-04**: Estructura del formulario diseñada para poder ampliar campos fácilmente cuando lleguen las preguntas reales de ClickUp

### Aplica como experto

- [x] **EXPT-01**: Flujo/página "Aplica como experto" para que especialistas apliquen a la base de talento (formulario básico: nombre, especialidad, email, portfolio/LinkedIn)

### CMS / Admin

- [x] **CMS-01**: Payload CMS admin funcional para editar: stats del hero, especialidades, testimonios, tabla comparativa, y especialistas — sin tocar código
- [x] **CMS-02**: Modelo de datos en Neon (Postgres) vía `@payloadcms/db-postgres`, usando URL pooler de Neon en producción

### Infraestructura

- [ ] **INFR-01**: Deploy funcional en Hostinger (shared hosting, Node.js app vía hPanel) — pendiente: checkpoint humano, requiere login real a hPanel de Juan
- [x] **INFR-02**: Conexión a Neon configurada con variables de entorno (`DATABASE_URI`, `PAYLOAD_SECRET`) sin secretos hardcodeados

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Prospección avanzada

- **FORMV2-01**: Preguntas de calificación de leads según brief real de ClickUp (pendiente de recibir)
- **FORMV2-02**: Notificaciones automáticas (email) al equipo cuando entra un lead nuevo

### Matching

- **MTCH-01**: Dashboard/backoffice para gestionar el proceso de matching manualmente
- **MTCH-02**: Perfiles públicos detallados de especialistas con case studies

### Contenido

- **CONT-01**: Blog / sección de contenido SEO (mencionado en footer del diseño: "Blog")

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Web de agencia AprendoClub | Proyecto descartado por decisión de Ari, no se retoma |
| Preguntas finales del formulario (ClickUp) | Aún no llegaron; v1 usa campos estándar, se ajusta después sin bloquear el arranque |
| Dashboard de matching / backoffice de leads | No solicitado para v1; Payload admin es suficiente para ver los leads crudos |
| Pagos / checkout online | Modelo "solo pagas si contratas" sugiere facturación manual, no billing automatizado |
| Direcciones visuales B (Arena) y C (Tinta) | Se eligió A · Cobalto; quedan como referencia en `.planning/design-reference/` por si se pide cambiar |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| CMS-02 | Phase 1 | Complete |
| INFR-01 | Phase 1 | Pending (deploy real a Hostinger, checkpoint humano) |
| INFR-02 | Phase 1 | Complete |
| LAND-01 | Phase 2 | Complete |
| LAND-02 | Phase 2 | Complete |
| LAND-03 | Phase 2 | Complete |
| LAND-04 | Phase 2 | Complete |
| LAND-05 | Phase 2 | Complete |
| LAND-06 | Phase 2 | Complete |
| LAND-07 | Phase 2 | Complete |
| LAND-08 | Phase 2 | Complete |
| LAND-09 | Phase 2 | Complete |
| CMS-01 | Phase 2 | Complete |
| ESPC-02 | Phase 2 | Complete |
| FORM-01 | Phase 3 | Complete |
| FORM-02 | Phase 3 | Complete |
| FORM-03 | Phase 3 | Complete |
| FORM-04 | Phase 3 | Complete |
| ESPC-01 | Phase 4 | Complete |
| ESPC-03 | Phase 4 | Complete |
| EXPT-01 | Phase 4 | Complete |

**Coverage:**

- v1 requirements: 21 total (corregido — el conteo previo de "24" era incorrecto)
- Mapped to phases: 21
- Unmapped: 0 ✓

---
*Requirements defined: 2026-07-27*
*Last updated: 2026-07-27 after roadmap creation*
