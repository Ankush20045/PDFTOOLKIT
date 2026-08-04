import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { TOOL_DEFINITIONS } from '../data/tools'
import { ToolCard } from '../components/common/ToolCard'
import { DropzoneCard } from '../components/common/DropzoneCard'
import { useLocalStorage } from '../hooks/useLocalStorage'

export function HomePage() {
  const [query, setQuery] = useState('')
  const [favorites, setFavorites] = useLocalStorage<string[]>('pdf-toolkit-favorites', [])
  const [recentFiles, setRecentFiles] = useLocalStorage<string[]>('pdf-toolkit-recent', [])

  const filteredTools = useMemo(() => {
    return TOOL_DEFINITIONS.filter((tool) => {
      const text = `${tool.title} ${tool.description}`.toLowerCase()
      return text.includes(query.toLowerCase())
    })
  }, [query])

  const toggleFavorite = (toolKey: string) => {
    setFavorites((current) =>
      current.includes(toolKey) ? current.filter((item) => item !== toolKey) : [...current, toolKey],
    )
  }

  return (
    <main className="space-y-10 pb-8">
      <section className="glass-card grid gap-8 overflow-hidden rounded-[32px] px-6 py-8 md:px-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <div className="space-y-5">
          <span className="inline-flex rounded-full border border-cyan-300/25 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-cyan-200">
            Local-first PDF workflow
          </span>
          <div className="space-y-3">
            <h1 className="text-4xl font-semibold leading-tight md:text-5xl">Powerful PDF Toolkit</h1>
            <p className="max-w-2xl text-base text-slate-300 md:text-lg">
              Merge, Split, Compress, Rotate and Convert PDFs directly inside your browser.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href="#tools" className="rounded-full bg-cyan-300 px-4 py-2 font-semibold text-slate-950">Explore tools</a>
            <span className="rounded-full border border-white/10 px-4 py-2 text-sm text-slate-200">Your files never leave your device.</span>
          </div>
        </div>
        <DropzoneCard
          label="Drag & drop PDFs or images"
          accept={{ 'application/pdf': ['.pdf'], 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] }}
          multiple
          onFilesAccepted={(incoming) => setRecentFiles(incoming.map((file) => file.name))}
        />
      </section>

      <section className="glass-card rounded-[28px] p-5">
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-semibold">Search tools</h2>
            <p className="text-sm text-slate-300">Find a browser-side utility in seconds.</p>
          </div>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Type to find a tool"
            className="w-full max-w-md rounded-full border border-white/10 bg-slate-950/40 px-4 py-2 text-sm text-slate-100 md:w-80"
          />
        </div>
        <div className="flex flex-wrap gap-2 text-xs text-slate-300">
          <span className="rounded-full bg-white/5 px-3 py-1">Favorites: {favorites.length}</span>
          <span className="rounded-full bg-white/5 px-3 py-1">Recent: {recentFiles.length}</span>
        </div>
      </section>

      <section id="tools" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">All tools</h2>
          <span className="text-sm text-slate-400">{TOOL_DEFINITIONS.length} browser-powered utilities</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredTools.map((tool, index) => (
            <motion.div key={tool.key} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.02 }}>
              <ToolCard
                tool={tool}
                favorite={favorites.includes(tool.key)}
                onToggleFavorite={() => toggleFavorite(tool.key)}
              />
            </motion.div>
          ))}
        </div>
      </section>
    </main>
  )
}
