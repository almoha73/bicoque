import { useMemo, useRef, useState } from 'react'
import Lightbox from './Lightbox'
import { getPhotos, mentionsVaya, formatDate, tiltFor } from '../utils/journal'
import { getThumbUrl, fallbackToFull } from '../utils/media'
import { PawIcon } from './Icons'

// Toutes les photos du journal d'un coup d'œil
function Mosaic({ articles, onRead }) {
  const [filter, setFilter] = useState('tout')
  const [openIndex, setOpenIndex] = useState(null)
  const triggerRef = useRef(null)

  const allPhotos = useMemo(
    () =>
      [...articles]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .flatMap((article) => getPhotos(article).map((src) => ({ src, article }))),
    [articles]
  )

  const years = [...new Set(allPhotos.map((p) => new Date(p.article.date).getFullYear()))]
  const filters = [
    { id: 'tout', label: 'Tout' },
    ...years.map((y) => ({ id: String(y), label: String(y) })),
    { id: 'vaya', label: 'Avec Vaya', paw: true },
  ]

  const photos = allPhotos.filter(({ article }) => {
    if (filter === 'tout') return true
    if (filter === 'vaya') return mentionsVaya(article)
    return String(new Date(article.date).getFullYear()) === filter
  })

  return (
    <section className="pt-10 pb-6" aria-labelledby="mosaique-title">
      <div className="text-center mb-8">
        <h1 id="mosaique-title" className="font-hand text-6xl md:text-7xl text-ink">La mosaïque</h1>
        <p className="text-ink-soft italic mt-2">
          {photos.length} photos, de la plus récente à la plus ancienne.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-2 mb-10" role="group" aria-label="Filtrer les photos">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            aria-pressed={filter === f.id}
            className={`inline-flex items-center gap-1.5 px-4 py-1 rounded-full font-hand text-xl border-2 transition-colors focus-ring ${
              filter === f.id ? 'bg-ink text-paper border-ink' : 'border-ink/20 text-ink-soft hover:border-ink/50'
            }`}
          >
            {f.paw && <PawIcon className="w-4 h-4" />}
            {f.label}
          </button>
        ))}
      </div>

      <ul className="columns-2 sm:columns-3 lg:columns-4 gap-3 sm:gap-4">
        {photos.map(({ src, article }, i) => (
          <li key={src} className="mb-3 sm:mb-4 break-inside-avoid">
            <button
              type="button"
              onClick={(e) => { triggerRef.current = e.currentTarget; setOpenIndex(i) }}
              className="block w-full bg-white p-1 sm:p-1.5 shadow-photo hover:shadow-photo-lift rotate-[var(--tilt)] hover:scale-[1.03] hover:rotate-0 transition-all duration-300 focus-ring"
              style={{ '--tilt': `${tiltFor(src, 1.5)}deg` }}
              aria-label={`Agrandir : ${article.title}`}
            >
              <img
                src={getThumbUrl(src)}
                onError={fallbackToFull(src)}
                alt=""
                loading="lazy"
                decoding="async"
                className="w-full h-auto bg-paper-dark"
              />
            </button>
          </li>
        ))}
      </ul>

      {openIndex !== null && photos[openIndex] && (
        <Lightbox
          media={photos.map((p) => p.src)}
          index={openIndex}
          onIndexChange={setOpenIndex}
          onClose={() => setOpenIndex(null)}
          label="Mosaïque"
          returnFocusRef={triggerRef}
          renderCaption={(i) => {
            const { article } = photos[i]
            return (
              <div className="mb-1">
                <p className="font-hand text-2xl leading-tight">{article.title}</p>
                <p className="text-xs uppercase tracking-widest text-paper/60">{formatDate(article.date)}</p>
                <button
                  type="button"
                  onClick={() => { setOpenIndex(null); onRead(article) }}
                  className="mt-2 px-4 py-1 rounded-full bg-ochre text-ink font-hand text-xl hover:bg-ochre-light transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-paper"
                >
                  Lire l'article →
                </button>
              </div>
            )
          }}
        />
      )}
    </section>
  )
}

export default Mosaic
