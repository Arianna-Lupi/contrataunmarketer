type LeadNotificationEmailProps = {
  companyName: string
  contactName: string
  contactEmail: string
  contactPhone?: string
  especialidadName: string
  descripcionNecesidad: string
  presupuestoEstimado?: string
  adminUrl: string
}

/**
 * Fase 6 (NOTIF-01, NOTIF-04): email interno de aviso de lead nuevo. JSX
 * plano con estilos inline (los clientes de email descartan <style>), sin
 * @react-email/components ni react-email. Cada {valor} interpolado se
 * escapa automáticamente vía JSX — este es el único mecanismo de
 * escapado, no hay ninguna función manual (NOTIF-04).
 */
export function LeadNotificationEmail({
  companyName,
  contactName,
  contactEmail,
  contactPhone,
  especialidadName,
  descripcionNecesidad,
  presupuestoEstimado,
  adminUrl,
}: LeadNotificationEmailProps) {
  return (
    <html lang="es">
      <body style={{ fontFamily: 'sans-serif', color: '#1a1a1a' }}>
        <h1 style={{ fontSize: 18 }}>Nuevo lead: {companyName}</h1>
        <table cellPadding={4}>
          <tbody>
            <tr>
              <td><strong>Empresa</strong></td>
              <td>{companyName}</td>
            </tr>
            <tr>
              <td><strong>Contacto</strong></td>
              <td>{contactName}</td>
            </tr>
            <tr>
              <td><strong>Email</strong></td>
              <td>{contactEmail}</td>
            </tr>
            {contactPhone && (
              <tr>
                <td><strong>Teléfono</strong></td>
                <td>{contactPhone}</td>
              </tr>
            )}
            <tr>
              <td><strong>Especialidad</strong></td>
              <td>{especialidadName}</td>
            </tr>
            <tr>
              <td><strong>Necesidad</strong></td>
              <td>{descripcionNecesidad}</td>
            </tr>
            {presupuestoEstimado && (
              <tr>
                <td><strong>Presupuesto</strong></td>
                <td>{presupuestoEstimado}</td>
              </tr>
            )}
          </tbody>
        </table>
        <p>
          <a href={adminUrl}>Ver lead en el admin</a>
        </p>
      </body>
    </html>
  )
}
