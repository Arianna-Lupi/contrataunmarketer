import type { CollectionConfig } from 'payload'

// Collection ESPC-01: especialistas validados que se muestran públicamente en
// /especialistas. Contenido de marketing que Ari carga a mano desde /admin —
// a diferencia de `leads`/`aplicaciones-especialista`, nunca hay un formulario
// público que escriba en esta Collection, por eso `read` es el único acceso
// público. `create`/`update`/`delete` quedan restringidos a Ari autenticada.
// (El default real de Payload sin `access` explícito ya es `Boolean(req.user)`
// para todas las operaciones — no público — pero se declara explícito acá
// para dejar claro el intento y no depender de un default implícito.)
export const Especialistas: CollectionConfig = {
  slug: 'especialistas',
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  admin: {
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'especialidad', 'disponibilidad'],
    group: 'Talento',
  },
  defaultSort: 'nombre',
  fields: [
    {
      name: 'nombre',
      type: 'text',
      required: true,
      label: 'Nombre',
      maxLength: 200,
    },
    {
      name: 'foto',
      type: 'upload',
      relationTo: 'media',
      label: 'Foto',
    },
    {
      name: 'especialidad',
      type: 'relationship',
      relationTo: 'especialidades',
      hasMany: false,
      required: true,
      label: 'Especialidad',
    },
    {
      name: 'skills',
      type: 'array',
      label: 'Skills / tags',
      fields: [
        {
          name: 'label',
          type: 'text',
        },
      ],
    },
    {
      name: 'disponibilidad',
      type: 'select',
      required: true,
      defaultValue: 'disponible',
      label: 'Disponibilidad',
      options: [
        { label: 'Disponible', value: 'disponible' },
        { label: 'Ocupado', value: 'ocupado' },
      ],
    },
    {
      name: 'bioCorta',
      type: 'textarea',
      required: true,
      label: 'Bio corta',
      maxLength: 400,
    },
  ],
}
