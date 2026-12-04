import { useState, useRef, useEffect } from 'react'
import { SearchIcon, CloseIcon } from './Icons'
import { formatDate, excerpt } from '../utils/journal'
import { plainText } from '../utils/richText'

function SearchBar({ articles, onSelectArticle }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [isOpen, setIsOpen] = useState(false)
  const wrapperRef = useRef(null)

  // Normalise le texte : minuscules, sans accents, sans tirets
  const normalizeText = (text) => {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Supprime les accents
      .replace(/[-_]/g, ' ') // Remplace tirets et underscores par des espaces
      .replace(/\s+/g, ' ') // Normalise les espaces multiples
  }

  // Recherche dans les articles
  const searchArticles = (searchQuery) => {
    if (!searchQuery.trim()) {
      setResults([])
      setIsOpen(false)
      return
    }

    const normalizedQuery = normalizeText(searchQuery)
    const words = normalizedQuery.split(' ').filter(w => w.length > 0)

    const matches = articles.filter(article => {
      const normalizedTitle = normalizeText(article.title)
      const normalizedContent = normalizeText(plainText(article.content))
      const searchText = `${normalizedTitle} ${normalizedContent}`

      // Tous les mots doivent être présents
      return words.every(word => searchText.includes(word))
    })

    setResults(matches)
    setIsOpen(true)
  }

  // Gère le changement de texte
  const handleChange = (e) => {
    const value = e.target.value
    setQuery(value)
    searchArticles(value)
  }

  // Sélectionne un article
  const handleSelect = (article) => {
    setQuery('')
    setResults([])
    setIsOpen(false)
    onSelectArticle(article)
  }

  // Ferme les résultats si on clique en dehors
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div ref={wrapperRef} className="relative w-full max-w-xl mx-auto">
      <div className="relative">
        <SearchIcon className="absolute left-1 top-1/2 -translate-y-1/2 w-6 h-6 text-ink-soft" />
        <input
          type="search"
          value={query}
          onChange={handleChange}
          onFocus={() => query.trim().length > 0 && setIsOpen(true)}
          placeholder="Chercher un souvenir… (collonges, neige, vaya)"
          aria-label="Rechercher un article"
          className="w-full bg-transparent pl-10 pr-10 py-2 border-0 border-b-2 border-dashed border-ink/30 focus:border-rust focus:outline-none font-hand text-2xl text-ink placeholder:text-ink-faint transition-colors [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => { setQuery(''); setResults([]); setIsOpen(false) }}
            aria-label="Effacer la recherche"
            className="absolute right-1 top-1/2 -translate-y-1/2 p-1 text-ink-faint hover:text-ink rounded-full focus-ring"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute z-30 w-full mt-3 ruled shadow-photo-lift max-h-96 overflow-y-auto animate-fade-in">
          <p className="px-4 pt-2 font-hand text-xl text-moss" aria-live="polite">
            {results.length === 0
              ? `Rien trouvé pour « ${query} »`
              : `${results.length} souvenir${results.length > 1 ? 's' : ''} trouvé${results.length > 1 ? 's' : ''}`}
          </p>
          {results.map((article) => (
            <button
              type="button"
              key={article.id}
              onClick={() => handleSelect(article)}
              className="w-full px-4 py-3 text-left hover:bg-ochre-light/40 focus:bg-ochre-light/40 focus:outline-none transition-colors border-b border-ink/10 last:border-b-0"
            >
              <span className="block font-hand text-2xl leading-tight text-ink">{article.title}</span>
              <span className="block text-xs uppercase tracking-widest text-rust mt-0.5">{formatDate(article.date)}</span>
              <span className="block text-sm text-ink-soft mt-1 line-clamp-2">{excerpt(article.content, 110)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default SearchBar
