import { Polaroid, Stamp, VayaBadge } from './Bits'
import { getMedia, getPhotos, mentionsVaya, excerpt } from '../utils/journal'
import { isAnyVideo } from '../utils/media'

// Une entrée du journal : un polaroïd + une note manuscrite
function ArticleCard({ article, onRead }) {
  const media = getMedia(article)
  const photos = getPhotos(article)
  const videoCount = media.filter(isAnyVideo).length
  const withVaya = mentionsVaya(article)

  const counts = [
    photos.length > 0 && `${photos.length} photo${photos.length > 1 ? 's' : ''}`,
    videoCount > 0 && `${videoCount} vidéo${videoCount > 1 ? 's' : ''}`,
  ].filter(Boolean).join(' · ')

  return (
    <article
      className="group relative cursor-pointer focus-ring rounded-sm"
      onClick={() => onRead(article)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onRead(article)
        }
      }}
      role="link"
      tabIndex={0}
      aria-label={`Lire : ${article.title}`}
    >
      {photos.length > 0 ? (
        <div className="relative mx-auto w-[88%] sm:w-[80%] mb-5">
          {/* Deuxième photo glissée derrière, pour l'effet « pile de souvenirs » */}
          {photos.length > 1 && (
            <Polaroid
              src={photos[1]}
              seed={`${article.id}-back`}
              tape={false}
              className="!absolute inset-0 translate-x-3 translate-y-2 opacity-90 group-hover:translate-x-6 group-hover:rotate-6"
            />
          )}
          <Polaroid
            src={photos[0]}
            seed={article.id}
            caption={counts}
            className="group-hover:shadow-photo-lift group-hover:-translate-y-1"
          />
        </div>
      ) : (
        <div className="ruled relative mx-auto w-[88%] sm:w-[80%] mb-5 p-6 shadow-photo font-hand text-2xl text-ink-soft leading-8 min-h-[9rem]">
          <span className="tape" />
          « {excerpt(article.content, 90)} »
        </div>
      )}

      <div className="px-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-2">
          <Stamp date={article.date} seed={article.id} />
          {withVaya && <VayaBadge />}
        </div>
        <h4 className="font-hand text-[2rem] leading-none text-ink mb-2 group-hover:text-rust transition-colors">
          {article.title}
        </h4>
        <p className="text-ink-soft text-[.95rem] leading-relaxed">{excerpt(article.content)}</p>
        <span className="mt-2 inline-block font-hand text-xl text-moss group-hover:text-rust group-hover:translate-x-1 transition-all">
          Lire la suite →
        </span>
      </div>
    </article>
  )
}

export default ArticleCard
