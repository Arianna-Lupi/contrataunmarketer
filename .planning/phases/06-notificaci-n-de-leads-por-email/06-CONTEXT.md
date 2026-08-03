# Phase 6: Notificación de Leads por Email - Context

**Gathered:** 2026-08-03
**Status:** Ready for planning
**Mode:** Autonomous smart discuss

<domain>
## Phase Boundary

El equipo se entera de forma inmediata y confiable cuando entra un lead nuevo desde `/contratar`, sin que ese aviso ponga en riesgo la creación del lead ni exponga al equipo a spam o inyección de contenido. No incluye Payload Jobs Queue (NOTIFV2-01) ni canal alternativo de notificación (NOTIFV2-02) — ambos deferidos.

</domain>

<decisions>
## Implementation Decisions

### Disparo del email, template y escapado
- Envío inline en `submitLeadAction` (`actions.ts`), inmediatamente después de que `payload.create` tenga éxito, dentro de su propio bloque try/catch — separado del catch existente, para que una falla de email nunca dispare el mensaje de error de creación de lead
- HTML del email armado con un componente React pasado al `react:` prop del SDK de Resend (JSX escapa texto automáticamente) — no template strings con escapado manual
- El envío se espera (`await`) dentro del try/catch — no fire-and-forget
- Si falla el envío: `console.error` (mismo patrón WR-02 ya usado en el archivo), el usuario ve éxito igual, sin reintentos en v1.1

### Dominio, remitente y configuración de Resend
- Remitente: `notificaciones@contrataunmarketer.com` (dominio apex, sin subdominio)
- `RESEND_API_KEY` y destinatario(s) del equipo se recolectan como checkpoint `human-action` durante la ejecución — Claude pide el valor, lo escribe en `.env.local`
- Verificación SPF/DKIM (NOTIF-03): Claude crea el dominio vía API de Resend, entrega los registros DNS exactos como checkpoint `human-action` para que Juan los agregue en el proveedor DNS de Hostinger, y verifica después vía API
- Mientras el dominio no esté verificado: usar `onboarding@resend.dev` (remitente de pruebas de Resend) para poder probar el envío end-to-end

### Contenido del email y link al admin
- Asunto: `Nuevo lead: {companyName}`
- Tono: español neutro, directo — email interno del equipo, no copy público
- Link al admin: `${SITE_URL}/admin/collections/leads/${lead.id}`, con `SITE_URL` desde env var (fallback `http://localhost:3000` — deploy real a Hostinger sigue pendiente, fuera de v1.1)
- Campos incluidos: empresa, contacto, email, teléfono (si está presente, ya en E.164 tras Fase 5), especialidad (nombre resuelto, no id), descripción de la necesidad, presupuesto estimado (si está presente)

### Claude's Discretion
- Nombre exacto del componente React del email y su ubicación en el proyecto
- Estructura exacta del layout del email (orden de campos, uso de tabla vs. lista)
- Nombre exacto de las env vars nuevas más allá de `RESEND_API_KEY` (ej. `RESEND_FROM_EMAIL`, `RESEND_NOTIFICATION_TO`, `SITE_URL`)

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/app/(frontend)/contratar/actions.ts` — `submitLeadAction`, ya tiene el patrón de try/catch con `console.error` (WR-02) alrededor de `payload.create`; el nuevo envío de email se agrega justo después, en su propio try/catch
- `src/collections/Leads.ts` — todos los campos del lead disponibles tras `payload.create` (companyName, contactName, contactEmail, contactPhone, especialidad [relationship], descripcionNecesidad, presupuestoEstimado)

### Established Patterns
- Errores se loguean con `console.error` y nunca exponen detalles internos al usuario (mismo patrón a replicar para fallas de email)
- Ningún paquete de Resend ni de email está instalado todavía — esta fase lo introduce por primera vez

### Integration Points
- `actions.ts` (`submitLeadAction`) — punto único de integración, después de `payload.create`
- Nuevo componente de email (ubicación a discreción de Claude)
- `.env.local` — nuevas env vars (`RESEND_API_KEY`, remitente, destinatario, `SITE_URL`)

</code_context>

<specifics>
## Specific Ideas

No hay referencias específicas adicionales — decisiones ya cerradas en discuss.

</specifics>

<deferred>
## Deferred Ideas

- NOTIFV2-01: Payload Jobs Queue para el envío de email — agregar solo si el volumen de leads crece lo suficiente (ya en REQUIREMENTS.md v2)
- NOTIFV2-02: Canal de notificación alternativo (Slack/SMS) si falla el email — diferir hasta tener evidencia real de insuficiencia (ya en REQUIREMENTS.md v2)

</deferred>
