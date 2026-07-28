import path from 'path'
import { fileURLToPath } from 'url'
import type { CollectionConfig } from 'payload'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Collection de uploads para las fotos de especialista (ESPC-01, Fase 4).
// Storage local por defecto de Payload (`staticDir`, sin S3/R2): decisión ya
// tomada en 04-CONTEXT.md ("Claude's Discretion" — upload local alcanza para
// v1, configurar un storage remoto es infraestructura de Hostinger, fuera de
// esta fase de producto).
//
// Lectura pública porque las fotos deben poder mostrarse en /especialistas
// sin login; escritura solo para Ari autenticada, ya que ningún formulario
// público sube a esta Collection. (El default real de Payload sin `access`
// explícito ya es `Boolean(req.user)` para todas las operaciones — no
// público — pero se declara explícito acá para dejar claro el intento.)
export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  admin: {
    useAsTitle: 'alt',
  },
  upload: {
    staticDir: path.resolve(dirname, '../../media'),
    mimeTypes: ['image/*'],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Texto alternativo',
    },
  ],
}
