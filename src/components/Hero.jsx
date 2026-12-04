import { Polaroid } from './Bits'
import { HouseIcon } from './Icons'
import { daysBetween, formatDate } from '../utils/journal'

// Photo de la page de garde : remplacer par la photo de la maison quand elle sera prête
const HERO_PHOTO = 'divers/vue-soir.webp'
const HERO_CAPTION = 'La vue, un soir d’été'
const SIGNATURE_DATE = '2025-07-22T00:00:00'

function Hero({ stats }) {
  const days = daysBetween(SIGNATURE_DATE)

  return (
    <section className="relative pt-10 pb-14 md:pt-16 md:pb-20">
      <div className="grid md:grid-cols-[1.1fr_1fr] gap-10 md:gap-14 items-center">
        <div className="animate-fade-in-up text-center md:text-left">
          <p className="font-hand text-2xl text-moss mb-2">Carnet de bord · Corrèze</p>
          <h1 className="font-hand text-6xl sm:text-7xl lg:text-8xl leading-[.85] text-ink mb-6">
            Le journal de <span className="marker-underline text-rust">la Bicoque</span>
          </h1>
          <p className="text-lg md:text-xl text-ink-soft italic leading-relaxed max-w-xl mx-auto md:mx-0">
            Une vieille maison en pierre, des chantiers, des balades en forêt
            et un chien qui court devant. On note tout ici.
          </p>

          <div className="mt-8 inline-flex items-center gap-4 text-left">
            <div
              className="relative w-28 h-28 shrink-0 rounded-full border-[3px] border-dashed border-rust/70 flex flex-col items-center justify-center text-rust -rotate-6"
              title={`Signature de l’acte définitif le ${formatDate(SIGNATURE_DATE)}`}
            >
              <span className="font-hand text-[2.6rem] leading-none">J+{days}</span>
              <span className="text-[.6rem] uppercase tracking-[.2em] font-semibold">jours</span>
            </div>
            <p className="font-hand text-2xl leading-tight text-ink-soft">
              depuis la signature de l’acte,<br />
              le {formatDate(SIGNATURE_DATE)}
            </p>
          </div>
        </div>

        <div className="relative mx-auto w-[85%] max-w-md animate-fade-in" style={{ animationDelay: '200ms' }}>
          <Polaroid src={HERO_PHOTO} seed="hero-photo" caption={HERO_CAPTION} imgClassName="aspect-[5/4]" />
          <HouseIcon className="absolute -bottom-6 -left-4 w-10 h-10 text-rust/70 rotate-[-12deg]" />
        </div>
      </div>

      {/* Quelques chiffres, comme griffonnés dans la marge */}
      <dl className="mt-14 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 max-w-4xl mx-auto">
        {[
          { value: stats.articles, label: 'pages écrites' },
          { value: stats.photos, label: 'photos collées' },
          { value: stats.places, label: 'lieux explorés' },
          { value: stats.vaya, label: 'sorties avec Vaya' },
        ].map(({ value, label }, i) => (
          <div key={label} className="animate-fade-in-up" style={{ animationDelay: `${300 + i * 90}ms` }}>
            <div className="text-center bg-white/60 shadow-photo px-3 py-4" style={{ transform: `rotate(${[-2, 1.5, -1, 2][i]}deg)` }}>
              <dt className="sr-only">{label}</dt>
              <dd>
                <span className="block font-hand text-5xl leading-none text-rust">{value}</span>
                <span className="block font-hand text-xl text-ink-soft mt-1" aria-hidden="true">{label}</span>
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  )
}

export default Hero
