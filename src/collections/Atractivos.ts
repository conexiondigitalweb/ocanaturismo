import type { CollectionConfig } from 'payload'
import { isAdmin, isLoggedIn } from '@/access'
import { restrictPublishToAdmin } from './hooks/restrictPublish'
import { makeRevalidateAfterChange, makeRevalidateAfterDelete } from './hooks/revalidate'
import { isValidYouTubeUrl } from '@/lib/youtube'

// Atractivos solo aparece en una página estática: la sección "Destacados"
// del home (/atractivos y /atractivos/[slug] ya son dinámicas).
const revalidatePaths = ['/']

export const Atractivos: CollectionConfig = {
  slug: 'atractivos',
  admin: {
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'categorias', 'puntaje', 'destacado', 'estado'],
    description: 'Atractivos turísticos del municipio de Ocaña',
  },
  access: {
    read: () => true,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isAdmin,
  },
  hooks: {
    beforeChange: [restrictPublishToAdmin],
    afterChange: [makeRevalidateAfterChange(revalidatePaths)],
    afterDelete: [makeRevalidateAfterDelete(revalidatePaths)],
  },
  fields: [
    {
      name: 'nombre',
      type: 'text',
      label: 'Nombre',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      label: 'Slug (URL)',
      required: true,
      unique: true,
      admin: {
        description: 'Se genera automáticamente desde el nombre',
      },
      // El required por defecto de Payload valida el valor tal cual está en
      // el navegador, antes de que el hook de abajo tenga oportunidad de
      // generarlo — por eso aceptamos tambien que "nombre" esté lleno, para
      // no bloquear el guardado del lado del cliente.
      validate: (value: string | null | undefined, { siblingData }: { siblingData?: { nombre?: string } }) => {
        if (value || siblingData?.nombre) return true
        return 'El slug es obligatorio (o escribe un nombre para generarlo automáticamente)'
      },
      hooks: {
        beforeValidate: [
          ({ value, data }) => {
            if (!value && data?.nombre) {
              return data.nombre
                .toLowerCase()
                .normalize('NFD')
                .replace(/[̀-ͯ]/g, '')
                .replace(/[^a-z0-9\s-]/g, '')
                .trim()
                .replace(/\s+/g, '-')
            }
            return value
          },
        ],
      },
    },
    {
      name: 'categoria',
      type: 'select',
      label: 'Categoría (legacy)',
      // Ya no es obligatorio: quedó oculto al migrar a "categorias"
      // (multi-selección) y, al no ser visible en el formulario, un
      // required:true bloqueaba la creación de CUALQUIER Atractivo nuevo.
      // El dato de los 25 atractivos migrados se conserva intacto.
      admin: {
        hidden: true,
        description: 'Reemplazado por "categorias" (multi-selección). Se conserva oculto por ahora, no editar.',
      },
      options: [
        { label: 'Turismo Religioso', value: 'turismo-religioso' },
        { label: 'Turismo Histórico', value: 'turismo-historico' },
        { label: 'Turismo de Naturaleza', value: 'turismo-naturaleza' },
        { label: 'Cultura y Patrimonio', value: 'cultura-patrimonio' },
        { label: 'Gastronomía', value: 'gastronomia' },
      ],
    },
    {
      name: 'categorias',
      type: 'select',
      label: 'Categorías',
      hasMany: true,
      required: true,
      admin: {
        description: 'Un atractivo puede pertenecer a varias categorías (ej: histórico y patrimonial a la vez).',
      },
      options: [
        { label: 'Turismo Religioso', value: 'turismo-religioso' },
        { label: 'Turismo Histórico', value: 'turismo-historico' },
        { label: 'Turismo de Naturaleza', value: 'turismo-naturaleza' },
        { label: 'Cultura y Patrimonio', value: 'cultura-patrimonio' },
        { label: 'Gastronomía', value: 'gastronomia' },
      ],
    },
    {
      name: 'descripcion',
      type: 'richText',
      label: 'Descripción',
    },
    {
      name: 'imagenPrincipal',
      type: 'upload',
      relationTo: 'media',
      label: 'Imagen principal',
    },
    {
      name: 'imagenes',
      type: 'array',
      label: 'Galería de imágenes',
      fields: [
        {
          name: 'imagen',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
      ],
    },
    {
      name: 'videos',
      type: 'array',
      label: 'Videos',
      labels: { singular: 'Video', plural: 'Videos' },
      admin: {
        description: 'Videos de YouTube del atractivo (se muestran debajo de la galería de imágenes).',
      },
      fields: [
        {
          name: 'url',
          type: 'text',
          label: 'URL de YouTube',
          required: true,
          validate: (value: string | null | undefined) => {
            if (!value) return 'La URL es obligatoria'
            if (!isValidYouTubeUrl(value)) {
              return 'Debe ser un enlace válido de YouTube (youtube.com/watch, youtu.be o youtube.com/embed)'
            }
            return true
          },
        },
        {
          name: 'titulo',
          type: 'text',
          label: 'Título / descripción corta',
          admin: {
            description: 'Para accesibilidad (title del iframe). Opcional.',
          },
        },
      ],
    },
    {
      name: 'ubicacion',
      type: 'text',
      label: 'Ubicación / Dirección',
    },
    {
      name: 'coordenadas',
      type: 'group',
      label: 'Coordenadas geográficas',
      fields: [
        {
          name: 'latitud',
          type: 'number',
          label: 'Latitud',
        },
        {
          name: 'longitud',
          type: 'number',
          label: 'Longitud',
        },
      ],
    },
    {
      name: 'horarios',
      type: 'text',
      label: 'Horarios de atención',
    },
    {
      name: 'costo',
      type: 'text',
      label: 'Costo de entrada',
    },
    {
      name: 'recomendaciones',
      type: 'richText',
      label: 'Recomendaciones para visitantes',
    },
    {
      name: 'declaratoria',
      type: 'text',
      label: 'Declaratoria de protección',
      admin: {
        description: 'Acto administrativo que lo protege (ej: Decreto 1425 de 1972)',
      },
    },
    {
      name: 'puntaje',
      type: 'number',
      label: 'Valoración MinCIT (0-100)',
      min: 0,
      max: 100,
    },
    {
      name: 'destacado',
      type: 'checkbox',
      label: 'Mostrar en destacados',
      defaultValue: false,
    },
    {
      name: 'estado',
      type: 'select',
      label: 'Estado',
      defaultValue: 'borrador',
      admin: {
        description: 'Solo un administrador puede pasar el estado a "Publicado".',
      },
      options: [
        { label: 'Borrador', value: 'borrador' },
        { label: 'En revisión', value: 'revision' },
        { label: 'Publicado', value: 'publicado' },
      ],
    },
    {
      name: 'orden',
      type: 'number',
      label: 'Orden de visualización',
      defaultValue: 0,
    },
  ],
}
