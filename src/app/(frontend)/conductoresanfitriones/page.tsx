import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Bus, Car, Download, ShieldAlert } from 'lucide-react'
import { getPayloadClient } from '@/lib/payload'
import { getMediaUrl } from '@/lib/media'
import Reveal from '@/components/ui/Reveal'
import { ButtonLink } from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import { categoriasList, getCategoriaConfig } from '@/lib/categorias'
import type { Atractivo } from '@/payload-types'

// Contenido tomado literalmente de "Guía de Lugares y Rutas Turísticas —
// Conductores Anfitriones" (Alcaldía de Ocaña, Secretaría de Educación,
// Cultura y Turismo + Secretaría de Movilidad y Tránsito). La cartilla
// impresa es ilustración hecha a mano en CorelDRAW (papel rasgado,
// tipografía custom) — en vez de intentar replicarla pixel por pixel, esta
// página usa el mismo sistema visual del resto del sitio (Fraunces/Inter,
// paleta terracota/dorado/bosque/turquesa) con un color de acento distinto
// por sección para conservar el ritmo visual de la cartilla original.

export const metadata: Metadata = {
  title: 'Conductores Anfitriones',
  description:
    'Guía de lugares y rutas turísticas de Ocaña para conductores anfitriones: atractivos, rutas y consejos de manejo seguro.',
}

const BASE = '/conductores-anfitriones'
const CARTILLA_PDF_URL =
  'https://voiowleamwmxg59d.public.blob.vercel-storage.com/cartillas/cartilla-conductores-anfitriones.pdf'

type Acento = 'terracota' | 'bosque' | 'dorado' | 'turquesa'

const acentos: Record<
  Acento,
  { eyebrow: string; tagline: string; tip: string; tipBorder: string }
> = {
  terracota: {
    eyebrow: 'text-terracota-600',
    tagline: 'text-terracota-700',
    tip: 'bg-terracota-50 text-terracota-900',
    tipBorder: 'border-terracota-400',
  },
  bosque: {
    eyebrow: 'text-bosque-600',
    tagline: 'text-bosque-700',
    tip: 'bg-bosque-50 text-bosque-900',
    tipBorder: 'border-bosque-400',
  },
  dorado: {
    eyebrow: 'text-dorado-700',
    tagline: 'text-dorado-800',
    tip: 'bg-dorado-50 text-dorado-900',
    tipBorder: 'border-dorado-500',
  },
  turquesa: {
    eyebrow: 'text-turquesa-600',
    tagline: 'text-turquesa-700',
    tip: 'bg-turquesa-50 text-turquesa-900',
    tipBorder: 'border-turquesa-400',
  },
}

interface Lugar {
  key: string
  eyebrow: string
  nombre: string
  tagline: string
  texto: string
  tip: string
  acento: Acento
  imagenLocal?: string
  atractivoSlug?: string
}

