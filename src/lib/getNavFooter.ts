import { cache } from 'react'
import config from '@payload-config'
import { getPayload } from 'payload'

/**
 * `Nav` y `Footer` leen el mismo Global `nav-footer`. `cache()` de React
 * deduplica la llamada dentro de un mismo render de servidor, evitando
 * un round-trip duplicado a la base de datos (ver REVIEW.md IN-01).
 */
export const getNavFooter = cache(async () => {
  const payload = await getPayload({ config })
  return payload.findGlobal({ slug: 'nav-footer' })
})
