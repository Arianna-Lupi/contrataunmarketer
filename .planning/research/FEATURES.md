# Feature Research — Milestone v1.1

**Dominio:** Formulario B2B lead-gen + marketplace de especialistas (ContrataUnMarketer)
**Investigado:** 2026-07-31
**Confianza:** MEDIA (web search cruzado en múltiples fuentes independientes + documentación oficial de Payload vía Context7 para el punto de notificaciones)

Esta investigación cubre únicamente las 4 features del milestone v1.1: selector de prefijo telefónico, notificación de lead nuevo, micro-animaciones, y deploy a Hostinger. No repite investigación de v1.0 (landing, formulario base, Payload+Neon ya están construidos y validados).

## Feature Landscape

### Table Stakes (se esperan sin discusión)

| Feature | Por qué se espera | Complejidad | Notas |
|---------|--------------------|--------------|-------|
| Selector de país con código de marcado (ej. 🇲🇽 +52) antes del campo de teléfono | En un formulario B2B que recibe leads de LATAM/EE.UU., un campo de teléfono sin prefijo obliga al usuario a escribir el código a mano y genera datos sucios (formatos inconsistentes) que luego el equipo de ventas tiene que limpiar a mano | BAJA-MEDIA | Estándar de facto: `react-phone-number-input` + `libphonenumber-js` (motor de Google, el mismo que usa Android). No hay que reinventar la lista de países ni las reglas de formato |
| País por defecto detectado automáticamente (no forzar a EE.UU. o México a ciegas) | Reduce fricción — la mayoría de usuarios no va a buscar su país en una lista larga si el default ya es razonable | BAJA | Se puede inferir por locale del navegador (`navigator.language`) sin pedir geolocalización ni llamar a un servicio externo de IP. Suficiente para este caso de uso, no hace falta precisión de IP |
| Formato visual "bandera + código" y no solo texto | Es el patrón que el 100% de formularios B2B modernos usa (Stripe, HubSpot, Typeform); un selector solo-texto se percibe como desactualizado | BAJA | Ya viene resuelto por la librería, no es trabajo de diseño custom |
| El número tecleado no se borra al cambiar de país | Mala UX muy común de implementaciones caseras: el usuario cambia de país por error y pierde lo que ya escribió | BAJA | Comportamiento nativo de `react-phone-number-input`, no requiere lógica extra |
| Lead persistido en base de datos SIEMPRE, incluso si el email de notificación falla | El dato de negocio (el lead) es más valioso que la notificación; un fallo de SMTP nunca debe traducirse en "perdimos el lead" | BAJA | Ya es así hoy: `submitLeadAction` hace `payload.create` primero. La notificación debe ser un paso posterior que nunca revierta ni bloquee esa escritura |
| Notificación por email casi instantánea con los datos clave del lead | El equipo de ventas necesita reaccionar rápido; un lead que se descubre 2 días después al entrar al admin de Payload es un lead frío | BAJA-MEDIA | Se implementa con un hook `afterChange` en la Collection `Leads` (`operation === 'create'`), usando el sistema de email nativo de Payload (`payload.sendEmail`) |
| Contenido mínimo del email: empresa, contacto, email, teléfono (si existe), especialidad buscada, descripción de la necesidad, y link directo al lead en el admin de Payload | Sin esto el equipo tiene que entrar al admin para cada dato — el email debe ser accionable por sí solo | BAJA | Todos estos campos ya existen en la Collection `Leads`, no requiere agregar campos nuevos |
| Animaciones de scroll sutiles en la landing (fade-in / slide-up al entrar en viewport) | Es el estándar visual de landings B2B modernas (SaaS, marketplaces); una landing 100% estática se percibe "sin terminar" en 2026 | BAJA-MEDIA | `IntersectionObserver` + CSS transitions, o Framer Motion si se prefiere composición declarativa en React. Animar solo `opacity`/`transform` (no `top`/`width`) para no disparar layout/reflow |
| Micro-feedback en botones (hover/press con transición corta) | Refuerza que el elemento es interactivo — expectativa mínima de cualquier UI con intención de conversión | BAJA | Transiciones CSS de menos de 200ms, ya parcialmente cubierto por estados `:hover`/`:active` en CSS estándar |
| App Node.js corriendo de forma persistente en Hostinger (no serverless) | El proyecto usa Server Actions de Next.js + Payload Local API, que requieren un proceso Node.js vivo, no exportación estática | MEDIA | Hostinger soporta Node.js solo en planes Business/Cloud (no en shared básico) vía hPanel → "Node.js App Setup", con PM2 gestionando el proceso |

### Diferenciadores (no obligatorios, pero suman)

