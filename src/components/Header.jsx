import { HouseIcon, BookIcon, PinIcon, MosaicIcon, MusicIcon } from './Icons'

const LINKS = [
  { target: 'journal', label: 'Journal', Icon: BookIcon },
  { target: 'carte', label: 'Carte', Icon: PinIcon },
  { target: 'mosaique', label: 'Mosaïque', Icon: MosaicIcon },
  { target: 'bonus', label: 'Bonus', Icon: MusicIcon },
]

function Header({ onNavigate, current }) {
  return (
    <header className="sticky top-0 z-40 bg-paper/90 backdrop-blur border-b border-ink/10">
      <div className="mx-auto max-w-6xl px-4 h-14 flex items-center justify-between gap-3">
        <a
          href="/"
          onClick={(e) => { e.preventDefault(); onNavigate('top') }}
          className="flex items-center gap-2 font-hand text-[1.7rem] leading-none text-ink hover:text-rust transition-colors focus-ring rounded"
        >
          <HouseIcon className="w-6 h-6 text-rust" />
          <span>La Bicoque</span>
        </a>

        <nav aria-label="Navigation principale">
          <ul className="flex items-center gap-0.5 sm:gap-1">
            {LINKS.map(({ target, label, Icon }) => {
              const active = current === target
              return (
                <li key={target}>
                  <button
                    type="button"
                    onClick={() => onNavigate(target)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex flex-col sm:flex-row items-center gap-0.5 sm:gap-1.5 px-2 sm:px-3 py-1 rounded-full font-hand text-base sm:text-xl leading-none transition-colors focus-ring ${
                      active ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink hover:bg-paper-dark'
                    }`}
                  >
                    <Icon className="w-5 h-5 sm:w-4 sm:h-4" />
                    <span>{label}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </header>
  )
}

export default Header
