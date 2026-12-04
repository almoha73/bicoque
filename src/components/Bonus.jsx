import { useState } from 'react'
import { getMediaUrl } from '../utils/media'

const LABEL_COLORS = ['bg-ochre-light', 'bg-moss-light', 'bg-[#f0d2c2]']

function Reel({ spinning }) {
  return (
    <svg viewBox="0 0 40 40" className={`w-10 h-10 sm:w-12 sm:h-12 ${spinning ? 'animate-spin-slow' : ''}`} aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="#fbf6ea" stroke="#3a2c1d" strokeWidth="2" />
      <circle cx="20" cy="20" r="5" fill="#3a2c1d" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <rect key={a} x="19" y="6" width="2" height="7" rx="1" fill="#3a2c1d" transform={`rotate(${a} 20 20)`} />
      ))}
    </svg>
  )
}

// Une chanson = une cassette dont les bobines tournent pendant l'écoute
function Cassette({ track, index }) {
  const [playing, setPlaying] = useState(false)

  return (
    <figure
      className="relative bg-ink rounded-xl p-3 sm:p-4 shadow-photo-lift"
      style={{ transform: `rotate(${index % 2 ? 1.2 : -1.2}deg)` }}
    >
      <div className={`${LABEL_COLORS[index % LABEL_COLORS.length]} rounded-md px-4 pt-3 pb-4`}>
        <figcaption>
          <p className="font-hand text-3xl leading-none text-ink">{track.title}</p>
          {track.description && <p className="text-sm text-ink-soft italic mt-1">{track.description}</p>}
        </figcaption>

        <div className="mt-3 mx-auto max-w-[16rem] flex items-center justify-between gap-2 bg-ink/85 rounded-full px-3 py-2">
          <Reel spinning={playing} />
          <span className="flex-1 h-4 rounded bg-[#6b4a2a]/80 border border-paper/20" aria-hidden="true" />
          <Reel spinning={playing} />
        </div>
      </div>

      <audio
        controls
        preload="metadata"
        src={getMediaUrl(track.audio)}
        aria-label={`Écouter : ${track.title}`}
        className="w-full mt-3 h-10"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      >
        Votre navigateur ne lit pas l'audio.
      </audio>
      {track.credit && <p className="text-xs text-paper/60 text-center mt-2">{track.credit}</p>}
    </figure>
  )
}

function Bonus({ tracks }) {
  if (!tracks.length) return null

  return (
    <section id="bonus" className="scroll-mt-20" aria-labelledby="bonus-title">
      <div className="text-center mb-10">
        <h2 id="bonus-title" className="font-hand text-5xl md:text-6xl text-ink">La musique de la Bicoque</h2>
        <p className="text-ink-soft italic mt-2">Des chansons inspirées par la maison et ses alentours.</p>
      </div>
      <div className="grid md:grid-cols-2 gap-10 max-w-4xl mx-auto">
        {tracks.map((track, i) => (
          <Cassette key={track.audio} track={track} index={i} />
        ))}
      </div>
    </section>
  )
}

export default Bonus