const lugares: Lugar[] = [
  {
    key: 'cable',
    eyebrow: 'El Cable',
    nombre: 'Cable Aéreo Ocaña–Gamarra',
    tagline: 'Cuando Ocaña tocó el cielo',
    texto:
      'Entre 1929 y 1948, el cable aéreo conectó a Ocaña con Gamarra a lo largo de casi 47 kilómetros. Por sus vagonetas viajaron pasajeros y mercancías, especialmente café, acercando a la ciudad al río Magdalena. Hoy recordamos este medio de transporte con el parque lineal construido con cada una de sus estaciones en las transversal 30.',
    tip: 'El viaje comienza y termina con una maniobra segura.',
    acento: 'terracota',
    imagenLocal: `${BASE}/cable-aereo.jpg`,
  },
  {
    key: 'museo',
    eyebrow: 'El Museo',
    nombre: 'Museo Antón García de Bonilla',
    tagline: 'Una casa que decidió contar la historia',
    texto:
      'Ubicado en una casona colonial frente al parque de San Agustín, este museo guarda la memoria de Ocaña. Sus salas muestran la historia, nuestros primeros pobladores, la cultura, la religiosidad y la vida cotidiana de nuestra región.',
    tip: 'Parar bien también es conducir bien.',
    acento: 'bosque',
    atractivoSlug: 'museo-anton-garcia-de-bonilla',
  },
  {
    key: 'cristorey',
    eyebrow: 'Cristo Rey',
    nombre: 'Cristo Rey y Mirador de Ocaña',
    tagline: 'Historia, fe y una vista inolvidable',
    texto:
      'En el antiguo Alto del Hatillo se levanta el monumento a Cristo Rey, un lugar de gran valor espiritual y cultural. Ir hasta el mirador de Cristo Rey a través del sendero es un recorrido por nuestra fauna, flora e historia. Desde su mirador podés contemplar una de las mejores vistas panorámicas de la ciudad.',
    tip: 'Compartir la vía también significa respetar al otro.',
    acento: 'turquesa',
    imagenLocal: `${BASE}/cristo-rey.jpg`,
  },
  {
    key: 'columna',
    eyebrow: 'La Columna',
    nombre: 'Columna de la Libertad de los Esclavos',
    tagline: 'Un símbolo único en Colombia',
    texto:
      'Construida en 1851, es el único monumento del país dedicado a conmemorar la abolición de la esclavitud. Se encuentra en la Plaza 29 de Mayo y representa la lucha por la libertad y la justicia.',
    tip: 'Una señal de tránsito no es una sugerencia: es una herramienta para movernos de manera segura y ordenada.',
    acento: 'dorado',
    imagenLocal: `${BASE}/columna-libertad.jpg`,
    atractivoSlug: 'columna-de-la-libertad-de-los-esclavos',
  },
  {
    key: 'complejo',
    eyebrow: 'El Complejo',
    nombre: 'Complejo Histórico de la Gran Convención',
    tagline: 'Aquí se discutió el futuro de la República',
    texto:
      'Entre abril y mayo de 1828, Ocaña fue sede de la Gran Convención, un momento clave en la historia de Colombia. Hoy, este complejo es un lugar para conocer, aprender y valorar nuestro pasado. Aquí funciona el Museo de la Gran Convención y la Academia de Historia.',
    tip: 'Un conductor responsable entiende que llegar unos segundos antes nunca es más importante que proteger una vida.',
    acento: 'bosque',
    imagenLocal: `${BASE}/complejo-historico.jpg`,
    atractivoSlug: 'complejo-historico-de-la-gran-convencion',
  },
  {
    key: 'virgen',
    eyebrow: 'La Virgen',
    nombre: 'Virgen de Torcoroma',
    tagline: 'La fe que nos identifica',
    texto:
      'La imagen de Nuestra Señora de las Gracias de Torcoroma es el corazón espiritual de Ocaña. Su capilla, ubicada sobre la calle 11 del centro de la ciudad, es un lugar de devoción y encuentro.',
    tip: 'No espere a que ocurra el peligro para reaccionar.',
    acento: 'terracota',
    atractivoSlug: 'capilla-de-nuestra-senora-de-las-gracias-de-torcoroma',
  },
  {
    key: 'santuario',
    eyebrow: 'El Santuario',
    nombre: 'Santuario Agua de la Virgen',
    tagline: 'Naturaleza y espiritualidad',
    texto:
      'Un lugar mágico donde la fe, el agua y la naturaleza se unen. Aquí nace una de las rutas más importantes del municipio, rodeada de bosques, senderos y paisajes únicos. La imagen de Nuestra Señora de las Gracias de Torcoroma reposa aquí en su capilla ubicada en las montañas, vereda del Agua de la Virgen, es un lugar de peregrinación, devoción y encuentro con la naturaleza.',
    tip: 'Si existe riesgo, deténgase, analice y busque una alternativa segura.',
    acento: 'turquesa',
    atractivoSlug: 'santuario-de-nuestra-senora-de-las-gracias-de-torcoroma',
  },
  {
    key: 'pajaro',
    eyebrow: 'El Pájaro',
    nombre: 'Pico de Hacha',
    tagline: 'El guardián de los bosques de Ocaña',
    texto:
      'Nuestra ave endémica es una de las joyas del aviturismo. Su pico curvado, fuerte y único, le permite abrir tallos de bambú para encontrar su alimento. Es un símbolo de biodiversidad y orgullo para nuestro territorio.',
    tip: 'Cruzar seguro también depende de cómo conducimos.',
    acento: 'dorado',
    imagenLocal: `${BASE}/pico-de-hacha.jpg`,
  },
  {
    key: 'arepa',
    eyebrow: 'La Arepa',
    nombre: 'Arepa ocañera',
    tagline: 'Un sabor con identidad',
    texto:
      'Crujiente por fuera y suave por dentro, la arepa ocañera es parte de nuestra tradición gastronómica. Se come rellena de queso, pollo, aguacate, huevos, barbatuscas, con pollo alcaparrado. Un sabor auténtico que representa la calidez y la cultura de nuestra gente.',
    tip: 'Tu responsabilidad al volante puede salvar muchas vidas.',
    acento: 'bosque',
    atractivoSlug: 'gastronomia-ocanera-patrimonio-inmaterial',
  },
]

