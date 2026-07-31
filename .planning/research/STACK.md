# Stack Research

**Domain:** New features for existing Next.js 16 + Payload CMS 3.86 marketplace (phone prefix selector, lead-notification email, scroll/button micro-animations, Hostinger hPanel deploy)
**Researched:** 2026-07-31
**Confidence:** MEDIUM (library docs and versions verified via Context7 + npm registry — HIGH; Hostinger platform specifics verified via 2+ corroborating web sources — MEDIUM; no official Hostinger "Node.js on Business hosting" doc reachable through GitHub org repo, relied on Hostinger's own support pages)

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| `react-phone-number-input` | 3.4.17 | Prefijo de país + input de teléfono con formato internacional | Estándar de facto para inputs telefónicos en React: selector de país con banderas, formateo en vivo, y valor final en E.164 listo para guardar. Envuelve `libphonenumber-js`, la misma librería que usa Google para su propia validación. Peer deps (`react >=16.8`) compatibles con React 19.2.8 ya instalado. |
| `libphonenumber-js` | 1.13.10 | Validación E.164 en servidor (Server Action) | Ya es dependencia transitiva de `react-phone-number-input` en cliente; se reutiliza en `actions.ts` (server-side, sin DOM) para validar el string que llega en `formData` antes de persistir el lead — nunca confiar solo en la validación de cliente. |
| `@payloadcms/email-resend` | 3.86.0 (mismo pin que `payload`) | Adapter oficial de Payload para enviar mail vía Resend | Payload 3 no manda email por sí solo — necesita un adapter en `email:` de `buildConfig`. Este es first-party, mismo versionado que el resto del monorepo de Payload (ya en 3.86.0 en este proyecto), y desbloquea `payload.sendEmail()` desde cualquier hook o Server Action. |
| `resend` | 6.18.1 | SDK de Resend (si se prefiere invocar la API directo, sin pasar por el adapter de Payload) | API HTTP, no SMTP — evita por completo el tema de puertos/límites de envío de Hostinger. Tiene el mejor "day one" DX del mercado y ya tiene adapter oficial de Payload, lo que hace que la integración sea de una sola función. |
| `motion` | 12.43.0 (antes "framer-motion") | Micro-interacciones de botones (hover/tap con física de resorte) | Sucesor directo de Framer Motion, soporta React 19, y expone `useReducedMotion`/`reducedMotion` nativo para respetar accesibilidad. Se usa **solo** para las interacciones de botones — ver más abajo por qué el scroll-reveal no necesita esta librería. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `react-phone-number-input/style.css` | (incluido en el paquete) | Estilos base del selector de país/bandera | Importar una vez y sobrescribir con el CSS propio del proyecto (el landing no usa Tailwind, así que las clases `.PhoneInput*` se customizan directo en el CSS existente, igual que `.form-input` hoy). |
| `@payloadcms/email-nodemailer` | 3.86.0 | Adapter alternativo de Payload para SMTP genérico | Solo si en algún momento se decide usar el SMTP nativo de Hostinger en vez de Resend (ver sección "Alternatives Considered"). No instalar junto con `@payloadcms/email-resend` — Payload solo acepta un adapter de email a la vez. |
| IntersectionObserver (nativo del navegador, sin paquete) | — | Scroll-reveal de secciones de la landing | Ver "Stack Patterns by Variant" — se recomienda **no** agregar una librería para esto. |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| `npm ci` + `npm run build` | Comandos de build que hPanel detecta/ejecuta al desplegar un Node.js App | Ya definidos en `package.json` (`build` corre `payload migrate && payload generate:importmap && payload generate:types && next build`, luego `postbuild` copia `public/` y `.next/static/` al standalone). No requieren cambios para el deploy. |
| Variables de entorno en hPanel (panel de la app Node.js, no `.env.local`) | Producción usa un formulario separado, no el `.env` del repo | Ver checklist de deploy más abajo. |

## Installation

```bash
# Selector de prefijo telefónico
npm install react-phone-number-input libphonenumber-js

# Notificación por email (opción recomendada: adapter oficial de Payload)
npm install @payloadcms/email-resend

# Micro-animaciones de botones
npm install motion
```

No se necesita ningún paquete nuevo para: (1) el scroll-reveal de la landing (ver abajo, usar CSS + IntersectionObserver nativo), ni (2) el deploy a Hostinger (usa los scripts que ya existen en `package.json`).

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|--------------------------|
| `react-phone-number-input` (import default, metadata completa ~150KB) | `react-phone-number-input/min` (~80KB) | **No usar `/min` en este proyecto.** El variant `/min` solo trae metadata de US, CA, GB, RU, DE, FR, IN, CN, JP, AU, BR, MX — le faltan Colombia, Argentina, Chile, Perú y el resto de LATAM, que es justo el mercado objetivo. Usar siempre el import completo. |
| `react-phone-number-input` | `react-phone-input-2` / `react-international-phone` | Si en algún momento se necesita un look totalmente distinto al de las banderas SVG por defecto, o soporte de más locales de UI. No hay razón para cambiar hoy: `react-phone-number-input` es el más usado y mejor mantenido del ecosistema. |
| Resend (API HTTP) vía `@payloadcms/email-resend` | SMTP nativo de Hostinger (`@payloadcms/email-nodemailer` + credenciales del buzón de Hostinger) | Solo si Juan prefiere no depender de un servicio externo y ya tiene un buzón `@contrataunmarketer.com` configurado en hPanel. Hostinger **no bloquea** el puerto SMTP 25 en hosting compartido/Business (límite real: 500 emails/hora por buzón — de sobra para volumen de leads), así que es técnicamente viable. Se recomienda Resend igual porque: (a) ya existe adapter oficial de Payload, cero código extra de transporte; (b) logs y webhooks de entrega, útil para diagnosticar "el lead no generó el correo"; (c) desacopla el email transaccional del estado del hosting (si el buzón de Hostinger tiene un problema, el flujo de notificación no se cae). |
| `resend` vs SendGrid vs Postmark | SendGrid | Si el volumen de correo creciera mucho y se necesitara marketing email además de transaccional (SendGrid cubre ambos casos en una sola cuenta). No aplica para "un email cuando entra un lead". |
| `resend` vs SendGrid vs Postmark | Postmark | Si se requiere la mejor reputación de entregabilidad del mercado a cualquier costo — pero Postmark no tiene tier gratuito real, y para un volumen tan bajo (un correo por lead) es sobre-ingeniería pagar desde el día uno. |
| `motion` para botones | CSS puro (`:hover`, `:active`, `transition`) | Para la mayoría de micro-interacciones de botón (escala, cambio de color, sombra) CSS puro basta y no agrega JS. Usar `motion` solo si se quiere una física de resorte más "viva" (ej. bounce al hacer click) que CSS `transition`/`animation` no logra bien. |
| CSS + IntersectionObserver para scroll-reveal | `motion`'s `whileInView` | `whileInView` de `motion` es más simple de escribir, pero implica montar el runtime completo de `motion` (o al menos `LazyMotion`) solo para agregar/quitar una clase al entrar en viewport — sobra para un landing de 9 secciones con CSS propio. Si más adelante se necesitan animaciones de scroll más elaboradas (parallax, scroll-linked values), ahí sí vale la pena migrar a `useScroll`/`whileInView` de `motion`. |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|--------------|
| `react-phone-number-input/core` con metadata manual | Requiere manejar tú mismo el objeto `metadata` de `libphonenumber-js/core` en cada uso — complejidad extra sin beneficio real para un formulario de un solo campo. | Import por defecto de `react-phone-number-input` (metadata completa incluida). |
| Confiar solo en la validación de cliente del `PhoneInput` | Un bot o cliente HTTP directo puede saltarse el JS del navegador y mandar cualquier string en `contactPhone` — el mismo patrón de riesgo que ya identificaron con el honeypot/guardia de tiempo en `actions.ts`. | Validar también en `submitLeadAction` con `isValidPhoneNumber` / `parsePhoneNumberFromString` de `libphonenumber-js` antes de `payload.create`. |
| `@payloadcms/email-resend` y `@payloadcms/email-nodemailer` instalados/configurados a la vez | Payload solo permite **un** adapter en `email:` — configurar dos no falla en build pero es código muerto y confunde a quien lea `payload.config.ts` después. | Elegir uno (recomendado: `email-resend`) y dejar el otro fuera del `package.json`. |
| Enviar el email de notificación de forma síncrona y bloqueante dentro de `submitLeadAction`, dejando que un error de la API de Resend tumbe la creación del lead | El core value del proyecto es "landing → form → lead capturado" — si Resend está caído o mal configurado, el lead **igual se debe guardar**. Bloquear el flujo por un fallo de email rompería el requisito no-negociable de captura de leads. | Envolver el envío en `try/catch` separado (o mejor, en un `afterChange` hook de la Collection `Leads`, que corre después de que el `create` ya fue exitoso) y solo loguear el error si falla — nunca hacer `throw`. |
| Suponer que cualquier plan "hosting compartido" de Hostinger sirve para correr una Node.js App | El hosting compartido estándar/Premium de Hostinger **no soporta Node.js** — solo los planes Business Web Hosting, Cloud, o VPS lo permiten vía hPanel. Si el plan actual de Juan es un shared plan básico, el deploy simplemente no va a tener la opción "Node.js Apps" en el menú. | Antes de intentar el deploy, verificar en hPanel > Websites que el plan contratado sea Business o superior (o Cloud/VPS). Esto es parte del checkpoint humano pendiente — Juan debe confirmarlo al entrar a hPanel. |
| Motion `whileInView` sin `viewport={{ once: true }}` en una landing larga | Sin `once: true`, la animación se re-dispara cada vez que la sección entra/sale del viewport al hacer scroll hacia arriba y abajo, lo cual se siente ruidoso en una landing de marketing (no es un efecto "sorpresa" repetible). | Si se usa `motion`, siempre `viewport={{ once: true, amount: 0.2 }}` (o el equivalente manual con IntersectionObserver: desconectar el observer tras el primer trigger). |

## Stack Patterns by Variant

**Selector de prefijo telefónico — integración con el form actual:**
- El campo `contactPhone` en `LeadForm.tsx` hoy es un `<input type="tel" name="contactPhone">` suelto, sin selector de país, y en `actions.ts` solo se verifica que no esté vacío (`contactPhoneRaw.length > 0`).
- Reemplazar ese `<input>` por `<PhoneInput name="contactPhone" defaultCountry="MX" international ... />` (o el país por defecto que decida Juan según el mercado principal). `PhoneInput` de `react-phone-number-input` funciona con `name` + form nativo de HTML (no requiere React Hook Form), compatible con el patrón `useActionState` + `<form action={formAction}>` que ya usa este proyecto — el valor E.164 se puede sincronizar a un `<input type="hidden" name="contactPhone">` con `onChange={setValue}` para que siga llegando en `formData` igual que hoy.
- En `actions.ts`, agregar validación con `isValidPhoneNumber(contactPhoneRaw)` (opcional, ya que el campo es opcional en el formulario) antes de aceptar el valor, siguiendo el mismo patrón de `errors.contactPhone` que ya usan los demás campos.

**Notificación de email — integración recomendada:**
- Configurar `email: resendAdapter({ defaultFromAddress, defaultFromName, apiKey: process.env.RESEND_API_KEY })` en `payload.config.ts` (mismo archivo donde ya vive `postgresAdapter`).
- Agregar un hook `afterChange` en `src/collections/Leads.ts` que dispare solo cuando `operation === 'create'`, llamando a `req.payload.sendEmail({ to: process.env.LEADS_NOTIFICATION_EMAIL, subject: '...', html: '...' })`. Esto reutiliza exactamente el patrón que ya está documentado en los ejemplos oficiales de Payload (hook `afterChange` para disparar email al crear un documento) y mantiene `actions.ts` enfocado solo en validación/persistencia — separación de responsabilidades ya presente en el resto del código (validators en `@/lib/fieldValidators`, opciones en `@/lib/leadOptions`).
- Requiere un dominio verificado en Resend (registros DNS) para que el email no caiga en spam — checkpoint humano: Juan necesita acceso al DNS de `contrataunmarketer.com` (o el dominio final) para agregar los registros que pida Resend.

**Micro-animaciones — dos capas separadas:**
- **Scroll-reveal de secciones** (aparecer con fade/slide al entrar en viewport): implementar con un hook custom mínimo (`useInViewClass` o similar) sobre `IntersectionObserver` nativo + una clase CSS (`.is-visible`) con `transition`/`@keyframes` en el CSS ya existente de la landing. Cero dependencias nuevas, respeta el patrón "CSS propio, sin Tailwind" del proyecto, y es trivialmente performante (un solo observer, `threshold` bajo, `unobserve` tras el primer trigger).
- **Micro-interacciones de botones** (hover/press): la mayoría con CSS puro (`transition: transform 150ms ease`, `:active { transform: scale(0.97) }`). Si Juan pide algo más "vivo" (bounce, spring), ahí sí usar `motion` puntualmente en el componente de botón principal (`btn-solid`), no en toda la landing.
- **Accesibilidad**: en ambos casos, envolver las animaciones en `@media (prefers-reduced-motion: no-preference)` (CSS) o usar `useReducedMotion()` (si se usa `motion`) — no es opcional, es una regresión de accesibilidad fácil de introducir sin querer.

**Deploy a Hostinger hPanel — checklist técnico:**
1. **Confirmar el plan.** Node.js Apps en hPanel solo está disponible en Business Web Hosting o Cloud (o VPS con CloudPanel). El hosting compartido básico/Premium no lo soporta — si no aparece la opción "Node.js Apps" al crear el sitio, el plan necesita upgrade antes de seguir.
2. **Versión de Node.js:** hPanel soporta 18.x / 20.x / 22.x / 24.x. El `package.json` del proyecto ya fija `"engines": { "node": ">=20.9.0" }` — seleccionar **20.x** (LTS) en el dropdown de hPanel para máxima compatibilidad probada.
3. **Origen del deploy:** hPanel > Websites > Add Website > Node.js Apps > Import Git Repository (recomendado, permite re-deploy con cada push) o subida de archivo comprimido.
4. **Comandos de build/start** a configurar en hPanel:
   - Install: `npm ci`
   - Build: `npm run build` (ya incluye migraciones de Payload, generate:importmap, generate:types, `next build`, y el `postbuild` que copia `public/` y `.next/static/` al standalone)
   - Start: usar `npm run start:standalone` (el script `node .next/standalone/server.js` que ya existe en `package.json`) — el servidor standalone de Next.js lee `process.env.PORT` automáticamente, que es justo la variable que hPanel/Passenger inyecta para enrutar el dominio a la app.
5. **Variables de entorno:** se configuran en el panel de la app Node.js dentro de hPanel — **no** se suben `.env.local` ni `.env`. Como mínimo: `PAYLOAD_SECRET`, `DATABASE_URI` (connection string de Neon), `RESEND_API_KEY`, `LEADS_NOTIFICATION_EMAIL`. Verificar si el paso de build (que corre `payload migrate`, y por lo tanto necesita `DATABASE_URI`) tiene acceso a estas mismas variables en la fase de build de hPanel, o solo en runtime — algunas plataformas Node.js "as a service" separan build-time env de runtime env. Si build-time no tiene `DATABASE_URI`, correr `payload migrate` manualmente vía SSH/terminal de hPanel antes del primer deploy, o mover la migración a un paso post-deploy.
6. **Proceso persistente:** hPanel expone un botón "Restart" para apps server-side (Express/Next.js/NestJS) — confirma que corre como proceso persistente (vía Passenger detrás de Apache/Nginx), no como función serverless de vida corta. No se necesita PM2 ni configuración adicional de proceso.
7. **Recursos:** el dashboard de hPanel muestra CPU/RAM/I/O del plan — Payload CMS + Next.js SSR es más pesado en memoria que un sitio estático; si el plan Business tiene RAM límitada, monitorear tras el primer deploy real y estar listo para upgrade si el admin panel de Payload se siente lento o la app reinicia sola por OOM.
8. **Checkpoint humano:** todo lo anterior requiere login real de Juan a hPanel para confirmar plan/versión/variables — no ejecutable a ciegas desde este research.

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|------------------|-------|
| `react-phone-number-input@3.4.17` | `react@19.2.8`, `react-dom@19.2.8` | Peer deps declaran `>=16.8`, cubre React 19 sin problema. |
| `@payloadcms/email-resend@3.86.0` | `payload@3.86.0` | Peer dep exacta — Payload versiona sus paquetes de adapter en lockstep con el core; **no** instalar una versión distinta a la de `payload` (`3.86.0`) para evitar mismatches de tipos. |
| `@payloadcms/email-nodemailer@3.86.0` | `payload@3.86.0` | Misma regla que arriba, si se opta por esta alternativa en vez de Resend. |
| `resend@6.18.1` | `@react-email/render` (peer, opcional) | Solo necesario si se arma el cuerpo del email con componentes React (`react:` en `emails.send`) en vez de `html`/`text` planos — para el caso de uso de este milestone (un email de texto/HTML simple de notificación interna) no hace falta agregar `@react-email/render`. |
| `motion@12.43.0` | `react@^18 \|\| ^19`, `react-dom@^18 \|\| ^19` | Compatible con React 19.2.8. Peer opcional `@emotion/is-prop-valid` — no necesario a menos que se use `motion.custom` con componentes de terceros que reciben todas las props del DOM. |
| Node.js `>=20.9.0` (declarado en `package.json`) | Node 20.x en hPanel | Coincide con el LTS recomendado por Hostinger para Node.js Apps — no requiere ajustar `engines`. |

## Sources

- Context7 `/catamphetamine/react-phone-number-input` — API de `PhoneInput`, `isValidPhoneNumber`, variantes de metadata (`/min`, `/core`) y su impacto en bundle size. Confianza: MEDIUM (repo comunitario de alta reputación, no documentación de vendor con contrato).
- Context7 `/payloadcms/payload` — configuración de adapters de email (`resendAdapter`, `nodemailerAdapter`), `payload.sendEmail()`, patrón de hook `afterChange` para disparar email al crear un documento. Confianza: MEDIUM (docs oficiales del repo de Payload, vía Context7).
- Context7 `/websites/resend` — SDK de Node, requisitos de dominio verificado, ejemplos de envío desde Next.js. Confianza: MEDIUM.
- Context7 `/websites/motion_dev` — `whileInView`, `useInView`, `useScroll`, accesibilidad (`prefers-reduced-motion`). Confianza: MEDIUM.
- `npm view <paquete> version` (registro npm, consulta directa) — versiones exactas de `react-phone-number-input`, `libphonenumber-js`, `@payloadcms/email-resend`, `@payloadcms/email-nodemailer`, `resend`, `motion`, `nodemailer` al 2026-07-31. Confianza: HIGH (fuente primaria, no intermediada).
- [Hostinger — How to add a Node.js Web App in Hostinger](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/) — planes soportados, versiones de Node, variables de entorno, botón de restart. Confianza: MEDIUM.
- [Hostinger — Node.js hosting options at Hostinger](https://www.hostinger.com/support/node-js-hosting-options-at-hostinger/) — diferencias entre Web/Cloud hosting, VPS y Agency hosting para Node.js. Confianza: MEDIUM.
- [Hostinger — Is SMTP Port 25 Blocked on Hostinger VPS?](https://www.hostinger.com/support/7854530-is-smtp-port-25-blocked-on-hostinger-vps/) y páginas relacionadas de límites de email — confirmación de que SMTP no está bloqueado, límites de 500/hora por buzón. Confianza: MEDIUM.
- [github.com/agneliutkiene/deploy-nextjs](https://github.com/agneliutkiene/deploy-nextjs) (starter/guía comunitaria replicando el patrón oficial de Hostinger para Next.js) — comandos exactos de install/build/start y el detalle de `-p $PORT`. Confianza: LOW-MEDIUM (fuente comunitaria, no el repo oficial `hostinger/deploy-nextjs`, que devolvió 404 al momento de la consulta — posiblemente renombrado o privado); corroborado en su mecánica general (build/start vía hPanel) por las páginas oficiales de soporte de Hostinger arriba.
- Búsqueda web — comparación Resend vs SendGrid vs Postmark y límites del free tier de Resend (2026). Confianza: LOW-MEDIUM (blogs de terceros sobre pricing, no páginas oficiales de pricing verificadas directamente en esta sesión — verificar el free tier exacto en resend.com/pricing antes de decidir el plan si el volumen de leads crece mucho).

---
*Stack research for: nuevas features de v1.1 (ContrataUnMarketer) — selector de prefijo telefónico, email de notificación de leads, micro-animaciones, deploy a Hostinger*
*Researched: 2026-07-31*
