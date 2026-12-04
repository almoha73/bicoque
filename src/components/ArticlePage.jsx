import { useRef, useState } from 'react'
import Lightbox from './Lightbox'
import { renderRichText } from '../utils/richText'
import { Stamp, VayaBadge } from './Bits'
import { ArrowLeftIcon, CameraIcon, PlayIcon, FootprintTrail } from './Icons'
import { getMedia, mentionsVaya, tiltFor, scrollLinkProps } from '../utils/journal'
import { getThumbUrl, fallbackToFull, isVideo, isYouTube, getYouTubeId, getMediaUrl } from '../utils/media'

function MediaTile({ item, index, total, seed, onOpen }) {
  const video = isYouTube(item) || isVideo(item)
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group relative block w-full polaroid-sm rotate-[var(--tilt)] hover:rotate-0 hover:scale-[1.03] hover:shadow-photo-lift focus-ring"
      style={{ '--tilt': `${tiltFor(`${seed}-${index}`, 2.5)}deg` }}
      aria-label={video ? `Lire la vidéo ${index + 1} sur ${total}` : `Agrandir la photo ${index + 1} sur ${total}`}
    >
      {index % 3 === 0 && <span className="tape !w-14 !h-5" />}
      {isYouTube(item) ? (
        <img src={`https://img.youtube.com/vi/${getYouTubeId(item)}/hqdefault.jpg`} alt="" loading="lazy" className="w-full aspect-[4/3] object-cover" />
      ) : isVideo(item) ? (
        <video src={getMediaUrl(item)} className="w-full aspect-[4/3] object-cover" muted playsInline preload="metadata" />
      ) : (
        <img
          src={getThumbUrl(item)}
          onError={fallbackToFull(item)}
          alt=""
          loading="lazy"
          decoding="async"
          className="w-full aspect-[4/3] object-cover bg-paper-dark"
        />
      )}
      {video && (
        <span className="absolute inset-0 flex items-center justify-center pb-5">
          <PlayIcon className="w-14 h-14 group-hover:scale-110 transition-transform" />
        </span>
      )}
    </button>
  )
}

function ArticlePage({ article, onClose, onRead, previousArticle, nextArticle }) {
  const [openIndex, setOpenIndex] = useState(null)
  const triggerRef = useRef(null)
  const media = getMedia(article)

  return (
    <div className="animate-fade-in">
      <main className="mx-auto max-w-4xl px-4 pt-6 pb-16">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 font-hand text-2xl text-moss hover:text-rust transition-colors focus-ring rounded mb-6"
        >
          <ArrowLeftIcon /> Retour au journal
        </button>

        <article className="relative bg-[#fffdf6] shadow-photo-lift px-5 py-8 sm:px-10 md:px-14 md:py-12">
          <span className="tape !w-28" />
          {/* Marge rouge du cahier */}
          <span className="absolute top-0 bottom-0 left-3 sm:left-6 border-l-2 border-rust/25" aria-hidden="true" />

          <header className="mb-8">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <Stamp date={article.date} seed={article.id} className="text-[.8rem]" />
              {mentionsVaya(article) && <VayaBadge />}
            </div>
            <h1 className="font-hand text-5xl sm:text-6xl md:text-7xl leading-[.9] text-ink">{article.title}</h1>
            {media.length > 0 && (
              <a
                {...scrollLinkProps('photos')}
                className="mt-5 inline-flex items-center gap-2 font-hand text-xl text-ink-soft hover:text-rust transition-colors focus-ring rounded"
              >
                <CameraIcon /> {media.length} souvenir{media.length > 1 ? 's' : ''} en images ↓
              </a>
            )}
          </header>

          <div className="text-lg leading-8 text-ink/90 space-y-6">
            {renderRichText(article.content)}
          </div>

          {media.length > 0 && (
            <section id="photos" className="mt-14 scroll-mt-20" aria-label="Photos et vidéos">
              <FootprintTrail className="mb-10" />
              <ul className="grid grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
                {media.map((item, index) => (
                  <li key={item}>
                    <MediaTile
                      item={item}
                      index={index}
                      total={media.length}
                      seed={article.id}
                      onOpen={(e) => { triggerRef.current = e.currentTarget; setOpenIndex(index) }}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>

        {/* Tourner les pages */}
        <nav aria-label="Autres articles" className="mt-10 grid sm:grid-cols-2 gap-4">
          {[
            { a: previousArticle, label: '← Page précédente', align: 'text-left' },
            { a: nextArticle, label: 'Page suivante →', align: 'sm:text-right' },
          ].map(({ a, label, align }) =>
            a ? (
              <button
                key={label}
                type="button"
                onClick={() => onRead(a)}
                className={`${align} bg-white/60 shadow-photo p-4 hover:shadow-photo-lift hover:-translate-y-0.5 transition-all focus-ring`}
              >
                <span className="block font-hand text-lg text-moss">{label}</span>
                <span className="block font-hand text-2xl leading-tight text-ink">{a.title}</span>
              </button>
            ) : (
              <span key={label} className="hidden sm:block" />
            )
          )}
        </nav>
      </main>

      {openIndex !== null && (
        <Lightbox
          media={media}
          index={openIndex}
          onIndexChange={setOpenIndex}
          onClose={() => setOpenIndex(null)}
          label={article.title}
          returnFocusRef={triggerRef}
          renderCaption={() => <p className="font-hand text-2xl leading-tight">{article.title}</p>}
        />
      )}
    </div>
  )
}

export default ArticlePage
