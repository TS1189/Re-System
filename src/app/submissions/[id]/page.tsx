import { MOCK_SUBMISSIONS } from '@/lib/mock-data'
import { StatusBadge } from '@/components/ui/Badge'
import { fmt$M, fmtPct, fmtDate, titleCase } from '@/lib/format'
import { notFound } from 'next/navigation'
import Link from 'next/link'

function DetailCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
      <div className="px-5 py-3.5 border-b border-slate-100">
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</h3>
      </div>
      <div className="px-5 py-4">{children}</div>
    </div>
  )
}

function Row({ label, value, highlight }: { label: string; value: string | React.ReactNode; highlight?: boolean }) {
  return (
    <div className="flex justify-between items-baseline py-1.5 border-b border-slate-50 last:border-0">
      <span className="text-sm text-slate-500 shrink-0 mr-4">{label}</span>
      <span className={`text-sm text-right font-medium ${highlight ? 'text-blue-700' : 'text-slate-800'}`}>
        {value}
      </span>
    </div>
  )
}

export default async function SubmissionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const sub = MOCK_SUBMISSIONS.find(s => s.id === id)
  if (!sub) notFound()

  const cedent = sub.program?.cedent
  const treatyLabel = sub.treaty_type === 'xol' ? 'XOL' : sub.treaty_type === 'aggregate_xol' ? 'Aggregate XOL' : 'Quota Share'

  return (
    <div>
      {/* Header */}
      <div className="px-8 py-6 border-b border-slate-200 bg-white">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1 text-sm">
              <Link href="/submissions" className="text-slate-400 hover:text-blue-600">Submissions</Link>
              <span className="text-slate-300">/</span>
              <span className="text-slate-600">{cedent?.company_name}</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900">{sub.program?.program_name}</h1>
            <div className="flex items-center gap-3 mt-1.5">
              <StatusBadge status={sub.status} />
              <span className="text-sm text-slate-500">{treatyLabel} · {titleCase(sub.basis)}</span>
              {sub.underwriter_assigned && (
                <span className="text-sm text-slate-500">UW: <strong className="text-slate-700">{sub.underwriter_assigned}</strong></span>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 text-sm font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors">
              Edit
            </button>
            <button className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Update Status
            </button>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="px-8 py-6">
        <div className="grid grid-cols-3 gap-5">
          {/* Left column */}
          <div className="col-span-2 space-y-5">
            {/* Layer Structure */}
            <DetailCard title="Layer Structure">
              <div className="grid grid-cols-2 gap-x-8">
                <div>
                  <Row label="Treaty Type" value={treatyLabel} />
                  <Row label="Basis" value={titleCase(sub.basis)} />
                  <Row label="Policy Period"
                    value={`${fmtDate(sub.policy_period_start)} → ${fmtDate(sub.policy_period_end)}`} />
                </div>
                <div>
                  {sub.treaty_type !== 'quota_share' ? (
                    <>
                      <Row label="Attachment Point" value={fmt$M(sub.attachment_point)} />
                      <Row label="Limit" value={fmt$M(sub.limit)} />
                      <Row label="Reinstatements" value={`${sub.num_reinstatements ?? '—'} × ${sub.reinstatement_cost_pct != null ? sub.reinstatement_cost_pct * 100 + '%' : '—'}`} />
                    </>
                  ) : (
                    <>
                      <Row label="Cession %" value={fmtPct(sub.cession_pct)} />
                      <Row label="Per-Occ Limit" value={fmt$M(sub.limit)} />
                    </>
                  )}
                </div>
              </div>
            </DetailCard>

            {/* Exposure */}
            <DetailCard title="Exposure & Cat Data">
              <div className="grid grid-cols-2 gap-x-8">
                <div>
                  <Row label="Subject Premium" value={fmt$M(sub.subject_premium)} />
                  <Row label="Total TIV" value={fmt$M(sub.tiv_total)} />
                  <Row label="Perils" value={sub.dominant_perils.map(p => titleCase(p)).join(', ') || '—'} />
                  <Row label="Cat Model" value={`${sub.cat_model_used?.toUpperCase() ?? '—'} ${sub.cat_model_version ?? ''}`} />
                </div>
                <div>
                  <Row label="100yr PML" value={fmt$M(sub.pml_100yr)} />
                  <Row label="250yr PML" value={fmt$M(sub.pml_250yr)} />
                  <Row label="500yr PML" value={fmt$M(sub.pml_500yr)} />
                </div>
              </div>
            </DetailCard>

            {/* Pricing */}
            <DetailCard title="Pricing">
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: 'Expiring ROL', value: fmtPct(sub.expiring_rate_on_line) },
                  { label: 'Expiring Premium', value: fmt$M(sub.expiring_premium) },
                  { label: 'Expiring LR', value: fmtPct(sub.expiring_loss_ratio) },
                  { label: 'Indicated ROL', value: fmtPct(sub.indicated_rate_on_line) },
                  { label: 'Quoted ROL', value: fmtPct(sub.quoted_rate_on_line), highlight: true },
                  { label: 'Quoted Premium', value: fmt$M(sub.quoted_premium), highlight: true },
                ].map(item => (
                  <div key={item.label} className={`rounded-lg p-3.5 ${item.highlight ? 'bg-blue-50 border border-blue-100' : 'bg-slate-50 border border-slate-100'}`}>
                    <div className="text-xs text-slate-500 mb-1">{item.label}</div>
                    <div className={`text-lg font-bold ${item.highlight ? 'text-blue-700' : 'text-slate-800'}`}>
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>
            </DetailCard>

            {/* Loss History */}
            {sub.loss_history && sub.loss_history.length > 0 && (
              <DetailCard title="Loss History">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="text-left py-2 text-xs font-semibold text-slate-400 uppercase">Year</th>
                      <th className="text-right py-2 text-xs font-semibold text-slate-400 uppercase">Subject Premium</th>
                      <th className="text-right py-2 text-xs font-semibold text-slate-400 uppercase">Losses</th>
                      <th className="text-right py-2 text-xs font-semibold text-slate-400 uppercase">Loss Ratio</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {sub.loss_history.map(row => (
                      <tr key={row.year}>
                        <td className="py-2 font-medium text-slate-700">{row.year}</td>
                        <td className="py-2 text-right text-slate-600">{fmt$M(row.premium)}</td>
                        <td className="py-2 text-right text-slate-600">{fmt$M(row.losses)}</td>
                        <td className="py-2 text-right">
                          <span className={`font-semibold ${row.loss_ratio > 0.75 ? 'text-red-600' : row.loss_ratio > 0.5 ? 'text-amber-600' : 'text-emerald-600'}`}>
                            {(row.loss_ratio * 100).toFixed(1)}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-slate-200">
                      <td className="py-2 font-semibold text-slate-700">Avg</td>
                      <td className="py-2 text-right font-semibold text-slate-700">
                        {fmt$M(sub.loss_history.reduce((s, r) => s + r.premium, 0) / sub.loss_history.length)}
                      </td>
                      <td className="py-2 text-right font-semibold text-slate-700">
                        {fmt$M(sub.loss_history.reduce((s, r) => s + r.losses, 0) / sub.loss_history.length)}
                      </td>
                      <td className="py-2 text-right font-semibold text-slate-700">
                        {(() => {
                          const totalP = sub.loss_history!.reduce((s, r) => s + r.premium, 0)
                          const totalL = sub.loss_history!.reduce((s, r) => s + r.losses, 0)
                          return totalP > 0 ? `${((totalL / totalP) * 100).toFixed(1)}%` : '—'
                        })()}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </DetailCard>
            )}
          </div>

          {/* Right column */}
          <div className="space-y-5">
            <DetailCard title="Account">
              <div className="space-y-0">
                <Row label="Cedent" value={
                  <Link href={`/crm/${cedent?.id}`} className="text-blue-600 hover:text-blue-700">
                    {cedent?.company_name ?? '—'}
                  </Link>
                } />
                <Row label="Domicile" value={cedent?.domicile_state ?? '—'} />
                <Row label="AM Best" value={`${cedent?.am_best_rating ?? '—'} (${cedent?.am_best_outlook ?? '—'})`} />
                <Row label="Surplus Lines" value={cedent?.surplus_lines ? 'Yes' : 'No'} />
              </div>
            </DetailCard>

            <DetailCard title="Broker">
              <div className="space-y-0">
                <Row label="Name" value={sub.received_from_broker?.name ?? '—'} />
                <Row label="Firm" value={sub.received_from_broker?.firm_name ?? '—'} />
                <Row label="Email" value={sub.received_from_broker?.email ?? '—'} />
                <Row label="Type" value={titleCase(sub.received_from_broker?.broker_type ?? '—')} />
              </div>
            </DetailCard>

            <DetailCard title="Workflow">
              <div className="space-y-0">
                <Row label="Status" value={<StatusBadge status={sub.status} />} />
                <Row label="Underwriter" value={sub.underwriter_assigned ?? 'Unassigned'} highlight />
                <Row label="Submitted" value={fmtDate(sub.submission_date)} />
                <Row label="Target Bind" value={fmtDate(sub.target_bind_date)} />
                <Row label="Last Updated" value={fmtDate(sub.updated_at)} />
              </div>
            </DetailCard>

            {sub.internal_notes && (
              <DetailCard title="Internal Notes">
                <p className="text-sm text-slate-700 leading-relaxed">{sub.internal_notes}</p>
              </DetailCard>
            )}

            {sub.tiv_by_state && Object.keys(sub.tiv_by_state).length > 0 && (
              <DetailCard title="TIV by State">
                {Object.entries(sub.tiv_by_state)
                  .sort((a, b) => b[1] - a[1])
                  .map(([state, tiv]) => (
                    <div key={state} className="flex justify-between items-center py-1.5 border-b border-slate-50 last:border-0">
                      <span className="text-sm font-semibold text-slate-600">{state}</span>
                      <span className="text-sm text-slate-800">{fmt$M(tiv)}</span>
                    </div>
                  ))}
              </DetailCard>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
