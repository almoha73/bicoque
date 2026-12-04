import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { getMediaUrl, isVideo, isYouTube, getYouTubeId } from '../utils/media'
import { CloseIcon, ChevronIcon } from './Icons'

const SWIPE_THRESHOLD = 50 // pixels
const MAX_SCALE = 5
const DOUBLE_TAP_SCALE = 2.5
const DOUBLE_TAP_DELAY = 300 // ms

const NO_ZOOM = { s: 1, x: 0, y: 0 }

function ZoomIcon({ zoomed }) {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5 21 21M7.5 10.5h6" />
      {!zoomed && <path d="M10.5 7.5v6" />}
    </svg>
  )
}

/**
 * Visionneuse plein écran.
 * - Photos : pincer / double-toucher / molette / bouton loupe pour zoomer, glisser pour se déplacer
 * - Sans zoom : balayer pour changer de photo ; flèches clavier ; Échap pour fermer
 * Rendue directement dans <body> (portail) pour passer au-dessus de tout, barre de navigation comprise.
 *
 * - media : chemins des médias
 * - index / onIndexChange : média affiché
 * - label : nom du diaporama pour les lecteurs d'écran
 * - renderCaption(index) : légende facultative sous le média
 * - returnFocusRef : élément qui reprend le focus à la fermeture
 */
