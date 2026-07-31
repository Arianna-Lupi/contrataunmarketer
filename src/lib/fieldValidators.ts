/**
 * Validadores de campo reutilizables para Globals/Collections de Payload.
 * Ver REVIEW.md WR-06: los campos `href` deben rechazar valores no seguros
 * (p. ej. `javascript:alert(1)`) y aceptar solo rutas relativas, anclas o URLs http(s).
 */
export function validateHref(value: unknown): true | string {
  if (value === undefined || value === null || value === '') return true
  if (typeof value !== 'string') {
    return 'Debe ser una ruta relativa, ancla (#) o URL http(s).'
  }
  return /^(\/|#|https?:\/\/)/.test(value)
    ? true
    : 'Debe ser una ruta relativa, ancla (#) o URL http(s).'
}

/**
 * Validadores server-side del formulario de prospección (/contratar, Fase 3).
 * El atributo HTML `required` es solo ayuda de UX — estos chequeos son la
 * única verificación real, corren en el Server Action antes de tocar Payload.
 */
export function validateRequiredText(value: string, label: string): string | null {
  return value.trim().length === 0 ? `${label} es un campo obligatorio.` : null
}

export function validateEmailFormat(value: string): string | null {
  if (value.trim().length === 0) return 'El email de contacto es un campo obligatorio.'
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? null : 'Ingresa un email válido.'
}

export function isHoneypotFilled(value: FormDataEntryValue | null): boolean {
  return typeof value === 'string' && value.trim().length > 0
}

/**
 * WR-03: chequeo de "especialidad es un id numérico válido" que estaba
 * duplicado verbatim (salvo el label del mensaje de error) entre
 * `/contratar/actions.ts` y `/aplica-como-experto/actions.ts`. `label` se usa
 * únicamente para el mensaje de error, igual que en `validateRequiredText`.
 */
export function validateEspecialidadId(
  value: string,
  label: string,
): { error: string | null; id: number } {
  const requiredError = validateRequiredText(value, label)
  if (requiredError) return { error: requiredError, id: NaN }
  const id = Number(value)
  if (!Number.isInteger(id)) {
    return { error: `${label} es un campo obligatorio.`, id: NaN }
  }
  return { error: null, id }
}

export function isSubmittedTooFast(renderedAtMs: number, minMs = 2000): boolean {
  return Number.isFinite(renderedAtMs) && Date.now() - renderedAtMs < minMs
}

/**
 * Validación server-side básica del teléfono (Fase 5, TEL-03). El campo es
 * opcional — este validador solo corre cuando ya hay un valor no vacío
 * (ver call site en `actions.ts`). No usa `libphonenumber-js` en servidor
 * (validación estricta deferida a TELV2-01) — solo confirma forma E.164.
 */
export function validatePhoneFormat(value: string): string | null {
  return /^\+[1-9]\d{6,14}$/.test(value)
    ? null
    : 'Ingresa un teléfono válido con código de país.'
}

/**
 * Validador server-side del campo portfolio/LinkedIn del formulario
 * "Aplica como experto" (/aplica-como-experto, Fase 4, EXPT-01).
 */
export function validateUrlFormat(value: string): string | null {
  if (value.trim().length === 0) return 'El portfolio o LinkedIn es un campo obligatorio.'
  return /^https?:\/\/.+/i.test(value)
    ? null
    : 'Ingresa una URL válida (debe empezar con http:// o https://).'
}

/**
 * WR-02: adapta `validateUrlFormat` a la firma `validate` de un field de
 * Payload (`true | string`), para que `portfolioUrl` quede validado también
 * a nivel de Collection (defensa en profundidad) y no dependa únicamente del
 * chequeo que corre en el Server Action de `/aplica-como-experto`. Los
 * valores vacíos se dejan pasar (`true`) porque `required: true` en el field
 * ya cubre ese caso; acá solo se valida el formato cuando hay contenido.
 */
export function validateUrlFormatField(value: unknown): true | string {
  if (value === undefined || value === null || value === '') return true
  if (typeof value !== 'string') {
    return 'Ingresa una URL válida (debe empezar con http:// o https://).'
  }
  return validateUrlFormat(value) ?? true
}
