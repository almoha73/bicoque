const VIDEO_EXTENSIONS = ['.mp4', '.webm', '.mov', '.avi', '.mkv']

export function getMediaUrl(mediaPath) {
  return mediaPath.startsWith('uploads/') ? `/${mediaPath}` : `/uploads/${mediaPath}`
}

export function isVideo(path) {
  return VIDEO_EXTENSIONS.some((ext) => path.toLowerCase().endsWith(ext))
}

export function isYouTube(path) {
  return path.startsWith('youtube:')
}

export function getYouTubeId(path) {
  return path.replace('youtube:', '')
}

export function isAnyVideo(path) {
  return isVideo(path) || isYouTube(path)
}

// Vignette légère (600 px max) générée par optimize_images.py dans uploads/thumbs/
export function getThumbUrl(mediaPath) {
  const rel = mediaPath.replace(/^uploads\//, '')
  if (!rel.toLowerCase().endsWith('.webp')) return getMediaUrl(mediaPath)
  return `/uploads/thumbs/${rel}`
}

// Si une vignette manque, on retombe sur l'image d'origine (une seule fois)
export function fallbackToFull(mediaPath) {
  return (e) => {
    const img = e.currentTarget
    if (img.dataset.fallback) return
    img.dataset.fallback = '1'
    img.src = getMediaUrl(mediaPath)
  }
}
