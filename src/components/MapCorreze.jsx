import { useState } from 'react'
import { CORREZE_PATH, MAP_WIDTH, MAP_HEIGHT, project } from '../data/correzeMap'
import { formatDate } from '../utils/journal'
import { PinIcon } from './Icons'

// Villes de repère (grisées), pour se situer
const LANDMARKS = [
  { name: 'Tulle', lat: 45.2675, lon: 1.7703 },
  { name: 'Brive', lat: 45.1589, lon: 1.5331 },
  { name: 'Ussel', lat: 45.5481, lon: 2.3097 },
]

const PIN = 'M0 0C-5 -8 -13 -14 -13 -24A13 13 0 1 1 13 -24C13 -14 5 -8 0 0Z'

function MapCorreze({ places, articles, onRead }) {
  const [selected, setSelected] = useState(null)

  const placesWithArticles = places
    .map((place, i) => ({
      ...place,
      number: i + 1,
      ...project(place.lat, place.lon),
      articles: place.articles.map((id) => articles.find((a) => String(a.id) === String(id))).filter(Boolean),
    }))
    .filter((p) => p.articles.length > 0)

  if (placesWithArticles.length === 0) return null

  const active = placesWithArticles.find((p) => p.number === selected)
  const toggle = (number) => setSelected((cur) => (cur === number ? null : number))

  return (
    <section id="carte" className="scroll-mt-20" aria-labelledby="carte-title">
      <div className="text-center mb-8">
        <h2 id="carte-title" className="font-hand text-5xl md:text-6xl text-ink">Nos coins de Corrèze</h2>
        <p className="text-ink-soft italic mt-2">Touchez une épingle pour retrouver les souvenirs.</p>
      </div>

      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-8 items-start">
        <div className="relative bg-[#fbf6ea] shadow-photo p-3 sm:p-5 -rotate-1">
          <span className="tape" />
          <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} className="w-full h-auto overflow-visible" role="group" aria-label="Carte de la Corrèze">
            <defs>
              {/* Trait légèrement tremblé, comme dessiné à la main */}
              <filter id="sketch">
                <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="7" />
                <feDisplacementMap in="SourceGraphic" scale="5" />
              </filter>
              <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                <line x1="0" y1="0" x2="0" y2="9" stroke="#5e7a3a" strokeOpacity=".16" strokeWidth="3" />
              </pattern>
            </defs>

            <g filter="url(#sketch)">
              <path d={CORREZE_PATH} fill="#dfe6cf" />
              <path d={CORREZE_PATH} fill="url(#hatch)" />
              <path d={CORREZE_PATH} fill="none" stroke="#3a2c1d" strokeWidth="2.5" strokeLinejoin="round" />
            </g>

            <text x={MAP_WIDTH * 0.5} y={MAP_HEIGHT * 0.2} textAnchor="middle" fontFamily="Caveat, cursive" fontSize="44" fill="#5e7a3a" opacity=".55">
              Corrèze
            </text>

            {/* Rose des vents */}
            <g transform={`translate(${MAP_WIDTH - 50} ${MAP_HEIGHT - 60})`} stroke="#6b5a45" strokeWidth="1.5" fill="none" opacity=".7" aria-hidden="true">
              <circle r="18" strokeDasharray="3 3" />
              <path d="M0 -26 L5 0 L0 26 L-5 0Z" fill="#6b5a45" fillOpacity=".25" />
              <text y="-32" textAnchor="middle" fontFamily="Caveat, cursive" fontSize="18" fill="#6b5a45" stroke="none">N</text>
            </g>

            {LANDMARKS.map((l) => {
              const { x, y } = project(l.lat, l.lon)
              return (
                <g key={l.name} aria-hidden="true">
                  <circle cx={x} cy={y} r="4" fill="#9a8a72" />
                  <text x={x + 8} y={y + 5} fontFamily="Lora, serif" fontSize="15" fontStyle="italic" fill="#9a8a72">{l.name}</text>
                </g>
              )
            })}

            {placesWithArticles.map((p, i) => {
              const isActive = p.number === selected
              return (
                <g key={p.name} transform={`translate(${p.x} ${p.y})`}>
                  <g
                    className="animate-pin-drop cursor-pointer focus:outline-none [&:focus-visible>path]:stroke-ochre [&:focus-visible>path]:stroke-[5]"
                    style={{ animationDelay: `${i * 70}ms` }}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isActive}
                    aria-label={`${p.number}. ${p.name}`}
                    onClick={() => toggle(p.number)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        toggle(p.number)
                      }
                    }}
                  >
                    <circle cy="-22" r="26" fill="transparent" />
                    <path d={PIN} fill="#b4532a" stroke="#fff" strokeWidth="2.5" />
                    <text y="-19" textAnchor="middle" fontFamily="Lora, serif" fontWeight="600" fontSize="14" fill="#fff" pointerEvents="none">
                      {p.number}
                    </text>
                  </g>
                </g>
              )
            })}

            {/* Épingle choisie, redessinée par-dessus les autres avec son nom */}
            {active && (
              <g transform={`translate(${active.x} ${active.y})`} pointerEvents="none" aria-hidden="true">
                <path d={PIN} transform="scale(1.3)" fill="#3a2c1d" stroke="#fff" strokeWidth="2.5" />
                <text y="-26" textAnchor="middle" fontFamily="Lora, serif" fontWeight="600" fontSize="18" fill="#fff">
                  {active.number}
                </text>
                <text y="-54" textAnchor="middle" fontFamily="Caveat, cursive" fontSize="28" fill="#3a2c1d" stroke="#fbf6ea" strokeWidth="6" paintOrder="stroke">
                  {active.name}
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* Légende : liste des lieux, et les souvenirs du lieu choisi */}
        <div className="ruled shadow-photo p-5 rotate-[0.6deg]">
          {active ? (
            <div className="animate-fade-in">
              <button type="button" onClick={() => setSelected(null)} className="font-hand text-lg text-moss hover:text-rust focus-ring rounded">
                ← Tous les lieux
              </button>
              <h3 className="flex items-center gap-2 font-hand text-4xl text-ink mt-1 mb-3">
                <PinIcon className="w-6 h-6 text-rust shrink-0" />
                {active.name}
              </h3>
              <ul className="space-y-2">
                {active.articles.map((a) => (
                  <li key={a.id}>
                    <button
                      type="button"
                      onClick={() => onRead(a)}
                      className="w-full text-left p-2 -mx-2 rounded hover:bg-ochre-light/40 focus-ring transition-colors"
                    >
                      <span className="block font-hand text-2xl leading-tight text-ink">{a.title}</span>
                      <span className="block text-xs uppercase tracking-widest text-rust mt-0.5">{formatDate(a.date)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <ol className="grid sm:grid-cols-2 lg:grid-cols-1 gap-x-6">
              {placesWithArticles.map((p) => (
                <li key={p.name}>
                  <button
                    type="button"
                    onClick={() => setSelected(p.number)}
                    className="w-full flex items-center gap-3 py-1 text-left font-hand text-2xl leading-8 text-ink hover:text-rust focus-ring rounded transition-colors"
                  >
                    <span className="w-7 h-7 shrink-0 rounded-full bg-rust text-white font-serif text-sm font-semibold flex items-center justify-center">
                      {p.number}
                    </span>
                    {p.name}
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  )
}

export default MapCorreze
