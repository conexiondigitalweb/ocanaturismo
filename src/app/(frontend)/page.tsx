import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { getPayloadClient } from '@/lib/payload'
import { getMediaUrl } from '@/lib/media'
import AtractivoCard from '@/components/ui/AtractivoCard'
import EventoCard from '@/components/ui/EventoCard'
import Reveal from '@/components/ui/Reveal'
import { ButtonLink } from '@/components/ui/Button'
import { categoriasList } from '@/lib/categorias'
import type { Atractivo, Evento, Ruta } from '@/payload-types'

async function getHomeData() {
  try {
    const payload = await getPayloadClient()
    const [atractivos, eventos, rutas, publicados] = await Promise.all([
      payload.find({
        collection: 'atractivos',
        where: { and: [{ estado: { equals: 'publicado' } }, { destacado: { equals: true } }] },
        // 5 = 1 destacada (2x2) + 4 chicas: el bento cierra sin fila huérfana.
        limit: 5,
        sort: '-puntaje',
      }),
      payload.find({
        collection: 'eventos',
        where: { and: [{ estado: { equals: 'publicado' } }, { destacado: { equals: true } }] },
        limit: 3,
        sort: 'fechaInicio',
      }),
      payload.find({
        collection: 'rutas',
        where: { and: [{ estado: { equals: 'publicado' } }, { destacado: { equals: true } }] },
        limit: 3,
      }),
      // Solo lectura: de cada categoría saca cuántos atractivos hay y una foto
      // real (la del mejor puntaje) para las tarjetas "Explora por categoría".
      payload.find({
        collection: 'atractivos',
        where: { estado: { equals: 'publicado' } },
        pagination: false,
        depth: 1,
        select: { categorias: true, puntaje: true, imagenPrincipal: true },
      }),
    ])
    // Postgres ordena NULLS FIRST en un `ORDER BY ... DESC`, así que un
    // atractivo sin puntaje (aún sin valorar) terminaría antes que uno con
    // 100 y se llevaría la casilla destacada del bento. Los mandamos al final.
    const byPuntaje = (a: { puntaje?: number | null }, b: { puntaje?: number | null }) =>
      (b.puntaje ?? -1) - (a.puntaje ?? -1)
    const sortedAtractivos = [...(atractivos.docs as Atractivo[])].sort(byPuntaje)

    const ordenados = [
      ...(publicados.docs as unknown as Pick<Atractivo, 'categorias' | 'puntaje' | 'imagenPrincipal'>[]),
    ].sort(byPuntaje)
    // Cada categoría toma su mejor foto que aún no haya usado otra categoría,
    // para que las tarjetas no repitan imagen.
    const fotosUsadas = new Set<string>()
    const categoriasInfo = categoriasList.map((cat) => {
      const docs = ordenados.filter((a) => a.categorias?.includes(cat.value))
      const conFoto = docs.find((a) => {
        const url = getMediaUrl(a.imagenPrincipal, 'card')
        return url && !fotosUsadas.has(url)
      })
      const imagen = conFoto ? getMediaUrl(conFoto.imagenPrincipal, 'card') : undefined
      if (imagen) fotosUsadas.add(imagen)
      return { ...cat, count: docs.length, imagen }
    })

    return { atractivos: sortedAtractivos, eventos: eventos.docs, rutas: rutas.docs, categoriasInfo }
  } catch {
    return {
      atractivos: [],
      eventos: [],
      rutas: [],
      categoriasInfo: categoriasList.map((cat) => ({ ...cat, count: 0, imagen: undefined })),
    }
  }
}

// Cada casilla del bento define cómo ocupa el grid de 4 columnas en desktop.
// La primera (mejor puntaje) es la destacada: 2 columnas x 2 filas.
const bentoSpan = (i: number) => (i === 0 ? 'sm:col-span-2 lg:col-span-2 lg:row-span-2' : '')
const bentoSizes = (i: number) =>
  i === 0
    ? '(min-width: 1024px) 48vw, 100vw'
    : '(min-width: 1024px) 24vw, (min-width: 640px) 50vw, 100vw'

