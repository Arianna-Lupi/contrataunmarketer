# Pitfalls Research

**Domain:** Milestone v1.1 — agregar selector de prefijo telefónico, notificación por email de leads, micro-animaciones en la landing y primer deploy real a Hostinger, sobre una app Next.js 16 (App Router) + Payload CMS 3.86 + Neon Postgres que hoy solo corrió en local.
**Researched:** 2026-07-31
**Confidence:** MEDIUM — los pitfalls de deploy en Hostinger ya fueron validados con investigación previa del proyecto (`DEPLOY.md`, HIGH); los de email/animaciones/teléfono se apoyan en patrones de ingeniería ampliamente documentados y corroborados por varias fuentes independientes de búsqueda web (LOW individualmente por tratarse de websearch genérico, pero consistentes entre sí — ver `## Sources`).

## Contexto verificado en el código actual

Antes de listar los pitfalls, esto es lo que ya existe hoy en el repo (leído directamente, no supuesto):

- `src/app/(frontend)/contratar/actions.ts`: Server Action `submitLeadAction` que primero evalúa honeypot (`isHoneypotFilled`) y guardia de tiempo (`isSubmittedTooFast`, con el fix de WR-01 para `renderedAt` ausente), luego valida campos con `@/lib/fieldValidators`, y recién al final llama a `payload.create({ collection: 'leads', data })`. **`contactPhone` hoy es un campo de texto libre, opcional, sin ningún validador** (`validateRequiredText`/`validateEmailFormat` no se le aplican).
- `src/collections/Leads.ts`: `contactPhone` es `type: 'text'`, `maxLength: 30`, sin `validate` propio. `access.create: () => false` — el único camino de creación es la Local API vía el Server Action (bypassea `access`), lo cual es la razón por la que el honeypot/guardia de tiempo no se pueden saltear pegándole directo a `/api/leads`.
- No existe ningún envío de email en el repo hoy (`grep` de `nodemailer|resend|sendgrid|SMTP` no encontró nada fuera de docs/migrations). Es una integración 100% nueva.
- No existe ningún código de animación (`prefers-reduced-motion`, `@keyframes`, `IntersectionObserver`, `framer-motion`) en `src/`. También 100% nuevo.
- `next.config.ts` ya usa `output: 'standalone'` y `package.json` ya tiene `postbuild` copiando `public/` y `.next/static/` al standalone — esto es intencional para Hostinger, confirmado por `DEPLOY.md`.
- `DEPLOY.md` (raíz del repo) ya documenta un runbook detallado del deploy con gotchas ya verificados en investigación previa: no usar `output: 'export'`, construir siempre local (nunca en el shared hosting por riesgo de OOM), reinstalar `sharp` para Linux x64 glibc si el build se hizo en macOS, nunca mezclar `push`/migraciones trackeadas, e incertidumbre sobre si Hostinger mata procesos Node long-running. Ese documento ya cubre en detalle la mecánica de subir el artefacto — este archivo se enfoca en lo que **falta** cubrir para v1.1: env vars nuevas, verificación end-to-end post-deploy, y la interacción entre las 4 features nuevas y ese deploy.
- `payload.config.ts` usa `pool: { max: 3 }` sobre `DATABASE_URI` — ya deliberadamente conservador, pero el runbook de deploy dice "reutilizar la misma connection string pooler de Neon usada en desarrollo" sin verificar explícitamente que sea la variante `-pooler.neon.tech` (no la directa).

## Critical Pitfalls

### Pitfall 1: El input de teléfono con selector de prefijo deja de llegar en `FormData`

**What goes wrong:**
La mayoría de librerías de selector de país para React (`react-phone-number-input`, `react-international-phone`, etc.) manejan el valor como estado controlado internamente y no siempre sincronizan ese valor con un `<input name="contactPhone">` plano dentro del `<form action={formAction}>`. Como `submitLeadAction` lee todo vía `formData.get('contactPhone')` (FormData nativo de un Server Action, no `onSubmit` + `fetch`), si el componente de teléfono no expone un input nativo con `name` (o requiere wiring manual con `useState` + `<input type="hidden">`), el campo llega vacío o `null` al servidor aunque se vea lleno en pantalla.

