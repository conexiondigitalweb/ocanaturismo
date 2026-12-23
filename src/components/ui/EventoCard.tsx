import Link from 'next/link'
import { MapPin } from 'lucide-react'

// Un punto de color de la paleta de marca por tipo de evento; el texto queda neutro.
const tipoConfig: Record<string, { dot: string }> = {
  cultural: { dot: 'bg-turquesa-500' },
  religioso: { dot: 'bg-dorado-500' },
  deportivo: { dot: 'bg-bosque-500' },
  gastronomico: { dot: 'bg-terracota-500' },
  folclorico: { dot: 'bg-dorado-700' },
  otro: { dot: 'bg-tinta-500' },
}

const tipoLabel: Record<string, string> = {
  cultural: 'Cultural',
  religioso: 'Religioso',
  deportivo: 'Deportivo',
  gastronomico: 'Gastronómico',
  folclorico: 'Folclórico',
  otro: 'Otro',
}

interface EventoCardProps {
  nombre: string
  slug: string
  tipo?: string
  fechaInicio?: string
  lugar?: string
  organizador?: string
}

export default function EventoCard({ nombre, slug, tipo, fechaInicio, lugar, organizador }: EventoCardProps) {
  const config = tipo ? tipoConfig[tipo] : undefined
  const label = tipo ? tipoLabel[tipo] : ''

  const fecha = fechaInicio ? new Date(fechaInicio) : null

  return (
    <Link href={`/eventos/${slug}`} className="group block h-full active:scale-[0.98] transition-transform duration-150">
      <div className="h-full bg-cal-50 rounded-xl border border-tinta-900/10 shadow-sm group-hover:shadow-md transition-shadow duration-200 p-5 flex gap-4">
        {/* Bloque de fecha: el día es la cifra, el mes va en texto pequeño */}
        {fecha && (
          <div className="flex-shrink-0 w-14 text-center pt-0.5">
            <div className="text-sm text-terracota-700 font-medium">
              {fecha.toLocaleDateString('es-CO', { month: 'short' }).replace('.', '')}
            </div>
            <div className="font-display text-3xl font-medium tabular-nums leading-none text-tinta-900 mt-1">
              {fecha.getDate()}
            </div>
          </div>
        )}

        <div className={`flex-1 min-w-0 ${fecha ? 'border-l border-tinta-900/10 pl-4' : ''}`}>
          {tipo && (
            <span className="flex items-center gap-1.5 text-xs text-tinta-600 mb-2">
              <span className={`w-1.5 h-1.5 rounded-full ${config?.dot ?? 'bg-tinta-500'}`} />
              {label}
            </span>
          )}
          <h3 className="font-display font-medium text-tinta-900 group-hover:text-terracota-700 transition-colors duration-150 leading-tight">
            {nombre}
          </h3>
          {lugar && (
            <p className="flex items-center gap-1.5 text-tinta-600 text-sm mt-2">
              <MapPin size={14} strokeWidth={1.5} className="shrink-0" />
              {lugar}
            </p>
          )}
          {organizador && <p className="text-tinta-500 text-xs mt-1">{organizador}</p>}
        </div>
      </div>
    </Link>
  )
}