| Feature | Propuesta de valor | Complejidad | Notas |
|---------|---------------------|--------------|-------|
| Formato en vivo del número según el país seleccionado (ej. "55 1234 5678" en México) | Reduce errores de tipeo y da sensación de producto pulido, no de formulario genérico | BAJA (ya viene con `react-phone-number-input`) | No es trabajo extra si ya se adopta la librería estándar — viene "gratis" |
| Validación de número real (no solo formato) vía `libphonenumber-js` antes de guardar el lead | Filtra números inválidos/incompletos antes de que lleguen al equipo de ventas | BAJA | Se puede hacer server-side en `actions.ts`, reutilizando el mismo motor de validación que ya trae la librería |
| Notificación con prioridad visual según especialidad o presupuesto estimado (ej. asunto distinto si el presupuesto es alto) | Ayuda al equipo a priorizar qué lead atender primero sin abrir el admin | BAJA | Es solo lógica condicional en el template del email, no requiere infraestructura nueva |
| Envío de notificación vía Payload Jobs Queue en vez de síncrono dentro del hook | Si el proveedor SMTP tiene un pico de latencia, no retrasa la respuesta al usuario que llena el formulario | MEDIA | Payload trae `payload.jobs.queue()` nativo; agrega valor solo si el volumen de leads lo justifica — para el volumen actual (bajo, fase de lanzamiento) un `afterChange` async simple ya resuelve el 90% del problema |
| Animación de entrada más elaborada en el hero (una sola, con storytelling) | Da una primera impresión más memorable que el resto de secciones | MEDIA | Debe ser LA ÚNICA animación "grande" de la página — el patrón recomendado es 2 a 4 animaciones bien puestas en total, no una por sección |
| CI/CD con GitHub Actions hacia Hostinger para futuros deploys | Evita repetir el proceso manual de subida cada vez que Juan pide un cambio | MEDIA | Vale la pena si va a haber iteración frecuente post-lanzamiento; no es requisito para el primer deploy real |

### Anti-Features (parecen buena idea, generan problemas)

| Feature | Por qué se pide | Por qué es problemático aquí | Alternativa |
|---------|-------------------|-------------------------------|-------------|
| Lista de países escrita a mano en vez de una librería con `libphonenumber-js` | "Es simple, solo son ~200 países" | Los códigos de país, formatos y reglas de validación cambian; mantenerlo a mano es deuda técnica silenciosa y un mal uso del tiempo para el timeline de agosto | Usar `react-phone-number-input` (o equivalente basado en `libphonenumber-js`), no reinventar la lista |
| Detección de país por IP (servicio externo de geolocalización) | "Es más preciso que el locale del navegador" | Agrega una dependencia externa, latencia y un punto de fallo extra para un beneficio marginal — el locale del navegador ya acierta en la gran mayoría de los casos para este público | Detección por `navigator.language`, con la lista de países siempre visible para corrección manual |
| Fallback de notificación por SMS/Slack si falla el email | "Así nunca se pierde un lead" | Es infraestructura nueva (proveedor de SMS o webhook de Slack) para un problema de baja probabilidad, dado que el lead ya queda seguro en la base de datos pase lo que pase con el email | Loggear el fallo del envío server-side (ya es el patrón que usa el proyecto, ver WR-02 en `actions.ts`) y revisar el admin de Payload periódicamente; escalar a un canal adicional solo si en la práctica se demuestra que hace falta |
| Librería de animación pesada (ej. GSAP con ScrollTrigger completo) para efectos simples de fade/slide | "Se ve más profesional" | Para 2-4 animaciones sutiles es sobre-ingeniería; agrega peso al bundle sin necesidad, cuando `IntersectionObserver` + CSS o Framer Motion (más liviano, ya integrable con React 19) cubren el caso de uso completo | CSS transitions + `IntersectionObserver`, o Framer Motion si se necesita orquestación entre elementos |
| Animar en cada evento de `scroll` sin throttle/debounce, o animar propiedades que disparan layout (`top`, `width`, `height`) | "Quiero que se mueva junto con el scroll exacto" | Es la causa típica de jank/lag en mobile — daña la primera impresión que la animación buscaba mejorar | Animar solo `opacity`/`transform`, usar `IntersectionObserver` (dispara una vez al entrar en viewport) en vez de listeners de scroll continuo |
| Migrar de Hostinger shared/business a un VPS o a Vercel para "resolver" el deploy | "Sería más simple que pelear con hPanel" | Contradice una constraint explícita del proyecto: el stack (incluyendo Hostinger) ya está fijado por decisión del usuario, no está en discusión | Aceptar las limitaciones de Hostinger Node.js (reinicio manual vía hPanel tras cada deploy, sin auto-scaling) como parte del trade-off ya asumido, documentado como pitfall operativo |
| Exportación estática de Next.js para evitar la complejidad de Node.js en Hostinger | "Así no dependo de que el plan soporte Node.js" | El proyecto usa Server Actions (`'use server'`) y la Local API de Payload en tiempo de request — un export estático rompe el flujo completo del formulario, que es el core value del producto | Mantener el deploy Node.js persistente vía hPanel (`start:standalone` ya está en `package.json`), no tocar la arquitectura para acomodar el hosting |

