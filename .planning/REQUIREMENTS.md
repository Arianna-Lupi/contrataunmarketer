# Requirements: ContrataUnMarketer — Milestone v1.1

**Defined:** 2026-07-31
**Core Value:** Que una empresa pueda completar el formulario de prospección y quedar en proceso de matching con un especialista validado (landing → form → lead capturado)

## v1.1 Requirements

### Teléfono

- [ ] **TEL-01**: Usuario elige un prefijo de país (bandera + código) en el campo de teléfono de `/contratar`, con país por defecto sensato para LATAM
- [ ] **TEL-02**: El número no se borra ni se resetea al cambiar de país durante el llenado del formulario
- [ ] **TEL-03**: El teléfono llega completo y en formato E.164 al Server Action y se guarda así en `Leads.contactPhone` (verificado con un submit real, no solo visualmente)

### Notificaciones

- [ ] **NOTIF-01**: El equipo recibe un email automático cuando entra un lead nuevo, con los datos clave del lead y link al admin de Payload
- [ ] **NOTIF-02**: El envío del email nunca bloquea ni hace fallar la creación del lead — si el proveedor falla, el lead se guarda igual y el usuario ve éxito
- [ ] **NOTIF-03**: El dominio de envío está verificado (SPF/DKIM) en Resend para que la notificación no caiga en spam
- [ ] **NOTIF-04**: El contenido del lead (ej. descripción de la necesidad) se escapa correctamente en el email — sin inyección de HTML

### Animaciones

- [ ] **ANIM-01**: Las secciones de la landing tienen una animación sutil de aparición al entrar en el viewport (scroll-reveal)
- [ ] **ANIM-02**: Los botones tienen micro-feedback visual en hover/press
- [ ] **ANIM-03**: Las animaciones respetan `prefers-reduced-motion` y no introducen layout shift (CLS) medible en Lighthouse

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Prospección avanzada

- **FORMV2-01**: Preguntas de calificación de leads según brief real de ClickUp (pendiente de recibir) — heredado de v1.0
- **TELV2-01**: Validación server-side estricta con `libphonenumber-js` más allá del formato visual — agregar solo si en la práctica llegan teléfonos inválidos

### Notificaciones avanzadas

- **NOTIFV2-01**: Payload Jobs Queue para el envío de email — agregar solo si el volumen de leads crece lo suficiente
- **NOTIFV2-02**: Canal de notificación alternativo (Slack/SMS) si falla el email — diferir hasta tener evidencia real de insuficiencia

### Infraestructura

- **INFR-03**: Deploy real a Hostinger — código listo desde v1.0, bloqueado por el plan actual de Juan (shared/Premium no soporta Node.js Apps); se retoma como fase aislada cuando el plan esté resuelto
- **INFRV2-01**: CI/CD automatizado hacia Hostinger — agregar si los deploys manuales se vuelven frecuentes

### Integraciones

- **CRMV2-01**: Integración con CRM externo — pedido explícito de Juan, bloqueado hasta que indique qué CRM y con qué credenciales/API

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Web de agencia "AprendoClub" | Proyecto descartado por decisión de Ari, no se retoma |
| Preguntas específicas del formulario (ClickUp) | Aún no llegaron; v1.1 sigue usando campos estándar |
| Dashboard de matching / backoffice de leads | No solicitado para v1.1 |
| SMTP directo de Hostinger para notificaciones | Juan eligió Resend en su lugar — evita incertidumbre de puertos SMTP en shared hosting |
| Librería de animación pesada (Framer Motion/GSAP) para todo | CSS puro + `IntersectionObserver` nativo alcanza; conviene reservar una librería solo si se pide algo puntual más adelante |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| TEL-01 | Phase 5 | Pending |
| TEL-02 | Phase 5 | Pending |
| TEL-03 | Phase 5 | Pending |
| NOTIF-01 | Phase 6 | Pending |
| NOTIF-02 | Phase 6 | Pending |
| NOTIF-03 | Phase 6 | Pending |
| NOTIF-04 | Phase 6 | Pending |
| ANIM-01 | Phase 7 | Pending |
| ANIM-02 | Phase 7 | Pending |
| ANIM-03 | Phase 7 | Pending |

**Coverage:**

- v1.1 requirements: 10 total
- Mapped to phases: 10 (Phase 5: TEL-01..03, Phase 6: NOTIF-01..04, Phase 7: ANIM-01..03)
- Unmapped: 0 ✓

---
*Requirements defined: 2026-07-31*
*Last updated: 2026-07-31 after roadmap creation (v1.1: Phases 5-7)*
