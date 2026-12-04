// Icônes dessinées en SVG (remplacent les emojis), traits légèrement arrondis façon feutre
const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

export function HouseIcon({ className = 'w-5 h-5', ...props }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base} {...props}>
      <path d="M3 10.5 12 3.5l9 7" />
      <path d="M16 6.6V4h2.5v4.5" />
      <path d="M5.5 8.8v10.5c0 .7.5 1.2 1.2 1.2h10.6c.7 0 1.2-.5 1.2-1.2V8.8" />
      <path d="M10 20.5v-5.5c0-.6.4-1 1-1h2c.6 0 1 .4 1 1v5.5" />
    </svg>
  )
}

export function FootprintIcon({ className = 'w-5 h-5', ...props }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true" {...props}>
      <path d="M11.8 2.2C8.4 2.2 6.6 5.2 7 9.4c.3 2.6 1.5 4.4 3.2 5 1.6.5 3.4-.2 4.2-1.6.5-.9 1.4-2.2 1.8-4 .6-3.2-1.1-6.6-4.4-6.6z" />
      <path d="M9.2 16.4c-1.2.3-1.6 1.8-1.2 3.3.5 1.7 2.3 2.4 4 2.2 1.7-.2 2.8-1.4 2.8-3 0-1.6-1.3-2.6-3-2.6-1 0-1.9-.1-2.6.1z" />
    </svg>
  )
}

export function PawIcon({ className = 'w-5 h-5', ...props }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true" {...props}>
      <ellipse cx="6.2" cy="9.6" rx="2.1" ry="2.7" transform="rotate(-18 6.2 9.6)" />
      <ellipse cx="10" cy="5.8" rx="2.1" ry="2.8" transform="rotate(-6 10 5.8)" />
      <ellipse cx="14.6" cy="5.9" rx="2.1" ry="2.8" transform="rotate(8 14.6 5.9)" />
      <ellipse cx="18.3" cy="9.9" rx="2.1" ry="2.7" transform="rotate(20 18.3 9.9)" />
      <path d="M12.2 10.6c-2.6 0-5.6 3.4-5.6 6 0 1.9 1.4 2.9 3 2.9 1 0 1.7-.5 2.6-.5s1.6.5 2.6.5c1.6 0 3-1 3-2.9 0-2.6-3-6-5.6-6z" />
    </svg>
  )
}

export function CameraIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="M3.5 8.5c0-1 .8-1.8 1.8-1.8h2.4l1.4-2.2h5.8l1.4 2.2h2.4c1 0 1.8.8 1.8 1.8v9.2c0 1-.8 1.8-1.8 1.8H5.3c-1 0-1.8-.8-1.8-1.8z" />
      <circle cx="12" cy="13" r="3.6" />
    </svg>
  )
}

export function SearchIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5 21 21" />
    </svg>
  )
}

export function CloseIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={2.2}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}

export function ChevronIcon({ direction = 'right', className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={2.4}>
      <path d={direction === 'right' ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'} />
    </svg>
  )
}

export function ArrowLeftIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="M20 12H5M11 5l-7 7 7 7" />
    </svg>
  )
}

export function PlayIcon({ className = 'w-14 h-14' }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="rgba(58,44,29,.65)" stroke="#fff" strokeWidth="2" />
      <path d="M19 15.5v17l14-8.5z" fill="#fff" />
    </svg>
  )
}

export function PinIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.4" />
    </svg>
  )
}

export function MosaicIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <rect x="3.5" y="3.5" width="7" height="9" rx="1" />
      <rect x="13.5" y="3.5" width="7" height="5" rx="1" />
      <rect x="13.5" y="11.5" width="7" height="9" rx="1" />
      <rect x="3.5" y="15.5" width="7" height="5" rx="1" />
    </svg>
  )
}

export function BookIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13" />
    </svg>
  )
}

export function MusicIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="M9 18V6l11-2v12" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="17.5" cy="16" r="2.5" />
    </svg>
  )
}

// Rangée de traces de pas qui « marchent » en travers de la page
export function FootprintTrail({ className = '' }) {
  const steps = [0, 1, 2, 3, 4, 5]
  return (
    <div className={`flex justify-center items-center gap-6 text-ink-faint/50 ${className}`} aria-hidden="true">
      {steps.map((i) => {
        const isLeft = i % 2 === 1
        return (
          <FootprintIcon
            key={i}
            className="w-5 h-5"
            style={{
              transform: `translateY(${isLeft ? -6 : 6}px) rotate(${isLeft ? 86 : 94}deg)${isLeft ? '' : ' scaleX(-1)'}`,
            }}
          />
        )
      })}
    </div>
  )
}
