# ContrataUnMarketer

## Current Milestone: v1.1 Mejoras Post-Lanzamiento

**Goal:** Sumar las mejoras pedidas por Juan tras el lanzamiento de v1.0. El deploy real a Hostinger queda fuera de este milestone — el plan actual (shared/Premium) no soporta Node.js Apps, requiere upgrade a Business/Cloud primero.

**Target features:**
- Selector de prefijo telefónico en el campo de teléfono de `/contratar`
- Notificación por email al equipo cuando entra un lead nuevo (vía Resend)
- Micro-animaciones (scroll y botones) en la landing

## What This Is

Web de marketplace/matching que conecta empresas con especialistas de marketing, desarrollo y automatización con IA validados en LATAM (SEO, paid media, dev, growth, contenido, etc.). Reemplaza el proyecto anterior de "agencia AprendoClub", que se descartó. Inspirado en marketerhire.com: empresas prospectan tanto equipos completos como especialistas individuales para outsourcing puntual ("¿necesitas un SEO? contrátalo aquí"). Construida en Payload CMS, DB en Neon, hosting en Hostinger.

## Core Value

Que una empresa pueda completar el formulario de prospección y quedar en proceso de matching con un especialista validado — ese flujo (landing → form → lead capturado) es lo que debe funcionar sí o sí para la v1.

## Business Context

- **Customer**: Empresas (LATAM/EE.UU.) que necesitan contratar especialistas de marketing/dev/IA, sin pasar por reclutamiento tradicional
- **Revenue model**: Matching/placement — "solo pagas si contratas" (según copy del diseño; modelo exacto de cobro a validar con Ari)
- **Success metric**: Leads calificados generados por el formulario de prospección
- **Strategy notes**: Cloud Design de Ari (claude.ai/design, proyecto "CONTRATAUNMARKETER") tiene todo el copy aprobado; inspiración de producto: https://marketerhire.com

## Requirements

### Validated

- ✓ Landing page con dirección visual A · Cobalto (9 secciones, responsive) — v1.0
- ✓ Payload CMS admin editable sin tocar código (Pages con blocks, Collections para Especialidades/Testimonios/Leads/Especialistas/AplicacionesEspecialista) — v1.0
- ✓ Formulario de prospección (landing → form → lead capturado, el core value) — v1.0
- ✓ Colección de especialistas + página `/especialistas` agrupada por especialidad — v1.0
- ✓ Flujo "Aplica como experto" — v1.0
- ✓ DB en Neon (Postgres) conectada y migrada — v1.0

### Active

- [ ] Deploy real en Hostinger (shared hosting, hPanel) — código listo desde Fase 1, **bloqueado**: el plan actual de Juan (shared/Premium) no soporta Node.js Apps, necesita upgrade a Business/Cloud; sacado del scope de v1.1, se retoma cuando el plan esté resuelto
- [ ] Selector de prefijo telefónico en el campo de teléfono del formulario de prospección (`/contratar`) — pedido explícito de Juan, v1.1
- [ ] Notificación por email cuando entra un lead nuevo, vía Resend — pedido explícito de Juan, v1.1 (ya estaba anticipado como FORMV2-02 en REQUIREMENTS v1.0)
- [ ] Integración con CRM externo — pedido explícito de Juan, **bloqueado**: falta que Juan indique a qué CRM conectar y con qué credenciales/API
- [ ] Micro-animaciones, animaciones de scroll y de botones en la landing — pedido explícito de Juan, v1.1

### Out of Scope

- Web de agencia "AprendoClub" — proyecto descartado, no se retoma
- Preguntas específicas del formulario (vienen de ClickUp) — v1 usa campos estándar, se refina después
- Dashboard de matching/backoffice para gestionar leads manualmente — no mencionado aún, evaluar en milestone futuro
- Pagos/checkout online — el modelo "solo pagas si contratas" sugiere facturación manual, no billing automatizado en v1

## Context

- Cliente: Ari (a través de intermediario que dejó el transcript/brief). Pivot de negocio: de agencia de SEO a marketplace de outsourcing de especialistas (marketing, dev, IA), similar a MarketerHire.
- Todo el copy y las 3 direcciones de diseño están en un proyecto de Claude Design ("CONTRATAUNMARKETER", importado vía DesignSync). Se leyeron y respaldaron localmente en `.planning/design-reference/`.
- Las 3 direcciones (A Cobalto, B Arena, C Tinta) comparten el mismo copy/estructura, solo cambia tipografía/paleta/layout. Se eligió **A · Cobalto**.
- Ari va a ir dando feedback incremental a medida que se vea el primer avance.
- Preguntas del formulario de prospección viven en ClickUp — pendientes de recibir, se integrarán en una iteración posterior.

## Constraints

- **Timeline**: Deadline objetivo: inicios de agosto 2026 (revisión de avance la semana del 2026-08-03)
- **Tech stack**: Payload CMS + Neon (Postgres) + Hostinger (hosting) — stack fijado por el usuario, no explorar alternativas
- **Diseño**: Debe respetar la dirección visual A · Cobalto ya validada en Claude Design; no rediseñar desde cero
- **Copy**: El copy de la landing ya está aprobado en Claude Design — usar tal cual, solo adaptar si el pivot de especialistas individuales lo requiere

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Dirección visual A · Cobalto | Elegida por Juan sobre B (Arena) y C (Tinta) | ✓ Good |
| Colección de especialistas en Payload | Soporta el pivot a outsourcing individual (estilo MarketerHire) que Ari quiere | ✓ Good |
| Form de prospección con campos estándar en v1 | Preguntas reales de ClickUp aún no llegaron; evita bloquear el arranque | ✓ Good |
| Payload CMS + Neon + Hostinger | Stack decidido de antemano por el usuario | ✓ Good — Payload+Neon corriendo; Hostinger deploy pendiente |
| Pages genérico + blocks en vez de 7 Globals fijos (Fase 2) | Feedback de Juan: quería agregar/quitar secciones sin tocar código | ✓ Good |
| `access.create: () => false` en Collections con formularios públicos (Leads, AplicacionesEspecialista) | El Local API de los Server Actions bypassea `access` por defecto — `() => true` solo abría el REST/GraphQL público innecesariamente, permitiendo bypass del honeypot/guardia de tiempo | ✓ Good — lección para futuras Collections con forms públicos |
| Verificación humana obligatoria antes de cerrar milestone | Un bug real de Next.js ('use server' exportando objetos) no fue detectado por tsc/build, solo por prueba en navegador de Juan | ✓ Good — confirma el valor de no saltarse el paso human_needed |
| Resend como vendor de email transaccional (v1.1) | Elegido por Juan sobre SMTP del propio dominio de Hostinger — adapter oficial de Payload, evita incertidumbre de puertos SMTP en shared hosting | — Pending |
| Deploy real a Hostinger sacado del scope de v1.1 | El plan actual de Juan (shared/Premium) no soporta Node.js Apps — se retoma como fase aislada cuando el plan esté resuelto | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-07-30 after starting v1.1 milestone*