**Why it happens:**
Estas librerías nacieron pensando en formularios controlados con `onChange`, no en el patrón de Server Actions de Next.js App Router (formulario no controlado + `useActionState`). Es fácil copiar un ejemplo de la documentación de la librería que asume `onSubmit` manual y perder la compatibilidad con `FormData`.

**How to avoid:**
Verificar en la documentación de la librería elegida que soporta un modo "uncontrolled" con `name` nativo, o envolverla explícitamente con un `<input type="hidden" name="contactPhone" value={value} />` sincronizado por `onChange`. Probar el submit real (no solo visualmente) confirmando en el `console.error` de WR-02 o con un `console.log(Object.fromEntries(formData))` temporal que el valor E.164 completo llega al Server Action.

**Warning signs:**
El lead se crea en Payload admin con `contactPhone` vacío pese a que el usuario lo llenó, o el campo llega solo con el número local sin el código de país (ej. `5512345678` en vez de `+525512345678`).

**Phase to address:**
Fase del selector de prefijo telefónico — criterio de aceptación explícito: "un lead creado desde el form real en Payload admin muestra `contactPhone` en formato E.164 completo".

---

### Pitfall 2: Se agrega validación de teléfono solo en cliente y el servidor sigue sin validarla

**What goes wrong:**
Hoy `contactPhone` no tiene ningún validador server-side (a diferencia de `companyName`, `contactEmail`, `especialidad`, `descripcionNecesidad`, que sí pasan por `@/lib/fieldValidators`). Es tentador agregar la librería de teléfono, confiar en su validación visual/cliente ("ya se ve el error en rojo si el número es inválido") y no tocar `actions.ts`. Esto reabre exactamente el patrón de riesgo que WR-03 ya corrigió para `presupuestoEstimadoRaw`: cualquiera puede construir su propio POST al Server Action (o simplemente desactivar JS) y mandar cualquier string en `contactPhone`, incluyendo HTML/basura que después se inserta sin escapar en el cuerpo del email de notificación (ver Pitfall 6).

**Why it happens:**
El campo ya es opcional hoy, así que "no romper nada" se traduce fácilmente en "no le agrego reglas nuevas". Además, el honeypot y el guardia de tiempo ya filtran bots simples, lo que da una falsa sensación de que la validación server-side del contenido es menos crítica.

**How to avoid:**
Validar `contactPhone` en el servidor con la misma librería (`libphonenumber-js`, que es la base de ambas opciones de UI recomendadas) usando `isPossiblePhoneNumber`/`parsePhoneNumber`, y persistir siempre en formato E.164 normalizado — nunca el string crudo tal cual lo tipeó el usuario. Si no es válido, agregar el error a `errors.contactPhone` igual que los demás campos (el campo puede seguir siendo opcional: si viene vacío se omite, si viene con contenido debe ser un teléfono válido).

**Warning signs:**
Datos de `contactPhone` en Payload admin con formatos mezclados (unos con espacios, otros sin código de país, otros con texto no numérico).

**Phase to address:**
Fase del selector de prefijo telefónico.

---

### Pitfall 3: El envío de email bloquea el submit del lead y lo hace fallar por timeout

**What goes wrong:**
La forma más directa de "agregar notificación de email" es meter un `await sendEmail(...)` dentro de `submitLeadAction`, después de `payload.create(...)` y antes del `return { status: 'success' }`. Si el proveedor de email tarda o falla (más probable en el primer deploy real, ver Pitfall 5), ese `await` cuelga o lanza, cae en el `catch` genérico de WR-02 y el usuario ve `"Ocurrió un error al enviar tu solicitud..."` **aunque el lead ya se haya guardado correctamente en Neon**. Esto genera dobles envíos (el usuario reintenta creyendo que falló) y falsos negativos de la métrica de éxito del core value.

**Why it happens:**
Es el camino de menor esfuerzo: reusar el mismo `try/catch` que ya envuelve `payload.create`. Nadie nota el problema en local porque el proveedor de email en dev responde en milisegundos.

**How to avoid:**
Separar los dos `try/catch`: el de `payload.create` sigue determinando si el submit fue exitoso; el envío de email va en su propio bloque, después de que el lead ya se confirmó guardado, y sus errores solo se loguean con `console.error` (nunca cambian el `status` que ve el usuario). No es necesario un sistema de colas real para este volumen — alcanza con no esperar (o esperar con un timeout corto y descartar el resultado) y loguear cualquier fallo para revisión manual.