## Feature Dependencies

```
Selector de prefijo telefónico (react-phone-number-input)
    └──requiere──> decidir cómo se guarda en Leads.contactPhone
                       (hoy es un `text` libre con maxLength 30;
                       el formato E.164 que devuelve la librería,
                       ej. "+525512345678", cabe sin cambiar el
                       schema, pero es una decisión a confirmar
                       antes de tocar el campo)

Notificación de lead nuevo
    └──requiere──> Payload email adapter configurado
                       (nodemailerAdapter con SMTP, o resendAdapter)
                       └──requiere──> credenciales SMTP/API key
                                          (variable de entorno nueva,
                                          checkpoint humano: Juan debe
                                          proveerlas o crear cuenta Resend)

Deploy real a Hostinger
    └──requiere──> checkpoint humano (login real de Juan a hPanel)
                       — ya identificado en PROJECT.md como pendiente
                       desde v1.0, el código standalone ya está listo

Micro-animaciones de landing
    ──no depende de──> ninguna otra feature de este milestone
    (independiente, se puede hacer en paralelo)
```

### Dependency Notes

- **Selector de prefijo telefónico afecta el schema de `Leads.contactPhone`:** hoy es un campo `text` opcional con `maxLength: 30`. El formato E.164 (`+525512345678`) que produce `react-phone-number-input` cabe sin migración, pero conviene decidir explícitamente si se guarda en E.164 (recomendado, es el estándar internacional y facilita integraciones futuras con CRM) o en formato "bonito" (`+52 55 1234 5678`). Esto se resuelve en fase de plan, no bloquea la research.
- **Notificación de lead nuevo requiere credenciales de envío de correo, que Juan debe proveer:** el proyecto no tiene hoy ningún adapter de email configurado en `payload.config.ts` (confirmado — `package.json` no incluye `@payloadcms/email-nodemailer` ni `@payloadcms/email-resend`). Esto es un checkpoint humano potencial: hace falta una cuenta SMTP (ej. la que ya use el dominio) o una API key de Resend, y la dirección de destino del equipo.
- **Deploy a Hostinger ya estaba bloqueado desde v1.0** por el mismo motivo (checkpoint humano, login real de Juan a hPanel) — este milestone no le agrega complejidad técnica nueva, solo hace falta ejecutarlo.
- **Micro-animaciones no tiene dependencias con el resto** — es puramente frontend/CSS y puede ejecutarse en cualquier orden respecto a las otras tres features.

## MVP Definition

### Incluir en v1.1 (ya delimitado por PROJECT.md)

- [ ] Selector de prefijo telefónico en `/contratar` — pedido explícito de Juan, mejora la calidad del dato de contacto
- [ ] Notificación por email al equipo cuando entra un lead nuevo — ya estaba anticipado en v1.0 como pendiente (FORMV2-02), cierra un gap real de negocio (hoy los leads solo se ven entrando al admin)
- [ ] Micro-animaciones de scroll y botones en la landing — pedido explícito, mejora percepción de calidad sin tocar el core value
- [ ] Deploy real a Hostinger — cierra el checkpoint humano pendiente desde v1.0, sin el cual el producto no está realmente en producción

### Agregar después de validar (v1.x)

- [ ] Validación server-side del número de teléfono con `libphonenumber-js` (más allá del formato visual) — agregar si en la práctica llegan leads con teléfonos claramente inválidos
- [ ] Payload Jobs Queue para el envío de email (en vez de `afterChange` síncrono) — agregar si el volumen de leads crece lo suficiente para que la latencia de SMTP se note
- [ ] CI/CD automatizado hacia Hostinger — agregar si los deploys manuales se vuelven frecuentes

### Consideración futura (v2+)

- [ ] Canal de notificación alternativo (Slack/SMS) si falla el email — diferir hasta tener evidencia real de que el email como único canal es insuficiente
- [ ] Integración con CRM externo — ya está listada en PROJECT.md como bloqueada (falta que Juan indique a qué CRM y con qué credenciales), fuera del alcance de este milestone

## Feature Prioritization Matrix