const rutas = [
  { titulo: 'Ocaña se mueve: de los cables a las alas.', tema: 'Historia, naturaleza y memoria ancestral.' },
  { titulo: 'Mirador Turístico de Cristo Rey.', tema: 'Historia, arquitectura y espiritualidad.' },
  { titulo: 'Ruta de la Fe.', tema: 'Templos y tradición religiosa.' },
  { titulo: 'Ruta del Café, la cultura Boquiní y la artesanía.', tema: 'Naturaleza, café y tradiciones rurales.' },
  { titulo: 'Camino al Milagro.', tema: 'Tras las huellas de la Virgen de Torcoroma.' },
  { titulo: 'Centro Histórico.', tema: 'Patrimonio, museos y memoria.' },
  { titulo: 'Ruta del Agua y Naturaleza.', tema: 'Cascadas, bosques y avistamiento de aves.' },
  { titulo: 'Senderos y Aventura Rural.', tema: 'Caminatas, miradores y paisajes.' },
  { titulo: 'Gastronomía Ocañera.', tema: 'Sabores y tradiciones.' },
]

const consejos = [
  'Usa ropa y calzado cómodo.',
  'Lleva agua y protección solar.',
  'Respeta la naturaleza y la cultura local.',
  'No dejes residuos.',
  'Sigue las recomendaciones de los guías.',
  'Disfruta con responsabilidad.',
]

async function getAtractivosData() {
  try {
    const payload = await getPayloadClient()
    const slugs = lugares.map((l) => l.atractivoSlug).filter((s): s is string => !!s)
    const result = await payload.find({
      collection: 'atractivos',
      where: { slug: { in: slugs } },
      limit: slugs.length,
    })
    const bySlug = new Map<string, Atractivo>()
    for (const doc of result.docs as Atractivo[]) bySlug.set(doc.slug, doc)
    return bySlug
  } catch {
    return new Map<string, Atractivo>()
  }
}