function Lightbox({ media, index, onIndexChange, onClose, label, renderCaption, returnFocusRef }) {
  const [zoom, setZoom] = useState(NO_ZOOM)
  const [gesturing, setGesturing] = useState(false)
  const stageRef = useRef(null)
  const imgRef = useRef(null)
  const gestureRef = useRef(null)
  const lastTapRef = useRef({ time: 0, x: 0, y: 0 })
  const lastTouchRef = useRef(0)
  const closeButtonRef = useRef(null)

  const count = media.length
  const current = media[index]
  const isPhoto = !isYouTube(current) && !isVideo(current)
  const zoomed = zoom.s > 1.01

  const previous = () => onIndexChange((index - 1 + count) % count)
  const next = () => onIndexChange((index + 1) % count)

  // Nouveau média : on repart sans zoom
  useEffect(() => setZoom(NO_ZOOM), [index])

  // Clavier
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowLeft' && count > 1) previous()
      else if (e.key === 'ArrowRight' && count > 1) next()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  // Focus sur « fermer », page bloquée derrière ; on rend le focus à la fermeture
  useEffect(() => {
    closeButtonRef.current?.focus()
    const returnTo = returnFocusRef?.current
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
      returnTo?.focus?.()
    }
  }, [])

  // Précharge les voisines pour un passage instantané
  useEffect(() => {
    if (count < 2) return
    ;[media[(index + 1) % count], media[(index - 1 + count) % count]]
      .filter((m) => !isYouTube(m) && !isVideo(m))
      .forEach((m) => { new Image().src = getMediaUrl(m) })
  }, [index, media])

  // Empêche la photo zoomée de sortir complètement de l'écran
  const clamp = ({ s, x, y }) => {
    const stage = stageRef.current
    const img = imgRef.current
    if (!stage || !img || s <= 1) return NO_ZOOM
    const maxX = Math.max(0, (img.offsetWidth * s - stage.clientWidth) / 2)
    const maxY = Math.max(0, (img.offsetHeight * s - stage.clientHeight) / 2)
    return { s, x: Math.min(maxX, Math.max(-maxX, x)), y: Math.min(maxY, Math.max(-maxY, y)) }
  }

  // Zoome jusqu'à `s` en gardant le point (px, py) de l'écran sous le doigt / la souris
  const zoomAt = (s, px, py, from = zoom) => {
    const stage = stageRef.current.getBoundingClientRect()
    const cx = stage.left + stage.width / 2
    const cy = stage.top + stage.height / 2
    const scale = Math.min(MAX_SCALE, Math.max(1, s))
    const qx = (px - cx - from.x) / from.s
    const qy = (py - cy - from.y) / from.s
    return clamp({ s: scale, x: px - cx - scale * qx, y: py - cy - scale * qy })
  }

  const toggleZoom = (px, py) => {
    if (zoomed) return setZoom(NO_ZOOM)
    const stage = stageRef.current.getBoundingClientRect()
    setZoom(zoomAt(DOUBLE_TAP_SCALE, px ?? stage.left + stage.width / 2, py ?? stage.top + stage.height / 2, NO_ZOOM))
  }

  const distance = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
  const midpoint = (a, b) => ({ x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 })

  const onTouchStart = (e) => {
    lastTouchRef.current = Date.now()
    const t = e.touches
    if (t.length === 2 && isPhoto) {
      const mid = midpoint(t[0], t[1])
      gestureRef.current = { type: 'pinch', dist: distance(t[0], t[1]), mid, start: zoom }
      setGesturing(true)
    } else if (t.length === 1) {
      gestureRef.current = { type: 'one', x: t[0].clientX, y: t[0].clientY, start: zoom, moved: false }
      if (zoomed) setGesturing(true)
    }
  }

  const onTouchMove = (e) => {
    const g = gestureRef.current
    if (!g) return
    const t = e.touches
    if (g.type === 'pinch' && t.length === 2) {
      const mid = midpoint(t[0], t[1])
      const s = Math.min(MAX_SCALE, Math.max(1, (g.start.s * distance(t[0], t[1])) / g.dist))
      // Point de l'image qui était sous le milieu des deux doigts au départ
      const stage = stageRef.current.getBoundingClientRect()
      const cx = stage.left + stage.width / 2
      const cy = stage.top + stage.height / 2
      const qx = (g.mid.x - cx - g.start.x) / g.start.s
      const qy = (g.mid.y - cy - g.start.y) / g.start.s
      setZoom(clamp({ s, x: mid.x - cx - s * qx, y: mid.y - cy - s * qy }))
    } else if (g.type === 'one' && t.length === 1) {
      const dx = t[0].clientX - g.x
      const dy = t[0].clientY - g.y
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) g.moved = true
      if (g.start.s > 1.01) setZoom(clamp({ s: g.start.s, x: g.start.x + dx, y: g.start.y + dy }))
    }
  }

  const onTouchEnd = (e) => {
    const g = gestureRef.current
    if (!g) return

    if (g.type === 'pinch') {
      // On garde le geste ouvert tant qu'il reste un doigt, sans le transformer en balayage
      if (e.touches.length === 0) {
        gestureRef.current = null
        setGesturing(false)
        if (zoom.s < 1.05) setZoom(NO_ZOOM)
      } else {
        gestureRef.current = { type: 'rest' }
      }
      return
    }
    if (g.type === 'rest') {
      if (e.touches.length === 0) {
        gestureRef.current = null
        setGesturing(false)
      }
      return
    }

    gestureRef.current = null
    setGesturing(false)
    const end = e.changedTouches[0]
    const dx = end.clientX - g.x
    const dy = end.clientY - g.y

    // Double-toucher : zoom / dézoom
    if (!g.moved && isPhoto) {
      const now = Date.now()
      const last = lastTapRef.current
      if (now - last.time < DOUBLE_TAP_DELAY && Math.hypot(end.clientX - last.x, end.clientY - last.y) < 30) {
        lastTapRef.current = { time: 0, x: 0, y: 0 }
        e.preventDefault() // évite le clic fantôme
        toggleZoom(end.clientX, end.clientY)
        return
      }
      lastTapRef.current = { time: now, x: end.clientX, y: end.clientY }
      return
    }

    // Balayage (seulement sans zoom) : geste horizontal franc
    if (zoomed || count < 2) return
    if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) < Math.abs(dy) * 1.5) return
    if (dx < 0) next()
    else previous()
  }

  const onWheel = (e) => {
    if (!isPhoto) return
    setZoom((z) => zoomAt(z.s * Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY, z))
  }

  // Souris : glisser pour se déplacer dans la photo zoomée
  const onMouseDown = (e) => {
    if (!zoomed || e.button !== 0) return
    e.preventDefault()
    const start = { x: e.clientX, y: e.clientY, zoom }
    setGesturing(true)
    const move = (ev) => setZoom(clamp({ s: start.zoom.s, x: start.zoom.x + ev.clientX - start.x, y: start.zoom.y + ev.clientY - start.y }))
    const up = () => {
      setGesturing(false)
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', up)
    }
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
  }

  const roundButton =
    'w-11 h-11 flex items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/75 hover:text-ochre-light transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-ochre'

  return createPortal(
    <div
      className="fixed inset-0 z-[100] bg-[#1d150d] animate-fade-in flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={`${label} — média ${index + 1} sur ${count}`}
    >
      {/* Barre du haut : compteur, loupe, fermer */}
      <div className="relative z-20 shrink-0 flex items-center justify-between gap-2 px-2 pt-2 pb-1 text-paper">
        <p className="font-hand text-xl text-paper/80 pl-2" aria-live="polite">
          {count > 1 ? `${index + 1} / ${count}` : ''}
        </p>
        <div className="flex items-center gap-2">
          {isPhoto && (
            <button
              type="button"
              onClick={() => toggleZoom()}
              aria-label={zoomed ? 'Dézoomer' : 'Zoomer'}
              aria-pressed={zoomed}
              className={roundButton}
            >
              <ZoomIcon zoomed={zoomed} />
            </button>
          )}
          <button ref={closeButtonRef} type="button" onClick={onClose} aria-label="Fermer" className={roundButton}>
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Scène : le média, avec gestes tactiles */}
      <div
        ref={stageRef}
        className="relative flex-1 min-h-0 flex items-center justify-center overflow-hidden px-1 sm:px-16 touch-none"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={() => { gestureRef.current = null; setGesturing(false) }}
        onWheel={onWheel}
        onMouseDown={onMouseDown}
        onDoubleClick={(e) => {
          // Sur écran tactile, le double-toucher est déjà géré : on ignore le double-clic qui le suit
          if (!isPhoto || Date.now() - lastTouchRef.current < 1000) return
          toggleZoom(e.clientX, e.clientY)
        }}
      >
        {isYouTube(current) ? (
          <iframe
            key={current}
            title={`${label} — vidéo ${index + 1}`}
            src={`https://www.youtube.com/embed/${getYouTubeId(current)}?autoplay=1&playsinline=1&rel=0`}
            className="w-full max-w-4xl h-[75vh] md:h-auto md:aspect-video rounded"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : isVideo(current) ? (
          <video key={current} src={getMediaUrl(current)} className="max-w-full max-h-full" controls playsInline preload="auto" />
        ) : (
          <img
            ref={imgRef}
            key={current}
            src={getMediaUrl(current)}
            alt={`${label} — photo ${index + 1} sur ${count}`}
            className={`max-w-full max-h-full object-contain bg-white p-1 sm:p-1.5 shadow-2xl select-none ${
              zoomed ? (gesturing ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
            }`}
            style={{
              transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.s})`,
              transition: gesturing ? 'none' : 'transform .25s ease-out',
              willChange: 'transform',
            }}
            draggable={false}
          />
        )}

        {count > 1 && !zoomed && (
          <>
            <button type="button" onClick={previous} aria-label="Média précédent" className={`absolute left-1 sm:left-3 top-1/2 -translate-y-1/2 z-10 ${roundButton}`}>
              <ChevronIcon direction="left" />
            </button>
            <button type="button" onClick={next} aria-label="Média suivant" className={`absolute right-1 sm:right-3 top-1/2 -translate-y-1/2 z-10 ${roundButton}`}>
              <ChevronIcon direction="right" />
            </button>
          </>
        )}
      </div>

      {/* Légende */}
      <div className="relative z-20 shrink-0 px-4 pt-2 pb-3 text-center text-paper min-h-[2.5rem]">
        {zoomed ? (
          <p className="font-hand text-lg text-paper/70">Glissez pour vous déplacer · double-touchez pour revenir</p>
        ) : (
          <>
            {renderCaption?.(index)}
            {isPhoto && <p className="font-hand text-base text-paper/50 mt-1">Pincez ou double-touchez pour zoomer</p>}
          </>
        )}
      </div>
    </div>,
    document.body
  )
}

export default Lightbox
