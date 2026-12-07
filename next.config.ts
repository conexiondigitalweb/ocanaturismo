import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  serverExternalPackages: ['monaco-editor', '@monaco-editor/react'],
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      // Vercel Blob (colección Medios)
      { protocol: 'https', hostname: '*.public.blob.vercel-storage.com' },
    ],
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // @payloadcms/storage-vercel-blob siempre registra su client upload
      // handler en el importMap del admin. Ese handler importa un barrel de
      // @payloadcms/plugin-cloud-storage que arrastra utilidades server-only
      // (fs, el undici real de Node, vía payload/uploads/getExternalFile) al
      // bundle del navegador y rompe el build de producción con
      // "node:buffer"/"node:console" sin manejar.
      //
      // OJO: NO alies 'undici' a false acá (se intentó, rompió clientUploads
      // con "(0, S.fetch) is not a function"). @vercel/blob/client SÍ importa
      // undici de verdad en el navegador, pero su package.json trae un campo
      // "browser" que lo redirige a un shim propio (dist/undici-browser.js,
      // solo `export const fetch = globalThis.fetch`) — un alias genérico de
      // undici por nombre le gana a ese mapeo y deja fetch en undefined.
      // Cortamos la fuga en su origen en vez de por el nombre del paquete:
      // 'payload/internal' es lo único que realmente arrastra el undici de
      // Payload al navegador.
      config.resolve.alias = {
        ...config.resolve.alias,
        'payload/internal': false,
      }
    }
    return config
  },
}

export default withPayload(nextConfig)