**Warning signs:**
Leads duplicados en Payload admin para la misma empresa/email en un intervalo de segundos; usuarios reportando "error" en el form pese a que después reciben la llamada del equipo.

**Phase to address:**
Fase de notificación por email — criterio de aceptación: "si el proveedor de email falla o no responde, el lead igual se crea y el usuario ve success".

---

### Pitfall 4: SMTP saliente bloqueado o limitado en el hosting compartido de Hostinger

**What goes wrong:**
Si la notificación se implementa con `nodemailer` + SMTP directo (por ejemplo, la cuenta de correo del propio dominio en Hostinger), es un patrón que funciona perfecto en local (usando SMTP de Gmail, Mailtrap, o incluso la resolución DNS libre de una laptop) y falla silenciosa o intermitentemente recién en producción, porque muchos hosts compartidos limitan la tasa de envío SMTP (Hostinger, según investigación, ha reportado límites del orden de pocos emails por minuto en ciertos planes) o bloquean puertos específicos para prevenir spam. El bug no se detecta hasta el primer deploy real — que es exactamente lo que este milestone está haciendo por primera vez.

**Why it happens:**
SMTP "se siente" como la opción más simple porque no requiere dar de alta una cuenta en un proveedor externo, y todos los tutoriales genéricos de Node.js + email usan `nodemailer` con SMTP como primer ejemplo.

**How to avoid:**
Usar un proveedor de email transaccional vía API HTTP (Resend, Postmark, SendGrid) en vez de SMTP directo. HTTP saliente no está sujeto a los mismos bloqueos de puertos que SMTP, y estos proveedores manejan reputación de IP, reintentos y bounces por vos. Elegir uno con una API de Node.js simple (Resend tiene el SDK más liviano para Next.js) y guardar la API key como variable de entorno server-only (nunca `NEXT_PUBLIC_*`).

**Warning signs:**
El email funciona en local pero nunca llega (o llega con horas de retraso) desde el hosting de producción; errores de conexión SMTP (`ETIMEDOUT`, `ECONNREFUSED`) en los logs del servidor de Hostinger.

**Phase to address:**
Fase de notificación por email — decisión de stack a tomar antes de escribir código: API HTTP, no SMTP.

---

### Pitfall 5: Email de notificación cae en spam por falta de SPF/DKIM en el dominio

**What goes wrong:**
Aun usando un proveedor de API (Resend/SendGrid), si se envía "desde" el dominio propio (`notificaciones@contrataunmarketer.com`) sin verificar ese dominio en el proveedor (lo cual implica agregar registros SPF, DKIM y opcionalmente DMARC en el DNS del dominio, gestionado hoy probablemente en Hostinger), el email de notificación llega a spam o se rechaza directamente. Como es una notificación **interna** al equipo (no al lead), un email que cae en spam pasa desapercibido durante días — el equipo cree que no entran leads nuevos cuando en realidad sí están entrando y quedando invisibles.

**Why it happens:**
Verificar un dominio en un proveedor de email toma pasos manuales fuera del código (entrar al DNS, agregar registros TXT/CNAME, esperar propagación) que se posponen fácilmente "para después" mientras se prueba con la sandbox del proveedor (ej. `onboarding@resend.dev`), y ese "después" nunca llega antes de dar el feature por terminado.

**How to avoid:**
Verificar el dominio de envío en el proveedor elegido como parte de la misma fase (no como follow-up), aprovechando que el deploy real a Hostinger de esta misma milestone ya requiere tocar la configuración DNS del dominio. Confirmar recepción real revisando la carpeta de spam del email del equipo, no solo el dashboard de "enviado" del proveedor.

**Warning signs:**
El proveedor de email marca el envío como "delivered" pero nunca aparece en la bandeja de entrada del equipo; el dominio de envío en el email es el de sandbox del proveedor (`*.resend.dev`, `*.sendgrid.net`) en vez del dominio propio.

**Phase to address:**
Fase de notificación por email, coordinada con la fase de deploy (ambas tocan DNS del dominio en Hostinger).

---

### Pitfall 6: Inyección de HTML/contenido no escapado en el cuerpo del email de notificación

