import { MOCK_CEDENTS, MOCK_PROGRAMS, MOCK_SUBMISSIONS, MOCK_BROKERS } from '@/lib/mock-data'
import { StatusBadge, ProgramStatusBadge } from '@/components/ui/Badge'
import { fmt$M, fmtPct, fmtDate } from '@/lib/format'
import { notFound } from 'next/navigation'
import Link from 'next/link'

export default async function CedentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const cedent = MOCK_CEDENTS.find(c => c.id === id)
  if (!cedent) notFound()

  const programs = MOCK_PROGRAMS.filter(p => p.cedent_id === id)
  const submissions = MOCK_SUBMISSIONS.filter(s =>
    programs.some(p => p.id === s.program_id)
  )
  const broker = MOCK_BROKERS.find(b => b.id === cedent.primary_broker_id)

  const mockNotes = [
    { id: 1, author: 'Amanda Torres', date: '2025-04-15', text: 'Spoke with James at Aon. Program is competitive renewal. They are shopping to 3 reinsurers.' },
    { id: 2, author: 'Derek Moss', date: '2025-03-20', text: 'Reviewed cat model output. RMS shows favorable shift in 250yr PML vs prior year. OK to quote at expiring ROL.' },
    { id: 3, author: 'Amanda Torres', date: '2025-01-10', text: 'Account onboarded. Long-standing cedent with Aon. Historically profitable relationship.' },
  ]

  return (
    <div>
      {/* Header */}
      <div className="px-8 py-6 border-b border-slate-200 bg-white">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Link href="/crm" className="text-sm text-slate-400 hover:text-blue-600">Accounts</Link>
              <span className="text-slate-300">/</span>
              <span className="text-sm text-slate-600">{cedent.company_name}</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900">{cedent.company_name}</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              {cedent.domicile_state} · {cedent.surplus_lines ? 'Surplus Lines' : 'Admitted'} ·
              AM Best <strong>{cedent.am_best_rating ?? 'NR'}</strong> ({cedent.am_best_outlook ?? '—'})
            </p>
          </div>
          <Link
            href="/submissions/new"
            className="bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            + New Submission
          </Link>
        </div>
      </div>

      <div className="px-8 py-6 space-y-8">
        {/* Key stats */}
        <div className="grid grid-cols-4 gap-4">
          {[
            { label: 'Programs', value: programs.length },
            { label: 'Active Submissions', value: submissions.filter(s => !['bound','declined','ntu'].includes(s.status)).length },
            { label: 'Bound Business', value: submissions.filter(s => s.status === 'bound').length },
            { label: 'Primary Broker', value: broker?.firm_name ?? '—' },
          ].map(stat => (
            <div key={stat.label} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">{stat.label}</div>
              <div className="text-2xl font-bold text-slate-900">{stat.value}</div>
            </div>
          ))}
        </div>

        {/* Programs */}
        <div>
          <h2 className="text-base font-bold text-slate-900 mb-3">Programs</h2>
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Program</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">LOB</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Period</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Renewal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {programs.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-800">{p.program_name}</td>
                    <td className="px-4 py-3 text-slate-600 capitalize">{p.line_of_business}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {fmtDate(p.effective_date)} → {fmtDate(p.expiration_date)}
                    </td>
                    <td className="px-4 py-3"><ProgramStatusBadge status={p.status} /></td>
                    <td className="px-4 py-3 text-slate-600">{p.renewal_flag ? 'Yes' : 'No'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Submissions */}
        <div>
          <h2 className="text-base font-bold text-slate-900 mb-3">Submissions</h2>
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Program</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Treaty</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Quoted Premium</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">ROL</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Underwriter</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {submissions.map(s => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <Link href={`/submissions/${s.id}`} className="text-blue-600 hover:text-blue-700 font-medium">
                        {s.program?.program_name ?? '—'}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-600 uppercase text-xs font-medium">
                      {s.treaty_type === 'quota_share' ? 'QS' : s.treaty_type === 'aggregate_xol' ? 'Agg XOL' : 'XOL'}
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                    <td className="px-4 py-3 text-right font-medium text-slate-800">{fmt$M(s.quoted_premium)}</td>
                    <td className="px-4 py-3 text-right text-slate-600">{fmtPct(s.quoted_rate_on_line)}</td>
                    <td className="px-4 py-3 text-slate-600">{s.underwriter_assigned ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Notes */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-900">Notes</h2>
            <button className="text-sm text-blue-600 font-medium hover:text-blue-700">+ Add Note</button>
          </div>
          <div className="space-y-3">
            {mockNotes.map(note => (
              <div key={note.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-slate-800">{note.author}</span>
                  <span className="text-xs text-slate-400">{fmtDate(note.date)}</span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{note.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