// 5 categorías sin fila huérfana: móvil 1 ancha + 2x2, tablet 2 + 3, desktop 5 en fila.
const categoriaSpan = (i: number) =>
  i === 0
    ? 'col-span-2 md:col-span-3 lg:col-span-1'
    : i === 1
      ? 'md:col-span-3 lg:col-span-1'
      : 'md:col-span-2 lg:col-span-1'

const stats = [
  { num: '93', label: 'Atractivos inventariados' },
  { num: '78', label: 'Establecimientos hoteleros' },
  { num: '1.012', label: 'Habitaciones disponibles' },
  { num: '2034', label: 'Plan turístico hasta' },
]

export default async function HomePage() {
  const { atractivos, eventos, rutas, categoriasInfo } = await getHomeData()

  return (
    <>
      {/* Hero: foto de dron a todo ancho, titular sobre la zona oscura del follaje */}
      <section className="relative min-h-[100svh] sm:min-h-[92vh] flex items-center sm:items-end overflow-hidden bg-tinta-950">
        <div className="absolute inset-0">
          <Image
            src="/ocana-panoramica.jpg"
            alt="Vista aérea del parque principal de Ocaña, la catedral y las montañas"
            fill
            priority
            fetchPriority="high"
            sizes="100vw"
            className="object-cover object-[38%_center]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-tinta-950/90 via-tinta-950/45 via-50% to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-tinta-950/55 to-transparent to-65%" />
        </div>

        <div className="relative z-10 text-white px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto sm:pb-20 md:pb-28 w-full">
          <Reveal>
            <p className="text-sm font-medium text-white mb-4">Norte de Santander, Colombia</p>
          </Reveal>
          <Reveal delay={0.05}>
            <h1 className="font-display text-5xl md:text-7xl font-semibold mb-6 leading-[1.05] tracking-[-0.02em] md:tracking-[-0.03em] max-w-3xl">
              Ocaña, <span className="text-dorado-300">Potencia Regional</span>
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="text-lg md:text-xl text-white/85 max-w-xl leading-relaxed mb-10">
              Ciudad histórica, religiosa y natural. Cuna de la Gran Convención de 1828, tierra de
              fe, cultura y biodiversidad.
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="flex flex-col sm:flex-row gap-4">
              <ButtonLink href="/atractivos">Explorar atractivos</ButtonLink>
              <ButtonLink href="/directorio" variant="outline">
                Directorio turístico
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Cifras: los numerales de Fraunces son el detalle propio del sitio */}
      <section className="bg-cal-100 border-b border-tinta-900/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-y-10 gap-x-6">
            {stats.map((stat, i) => (
              <Reveal key={stat.label} delay={i * 0.05}>
                <div className="border-l border-tinta-900/15 pl-6">
                  <p className="font-display text-5xl md:text-6xl font-medium tabular-nums leading-none tracking-[-0.02em] text-tinta-900">
                    {stat.num}
                  </p>
                  <p className="text-sm text-tinta-600 mt-3">{stat.label}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Atractivos destacados — bento */}
      <section className="py-24 bg-cal-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeader
              eyebrow="Lo mejor de Ocaña"
              title="Atractivos turísticos destacados"
              href="/atractivos"
              linkLabel="Ver todos"
            />
          </Reveal>

          {atractivos.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2 gap-5">
              {(atractivos as Atractivo[]).map((a, i) => (
                <Reveal key={a.id} delay={i * 0.05} className={bentoSpan(i)}>
                  <AtractivoCard
                    nombre={a.nombre}
                    slug={a.slug}
                    categorias={a.categorias || []}
                    puntaje={a.puntaje || undefined}
                    imagen={getMediaUrl(a.imagenPrincipal, i === 0 ? 'hero' : 'card')}
                    featured={i === 0}
                    sizes={bentoSizes(i)}
                  />
                </Reveal>
              ))}
            </div>
          ) : (
            <AtractivosFallback />
          )}
        </div>
      </section>

      {/* Visión del plan */}
      <section className="py-24 bg-bosque-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-3xl">
              <blockquote className="font-display text-2xl md:text-4xl font-normal leading-snug tracking-[-0.01em] text-cal-100 mb-8">
                &ldquo;Para el año 2034, Ocaña se consolidará como principal destino turístico de
                connotación histórica, religiosa y natural del departamento Norte de Santander,
                asociado a la fortaleza de su clima y amabilidad de su gente.&rdquo;
              </blockquote>
              <p className="text-bosque-200 text-sm">
                Plan de Desarrollo Turístico Convencional del Municipio de Ocaña 2023-2034
              </p>
              <Link
                href="/institucional"
                className="mt-6 inline-flex items-center gap-2 text-dorado-300 hover:text-dorado-200 transition-colors duration-150 font-medium text-sm"
              >
                Conocer más sobre el Plan Turístico
                <ArrowRight size={16} strokeWidth={1.5} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Rutas — lista numerada */}
      {rutas.length > 0 && (
        <section className="py-24 bg-cal-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal>
              <SectionHeader
                eyebrow="Recorridos diseñados"
                title="Rutas turísticas"
                href="/rutas"
                linkLabel="Ver todas las rutas"
              />
            </Reveal>

            <ol className="border-t border-tinta-900/10">
              {(rutas as Ruta[]).map((r, i) => (
                <li key={r.id}>
                  <Reveal delay={i * 0.05}>
                    <Link
                      href={`/rutas/${r.slug}`}
                      className="group flex items-center gap-6 sm:gap-10 py-6 sm:py-8 border-b border-tinta-900/10"
                    >
                      <span className="font-display text-4xl sm:text-6xl font-normal tabular-nums text-tinta-500 group-hover:text-terracota-700 transition-colors duration-150 shrink-0 w-16 sm:w-24">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-display text-xl sm:text-2xl font-medium text-tinta-900 group-hover:text-terracota-700 transition-colors duration-150 truncate">
                          {r.nombre}
                        </h3>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm text-tinta-600">
                          {r.duracion && <span>{r.duracion}</span>}
                          {r.dificultad && (
                            <span className="capitalize">Dificultad {r.dificultad}</span>
                          )}
                        </div>
                      </div>
                      <ArrowRight
                        size={20}
                        strokeWidth={1.5}
                        className="text-tinta-500 group-hover:text-terracota-700 transition-colors duration-150 shrink-0"
                      />
                    </Link>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Eventos */}
      {eventos.length > 0 && (
        <section className="py-24 bg-cal-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal>
              <SectionHeader
                eyebrow="Agenda cultural"
                title="Próximos eventos"
                href="/eventos"
                linkLabel="Ver agenda completa"
              />
            </Reveal>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {(eventos as Evento[]).map((e, i) => (
                <Reveal key={e.id} delay={i * 0.05} className="h-full">
                  <EventoCard
                    nombre={e.nombre}
                    slug={e.slug}
                    tipo={e.tipo || undefined}
                    fechaInicio={e.fechaInicio}
                    lugar={e.lugar || undefined}
                    organizador={e.organizador || undefined}
                  />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Categorías: una foto real de un atractivo de cada categoría */}
      <section className="py-24 bg-cal-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-2xl mb-12">
              <h2 className="font-display text-3xl md:text-4xl font-medium text-tinta-900 tracking-[-0.02em] leading-[1.15] mb-4">
                Explora por categoría
              </h2>
              <p className="text-tinta-600 leading-relaxed">
                Ocaña ofrece experiencias únicas en turismo religioso, histórico, natural y cultural
              </p>
            </div>
          </Reveal>
          <div className="grid grid-cols-2 md:grid-cols-6 lg:grid-cols-5 gap-4">
            {categoriasInfo.map((cat, i) => {
              return (
                <Reveal key={cat.value} delay={i * 0.05} className={categoriaSpan(i)}>
                  <Link
                    href={`/atractivos?cat=${cat.value}`}
                    className={`group relative block overflow-hidden rounded-2xl bg-tinta-800 ${i === 0 ? 'aspect-[16/10]' : 'aspect-square'} md:aspect-[4/3] lg:aspect-[3/4] active:scale-[0.98] transition-transform duration-150`}
                  >
                    {cat.imagen && (
                      <Image
                        src={cat.imagen}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 20vw, (min-width: 768px) 33vw, 50vw"
                        className="object-cover"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-tinta-950/80 via-tinta-950/10 to-transparent" />
                    <ArrowUpRight
                      size={20}
                      strokeWidth={1.5}
                      className="absolute top-4 right-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-150"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                      <div className="font-display font-medium text-xl leading-tight">{cat.label}</div>
                      {cat.count > 0 && (
                        <div className="text-sm text-white/80 mt-1 tabular-nums">
                          {cat.count} {cat.count === 1 ? 'atractivo' : 'atractivos'}
                        </div>
                      )}
                    </div>
                  </Link>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="py-20 bg-cal-200 border-t border-tinta-900/10">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <Reveal>
            <h2 className="font-display text-3xl md:text-4xl font-medium text-tinta-900 tracking-[-0.02em] mb-4">
              ¿Planeas visitar Ocaña?
            </h2>
            <p className="text-tinta-600 mb-8">
              Consulta el directorio de alojamientos, restaurantes y servicios turísticos
              disponibles
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <ButtonLink href="/directorio">Ver directorio turístico</ButtonLink>
              <ButtonLink href="/contacto" variant="secondary">
                Contactar Secretaría de Turismo
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}

function SectionHeader({
  eyebrow,
  title,
  href,
  linkLabel,
}: {
  eyebrow: string
  title: string
  href: string
  linkLabel: string
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
      <div>
        <p className="text-sm font-medium text-terracota-700 mb-3">{eyebrow}</p>
        <h2 className="font-display text-3xl md:text-4xl font-medium text-tinta-900 tracking-[-0.02em] leading-[1.15]">
          {title}
        </h2>
      </div>
      <Link
        href={href}
        className="inline-flex items-center gap-2 text-sm font-medium text-terracota-700 hover:text-terracota-800 transition-colors duration-150"
      >
        {linkLabel}
        <ArrowRight size={16} strokeWidth={1.5} />
      </Link>
    </div>
  )
}

function AtractivosFallback() {
  const fallback = [
    { nombre: 'Santuario de Torcoroma', slug: 'santuario-de-nuestra-senora-de-las-gracias-de-torcoroma', categorias: ['turismo-religioso'], puntaje: 100 },
    { nombre: 'Columna Libertad de los Esclavos', slug: 'columna-de-la-libertad-de-los-esclavos', categorias: ['turismo-historico'], puntaje: 90 },
    { nombre: 'Reserva Natural ProAves Torcoroma', slug: 'reserva-natural-proaves-hormiguero-de-torcoroma', categorias: ['turismo-naturaleza'], puntaje: 85 },
    { nombre: 'Complejo Histórico Gran Convención', slug: 'complejo-historico-de-la-gran-convencion', categorias: ['turismo-historico'], puntaje: 87 },
    { nombre: 'Jardín Botánico UFPSO', slug: 'jardin-botanico-jorge-enrique-quintero-arenas', categorias: ['turismo-naturaleza'], puntaje: 82 },
  ]
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2 gap-5">
      {fallback.map((a, i) => (
        <div key={a.slug} className={bentoSpan(i)}>
          <AtractivoCard {...a} puntaje={a.puntaje || undefined} featured={i === 0} sizes={bentoSizes(i)} />
        </div>
      ))}
    </div>
  )
}
