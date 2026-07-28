import React from 'react'
import { Sora, Manrope } from 'next/font/google'
import './globals.css'

const sora = Sora({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sora',
})

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-manrope',
})

export const metadata = {
  title: 'ContrataUnMarketer — Talento validado en marketing, código e IA',
  description:
    'Especialistas en SEO, paid media, desarrollo y automatización con IA. Sin meses de búsqueda, sin malas contrataciones. Listos en 48 horas.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={`${sora.variable} ${manrope.variable}`}>{children}</body>
    </html>
  )
}
