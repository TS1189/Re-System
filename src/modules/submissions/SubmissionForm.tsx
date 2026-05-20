'use client'

import { useState } from 'react'
import { MOCK_BROKERS, MOCK_CEDENTS } from '@/lib/mock-data'
import type { TreatyType, TreatyBasis, Peril, CatModel, LossYear } from '@/types/database'

const STEPS = [
  'Account & Broker',
  'Treaty Structure',
  'Exposure & Cat',
  'Loss History',
  'Pricing & Terms',
  'Review & Submit',
]

const PERILS: { value: Peril; label: string }[] = [
  { value: 'wind', label: 'Wind / Hurricane' },
  { value: 'quake', label: 'Earthquake' },
  { value: 'flood', label: 'Flood' },
  { value: 'convective_storm', label: 'Convective Storm' },
  { value: 'wildfire', label: 'Wildfire' },
  { value: 'other', label: 'Other' },
]

const CAT_MODELS: { value: CatModel; label: string }[] = [
  { value: 'rms', label: 'RMS' },
  { value: 'air', label: 'AIR / Verisk' },
  { value: 'verisk', label: 'Verisk Touchstone' },
  { value: 'internal', label: 'Internal Model' },
  { value: 'none', label: 'None' },
]

const UNDERWRITERS = ['Amanda Torres', 'Derek Moss', 'Priya Nair', 'James Holloway']

interface FormData {
  // Step 1
  cedentId: string
  cedentName: string
  brokerId: string
  brokerName: string
  programName: string
  lineOfBusiness: string
  renewalFlag: boolean

  // Step 2
  treatyType: TreatyType | ''
  basis: TreatyBasis | ''
  policyStart: string
  policyEnd: string
  attachmentPoint: string
  limit: string
  cessionPct: string
  numReinstatements: string
  reinstatementCostPct: string

  // Step 3
  subjectPremium: string
  tivTotal: string
  dominantPerils: Peril[]
  catModelUsed: CatModel | ''
  catModelVersion: string
  pml100yr: string
  pml250yr: string
  pml500yr: string

  // Step 4
  lossHistory: LossYear[]

  // Step 5
  expiringPremium: string
  expiringROL: string
  expiringLossRatio: string
  indicatedROL: string
  quotedROL: string
  quotedPremium: string
  targetBindDate: string
  underwriterAssigned: string
  internalNotes: string
}

const EMPTY: FormData = {
  cedentId: '', cedentName: '', brokerId: '', brokerName: '',
  programName: '', lineOfBusiness: 'property', renewalFlag: false,
  treatyType: '', basis: '', policyStart: '', policyEnd: '',
  attachmentPoint: '', limit: '', cessionPct: '',
  numReinstatements: '', reinstatementCostPct: '',
  subjectPremium: '', tivTotal: '',
  dominantPerils: [], catModelUsed: '', catModelVersion: '',
  pml100yr: '', pml250yr: '', pml500yr: '',
  lossHistory: [],
  expiringPremium: '', expiringROL: '', expiringLossRatio: '',
  indicatedROL: '', quotedROL: '', quotedPremium: '',
  targetBindDate: '', underwriterAssigned: '', internalNotes: '',
}

function Field({ label, children, note }: { label: string; children: React.ReactNode; note?: string }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      {children}
      {note && <p className="mt-1 text-xs text-slate-400">{note}</p>}
    </div>
  )
}

const inputCls = 'w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'
const selectCls = inputCls

