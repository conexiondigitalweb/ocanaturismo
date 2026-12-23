import Link from 'next/link'
import Image from 'next/image'
import { Star } from 'lucide-react'
import CategoryBadge from '@/components/ui/CategoryBadge'
import AtractivoPlaceholder from '@/components/ui/AtractivoPlaceholder'
import { cn } from '@/lib/utils'

interface AtractivoCardProps {
  nombre: string
  slug: string
  categorias: string[]
  descripcionCorta?: string
  imagen?: string
  puntaje?: number
  /** Tarjeta grande dentro de un grid tipo bento (Home). */
  featured?: boolean
  /** sizes de next/image; por defecto asume grid estándar de 3 columnas. */
  sizes?: string
}

export default function AtractivoCard({
  nombre,
  slug,
  categorias,
  descripcionCorta,
  imagen,
  puntaje,
  featured = false,
  sizes = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw',
}: AtractivoCardProps) {
  return (
    <Link href={`/atractivos/${slug}`} className="group block h-full active:scale-[0.98] transition-transform duration-150">
      <div className="bg-cal-50 rounded-2xl overflow-hidden border border-tinta-900/10 shadow-sm group-hover:shadow-md transition-shadow duration-200 h-full flex flex-col">
        <div
          className={cn(
            'relative overflow-hidden',
            featured ? 'h-64 sm:h-full sm:min-h-[20rem]' : 'h-52',
          )}
        >
          {imagen ? (
            <Image src={imagen} alt={nombre} fill sizes={sizes} className="object-cover" />
          ) : (
            <div className="absolute inset-0">
              <AtractivoPlaceholder categoria={categorias[0]} iconSize={featured ? 64 : 44} />
            </div>
          )}
          {featured && (
            // Scrim permanente: en modo destacado el texto va siempre sobre la
            // imagen, así que necesita contraste aunque no haya foto real.
            <div className="absolute inset-0 bg-gradient-to-t from-tinta-950/80 via-tinta-950/15 to-transparent" />
          )}

          {puntaje && (
            <div
              className="absolute top-3 right-3 flex items-center gap-1 bg-cal-50 rounded-full px-2.5 py-1 text-xs font-medium tabular-nums text-tinta-900"
              title="Valoración MinCIT"
            >
              <Star size={12} strokeWidth={1.5} className="text-dorado-600" />
              {puntaje}
            </div>
          )}

          {/* En modo featured el texto vive sobre la imagen para un tratamiento más editorial */}
          {featured && (
            <div className="absolute inset-x-0 bottom-0 p-6 text-white">
              <div className="flex flex-wrap gap-1.5 mb-3">
                {categorias.map((cat) => (
                  <CategoryBadge key={cat} categoria={cat} className="!bg-white/20 !text-white" />
                ))}
              </div>
              <h3 className="font-display font-medium text-2xl sm:text-3xl leading-tight tracking-[-0.02em]">
                {nombre}
              </h3>
              {descripcionCorta && (
                <p className="text-white/85 text-sm mt-2 line-clamp-2 max-w-md">{descripcionCorta}</p>
              )}
            </div>
          )}
        </div>

        {!featured && (
          <div className="p-4 flex flex-col flex-1">
            <div className="flex flex-wrap gap-1.5 mb-3">
              {categorias.map((cat) => (
                <CategoryBadge key={cat} categoria={cat} />
              ))}
            </div>
            <h3 className="font-display font-medium text-tinta-900 text-lg leading-tight group-hover:text-terracota-700 transition-colors duration-150">
              {nombre}
            </h3>
            {descripcionCorta && (
              <p className="text-tinta-600 text-sm mt-2 line-clamp-2 flex-1">{descripcionCorta}</p>
            )}
          </div>
        )}
      </div>
    </Link>
  )
}
