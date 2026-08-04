import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { FaGithub } from 'react-icons/fa'
import { MdDarkMode, MdLightMode } from 'react-icons/md'
import { useTheme } from '../../hooks/useTheme'

export function GlobalShell({ children }: { children: ReactNode }) {
  const { theme, setTheme } = useTheme()

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(108,140,255,0.18),transparent_18%),radial-gradient(circle_at_top_right,rgba(115,218,255,0.18),transparent_20%),linear-gradient(135deg,#081120,#121b31_68%,#0b1526)] text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <header className="glass-card sticky top-4 z-20 mb-6 flex items-center justify-between rounded-full px-4 py-3">
          <div className="flex items-center gap-3">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-cyan-200">Developer</div>
              <div className="text-2xl font-black tracking-tight text-white">ANKUSH</div>
            </div>
            <Link to="/" className="text-lg font-semibold tracking-tight text-slate-200">PDF Toolkit</Link>
          </div>
          <nav className="hidden items-center gap-3 md:flex">
            <Link to="/" className="rounded-full px-3 py-1 text-sm text-slate-300 hover:bg-white/8">Home</Link>
            <a href="https://github.com" className="rounded-full px-3 py-1 text-sm text-slate-300 hover:bg-white/8 flex items-center gap-2"><FaGithub /> GitHub</a>
          </nav>
          <button
            className="rounded-full border border-white/10 bg-white/5 p-2 text-lg"
            aria-label="Toggle dark mode"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? <MdLightMode /> : <MdDarkMode />}
          </button>
        </header>
        {children}
      </div>
    </div>
  )
}