**What goes wrong:**
Si el email de notificación se arma con una plantilla HTML que interpola directamente `descripcionNecesidad`, `companyName`, `contactPhone`, etc. (campos de texto libre escritos por el visitante), y el proveedor de email o el motor de plantillas no escapa HTML por defecto, un lead malicioso (o un bot que pasó el honeypot) puede inyectar markup que rompe el layout del email o, en el peor caso, contenido de phishing dentro de un email que "parece" legítimo porque lo envía la propia app.

**Why it happens:**
Los campos ya pasaron la validación de longitud/formato de `fieldValidators`, lo que da una falsa sensación de que "ya están limpios" — pero esos validadores chequean forma (longitud, que no esté vacío), no que el contenido sea HTML-safe.

**How to avoid:**
Si la plantilla del email es HTML, usar el escapado que ofrezca el proveedor/librería de templates (o texto plano simple, que es más que suficiente para una notificación interna). Nunca usar `dangerouslySetInnerHTML`-equivalente con contenido del formulario.

**Warning signs:**
No suele detectarse hasta que alguien manda intencionalmente un payload de prueba — vale la pena probarlo una vez con un `descripcionNecesidad` que incluya `<script>`/etiquetas HTML antes de cerrar la fase.

**Phase to address:**
Fase de notificación por email.

---

### Pitfall 7: Animaciones que causan layout shift o ignoran `prefers-reduced-motion`

**What goes wrong:**
Dos errores típicos al agregar animaciones de scroll/botones a una landing ya construida: (1) animar propiedades que disparan recálculo de layout (`width`, `height`, `margin`, `top`) en vez de `transform`/`opacity`, lo que empeora CLS/INP — métricas de Core Web Vitals que hoy la landing probablemente cumple bien por ser estática; y (2) no envolver las animaciones en `@media (prefers-reduced-motion: reduce)`, lo que ignora una preferencia de accesibilidad del sistema operativo del usuario (relevante para personas con trastornos vestibulares, y cada vez más chequeado por auditorías de accesibilidad).

**Why it happens:**
La mayoría de snippets/tutoriales de "scroll reveal" que aparecen en una búsqueda rápida muestran el efecto visual sin las guardas de accesibilidad/performance, porque priorizan verse bien en la demo.

**How to avoid:**
Animar solo `transform` y `opacity`. Envolver toda regla de animación nueva en `@media (prefers-reduced-motion: no-preference)` (o el inverso, desactivando con `reduce`), de forma consistente en todo el CSS nuevo. Si se usa una librería con IntersectionObserver para el reveal, verificar que el contenido sea visible/legible incluso si JS tarda en hidratar (nunca dejar el estado inicial en `opacity: 0` a nivel de CSS puro sin fallback — eso rompe contenido para bots/crawlers y para el primer paint).

**Warning signs:**
Lighthouse/PageSpeed muestra una caída de CLS o INP después de mergear el feature; contenido invisible momentáneamente al cargar la página con JS deshabilitado o con conexión lenta.

**Phase to address:**
Fase de micro-animaciones — criterio de aceptación: correr Lighthouse antes/después y no regresar CLS/INP, y verificar visualmente con "Reduce motion" activado en el SO.

---

### Pitfall 8: Introducir una librería de animación pesada convierte secciones server component en client component innecesariamente

**What goes wrong:**
La landing hoy no tiene ningún `'use client'` fuera de los formularios (`LeadForm.tsx`, `ApplyForm.tsx`). Agregar una librería de animación tipo `framer-motion` a componentes de sección completos (no solo a los elementos que animan) fuerza a convertir esas secciones enteras en client components, aumentando el JS que se manda al navegador y reintroduciendo el mismo tipo de costo de performance que el Pitfall 7 busca evitar.

**Why it happens:**
Es más rápido envolver toda una sección con un componente de la librería de animación que aislar la animación al elemento mínimo necesario.

**How to avoid:**
Preferir CSS puro (`@keyframes` + `IntersectionObserver` nativo en un componente cliente chico y aislado, o incluso CSS scroll-driven animations nativas si el soporte de navegador del público objetivo lo permite) antes que una librería de animación completa. Si se usa una librería, limitar el `'use client'` al componente wrapper más pequeño posible, dejando el resto de la sección como server component.

