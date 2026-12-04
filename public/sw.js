// Service worker du Journal de la Bicoque
// - Pages et données JSON : réseau d'abord (pour voir les nouveaux articles), cache en secours hors ligne
// - Code (assets/), vignettes, photos, icônes : cache d'abord, mis en cache au fil de la consultation
// Incrémenter VERSION pour forcer le nettoyage des anciens caches.
const VERSION = 'v2'
const SHELL_CACHE = `bicoque-shell-${VERSION}`
const MEDIA_CACHE = `bicoque-media-${VERSION}`
const PRECACHE = [
  '/',
  '/api/articles.json',
  '/api/categories.json',
  '/api/bonus.json',
  '/api/lieux.json',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL_CACHE).then((cache) => cache.addAll(PRECACHE)))
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith('bicoque-') && k !== SHELL_CACHE && k !== MEDIA_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  )
  self.clients.claim()
})

async function networkFirst(request, cacheKey) {
  const cache = await caches.open(SHELL_CACHE)
  try {
    const response = await fetch(request)
    if (response.ok) cache.put(cacheKey || request, response.clone())
    return response
  } catch {
    const cached = await cache.match(cacheKey || request)
    if (cached) return cached
    throw new Error('Hors ligne et absent du cache')
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName)
  const cached = await cache.match(request)
  if (cached) return cached
  const response = await fetch(request)
  if (response.ok && response.status === 200) cache.put(request, response.clone())
  return response
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  // On ne touche qu'aux requêtes GET du site lui-même (pas YouTube, pas l'audio en streaming)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  if (request.headers.has('range') || url.pathname.endsWith('.mp3')) return

  if (request.mode === 'navigate') {
    // Toutes les pages (?article=…) partagent la même coquille HTML
    event.respondWith(networkFirst(request, '/'))
  } else if (url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirst(request))
  } else if (url.pathname.startsWith('/uploads/')) {
    event.respondWith(cacheFirst(request, MEDIA_CACHE))
  } else {
    event.respondWith(cacheFirst(request, SHELL_CACHE))
  }
})
