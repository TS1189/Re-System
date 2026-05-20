import { MOCK_SUBMISSIONS } from '@/lib/mock-data'
import type { Submission, SubmissionStatus } from '@/types/database'
import { StatusBadge } from '@/components/ui/Badge'
import { fmt$M, fmtPct, daysSince } from '@/lib/format'
import Link from 'next/link'

const COLUMNS: { status: SubmissionStatus; label: string; color: string }[] = [
  { status: 'received', label: 'Received', color: 'border-slate-400' },
  { status: 'under_review', label: 'Under Review', color: 'border-blue-400' },
  { status: 'info_requested', label: 'Info Requested', color: 'border-amber-400' },
  { status: 'quoted', label: 'Quoted', color: 'border-violet-400' },
  { status: 'bound', label: 'Bound', color: 'border-emerald-400' },
  { status: 'declined', label: 'Declined', color: 'border-red-400' },
  { status: 'ntu', label: 'NTU', color: 'border-slate-300' },
]

function SubmissionCard({ sub }: { sub: Submission }) {
  const days = daysSince(sub.updated_at)
  const cedentName = sub.program?.cedent?.company_name ?? '—'
  const treatyLabel = sub.treaty_type === 'xol'
    ? 'XOL'
    : sub.treaty_type === 'aggregate_xol'
    ? 'Agg XOL'
    : 'Quota Share'

  return (
    <Link href={`/submissions/${sub.id}`}>
      <div className="bg-white rounded-lg border border-slate-200 p-3.5 shadow-sm hover:shadow-md hover:border-blue-300 transition-all cursor-pointer">
        <div className="font-semibold text-slate-800 text-sm leading-snug mb-1">
          {cedentName}
        </div>
        <div className="text-xs text-slate-500 mb-2.5 truncate">
          {sub.program?.program_name}
        </div>

        <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-xs">
          <span className="text-slate-400">Type</span>
          <span className="text-slate-700 font-medium">{treatyLabel}</span>

          <span className="text-slate-400">Quoted</span>
          <span className="text-slate-700 font-medium">{fmt$M(sub.quoted_premium)}</span>

          <span className="text-slate-400">ROL</span>
          <span className="text-slate-700 font-medium">{fmtPct(sub.quoted_rate_on_line)}</span>

          <span className="text-slate-400">UW</span>
          <span className="text-slate-700 font-medium truncate">{sub.underwriter_assigned ?? '—'}</span>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <span className={`text-xs ${days > 14 ? 'text-red-500 font-semibold' : 'text-slate-400'}`}>
            {days}d in status
          </span>
          {sub.target_bind_date && (
            <span className="text-xs text-slate-400">
              Bind {new Date(sub.target_bind_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}

export default function PipelinePage() {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-8 py-6 border-b border-slate-200 bg-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Submission Pipeline</h1>
            <p className="text-sm text-slate-500 mt-0.5">Property · 2025 Treaty Year</p>
          </div>
          <Link
            href="/submissions/new"
            className="bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            + New Submission
          </Link>
        </div>
      </div>

      {/* Kanban board */}
      <div className="flex-1 overflow-x-auto px-6 py-6">
        <div className="flex gap-4 h-full min-w-max">
          {COLUMNS.map(col => {
            const cards = MOCK_SUBMISSIONS.filter(s => s.status === col.status)
            return (
              <div key={col.status} className="w-64 flex flex-col">
                {/* Column header */}
                <div className={`flex items-center justify-between px-3 py-2.5 rounded-t-lg border-t-2 ${col.color} bg-slate-50 border-x border-slate-200`}>
                  <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    {col.label}
                  </span>
                  <span className="bg-slate-200 text-slate-600 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {cards.length}
                  </span>
                </div>

                {/* Cards */}
                <div className="flex-1 bg-slate-50 border-x border-b border-slate-200 rounded-b-lg p-2 space-y-2 min-h-32">
                  {cards.length === 0 ? (
                    <div className="text-xs text-slate-300 text-center pt-6">Empty</div>
                  ) : (
                    cards.map(sub => <SubmissionCard key={sub.id} sub={sub} />)
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
