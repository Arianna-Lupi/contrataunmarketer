# Phase 6 — API Coverage Declaration (Resend)

Resend expone una superficie amplia (send, dominios, audiencias, contactos, broadcasts, webhooks, API keys). Esta fase solo necesita notificar al equipo por email cuando entra un lead nuevo y verificar el dominio de envío — el resto queda declarado explícitamente como `OPT-OUT`, no omitido por descuido.

| Capability | Status | Notes |
|---|---|---|
| Send email (`emails.send`, prop `react:`) | INTEGRATE | NOTIF-01/02/04 — envío de la notificación, template JSX auto-escapado (Plan 06-02) |
| Domain create (`domains.create`) | INTEGRATE | NOTIF-03 — alta del dominio apex `contrataunmarketer.com`, devuelve los registros SPF/DKIM exactos (Plan 06-03) |
| Domain list (`domains.list`) | INTEGRATE | Chequeo de duplicados antes de crear — evita dar de alta el mismo dominio dos veces si el plan se reintenta (Plan 06-03) |
| Domain get/status (`domains.get`) | INTEGRATE | NOTIF-03 — consulta el status real tras pedirle a Juan que agregue los registros en Hostinger (Plan 06-03) |
| Domain verify (`domains.verify`) | INTEGRATE | NOTIF-03 — dispara la verificación real contra los registros DNS ya propagados (Plan 06-03) |
| API key management (`apiKeys.*`) | OPT-OUT | No necesario — la API key se crea una única vez, manualmente, por Juan desde el dashboard de Resend (checkpoint del Plan 06-01); no hay rotación programática en el alcance de v1.1 |
| Audiences (`audiences.*`) | OPT-OUT | No necesario — esta fase solo envía notificaciones transaccionales de leads, sin caso de uso de marketing/broadcast en el alcance de v1.1 |
| Contacts (`contacts.*`) | OPT-OUT | No necesario — esta fase solo envía notificaciones transaccionales de leads, sin caso de uso de marketing/broadcast en el alcance de v1.1 |
| Broadcasts (`broadcasts.*`) | OPT-OUT | No necesario — esta fase solo envía notificaciones transaccionales de leads, sin caso de uso de marketing/broadcast en el alcance de v1.1 |
| Webhooks (eventos de entrega/bounce/complaint) | OPT-OUT | No necesario — esta fase solo envía notificaciones transaccionales de leads, sin caso de uso de marketing/broadcast en el alcance de v1.1; deferido a NOTIFV2-02 (canal alternativo) si en el futuro hay evidencia real de insuficiencia del email como único canal |
| Email retrieve/cancel (`emails.get`, `emails.cancel`) | OPT-OUT | No necesario — esta fase nunca agenda ni cancela envíos, es un `await` directo dentro de `submitLeadAction`; NOTIFV2-01 (Payload Jobs Queue) es el hogar futuro correcto para semántica de retry/cancel |
| Batch send (`batch.send`) | OPT-OUT | No necesario — un email por lead, sin caso de uso de batching en el alcance de v1.1 |
