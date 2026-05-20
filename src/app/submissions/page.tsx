import { MOCK_SUBMISSIONS } from '@/lib/mock-data'
import { StatusBadge } from '@/components/ui/Badge'
import { fmt$M, fmtPct, fmtDate } from '@/lib/format'
import Link from 'next/link'

export default function SubmissionsPage() {
  return (
    <div>
      {/* Header */}
      <div className="px-8 py-6 border-b border-slate-200 bg-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Submissions</h1>
            <p className="text-sm text-slate-500 mt-0.5">{MOCK_SUBMISSIONS.length} total submissions</p>
          </div>
          <Link
            href="/submissions/new"
            className="bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            + New Submission
          </Link>
        </div>
      </div>

      {/* Table */}
      <div className="px-8 py-6">
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Cedent</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Program</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Type</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Quoted Premium</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">ROL</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Underwriter</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Submission Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {MOCK_SUBMISSIONS.map(sub => (
                <tr key={sub.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <Link href={`/submissions/${sub.id}`} className="font-medium text-slate-800 hover:text-blue-600">
                      {sub.program?.cedent?.company_name ?? '—'}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-600 max-w-xs truncate">
                    {sub.program?.program_name ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {sub.treaty_type === 'xol' ? 'XOL' : sub.treaty_type === 'aggregate_xol' ? 'Agg XOL' : 'QS'}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={sub.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-slate-800">
                    {fmt$M(sub.quoted_premium)}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-600">
                    {fmtPct(sub.quoted_rate_on_line)}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {sub.underwriter_assigned ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {fmtDate(sub.submission_date)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