**Warning signs:**
El bundle de JS del cliente crece de forma notoria después de agregar animaciones; secciones que antes eran estáticas ahora aparecen en el bundle de cliente en el build output de Next.js.

**Phase to address:**
Fase de micro-animaciones.

---

### Pitfall 9: Env vars nuevas (email) no documentadas en el runbook de deploy y ausentes en hPanel

**What goes wrong:**
`DEPLOY.md` ya lista las variables requeridas conocidas (`DATABASE_URI`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL`). La feature de notificación por email introduce variables nuevas (API key del proveedor, email(s) destino del equipo, dominio/remitente verificado) que no están en ese runbook todavía. Si el deploy real a Hostinger se ejecuta sin actualizar `DEPLOY.md` y sin dar de alta esas variables en hPanel, el resultado más probable no es un crash visible (a diferencia de `PAYLOAD_SECRET`, que sí tiene un `throw` explícito en `payload.config.ts`) sino un fallo silencioso: el lead se guarda bien, pero el email nunca sale, y nadie se entera porque no hay ningún chequeo equivalente al `throw` de `payload.config.ts` para las variables de email.

**Why it happens:**
`DEPLOY.md` se escribió en la Fase 1 (v1.0), antes de que existiera la feature de email. Es fácil que el runbook quede desactualizado si no se actualiza explícitamente al agregar la feature.

**How to avoid:**
Actualizar `DEPLOY.md` como parte de la fase de email, agregando las variables nuevas a la sección "Variables requeridas" de ambos paths (A y B). Agregar una validación temprana (similar al `throw` de `PAYLOAD_SECRET`) que loguee un error claro si la variable de la API key de email falta, en vez de fallar silenciosamente en el intento de envío.

**Warning signs:**
El deploy "funciona" (la landing carga, el admin carga) pero nunca llega ninguna notificación después del primer lead real en producción.

**Phase to address:**
Fase de deploy — como paso de checklist explícito, ejecutado después de que la fase de email ya definió qué variables necesita.

---

### Pitfall 10: Confundir la connection string directa de Neon con la pooler al configurar producción

**What goes wrong:**
`DEPLOY.md` indica reutilizar "la misma connection string pooler de Neon usada en desarrollo", pero no hay una verificación automática de que el valor efectivamente copiado a hPanel sea el endpoint `-pooler.neon.tech` y no el directo (ambos son válidos y "funcionan" para conexiones simples, así que el error no es obvio en una prueba manual rápida). Con `pool: { max: 3 }` ya configurado de forma conservadora, el riesgo real no es un crash inmediato sino agotar las conexiones disponibles del compute de Neon bajo concurrencia real (varios submits de lead + sesión de admin de Payload en simultáneo), algo que no se nota con una sola persona probando el deploy pero sí puede aparecer con tráfico real.

**Why it happens:**
Ambas connection strings de Neon tienen un formato casi idéntico (mismo usuario/password/DB, solo cambia el host), así que copiar la equivocada desde el dashboard de Neon es un error fácil de cometer sin darse cuenta.

**How to avoid:**
Al dar de alta `DATABASE_URI` en hPanel, confirmar explícitamente que el host contiene `-pooler` antes de guardar. Documentar en `DEPLOY.md` cuál es el host exacto esperado (sin pegar el secreto completo) como parte del checklist de verificación.

**Warning signs:**
Errores intermitentes de "too many connections" en los logs de la app o del dashboard de Neon bajo uso concurrente, que no aparecen en pruebas manuales de un solo usuario.

**Phase to address:**
Fase de deploy — checklist de verificación final.

---

### Pitfall 11: Primer deploy real mezcla datos/secretos de desarrollo con producción

**What goes wrong:**
Como este es el primer deploy real del proyecto, existe la tentación de simplemente copiar el `.env.local` completo (incluyendo la connection string de la base de Neon usada en desarrollo, con los leads y usuarios de prueba ya creados) directo a hPanel para "que funcione rápido". Esto deja producción corriendo sobre la misma base de datos de desarrollo (mezclando leads reales con datos de prueba, y arriesgando que un `payload migrate` corrido en local durante desarrollo futuro impacte producción sin querer) o reusando el mismo `PAYLOAD_SECRET` de dev en un entorno público sin haberlo evaluado como decisión consciente.

**Why it happens:**
Es el camino de menor fricción cuando no existe todavía una separación explícita entre "ambiente de desarrollo" y "ambiente de producción" en Neon (branches o proyectos separados), algo que nunca se necesitó hasta este primer deploy.

**How to avoid:**
Antes del deploy, crear una branch (o proyecto) de Neon dedicada a producción, separada de la usada en desarrollo local, y correr las migraciones trackeadas (`payload migrate`) contra esa branch de producción antes del primer deploy. Mantener `PAYLOAD_SECRET` de producción como un valor generado específicamente para ese ambiente (no el de `.env.local`), documentado como tal.

**Warning signs:**
Los leads de prueba usados durante el desarrollo aparecen en el admin de producción; cambios de esquema hechos en local afectan producción sin haber pasado por un deploy explícito.

**Phase to address:**
Fase de deploy — decisión a tomar antes de dar de alta `DATABASE_URI` en hPanel.

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|-----------------|------------------|
| Enviar el email de notificación sin sistema de colas, solo `try/catch` desacoplado (sin `await`) dentro del Server Action | No requiere infraestructura de colas (imposible de todos modos en shared hosting sin proceso worker separado) | Si el proceso Node se recicla justo después del `return`, un envío verdaderamente "fire and forget" podría cortarse a mitad; hay que esperarlo con un timeout corto, no abandonarlo del todo | Aceptable para el volumen de leads esperado en v1.1; reevaluar si el volumen crece a punto de necesitar reintentos automáticos |
| Usar el dominio sandbox del proveedor de email (`*.resend.dev`) mientras se desarrolla la feature | Permite probar el envío sin esperar propagación de DNS | Deliverability baja, sin marca propia, riesgo de olvidarlo y quedar así en producción | Solo durante desarrollo local; nunca en el deploy final (ver Pitfall 5) |
| No validar `contactPhone` server-side, confiar en la validación visual de la librería de UI | Menos código para escribir en `actions.ts` | Datos inconsistentes en Payload admin, reabre el mismo vector que ya se corrigió con `access.create: () => false` para otros campos | Nunca — mismo estándar que ya se aplica al resto de campos del form |
| Animar con una librería completa (`framer-motion`) en vez de CSS puro | Más rápido de prototipar visualmente | Client bundle más pesado, riesgo de convertir server components en client components de más (Pitfall 8) | Aceptable solo si el equipo ya tiene experiencia con la librería y el alcance de animaciones es amplio; para "micro-animaciones" puntuales, CSS puro alcanza y es más barato |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|--------------|-----------------|--------------------|
| Neon Postgres (producción) | Copiar la connection string directa en vez de la pooler al configurar `DATABASE_URI` en hPanel | Confirmar host `-pooler.neon.tech` explícitamente; usar branch de Neon separada para producción |
| Proveedor de email (Resend/SendGrid/Postmark) | Enviar por SMTP directo desde el shared hosting, o enviar sin verificar el dominio propio | Usar API HTTP del proveedor; verificar dominio con SPF/DKIM antes de dar el feature por cerrado |
| Librería de teléfono (react-phone-number-input / react-international-phone) | Asumir que el componente sincroniza solo con `FormData` de un Server Action sin wiring explícito | Verificar modo uncontrolled con `name` nativo o usar `<input type="hidden">` sincronizado; validar E.164 también en servidor con `libphonenumber-js` |
| Hostinger hPanel (Node.js app) | Dar de alta env vars nuevas de email solo en `.env.local`, sin replicarlas en hPanel | Actualizar `DEPLOY.md` con la lista completa de variables cada vez que una fase agrega una nueva, y verificarlas explícitamente en el checklist de deploy |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|-----------------|
| Animar `width`/`height`/`margin` en vez de `transform`/`opacity` | CLS/INP se degradan en Lighthouse después de agregar animaciones | Restringir animaciones nuevas a `transform`/`opacity`; medir Lighthouse antes/después | Visible incluso con poco tráfico — es un problema de cada carga de página, no de escala |
| `pool: { max: 3 }` de Neon compartido entre requests de leads + sesiones de admin de Payload bajo tráfico concurrente real | Errores intermitentes de conexión bajo carga que no aparecen en pruebas manuales | Confirmar uso de la connection string pooler (Pitfall 10); monitorear conexiones activas en el dashboard de Neon tras el deploy | Con picos de tráfico simultáneo (ej. campaña de marketing generando leads en ráfaga + alguien revisando el admin) |
| Envío de email síncrono con `await` bloqueando el Server Action | Latencia perceptible en el submit del form, o timeouts (Pitfall 3) | Desacoplar el envío de email del `try/catch` de `payload.create` | Se nota desde el primer deploy real, si el proveedor de email tiene latencia o falla (más probable en Hostinger que en local, ver Pitfall 4) |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Exponer la API key del proveedor de email como variable `NEXT_PUBLIC_*` | La key queda visible en el bundle de cliente, permitiendo abuso del cupo de envío por terceros | Usar siempre una variable server-only (sin prefijo `NEXT_PUBLIC_`), leída solo dentro del Server Action/módulo server |
| Interpolar campos del form (`descripcionNecesidad`, `companyName`, `contactPhone`) sin escapar en una plantilla HTML de email | Inyección de HTML/markup en el email de notificación interna | Escapar contenido o usar plantillas de texto plano para la notificación |
| Reusar el `PAYLOAD_SECRET` de desarrollo como el de producción sin evaluarlo como decisión explícita | Compromete la separación de sesiones/tokens entre ambientes si el valor de dev se filtra | Generar un `PAYLOAD_SECRET` dedicado para producción como parte del checklist de deploy |
| Hardcodear el email destino del equipo directamente en el código en vez de env var | Cambiar el destinatario requiere un deploy de código; el valor queda expuesto en el historial de git | Configurar el/los email(s) destino como variable de entorno |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|--------------|-------------------|
| Selector de prefijo sin un país por defecto sensato para la audiencia LATAM | El usuario tiene que buscar su país en una lista larga cada vez | Defaultear a un país razonable (ej. México, dado el contexto LATAM del proyecto) pero dejar el resto de países siempre seleccionables |
| Mensaje de error genérico del form ("Ocurrió un error...") cuando en realidad el lead sí se guardó pero el email falló | El usuario reintenta y genera un lead duplicado | Separar claramente el resultado del guardado del lead (lo único que determina el mensaje al usuario) del resultado del envío de email (Pitfall 3) |
| Animaciones de scroll que retrasan la legibilidad del contenido en conexiones lentas o dispositivos de gama baja (común en el público LATAM objetivo) | Contenido percibido como "que tarda en aparecer" | Mantener animaciones sutiles y rápidas (duración corta), nunca depender de JS para que el contenido sea legible en el primer render |

## "Looks Done But Isn't" Checklist

- [ ] **Selector de prefijo telefónico:** Se ve bien en el form y "parece" funcionar en la demo local — verificar que el lead creado en Payload admin realmente tiene el valor completo en E.164, no solo el número local o vacío (Pitfall 1).
- [ ] **Notificación por email:** El email llega en local con el proveedor de prueba — verificar que llega también desde el deploy real en Hostinger (no solo que el proveedor reporta "delivered" en su dashboard) y que no cae en spam (Pitfalls 4 y 5).
- [ ] **Micro-animaciones:** Se ven fluidas en desktop Chrome — verificar con Lighthouse antes/después (CLS/INP), con "Reduce motion" activado en el sistema operativo, y en un dispositivo/emulación de gama baja (Pitfall 7).
- [ ] **Deploy a Hostinger:** La landing y el admin cargan en la URL pública — verificar además: login al admin funciona (no solo que carga la pantalla de login, sino que la sesión persiste — ver riesgo de CSRF/cookie si `NEXT_PUBLIC_SERVER_URL` no coincide exactamente con el dominio real), un lead real de punta a punta (form → Neon → email) funciona, y que las variables de entorno nuevas de email están dadas de alta en hPanel (Pitfall 9).

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|----------------|------------------|
| Email cae en spam o no llega desde Hostinger (Pitfalls 4, 5) | LOW–MEDIUM | Migrar de SMTP a un proveedor de API HTTP (o cambiar de proveedor de API si el elegido tiene mala reputación); verificar dominio con SPF/DKIM; solo cambia el módulo de envío, no el resto de la feature |
| Submit del lead falla por timeout de email (Pitfall 3) | LOW | Desacoplar el `try/catch` del email del de `payload.create`; no requiere cambios de schema ni migración |
| Datos de `contactPhone` inconsistentes acumulados antes de agregar validación server-side (Pitfall 2) | MEDIUM | Script de backfill/migración de datos que normalice los `contactPhone` existentes a E.164 cuando sea posible, dejando `null` los que no se puedan parsear |
| Regresión de CLS/INP detectada después de lanzar animaciones (Pitfall 7) | LOW | Revertir a animar solo `opacity`, remover cualquier animación sobre propiedades de layout; agregar la guarda de `prefers-reduced-motion` faltante |
| Neon pooler mal configurado causando errores de conexión bajo carga (Pitfall 10) | LOW | Corregir el valor de `DATABASE_URI` en hPanel al host `-pooler`, redeploy; no requiere cambio de código |
| Datos de dev mezclados con producción tras el primer deploy (Pitfall 11) | HIGH | Requiere provisionar una branch de Neon nueva para producción, migrar/limpiar datos, y volver a apuntar `DATABASE_URI` — idealmente evitado desde el principio, no recuperado después |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|-------------------|----------------|
| 1, 2 (teléfono no llega / no se valida server-side) | Fase: Selector de prefijo telefónico | Lead real creado desde el form muestra `contactPhone` en E.164 en Payload admin |
| 3, 6 (email bloqueante / inyección en plantilla) | Fase: Notificación por email | Simular fallo del proveedor de email y confirmar que el lead igual se crea; probar un `descripcionNecesidad` con markup y confirmar que no rompe el email |
| 4, 5 (SMTP bloqueado / spam por falta de SPF-DKIM) | Fase: Notificación por email (decisión de stack) + Fase: Deploy (DNS del dominio) | Email de notificación real recibido en bandeja de entrada (no spam) desde el deploy de producción, no solo desde local |
| 7, 8 (layout shift / bundle de cliente innecesario) | Fase: Micro-animaciones | Comparación de Lighthouse (CLS/INP) antes/después; verificación manual con "Reduce motion" activado |
| 9, 10, 11 (env vars faltantes / pooler mal configurado / mezcla dev-prod) | Fase: Deploy a Hostinger | Checklist de `DEPLOY.md` actualizado y ejecutado contra la URL pública real, incluyendo un lead de punta a punta con email |

## Sources

- `DEPLOY.md` y `.planning/milestones/v1.0-phases/01-fundaci-n-t-cnica-y-deploy-en-hostinger/01-RESEARCH.md` (investigación previa del propio proyecto, ya validada — confianza HIGH para los pitfalls de deploy que ya cubren)
- Código actual leído directamente: `src/app/(frontend)/contratar/actions.ts`, `src/collections/Leads.ts`, `src/components/HoneypotField.tsx`, `src/payload.config.ts`, `next.config.ts`, `package.json` (confianza HIGH — hechos verificados, no inferidos)
- Neon Docs — "Connection pooling" / "Choosing your connection method" (pooler vs directa, límites de `max_connections` por tamaño de compute): https://neon.com/docs/connect/connection-pooling — confianza LOW/MEDIUM (websearch, no Context7 directo, pero coincide con lo ya documentado por el propio proyecto en Fase 1)
- Nodemailer issue tracker y notas de comunidad sobre bloqueo de SMTP en hosting compartido/PaaS: https://github.com/nodemailer/nodemailer/issues/1306 y soporte de Hostinger sobre límites de envío en VPS: https://www.hostinger.com/support/7854530-is-smtp-port-25-blocked-on-hostinger-vps/ — confianza LOW (websearch, sin confirmación específica contra el plan real del usuario)
- CSS-Tricks — `prefers-reduced-motion` almanac: https://css-tricks.com/almanac/rules/m/media/prefers-reduced-motion/ — confianza LOW/MEDIUM (fuente reconocida de la comunidad frontend, patrón ampliamente estándar)
- Comparativa de librerías de teléfono internacional para React (`react-phone-number-input`, `react-international-phone`) y su uso de `libphonenumber-js`: https://www.npmjs.com/package/react-phone-number-input y https://github.com/catamphetamine/react-phone-number-input — confianza LOW/MEDIUM (websearch)

---
*Pitfalls research for: ContrataUnMarketer — milestone v1.1*
*Researched: 2026-07-31*
