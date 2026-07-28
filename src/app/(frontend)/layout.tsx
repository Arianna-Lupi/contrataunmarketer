import React from 'react'

export const metadata = {
  title: 'ContrataUnMarketer',
  description: 'Fundación técnica — Fase 1',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
