export type BrokerType = 'retail' | 'wholesale' | 'mga'
export type LineOfBusiness = 'property' | 'casualty' | 'nsa' | 'mortgage'
export type ProgramStatus = 'active' | 'expired' | 'cancelled'
export type TreatyType = 'xol' | 'aggregate_xol' | 'quota_share'
export type TreatyBasis = 'occurrence' | 'aggregate' | 'risk_attaching'
export type Peril = 'wind' | 'quake' | 'flood' | 'convective_storm' | 'wildfire' | 'other'
export type CatModel = 'rms' | 'air' | 'verisk' | 'internal' | 'none'
export type SubmissionStatus =
  | 'received'
  | 'under_review'
  | 'info_requested'
  | 'quoted'
  | 'bound'
  | 'declined'
  | 'ntu'

export interface LossYear {
  year: number
  premium: number
  losses: number
  loss_ratio: number
}

export interface TivByState {
  [stateCode: string]: number
}

export interface Broker {
  id: string
  name: string
  firm_name: string
  email: string | null
  phone: string | null
  address: string | null
  state: string | null
  broker_type: BrokerType
  notes: string | null
  created_at: string
}

export interface Cedent {
  id: string
  company_name: string
  domicile_state: string | null
  am_best_rating: string | null
  am_best_outlook: string | null
  surplus_lines: boolean
  primary_broker_id: string | null
  notes: string | null
  created_at: string
  primary_broker?: Broker
}

export interface Program {
  id: string
  cedent_id: string
  program_name: string
  line_of_business: LineOfBusiness
  effective_date: string | null
  expiration_date: string | null
  renewal_flag: boolean
  status: ProgramStatus
  created_at: string
  cedent?: Cedent
}

export interface Submission {
  id: string
  program_id: string
  submission_date: string
  received_from_broker_id: string | null

  treaty_type: TreatyType
  basis: TreatyBasis
  policy_period_start: string | null
  policy_period_end: string | null

  attachment_point: number | null
  limit: number | null
  cession_pct: number | null
  num_reinstatements: number | null
  reinstatement_cost_pct: number | null

  subject_premium: number | null
  tiv_total: number | null
  tiv_by_state: TivByState | null
  dominant_perils: Peril[]
  cat_model_used: CatModel | null
  cat_model_version: string | null
  pml_100yr: number | null
  pml_250yr: number | null
  pml_500yr: number | null

  expiring_premium: number | null
  expiring_rate_on_line: number | null
  expiring_loss_ratio: number | null
  indicated_rate_on_line: number | null
  quoted_rate_on_line: number | null
  quoted_premium: number | null
  loss_history: LossYear[] | null

  status: SubmissionStatus
  underwriter_assigned: string | null
  target_bind_date: string | null
  internal_notes: string | null

  created_at: string
  updated_at: string

  program?: Program
  received_from_broker?: Broker
}

export interface Database {
  public: {
    Tables: {
      brokers: {
        Row: Broker
        Insert: Omit<Broker, 'id' | 'created_at'>
        Update: Partial<Omit<Broker, 'id' | 'created_at'>>
      }
      cedents: {
        Row: Cedent
        Insert: Omit<Cedent, 'id' | 'created_at'>
        Update: Partial<Omit<Cedent, 'id' | 'created_at'>>
      }
      programs: {
        Row: Program
        Insert: Omit<Program, 'id' | 'created_at'>
        Update: Partial<Omit<Program, 'id' | 'created_at'>>
      }
      submissions: {
        Row: Submission
        Insert: Omit<Submission, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Submission, 'id' | 'created_at' | 'updated_at'>>
      }
    }
  }
}
