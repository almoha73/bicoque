import { PawIcon } from './Icons'
import { formatDate, tiltFor } from '../utils/journal'
import { getThumbUrl, fallbackToFull } from '../utils/media'

// Date façon tampon encreur
export function Stamp({ date, seed, className = '' }) {
  return (
    <time
      dateTime={date}
      className={`stamp ${className}`}
      style={{ transform: `rotate(${tiltFor(`${seed}-stamp`, 4)}deg)` }}
    >
      {formatDate(date, { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '')}
    </time>
  )
}

export function VayaBadge({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-moss-light text-moss-dark px-3 py-0.5 font-hand text-lg leading-tight ${className}`}>
      <PawIcon className="w-4 h-4" />
      Vaya était là
    </span>
  )
}

// Photo en polaroïd avec un bout de scotch
export function Polaroid({ src, alt = '', seed, caption, tape = true, small = false, className = '', imgClassName = 'aspect-[4/3]' }) {
  return (
    <figure
      className={`relative rotate-[var(--tilt)] ${small ? 'polaroid-sm' : 'polaroid'} ${className}`}
      style={{ '--tilt': `${tiltFor(seed)}deg` }}
    >
      {tape && <span className="tape" style={{ transform: `translateX(-50%) rotate(${tiltFor(`${seed}-t`, 6)}deg)` }} />}
      <img
        src={getThumbUrl(src)}
        onError={fallbackToFull(src)}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`w-full object-cover bg-paper-dark ${imgClassName}`}
      />
      {caption && (
        <figcaption className="absolute bottom-1 inset-x-2 text-center font-hand text-lg text-ink-soft truncate">
          {caption}
        </figcaption>
      )}
    </figure>
  )
}
