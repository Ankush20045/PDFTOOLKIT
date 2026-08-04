import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { HomePage } from './pages/HomePage'
import { ToolLayout } from './components/layout/ToolLayout'
import { GlobalShell } from './components/layout/GlobalShell'

const ToolPage = lazy(() => import('./pages/ToolPage').then((module) => ({ default: module.ToolPage })))

export default function App() {
  return (
    <GlobalShell>
      <AnimatePresence mode="wait">
        <Suspense fallback={<div className="min-h-screen grid place-items-center text-slate-300">Loading toolkit...</div>}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/tools/:toolKey" element={<ToolLayout><ToolPage /></ToolLayout>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </AnimatePresence>
    </GlobalShell>
  )
}
