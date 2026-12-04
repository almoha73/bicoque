import { isAnyVideo } from './media'
import { plainText } from './richText'

// Médias d'un article (tableau `images`, ou ancienne propriété `image`)
export function getMedia(article) {
  return article.images || (article.image ? [article.image] : [])
}

export function getPhotos(article) {
  return getMedia(article).filter((m) => !isAnyVideo(m))
}

export function mentionsVaya(article) {
  return /vaya/i.test(`${article.title} ${article.content}`)
}

// Petite inclinaison « posée à la main », stable pour un même identifiant
export function tiltFor(seed, max = 3) {
  let h = 0
  for (const ch of String(seed)) h = (h * 31 + ch.charCodeAt(0)) | 0
  const steps = (Math.abs(h) % 1000) / 1000
  return Math.round((steps * 2 - 1) * max * 10) / 10
}

export function formatDate(date, options = { year: 'numeric', month: 'long', day: 'numeric' }) {
  return new Date(date).toLocaleDateString('fr-FR', options)
}

export function daysBetween(from, to = new Date()) {
  const start = new Date(from)
  start.setHours(0, 0, 0, 0)
  const end = new Date(to)
  end.setHours(0, 0, 0, 0)
  return Math.round((end - start) / 86400000)
}

export function excerpt(content, maxLength = 160) {
  const flat = plainText(content).replace(/\s+/g, ' ').trim()
  if (flat.length <= maxLength) return flat
  return flat.slice(0, flat.lastIndexOf(' ', maxLength)) + '…'
}

// Défile jusqu'à une section sans modifier l'adresse (évite de polluer l'historique)
export function scrollToId(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export function scrollLinkProps(id) {
  return {
    href: `#${id}`,
    onClick: (e) => {
      e.preventDefault()
      scrollToId(id)
    },
  }
}