| Feature | Valor para el usuario/negocio | Costo de implementación | Prioridad |
|---------|-------------------------------|---------------------------|-----------|
| Notificación de lead nuevo | ALTO (cierra un gap operativo real: hoy nadie se entera de un lead sin entrar al admin) | BAJO (Payload trae el sistema de email nativo, solo falta configurar el adapter y el hook) | P1 |
| Deploy real a Hostinger | ALTO (sin esto el producto no está en producción) | MEDIO (checkpoint humano + reinicio manual vía hPanel, pero código ya listo) | P1 |
| Selector de prefijo telefónico | MEDIO (mejora calidad de dato, no bloquea el flujo actual que ya funciona con texto libre) | BAJO (librería estándar bien mantenida) | P2 |
| Micro-animaciones landing | MEDIO-BAJO (mejora percepción, no afecta conversión del formulario directamente) | BAJO-MEDIO (depende de cuántas secciones se animen) | P2 |

**Priority key:**
- P1: Crítico para que el milestone tenga sentido de negocio (lead visible + producto en producción real)
- P2: Mejora de calidad, no bloquea el core value ya validado en v1.0

## Competitor Feature Analysis

| Feature | Patrón de mercado (Stripe, HubSpot, Typeform, MarketerHire) | Nuestro enfoque |
|---------|----------------------------------------------------------------|-------------------|
| Selector de prefijo telefónico | Universal en formularios de contacto B2B: bandera + código + búsqueda | `react-phone-number-input` + `libphonenumber-js`, default por locale del navegador |
| Notificación de lead nuevo | CRMs/marketplaces B2B envían alerta casi instantánea al equipo de ventas, con toda la data del formulario embebida en el cuerpo | Hook `afterChange` de Payload sobre `Leads`, `operation === 'create'`, con `payload.sendEmail` |
| Animaciones de landing | Fade-in/slide-up al hacer scroll, 2-4 animaciones totales, transform/opacity únicamente | `IntersectionObserver` + CSS transitions o Framer Motion, aplicado con moderación sobre las 9 secciones existentes |
| Hosting de app Node.js persistente | Fuera del mundo serverless (Vercel/Netlify), el patrón estándar en shared/business hosting es PM2 + reinicio manual vía panel de control | Hostinger hPanel "Node.js App Setup" con PM2, usando el `start:standalone` ya presente en `package.json` |

## Sources

- [Phone inputs and you: the designer's essential UI guide — Evil Martians](https://evilmartians.com/chronicles/phone-inputs-and-you-the-designers-essential-ui-guide)
- [react-phone-number-input — npm](https://www.npmjs.com/package/react-phone-number-input)
- [libphonenumber-js — npm](https://www.npmjs.com/package/libphonenumber-js)
- [The best international-ready React phone number input libraries of 2026 — Croct Blog](https://blog.croct.com/post/best-react-phone-number-input-libraries)
- [10 Best Practices for B2B Form Design — LeadBoxer](https://www.leadboxer.com/learn/10-best-practices-for-b2b-form-design)
- [Payload CMS — Email overview (Context7, documentación oficial)](https://github.com/payloadcms/payload/blob/main/docs/email/overview.mdx)
- [Payload CMS — Migration guide v3, adapter de email](https://github.com/payloadcms/payload/blob/main/docs/migration-guide/v3.mdx)
- [Payload CMS — Jobs Queue quick start example](https://github.com/payloadcms/payload/blob/main/docs/jobs-queue/quick-start-example.mdx)
- [The role of animation and microinteractions on a landing page — Abmatic](https://abmatic.ai/blog/role-of-animation-and-microinteractions-on-landing-page)
- [The Complete Guide to Scroll-Based Interactions in Modern Web Design — Zach Sean](https://www.zachsean.com/post/the-complete-guide-to-scroll-based-interactions-in-modern-web-design)
- [Landing Page Animation 101 — Vev](https://www.vev.design/blog/landing-page-animation/)
- [How to add a Node.js Web App in Hostinger — Hostinger official support](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/)
- [How to deploy Next.js app to Hostinger shared hosting and add a GitHub workflow — DEV Community](https://dev.to/abdulsalamamtech/how-to-deploy-nextjs-app-to-hostinger-shared-hosting-and-alsoadd-a-github-workflow-cicd-4d4p)
- [Trying to deploy standalone Next.js app on Hostinger shared hosting, 403 error — Vercel Next.js GitHub Discussion](https://github.com/vercel/next.js/discussions/72805)
- Código fuente del proyecto: `src/collections/Leads.ts`, `src/app/(frontend)/contratar/actions.ts`, `package.json` (revisados directamente para confirmar el estado actual del schema y las dependencias instaladas)

---
*Feature research for: ContrataUnMarketer — milestone v1.1 Mejoras Post-Lanzamiento*
*Researched: 2026-07-31*
