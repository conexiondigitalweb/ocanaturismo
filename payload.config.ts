import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { es } from '@payloadcms/translations/languages/es'
import { en } from '@payloadcms/translations/languages/en'
import sharp from 'sharp'
import path from 'path'
import { fileURLToPath } from 'url'

import { Usuarios } from './src/collections/Usuarios'
import { Medios } from './src/collections/Medios'
import { Atractivos } from './src/collections/Atractivos'
import { Rutas } from './src/collections/Rutas'
import { Eventos } from './src/collections/Eventos'
import { Prestadores } from './src/collections/Prestadores'
import { Noticias } from './src/collections/Noticias'
import { Paginas } from './src/collections/Paginas'
import { Galerias } from './src/collections/Galerias'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Usuarios.slug,
    meta: {
      titleSuffix: '— OcanaTurismo Admin',
    },
    components: {
      graphics: {
        // Logo institucional con soporte de tema claro/oscuro.
        // El ícono pequeño (graphics.Icon) se deja con el default de
        // Payload — no hay todavía un asset cuadrado adecuado.
        Logo: '/src/components/admin/Logo#Logo',
      },
    },
  },
  i18n: {
    fallbackLanguage: 'es',
    supportedLanguages: { es, en },
  },
  collections: [
    Usuarios,
    Medios,
    Atractivos,
    Rutas,
    Eventos,
    Prestadores,
    Noticias,
    Paginas,
    Galerias,
  ],
  editor: lexicalEditor({}),
  secret: process.env.PAYLOAD_SECRET || 'fallback-secret-cambia-esto',
  // Requerido para que Payload genere los imageSizes de Medios (recorte,
  // punto focal y las variantes thumbnail/card/hero/gallery).
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'src/payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || '',
    },
  }),
  upload: {
    limits: {
      // 15MB — ver colección Medios para el detalle de formatos aceptados.
      fileSize: 15 * 1024 * 1024,
    },
  },
  plugins: [
    // Vercel Blob evita perder los archivos subidos: el filesystem local no
    // persiste entre invocaciones serverless. Se activa solo si existe el
    // token, para no romper el desarrollo local antes de provisionar el Blob
    // Store en Vercel (Storage → Create → Blob).
    ...(process.env.BLOB_READ_WRITE_TOKEN
      ? [
          vercelBlobStorage({
            collections: {
              media: {
                // Las imágenes se sirven directo desde el CDN de Blob
                // (*.public.blob.vercel-storage.com) en vez de proxearlas
                // por /api/media/file/... — Medios es de lectura pública,
                // no hay control de acceso que perder al saltarse el proxy.
                disablePayloadAccessControl: true,
              },
            },
            token: process.env.BLOB_READ_WRITE_TOKEN,
            // Sube directo del navegador al Blob Store, sin pasar por la
            // función serverless de Payload. Sin esto, una foto subida desde
            // el panel en producción (fotos reales de cámara/dron, 8-12MB)
            // choca con el límite de tamaño de body de las funciones de
            // Vercel (4.5MB) antes de llegar siquiera a Payload.
            clientUploads: true,
            // REVERTIDO (ver commit de este mismo cambio): addRandomSuffix:true
            // sí evita la colisión de nombres en el archivo ORIGINAL, pero
            // @payloadcms/plugin-cloud-storage sube cada variante de tamaño
            // (thumbnail/card/hero/gallery) con la MISMA opción, y su hook
            // solo sabe parchear `data.filename` (el archivo principal) con
            // el nombre real que devuelve Vercel — nunca `data.sizes.<x>.filename`.
            // Resultado: cada size queda subido en Blob bajo un nombre con
            // sufijo random, pero el documento en la base sigue apuntando al
            // nombre SIN ese sufijo -> 404 en todas las variantes de
            // cualquier foto subida mientras esto estuvo activo. Hasta tener
            // un fix propio (ej. renombrar el archivo ANTES de subir si ya
            // existe, en vez de confiar en addRandomSuffix), mejor volver al
            // error explícito de colisión que a una corrupción silenciosa.
            addRandomSuffix: false,
          }),
        ]
      : []),
  ],
})
