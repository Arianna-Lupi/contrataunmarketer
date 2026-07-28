import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Especialidades } from './collections/Especialidades'
import { Testimonios } from './collections/Testimonios'
import { NavFooter } from './globals/NavFooter'
import { Hero } from './globals/Hero'
import { StatsBand } from './globals/StatsBand'
import { EspecialidadesSection } from './globals/EspecialidadesSection'
import { Proceso } from './globals/Proceso'
import { TestimoniosSection } from './globals/TestimoniosSection'
import { Comparacion } from './globals/Comparacion'
import { CtaFinal } from './globals/CtaFinal'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

if (!process.env.PAYLOAD_SECRET) {
  throw new Error(
    'PAYLOAD_SECRET no está definido. Generalo localmente con `openssl rand -base64 32` y agregalo a .env.local (o a las env vars de hPanel en producción).',
  )
}

export default buildConfig({
  collections: [Users, Especialidades, Testimonios],
  globals: [
    NavFooter,
    Hero,
    StatsBand,
    EspecialidadesSection,
    Proceso,
    TestimoniosSection,
    Comparacion,
    CtaFinal,
  ],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET,
  sharp,
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI,
      max: 3,
    },
    push: false,
  }),
})
