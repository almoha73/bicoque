import ArticleCard from './ArticleCard'
import { scrollLinkProps } from '../utils/journal'

// Regroupe les articles par année, puis par rubrique (plus récent en premier)
function groupArticles(articles, categories) {
  const byYear = {}
  for (const article of articles) {
    const year = new Date(article.date).getFullYear()
    const info = categories.find((c) => c.id === article.type)
    if (!info) continue
    byYear[year] ??= {}
    byYear[year][info.id] ??= { ...info, articles: [] }
    byYear[year][info.id].articles.push(article)
  }

  return Object.keys(byYear)
    .sort((a, b) => b - a)
    .map((year) => {
      const yearCategories = Object.values(byYear[year])
        .sort((a, b) => (b.order || 0) - (a.order || 0))
        .map((cat) => ({
          ...cat,
          articles: [...cat.articles].sort((a, b) => new Date(b.date) - new Date(a.date)),
        }))
      return {
        year,
        categories: yearCategories,
        total: yearCategories.reduce((sum, c) => sum + c.articles.length, 0),
      }
    })
}

function ArticleList({ articles, categories, onRead, search }) {
  const years = groupArticles(articles, categories)

  return (
    <section id="journal" className="scroll-mt-20" aria-labelledby="journal-title">
      <div className="text-center mb-10">
        <h2 id="journal-title" className="font-hand text-5xl md:text-6xl text-ink mb-6">
          Le journal
        </h2>
        {search}
      </div>

      {/* Onglets d'année, comme des intercalaires de classeur */}
      <nav aria-label="Années" className="flex justify-center gap-2 sm:gap-3 mb-14 border-b-2 border-ink/15">
        {years.map(({ year, total }, i) => (
          <a
            key={year}
            {...scrollLinkProps(`year-${year}`)}
            className={`relative -mb-[2px] px-5 sm:px-7 pt-2 pb-1.5 rounded-t-lg border-2 border-b-0 border-ink/15 font-hand text-3xl leading-none transition-all hover:-translate-y-1 focus-ring ${
              ['bg-ochre-light', 'bg-moss-light', 'bg-[#f0d2c2]'][i % 3]
            }`}
          >
            {year}
            <span className="block text-base text-ink-soft">{total} pages</span>
          </a>
        ))}
      </nav>

      <div className="space-y-24">
        {years.map(({ year, categories: yearCategories }) => (
          <div key={year} id={`year-${year}`} className="scroll-mt-20">
            <h3 className="flex items-center gap-4 mb-12">
              <span className="font-hand text-7xl md:text-8xl leading-none text-rust">{year}</span>
              <span className="flex-1 border-t-2 border-dashed border-rust/40" aria-hidden="true" />
            </h3>

            {/* Frise de l'année : un fil en pointillés, les souvenirs alternent de part et d'autre.
                Sur grand écran, chaque entrée remonte un peu pour s'emboîter avec la précédente. */}
            <ol className="relative">
              <span
                className="absolute top-0 bottom-0 left-3 md:left-1/2 border-l-2 border-dashed border-ink/25"
                aria-hidden="true"
              />
              {yearCategories
                .flatMap((category) =>
                  category.articles.map((article, i) => ({ article, category: i === 0 ? category : null }))
                )
                .map(({ article, category }, index) => {
                  const right = index % 2 === 1
                  return (
                    <li
                      key={article.id}
                      className={`relative pl-10 pb-16 last:pb-2 md:w-1/2 md:pl-0 ${index > 0 ? 'md:-mt-40' : ''} ${
                        right ? 'md:ml-auto md:pl-14' : 'md:mr-auto md:pr-14'
                      }`}
                    >
                      <span
                        className={`absolute top-3 left-3 -translate-x-1/2 w-4 h-4 rounded-full bg-rust ring-4 ring-paper ${
                          right ? 'md:left-0' : 'md:left-auto md:right-0 md:translate-x-1/2'
                        }`}
                        aria-hidden="true"
                      />
                      {category && (
                        <h4 className={`mb-6 ${right ? '' : 'md:text-right'}`}>
                          <span className="font-hand text-3xl md:text-4xl text-ink marker-underline">{category.name}</span>
                        </h4>
                      )}
                      <div className="animate-fade-in-up">
                        <ArticleCard article={article} onRead={onRead} />
                      </div>
                    </li>
                  )
                })}
            </ol>
          </div>
        ))}
      </div>
    </section>
  )
}

export default ArticleList
