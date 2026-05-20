import { MOCK_CEDENTS } from '@/lib/mock-data'
import Link from 'next/link'

export default function CRMPage() {
  return (
    <div>
      <div className="px-8 py-6 border-b border-slate-200 bg-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Accounts</h1>
            <p className="text-sm text-slate-500 mt-0.5">{MOCK_CEDENTS.length} cedents</p>
          </div>
          <button className="bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
            + New Cedent
          </button>
        </div>
      </div>

      <div className="px-8 py-6">
        <div className="grid gap-4">
          {MOCK_CEDENTS.map(cedent => (
            <Link key={cedent.id} href={`/crm/${cedent.id}`}>
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-blue-300 transition-all">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">{cedent.company_name}</h2>
                    <p className="text-sm text-slate-500 mt-0.5">
                      {cedent.domicile_state} · {cedent.surplus_lines ? 'Surplus Lines' : 'Admitted'}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-slate-800">
                      AM Best: <span className="text-blue-700">{cedent.am_best_rating ?? '—'}</span>
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">{cedent.am_best_outlook ?? ''}</div>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-6 text-sm text-slate-500">
                  <span>
                    <span className="font-medium text-slate-700">Broker: </span>
                    {cedent.primary_broker?.firm_name ?? '—'}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
