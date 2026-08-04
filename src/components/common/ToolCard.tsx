import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { FaStar } from 'react-icons/fa'
import type { ToolDefinition } from '../../types'

export function ToolCard({ tool, favorite, onToggleFavorite }: { tool: ToolDefinition; favorite: boolean; onToggleFavorite: () => void }) {
  return (
    <motion.div whileHover={{ y: -5 }} className="glass-card rounded-3xl p-5">
      <div className="flex items-start justify-between gap-3">
        <Link to={`/tools/${tool.key}`} className="block space-y-3">
          <div className="text-3xl">{tool.icon}</div>
          <div>
            <h3 className="text-lg font-semibold text-white">{tool.title}</h3>
            <p className="mt-1 text-sm text-slate-300">{tool.description}</p>
          </div>
        </Link>
        <button
          aria-label={favorite ? `Remove ${tool.title} from favorites` : `Add ${tool.title} to favorites`}
          onClick={onToggleFavorite}
          className={`rounded-full p-2 ${favorite ? 'bg-amber-300 text-slate-950' : 'bg-white/5 text-slate-300'}`}
        >
          <FaStar />
        </button>
      </div>
    </motion.div>
  )
}