export default async function ConductoresAnfitrionesPage() {
  const atractivosBySlug = await getAtractivosData()

  return (
    <>
      {/* Hero */}
      <section className="relative min-h-[70svh] sm:min-h-[80vh] flex items-center overflow-hidden bg-bosque-900">
        <div className="absolute inset-0">
          <Image
            src={`${BASE}/hero-panoramica.jpg`}
            alt="Vista panorámica del parque principal de Ocaña"
            fill
            priority
            fetchPriority="high"
            sizes="100vw"
            className="object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-bosque-950 via-bosque-950/70 to-bosque-950/30" />
        </div>
        <div className="relative z-10 text-white px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto py-24 text-center">
          <Reveal>
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-full px-5 py-2 text-sm font-medium mb-6 tracking-widest uppercase">
              <Car size={16} /> Conductores Anfitriones
            </div>
            <h1 className="font-display text-4xl md:text-6xl font-bold mb-5 leading-tight">
              Guía de Lugares y <span className="text-dorado-400 italic">Rutas Turísticas</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-200 max-w-2xl mx-auto leading-relaxed">
              Ocaña, mil formas de enamorarse. Una guía para quienes llevan a nuestros visitantes por
              la ciudad — y la responsabilidad de hacerlo con cuidado.
            </p>
            <a
              href={CARTILLA_PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              download
              className="inline-flex items-center gap-2 bg-dorado-400 hover:bg-dorado-300 text-bosque-950 font-semibold rounded-full px-6 py-3 mt-8 transition-colors shadow-lg"
            >
              <Download size={18} />
              Descargar cartilla en PDF
            </a>
          </Reveal>
        </div>
      </section>

      {/* Presentación */}
      <section className="py-16 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Reveal>
            <p className="text-gray-600 text-lg leading-relaxed">
              Ocaña es mucho más que un destino: es un territorio de historias que nos identifican,
              paisajes que nos sorprenden, sabores que despiertan recuerdos y tradiciones que
              mantienen viva nuestra esencia. Conocer nuestros lugares turísticos es también
              reconocer quiénes somos, valorar nuestra riqueza natural, histórica, religiosa,
              cultural y gastronómica.
            </p>
            <p className="font-display italic text-2xl text-terracota-700 mt-6">
              &ldquo;¡Ocaña te espera! Explórala, reconócela, vívela y compártela.&rdquo;
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="flex flex-wrap justify-center gap-3 mt-10">
              {categoriasList.map((cat) => {
                const config = getCategoriaConfig(cat.value)
                const Icon = config.icon
                return (
                  <Badge key={cat.value} variant={config.badge} className="normal-case text-sm px-4 py-1.5">
                    <Icon size={15} className={config.iconColor} />
                    {cat.label}
                  </Badge>
                )
              })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Lugares — alternando imagen/texto */}
      <section className="py-8 bg-gray-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20 py-12">
          {lugares.map((lugar, i) => {
            const acento = acentos[lugar.acento]
            const atractivo = lugar.atractivoSlug ? atractivosBySlug.get(lugar.atractivoSlug) : undefined
            const imagen = lugar.imagenLocal || getMediaUrl(atractivo?.imagenPrincipal, 'card')
            const flipped = i % 2 === 1
            return (
              <Reveal key={lugar.key}>
                <div
                  className={`grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center ${flipped ? 'md:[&>*:first-child]:order-2' : ''}`}
                >
                  <div className="relative h-64 sm:h-80 rounded-2xl overflow-hidden shadow-lg bg-gray-200">
                    {imagen ? (
                      <Image
                        src={imagen}
                        alt={lugar.nombre}
                        fill
                        sizes="(min-width: 768px) 50vw, 100vw"
                        className="object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm">
                        Imagen próximamente
                      </div>
                    )}
                  </div>
                  <div>
                    <p className={`font-semibold text-sm uppercase tracking-wider mb-2 ${acento.eyebrow}`}>
                      {lugar.eyebrow}
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-gray-800 mb-1">
                      {lugar.nombre}
                    </h2>
                    <p className={`font-display italic text-lg mb-4 ${acento.tagline}`}>{lugar.tagline}</p>
                    <p className="text-gray-600 leading-relaxed mb-5">{lugar.texto}</p>
                    <div className={`border-l-4 rounded-r-lg px-4 py-3 text-sm font-medium flex items-start gap-2 ${acento.tip} ${acento.tipBorder}`}>
                      <ShieldAlert size={18} className="shrink-0 mt-0.5" />
                      <span>{lugar.tip}</span>
                    </div>
                    {atractivo && (
                      <Link
                        href={`/atractivos/${atractivo.slug}`}
                        className="inline-flex items-center gap-1 text-terracota-600 hover:text-terracota-700 font-medium text-sm mt-4"
                      >
                        Ver atractivo completo
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    )}
                  </div>
                </div>
              </Reveal>
            )
          })}
        </div>
      </section>

      {/* Rutas */}
      <section className="py-20 bg-bosque-900 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <p className="text-dorado-400 font-semibold text-sm uppercase tracking-wider mb-2 text-center">
              Nuestras rutas
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-center mb-12">
              9 rutas turísticas
            </h2>
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {rutas.map((ruta, i) => (
              <Reveal key={ruta.titulo} delay={(i % 3) * 0.06}>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6 h-full">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-dorado-400 text-bosque-950 font-display font-bold mb-4">
                    {i + 1}
                  </span>
                  <h3 className="font-display font-semibold text-lg mb-2 leading-snug">{ruta.titulo}</h3>
                  <p className="text-bosque-200 text-sm">{ruta.tema}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Consejos para tu visita */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <p className="text-terracota-600 font-semibold text-sm uppercase tracking-wider mb-2 text-center">
              Antes de salir
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-center mb-12">
              Consejos para tu visita
            </h2>
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {consejos.map((consejo, i) => (
              <Reveal key={consejo} delay={(i % 3) * 0.06}>
                <div className="flex items-center gap-4 bg-terracota-50 rounded-xl p-5">
                  <span className="shrink-0 w-9 h-9 rounded-full bg-terracota-600 text-white flex items-center justify-center font-display font-bold">
                    {i + 1}
                  </span>
                  <p className="text-gray-700 font-medium">{consejo}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Redes + contacto */}
      <section className="py-16 bg-gray-50 border-y border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Reveal>
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-terracota-100 text-terracota-700 mb-4">
              <Bus size={22} />
            </div>
            <h2 className="font-display text-2xl font-bold text-gray-800 mb-2">
              Nuestras redes sociales de turismo
            </h2>
            <p className="text-gray-500 mb-6">
              Facebook e Instagram: Alcaldía de Ocaña · Ocaña Explora · Museo de la Gran Convención ·
              Museo Antón García de Bonilla
            </p>
            <ButtonLink href="/contacto">Contáctanos</ButtonLink>
          </Reveal>
        </div>
      </section>

      {/* Cierre */}
      <section className="py-20 bg-terracota-50">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <Reveal>
            <blockquote className="font-display italic text-xl md:text-2xl text-gray-700 leading-relaxed">
              &ldquo;Ocaña no es solo el lugar donde nacimos o vivimos, es el tesoro que nos abraza, la
              historia que nos identifica, la fe que nos une y la naturaleza que nos regala
              vida.&rdquo;
            </blockquote>
            <p className="text-gray-500 mt-6">
              &ldquo;Ocaña se lleva en el corazón, se descubre con los ojos y se protege con el alma.&rdquo;
            </p>
          </Reveal>
        </div>
      </section>
    </>
  )
}
