import SubmissionForm from '@/modules/submissions/SubmissionForm'

export default function NewSubmissionPage() {
  return (
    <div>
      <div className="px-8 py-6 border-b border-slate-200 bg-white">
        <h1 className="text-xl font-bold text-slate-900">New Submission</h1>
        <p className="text-sm text-slate-500 mt-0.5">Property reinsurance intake</p>
      </div>
      <div className="px-8 py-8">
        <SubmissionForm />
      </div>
    </div>
  )
}
