---
status: testing
phase: 05-selector-de-prefijo-telef-nico
source: [05-VERIFICATION.md]
started: 2026-08-02T21:45:00Z
updated: 2026-08-02T21:45:00Z
---

## Current Test

number: 1
name: Renderizado visual del selector de país (TEL-01)
expected: |
  Abrir /contratar en el navegador. El campo de teléfono muestra un selector de país
  (bandera + "+52") junto al input numérico, en vez del input crudo anterior. México
  preseleccionado por defecto.
awaiting: user response

## Tests

### 1. Renderizado visual del selector de país (TEL-01)
expected: Se ve bandera MX + "+52" preseleccionado junto al campo de teléfono en /contratar.
result: [pending]

### 2. Cambiar de país no borra el número tipeado (TEL-02)
expected: Escribir varios dígitos con México seleccionado, cambiar el país (ej. a Colombia), y confirmar que los dígitos ya tipeados NO se borran (se reformatean, no se resetean a vacío).
result: [pending]

### 3. Identidad visual con el resto del formulario
expected: El campo de teléfono se ve indistinguible del campo "Email de contacto" (mismo borde, padding, tipografía, color de fondo/foco) — sin estilo "de fábrica" de la librería.
result: [pending]

## Summary

total: 3
passed: 0
issues: 0
pending: 3
skipped: 0
blocked: 0

## Gaps
