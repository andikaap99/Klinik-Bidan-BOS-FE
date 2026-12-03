export interface VitalSigns {
  tekananDarah: string
  beratBadan: string
  tinggiBadan: string
  lingkarLengan: string
  tinggiFundusUteri: string
  djjUsiaGestasi: string
}

export interface Medication {
  name: string
  sub: string
  dose: string
  qty: string
  rule: string
  badge: string
  note: string
}

export interface VisitSummary {
  id: string
  patient_id: string
  no_rm: string
  patient_name: string
  visit_date: string
  visit_time: string
  service_name: string
  status: 'sedang_diperiksa' | 'dalam_antrean' | 'selesai'
  nik?: string
  tglLahir?: string
  jk?: string
  penanggung?: string
  hp?: string
  alamat?: string
  keluhan?: string
  diagnosa?: string
  vitals?: VitalSigns
  meds?: Medication[]
  pesanPasien?: string
}

export interface VisitListParams {
  patient_id?: string
  status?: 'sedang_diperiksa' | 'dalam_antrean' | 'selesai'
  visit_date?: string
  date_from?: string
  date_to?: string
  limit?: number
  offset?: number
}

export interface VisitListResponse {
  items: VisitSummary[]
  total: number
  limit: number
  offset: number
}

export type VisitStatus = 'antre' | 'dipanggil' | 'diperiksa' | 'selesai' | 'batal'

export interface VisitPatient {
  id: string
  no_rm: string
  nama_lengkap: string
}

export interface VisitServiceInfo {
  id: number
  nama: string
}

export interface VisitApiSummary {
  id: string
  patient: VisitPatient
  service: VisitServiceInfo
  visit_date: string
  sesi: string
  queue_number: number
  status: VisitStatus
}

export interface VisitDetail extends VisitApiSummary {
  keluhan?: string | null
  registered_at: string
  started_at: string | null
  finished_at: string | null
}