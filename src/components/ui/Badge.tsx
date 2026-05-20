import type { SubmissionStatus, ProgramStatus } from '@/types/database'

const submissionColors: Record<SubmissionStatus, string> = {
  received: 'bg-slate-100 text-slate-700',
  under_review: 'bg-blue-100 text-blue-700',
  info_requested: 'bg-amber-100 text-amber-700',
  quoted: 'bg-violet-100 text-violet-700',
  bound: 'bg-emerald-100 text-emerald-700',
  declined: 'bg-red-100 text-red-700',
  ntu: 'bg-slate-100 text-slate-500',
}

const programColors: Record<ProgramStatus, string> = {
  active: 'bg-emerald-100 text-emerald-700',
  expired: 'bg-slate-100 text-slate-500',
  cancelled: 'bg-red-100 text-red-700',
}

const submissionLabels: Record<SubmissionStatus, string> = {
  received: 'Received',
  under_review: 'Under Review',
  info_requested: 'Info Requested',
  quoted: 'Quoted',
  bound: 'Bound',
  declined: 'Declined',
  ntu: 'NTU',
}

export function StatusBadge({ status }: { status: SubmissionStatus }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${submissionColors[status]}`}>
      {submissionLabels[status]}
    </span>
  )
}

export function ProgramStatusBadge({ status }: { status: ProgramStatus }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${programColors[status]}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  )
}
