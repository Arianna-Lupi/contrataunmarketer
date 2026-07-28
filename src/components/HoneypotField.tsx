// WR-03: markup del honeypot anti-spam, duplicado byte-por-byte entre
// `LeadForm.tsx` (/contratar) y `ApplyForm.tsx` (/aplica-como-experto).
// El campo oculto "website" se lee en el Server Action correspondiente vía
// `isHoneypotFilled(formData.get('website'))`, y `renderedAt` alimenta el
// guard de tiempo (`isSubmittedTooFast`).
export function HoneypotField({ renderedAt }: { renderedAt: number }) {
  return (
    <>
      <div className="form-honeypot" aria-hidden="true">
        <label htmlFor="website-hp">No completar este campo</label>
        <input id="website-hp" type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="renderedAt" value={renderedAt} />
    </>
  )
}
