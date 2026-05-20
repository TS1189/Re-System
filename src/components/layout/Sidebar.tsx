'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const nav = [
  { label: 'Pipeline', href: '/pipeline', icon: '⬡' },
  { label: 'Submissions', href: '/submissions', icon: '📋' },
  { label: 'Accounts', href: '/crm', icon: '🏢' },
  { label: 'Claims', href: '/claims', icon: '⚠' },
  { label: 'Reporting', href: '/reporting', icon: '📊' },
  { label: 'Notes', href: '/notes', icon: '📝' },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-60 shrink-0 bg-slate-900 text-slate-100 flex flex-col min-h-screen">
      <div className="px-6 py-5 border-b border-slate-700">
        <div className="text-xs font-semibold tracking-widest text-slate-400 uppercase mb-1">
          ReSystem
        </div>
        <div className="text-lg font-bold text-white leading-tight">
          Reinsurance<br />Underwriting
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {nav.map(({ label, href, icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span className="text-base">{icon}</span>
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="px-6 py-4 border-t border-slate-700">
        <div className="text-xs text-slate-500">Property · Season 2025</div>
      </div>
    </aside>
  )
}
