import type { ReactNode } from 'react'

export function ToolLayout({ children }: { children: ReactNode }) {
  return <div className="py-4">{children}</div>
}
