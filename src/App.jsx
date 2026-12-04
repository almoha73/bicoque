import { useState, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import Header from './components/Header'
import Hero from './components/Hero'
import SearchBar from './components/SearchBar'
import ArticleList from './components/ArticleList'
import ArticlePage from './components/ArticlePage'
import MapCorreze from './components/MapCorreze'
import Mosaic from './components/Mosaic'
import Bonus from './components/Bonus'
import { HouseIcon, FootprintTrail } from './components/Icons'
import { getPhotos, mentionsVaya, scrollToId } from './utils/journal'
import './index.css'

// L'adresse décrit l'écran affiché : ?article=<id> ou ?vue=mosaique (rien = accueil)
function readRoute() {
  const params = new URLSearchParams(window.location.search)
  return { articleId: params.get('article'), view: params.get('vue') }
}

function routeUrl({ articleId, view }) {
  const url = new URL(window.location.href)
  url.search = ''
  url.hash = ''
  if (articleId) url.searchParams.set('article', articleId)
  else if (view) url.searchParams.set('vue', view)
  return url
}

const isHome = (route) => !route.articleId && !route.view

async function fetchJson(path, fallback) {
  try {
    const res = await fetch(path)
    return res.ok ? await res.json() : fallback
  } catch {
    return fallback
  }
}

function App() {
  const [articles, setArticles] = useState([])
  const [categories, setCategories] = useState([])
  const [bonus, setBonus] = useState([])
  const [places, setPlaces] = useState([])
  const [loading, setLoading] = useState(true)
  const [route, setRoute] = useState(readRoute)
  const homeScrollRef = useRef(0)
  // Ce qu'il faut faire du défilement après le prochain changement d'écran
  const pendingScrollRef = useRef({ type: 'top' })

  useEffect(() => {
    // On gère nous-mêmes la position de défilement entre les écrans
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
    Promise.all([
      fetchJson('/api/articles.json', []),
      fetchJson('/api/categories.json', []),
      fetchJson('/api/bonus.json', []),
      fetchJson('/api/lieux.json', []),
    ]).then(([a, c, b, l]) => {
      setArticles(a)
      setCategories(c)
      setBonus(b)
      setPlaces(l)
      setLoading(false)
    })
  }, [])

  // Boutons précédent / suivant du navigateur
  useEffect(() => {
    const onPopState = () => {
      const next = readRoute()
      setRoute((prev) => {
        if (isHome(prev)) homeScrollRef.current = window.scrollY
        pendingScrollRef.current = isHome(next) ? { type: 'restore' } : { type: 'top' }
        return next
      })
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useLayoutEffect(() => {
    if (loading) return
    const pending = pendingScrollRef.current
    pendingScrollRef.current = null
    if (!pending) return
    if (pending.type === 'restore') window.scrollTo({ top: homeScrollRef.current, behavior: 'instant' })
    else if (pending.type === 'anchor') requestAnimationFrame(() => scrollToId(pending.id))
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [route, loading])

  const navigate = (next, scroll) => {
    if (isHome(route)) homeScrollRef.current = window.scrollY
    pendingScrollRef.current = scroll
    window.history.pushState({}, '', routeUrl(next))
    setRoute(next)
  }

  const openArticle = (article) => navigate({ articleId: String(article.id) }, { type: 'top' })
  const goHome = () => navigate({}, { type: 'restore' })

  const onHeaderNavigate = (target) => {
    if (target === 'mosaique') return navigate({ view: 'mosaique' }, { type: 'top' })
    if (target === 'top') {
      if (isHome(route)) return window.scrollTo({ top: 0, behavior: 'smooth' })
      return navigate({}, { type: 'top' })
    }
    // journal, carte, bonus : sections de l'accueil
    if (isHome(route)) return scrollToId(target)
    navigate({}, { type: 'anchor', id: target })
  }

  const chronological = useMemo(
    () => [...articles].sort((a, b) => new Date(a.date) - new Date(b.date)),
    [articles]
  )

  const stats = useMemo(() => {
    const placeCount = places.filter((p) => p.articles.some((id) => articles.some((a) => String(a.id) === String(id)))).length
    return {
      articles: articles.length,
      photos: articles.reduce((sum, a) => sum + getPhotos(a).length, 0),
      places: placeCount,
      vaya: articles.filter(mentionsVaya).length,
    }
  }, [articles, places])

  const currentIndex = route.articleId ? chronological.findIndex((a) => String(a.id) === route.articleId) : -1
  const currentArticle = currentIndex >= 0 ? chronological[currentIndex] : null

  let content
  if (loading) {
    content = (
      <div className="flex flex-col items-center justify-center py-40 text-ink-soft" role="status">
        <HouseIcon className="w-12 h-12 text-rust animate-wiggle" />
        <p className="font-hand text-3xl mt-4">On ouvre le carnet…</p>
      </div>
    )
  } else if (currentArticle) {
    content = (
      <ArticlePage
        key={currentArticle.id}
        article={currentArticle}
        onClose={goHome}
        onRead={openArticle}
        previousArticle={chronological[currentIndex - 1]}
        nextArticle={chronological[currentIndex + 1]}
      />
    )
  } else if (route.view === 'mosaique') {
    content = (
      <main className="mx-auto max-w-6xl px-4">
        <Mosaic articles={articles} onRead={openArticle} />
      </main>
    )
  } else {
    content = (
      <main className="mx-auto max-w-6xl px-4">
        {route.articleId && (
          <p className="mt-6 text-center font-hand text-2xl text-rust" role="alert">
            Cette page du carnet est introuvable… voici le journal complet.
          </p>
        )}
        <Hero stats={stats} />
        <FootprintTrail className="mb-16" />
        <ArticleList
          articles={articles}
          categories={categories}
          onRead={openArticle}
          search={<SearchBar articles={articles} onSelectArticle={openArticle} />}
        />
        {places.length > 0 && (
          <>
            <FootprintTrail className="my-20" />
            <MapCorreze places={places} articles={articles} onRead={openArticle} />
          </>
        )}
        {bonus.length > 0 && (
          <>
            <FootprintTrail className="my-20" />
            <Bonus tracks={bonus} />
          </>
        )}
      </main>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header onNavigate={onHeaderNavigate} current={route.view === 'mosaique' ? 'mosaique' : null} />
      <div className="flex-1">{content}</div>
      <footer className="mt-24 border-t-2 border-dashed border-ink/15">
        <div className="mx-auto max-w-6xl px-4 py-10 text-center">
          <p className="font-hand text-3xl text-ink-soft">
            Écrit à quatre mains et quatre pattes, en Corrèze
          </p>
          <HouseIcon className="w-6 h-6 mx-auto mt-3 text-rust" />
          <p className="text-xs text-ink-faint mt-4">© 2025–{new Date().getFullYear()} La Bicoque</p>
        </div>
      </footer>
    </div>
  )
}

export default App