export default function SubmissionForm() {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState<FormData>(EMPTY)
  const [submitted, setSubmitted] = useState(false)

  const set = (field: keyof FormData, value: unknown) =>
    setForm(f => ({ ...f, [field]: value }))

  const togglePeril = (p: Peril) =>
    set('dominantPerils', form.dominantPerils.includes(p)
      ? form.dominantPerils.filter(x => x !== p)
      : [...form.dominantPerils, p])

  const addLossYear = () =>
    set('lossHistory', [...form.lossHistory, { year: new Date().getFullYear() - form.lossHistory.length - 1, premium: 0, losses: 0, loss_ratio: 0 }])

  const updateLossRow = (i: number, field: keyof LossYear, val: string) => {
    const rows = form.lossHistory.map((r, idx) => {
      if (idx !== i) return r
      const updated = { ...r, [field]: field === 'year' ? parseInt(val) : parseFloat(val) || 0 }
      updated.loss_ratio = updated.premium > 0 ? updated.losses / updated.premium : 0
      return updated
    })
    set('lossHistory', rows)
  }

  const removeLossRow = (i: number) =>
    set('lossHistory', form.lossHistory.filter((_, idx) => idx !== i))

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-xl border border-slate-200 p-12 text-center shadow-sm">
        <div className="text-5xl mb-4">✓</div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Submission Received</h2>
        <p className="text-slate-500 mb-6">
          The submission for <strong>{form.cedentName || 'the cedent'}</strong> has been saved and entered into the pipeline.
        </p>
        <div className="flex gap-3 justify-center">
          <a href="/pipeline" className="bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700">
            View Pipeline
          </a>
          <button onClick={() => { setForm(EMPTY); setStep(0); setSubmitted(false) }}
            className="border border-slate-300 text-slate-700 px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-50">
            New Submission
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Step indicator */}
      <div className="flex items-center mb-8">
        {STEPS.map((label, i) => (
          <div key={i} className="flex items-center flex-1 last:flex-none">
            <button
              onClick={() => i < step && setStep(i)}
              className="flex flex-col items-center gap-1 group"
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                i === step ? 'bg-blue-600 text-white' :
                i < step ? 'bg-emerald-500 text-white' :
                'bg-slate-200 text-slate-500'
              }`}>
                {i < step ? '✓' : i + 1}
              </div>
              <span className={`text-xs hidden sm:block whitespace-nowrap ${i === step ? 'text-blue-600 font-semibold' : 'text-slate-400'}`}>
                {label}
              </span>
            </button>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-2 mt-[-12px] ${i < step ? 'bg-emerald-400' : 'bg-slate-200'}`} />
            )}
          </div>
        ))}
      </div>

      {/* Step panels */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8">
        <h2 className="text-lg font-bold text-slate-900 mb-6">{STEPS[step]}</h2>

        {/* ── Step 1: Account & Broker ── */}
        {step === 0 && (
          <div className="space-y-5">
            <Field label="Cedent">
              <select className={selectCls} value={form.cedentId}
                onChange={e => {
                  const c = MOCK_CEDENTS.find(x => x.id === e.target.value)
                  set('cedentId', e.target.value)
                  set('cedentName', c?.company_name ?? '')
                }}>
                <option value="">Select existing cedent…</option>
                {MOCK_CEDENTS.map(c => <option key={c.id} value={c.id}>{c.company_name}</option>)}
                <option value="__new__">+ Create new cedent</option>
              </select>
            </Field>

            {form.cedentId === '__new__' && (
              <Field label="Cedent Name">
                <input className={inputCls} placeholder="Company name" value={form.cedentName}
                  onChange={e => set('cedentName', e.target.value)} />
              </Field>
            )}

            <Field label="Broker">
              <select className={selectCls} value={form.brokerId}
                onChange={e => {
                  const b = MOCK_BROKERS.find(x => x.id === e.target.value)
                  set('brokerId', e.target.value)
                  set('brokerName', b ? `${b.name} – ${b.firm_name}` : '')
                }}>
                <option value="">Select broker…</option>
                {MOCK_BROKERS.map(b => <option key={b.id} value={b.id}>{b.name} — {b.firm_name}</option>)}
                <option value="__new__">+ Add new broker</option>
              </select>
            </Field>

            {form.brokerId === '__new__' && (
              <Field label="Broker Name & Firm">
                <input className={inputCls} placeholder="Name — Firm" value={form.brokerName}
                  onChange={e => set('brokerName', e.target.value)} />
              </Field>
            )}

            <div className="grid grid-cols-2 gap-4">
              <Field label="Program Name">
                <input className={inputCls} placeholder="e.g. Property Cat XOL 2025" value={form.programName}
                  onChange={e => set('programName', e.target.value)} />
              </Field>
              <Field label="Line of Business">
                <select className={selectCls} value={form.lineOfBusiness}
                  onChange={e => set('lineOfBusiness', e.target.value)}>
                  <option value="property">Property</option>
                  <option value="casualty">Casualty</option>
                  <option value="nsa">Non-Standard Auto</option>
                  <option value="mortgage">Mortgage</option>
                </select>
              </Field>
            </div>

            <Field label="">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-blue-600"
                  checked={form.renewalFlag} onChange={e => set('renewalFlag', e.target.checked)} />
                <span className="text-sm text-slate-700">This is a renewal of an existing program</span>
              </label>
            </Field>
          </div>
        )}

        {/* ── Step 2: Treaty Structure ── */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Treaty Type">
                <select className={selectCls} value={form.treatyType}
                  onChange={e => set('treatyType', e.target.value as TreatyType)}>
                  <option value="">Select…</option>
                  <option value="xol">Excess of Loss (XOL)</option>
                  <option value="aggregate_xol">Aggregate XOL</option>
                  <option value="quota_share">Quota Share</option>
                </select>
              </Field>
              <Field label="Basis">
                <select className={selectCls} value={form.basis}
                  onChange={e => set('basis', e.target.value as TreatyBasis)}>
                  <option value="">Select…</option>
                  <option value="occurrence">Occurrence</option>
                  <option value="aggregate">Aggregate</option>
                  <option value="risk_attaching">Risk Attaching</option>
                </select>
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Field label="Policy Period Start">
                <input type="date" className={inputCls} value={form.policyStart}
                  onChange={e => set('policyStart', e.target.value)} />
              </Field>
              <Field label="Policy Period End">
                <input type="date" className={inputCls} value={form.policyEnd}
                  onChange={e => set('policyEnd', e.target.value)} />
              </Field>
            </div>

            {(form.treatyType === 'xol' || form.treatyType === 'aggregate_xol') && (
              <>
                <div className="pt-2 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Layer Structure</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Attachment Point ($)" note="USD">
                    <input type="number" className={inputCls} placeholder="10,000,000" value={form.attachmentPoint}
                      onChange={e => set('attachmentPoint', e.target.value)} />
                  </Field>
                  <Field label="Limit ($)" note="USD">
                    <input type="number" className={inputCls} placeholder="40,000,000" value={form.limit}
                      onChange={e => set('limit', e.target.value)} />
                  </Field>
                  <Field label="Reinstatements">
                    <input type="number" className={inputCls} min="0" max="5" value={form.numReinstatements}
                      onChange={e => set('numReinstatements', e.target.value)} />
                  </Field>
                  <Field label="Reinstatement Cost (%)" note="As % of original premium (100% = pro-rata)">
                    <input type="number" className={inputCls} min="0" max="200" step="25" placeholder="100"
                      value={form.reinstatementCostPct} onChange={e => set('reinstatementCostPct', e.target.value)} />
                  </Field>
                </div>
              </>
            )}

            {form.treatyType === 'quota_share' && (
              <>
                <div className="pt-2 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Quota Share Terms</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Cession %" note="e.g. 30 for 30%">
                    <input type="number" className={inputCls} min="0" max="100" step="1" placeholder="30"
                      value={form.cessionPct} onChange={e => set('cessionPct', e.target.value)} />
                  </Field>
                  <Field label="Limit ($)" note="Per-occurrence / event limit">
                    <input type="number" className={inputCls} placeholder="50,000,000" value={form.limit}
                      onChange={e => set('limit', e.target.value)} />
                  </Field>
                </div>
              </>
            )}
          </div>
        )}

        {/* ── Step 3: Exposure & Cat ── */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Subject Premium ($)">
                <input type="number" className={inputCls} placeholder="28,000,000" value={form.subjectPremium}
                  onChange={e => set('subjectPremium', e.target.value)} />
              </Field>
              <Field label="Total TIV ($)">
                <input type="number" className={inputCls} placeholder="2,400,000,000" value={form.tivTotal}
                  onChange={e => set('tivTotal', e.target.value)} />
              </Field>
            </div>

            <Field label="Dominant Perils">
              <div className="grid grid-cols-3 gap-2">
                {PERILS.map(p => (
                  <label key={p.value} className="flex items-center gap-2 cursor-pointer p-2.5 rounded-lg border border-slate-200 hover:border-blue-300 transition-colors">
                    <input type="checkbox" className="w-4 h-4 text-blue-600"
                      checked={form.dominantPerils.includes(p.value)}
                      onChange={() => togglePeril(p.value)} />
                    <span className="text-sm text-slate-700">{p.label}</span>
                  </label>
                ))}
              </div>
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field label="Cat Model">
                <select className={selectCls} value={form.catModelUsed}
                  onChange={e => set('catModelUsed', e.target.value as CatModel)}>
                  <option value="">Select…</option>
                  {CAT_MODELS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                </select>
              </Field>
              <Field label="Model Version">
                <input className={inputCls} placeholder="e.g. RMS 23.0" value={form.catModelVersion}
                  onChange={e => set('catModelVersion', e.target.value)} />
              </Field>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">PML Estimates</p>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <Field label="100-Year PML ($)">
                <input type="number" className={inputCls} placeholder="12,000,000" value={form.pml100yr}
                  onChange={e => set('pml100yr', e.target.value)} />
              </Field>
              <Field label="250-Year PML ($)">
                <input type="number" className={inputCls} placeholder="28,000,000" value={form.pml250yr}
                  onChange={e => set('pml250yr', e.target.value)} />
              </Field>
              <Field label="500-Year PML ($)">
                <input type="number" className={inputCls} placeholder="45,000,000" value={form.pml500yr}
                  onChange={e => set('pml500yr', e.target.value)} />
              </Field>
            </div>
          </div>
        )}

        {/* ── Step 4: Loss History ── */}
        {step === 3 && (
          <div className="space-y-4">
            <p className="text-sm text-slate-500">Enter historical year-by-year loss data for this program.</p>

            {form.lossHistory.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm border border-slate-200 rounded-lg overflow-hidden">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Year</th>
                      <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Subject Premium ($)</th>
                      <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Losses ($)</th>
                      <th className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Loss Ratio</th>
                      <th className="px-3 py-2.5"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {form.lossHistory.map((row, i) => (
                      <tr key={i}>
                        <td className="px-3 py-2">
                          <input type="number" className={inputCls} value={row.year}
                            onChange={e => updateLossRow(i, 'year', e.target.value)} />
                        </td>
                        <td className="px-3 py-2">
                          <input type="number" className={inputCls} value={row.premium || ''}
                            onChange={e => updateLossRow(i, 'premium', e.target.value)} />
                        </td>
                        <td className="px-3 py-2">
                          <input type="number" className={inputCls} value={row.losses || ''}
                            onChange={e => updateLossRow(i, 'losses', e.target.value)} />
                        </td>
                        <td className="px-3 py-2">
                          <div className={`px-3 py-2 rounded-lg text-sm font-medium ${
                            row.loss_ratio > 0.75 ? 'bg-red-50 text-red-700' :
                            row.loss_ratio > 0.50 ? 'bg-amber-50 text-amber-700' :
                            'bg-emerald-50 text-emerald-700'
                          }`}>
                            {(row.loss_ratio * 100).toFixed(1)}%
                          </div>
                        </td>
                        <td className="px-3 py-2">
                          <button onClick={() => removeLossRow(i)}
                            className="text-slate-400 hover:text-red-500 transition-colors">✕</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <button onClick={addLossYear}
              className="flex items-center gap-2 text-sm text-blue-600 font-medium hover:text-blue-700 border border-dashed border-blue-300 rounded-lg px-4 py-2.5 hover:border-blue-400 transition-colors w-full justify-center">
              + Add Year
            </button>
          </div>
        )}

        {/* ── Step 5: Pricing & Terms ── */}
        {step === 4 && (
          <div className="space-y-5">
            <div className="pt-0 pb-2">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Expiring Terms</p>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <Field label="Expiring Premium ($)">
                <input type="number" className={inputCls} value={form.expiringPremium}
                  onChange={e => set('expiringPremium', e.target.value)} />
              </Field>
              <Field label="Expiring ROL (%)" note="e.g. 6.79 for 6.79%">
                <input type="number" className={inputCls} step="0.01" value={form.expiringROL}
                  onChange={e => set('expiringROL', e.target.value)} />
              </Field>
              <Field label="Expiring Loss Ratio (%)" note="e.g. 42 for 42%">
                <input type="number" className={inputCls} step="0.1" value={form.expiringLossRatio}
                  onChange={e => set('expiringLossRatio', e.target.value)} />
              </Field>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Pricing</p>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <Field label="Indicated ROL (%)">
                <input type="number" className={inputCls} step="0.01" value={form.indicatedROL}
                  onChange={e => set('indicatedROL', e.target.value)} />
              </Field>
              <Field label="Quoted ROL (%)">
                <input type="number" className={inputCls} step="0.01" value={form.quotedROL}
                  onChange={e => set('quotedROL', e.target.value)} />
              </Field>
              <Field label="Quoted Premium ($)">
                <input type="number" className={inputCls} value={form.quotedPremium}
                  onChange={e => set('quotedPremium', e.target.value)} />
              </Field>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Workflow</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Target Bind Date">
                <input type="date" className={inputCls} value={form.targetBindDate}
                  onChange={e => set('targetBindDate', e.target.value)} />
              </Field>
              <Field label="Assign Underwriter">
                <select className={selectCls} value={form.underwriterAssigned}
                  onChange={e => set('underwriterAssigned', e.target.value)}>
                  <option value="">Unassigned</option>
                  {UNDERWRITERS.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </Field>
            </div>

            <Field label="Internal Notes">
              <textarea className={`${inputCls} h-28 resize-none`}
                placeholder="Underwriting observations, open items, appetite notes…"
                value={form.internalNotes} onChange={e => set('internalNotes', e.target.value)} />
            </Field>
          </div>
        )}

        {/* ── Step 6: Review ── */}
        {step === 5 && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <ReviewSection title="Account & Broker" rows={[
                ['Cedent', form.cedentName || MOCK_CEDENTS.find(c => c.id === form.cedentId)?.company_name || '—'],
                ['Broker', form.brokerName || MOCK_BROKERS.find(b => b.id === form.brokerId)?.firm_name || '—'],
                ['Program', form.programName || '—'],
                ['LOB', form.lineOfBusiness],
                ['Renewal', form.renewalFlag ? 'Yes' : 'No'],
              ]} />
              <ReviewSection title="Treaty Structure" rows={[
                ['Treaty Type', form.treatyType || '—'],
                ['Basis', form.basis || '—'],
                ['Policy Period', form.policyStart ? `${form.policyStart} → ${form.policyEnd}` : '—'],
                ['Attachment', form.attachmentPoint ? `$${Number(form.attachmentPoint).toLocaleString()}` : form.cessionPct ? `${form.cessionPct}% QS` : '—'],
                ['Limit', form.limit ? `$${Number(form.limit).toLocaleString()}` : '—'],
              ]} />
              <ReviewSection title="Exposure & Cat" rows={[
                ['Subject Premium', form.subjectPremium ? `$${Number(form.subjectPremium).toLocaleString()}` : '—'],
                ['Total TIV', form.tivTotal ? `$${Number(form.tivTotal).toLocaleString()}` : '—'],
                ['Perils', form.dominantPerils.join(', ') || '—'],
                ['Cat Model', `${form.catModelUsed || '—'} ${form.catModelVersion}`],
                ['100/250/500yr PML', `${form.pml100yr || '—'} / ${form.pml250yr || '—'} / ${form.pml500yr || '—'}`],
              ]} />
              <ReviewSection title="Pricing & Terms" rows={[
                ['Indicated ROL', form.indicatedROL ? `${form.indicatedROL}%` : '—'],
                ['Quoted ROL', form.quotedROL ? `${form.quotedROL}%` : '—'],
                ['Quoted Premium', form.quotedPremium ? `$${Number(form.quotedPremium).toLocaleString()}` : '—'],
                ['Target Bind', form.targetBindDate || '—'],
                ['Underwriter', form.underwriterAssigned || 'Unassigned'],
              ]} />
            </div>

            {form.lossHistory.length > 0 && (
              <div className="border border-slate-200 rounded-lg p-4">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Loss History ({form.lossHistory.length} years)</p>
                <div className="flex gap-6 flex-wrap">
                  {form.lossHistory.map(r => (
                    <div key={r.year} className="text-sm">
                      <span className="font-medium text-slate-700">{r.year}</span>
                      <span className="text-slate-500"> — {(r.loss_ratio * 100).toFixed(1)}% LR</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {form.internalNotes && (
              <div className="border border-slate-200 rounded-lg p-4">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Internal Notes</p>
                <p className="text-sm text-slate-700">{form.internalNotes}</p>
              </div>
            )}
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-100">
          <button
            onClick={() => setStep(s => s - 1)}
            disabled={step === 0}
            className="px-5 py-2 text-sm font-medium text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            ← Back
          </button>

          {step < STEPS.length - 1 ? (
            <button
              onClick={() => setStep(s => s + 1)}
              className="px-6 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Continue →
            </button>
          ) : (
            <button
              onClick={() => setSubmitted(true)}
              className="px-6 py-2 text-sm font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
            >
              Submit Submission
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function ReviewSection({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <div className="border border-slate-200 rounded-lg p-4">
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">{title}</p>
      <dl className="space-y-2">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4">
            <dt className="text-sm text-slate-500 shrink-0">{k}</dt>
            <dd className="text-sm text-slate-800 font-medium text-right">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
