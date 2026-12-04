// Mise en forme légère du texte des articles (sous-ensemble de Markdown) :
//   ### Titre      -> intertitre manuscrit
//   - élément / • élément -> liste
//   **gras**       -> gras
// Tout est rendu en éléments React : aucun HTML n'est injecté.

function inline(text, keyPrefix) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
      <strong key={`${keyPrefix}-${i}`} className="font-semibold text-ink">{part.slice(2, -2)}</strong>
    ) : (
      part
    )
  )
}

export function renderRichText(content) {
  const blocks = []
  let paragraph = []
  let list = []

  const flushParagraph = () => {
    if (paragraph.length) blocks.push({ type: 'p', text: paragraph.join(' ') })
    paragraph = []
  }
  const flushList = () => {
    if (list.length) blocks.push({ type: 'ul', items: list })
    list = []
  }

  for (const raw of content.split('\n')) {
    const line = raw.trim()
    const heading = line.match(/^#{1,6}\s+(.*)$/)
    const item = line.match(/^(?:[-*•]|\d+\.)\s+(.*)$/)
    if (!line) {
      flushParagraph()
      flushList()
    } else if (heading) {
      flushParagraph()
      flushList()
      blocks.push({ type: 'h', text: heading[1] })
    } else if (item) {
      flushParagraph()
      list.push(item[1])
    } else {
      flushList()
      paragraph.push(line)
    }
  }
  flushParagraph()
  flushList()

  let firstParagraph = true
  return blocks.map((block, i) => {
    if (block.type === 'h') {
      return (
        <h2 key={i} className="font-hand text-4xl leading-none text-moss-dark pt-4">
          {inline(block.text, i)}
        </h2>
      )
    }
    if (block.type === 'ul') {
      return (
        <ul key={i} className="space-y-1 pl-1">
          {block.items.map((it, j) => (
            <li key={j} className="flex gap-3">
              <span className="text-rust font-hand text-2xl leading-8 shrink-0" aria-hidden="true">~</span>
              <span>{inline(it, `${i}-${j}`)}</span>
            </li>
          ))}
        </ul>
      )
    }
    const dropCap = firstParagraph
    firstParagraph = false
    return (
      <p
        key={i}
        className={
          dropCap
            ? 'first-letter:font-hand first-letter:text-7xl first-letter:leading-[.8] first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:text-rust'
            : undefined
        }
      >
        {inline(block.text, i)}
      </p>
    )
  })
}

// Version texte brut, pour les extraits et la recherche
export function plainText(content) {
  return content
    .replace(/^\s*#{1,6}\s+/gm, '')
    .replace(/^\s*(?:[-*•]|\d+\.)\s+/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
}
