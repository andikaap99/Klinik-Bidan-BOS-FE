export type VisitSession = 'pagi_siang' | 'sore_malam'

export type VisitStatus = 'antre' | 'diperiksa' | 'selesai' | 'batal'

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
  sesi: VisitSession
  queue_number: number
  status: VisitStatus
}

export interface VisitDetailResponse {
  id: string
  keluhan?: string | null
  patient: VisitPatient
  queue_number: number
  registered_at: string
  service: VisitServiceInfo
  sesi: VisitSession
  status: VisitStatus
  visit_date: string
  started_at?: string | null
  finished_at?: string | null
}

export type VisitDetail = VisitDetailResponse

export interface CreateVisitPayload {
  patient_id: string
  service_id: number
  visit_date: string
  sesi: VisitSession
  keluhan?: string
}

export interface WalkInVisitPayload {
  patient_id: string
  keluhan: string
}

export interface CreateVisitResponse {
  id: string
  patient_id: string
  service: VisitServiceInfo
  visit_date: string
  sesi: VisitSession
  queue_number: number
  status: VisitStatus
}

export interface VisitListParams {
  patient_id?: string
  status?: VisitStatus
  visit_date?: string
  date_from?: string
  date_to?: string
  limit?: number
  offset?: number
}

export interface VisitListResponse {
  items: VisitApiSummary[]
  total: number
  limit: number
  offset: number
}

export interface VisitEstimationResponse {
  antrean_di_depan: number
  estimasi_menit: number
  perkiraan_dipanggil: string
  queue_number: number
  sesi: VisitSession
  status: VisitStatus
  visit_id: string
}

export type VisitEstimation = VisitEstimationResponse

/** Kontrak 6.7 — GET /queue */
export type QueueSession = VisitSession

export interface ActiveQueueParams {
  visit_date?: string
  sesi?: QueueSession
}

export interface ActiveQueueItem {
  visit_id: string
  queue_number: number
  patient: VisitPatient
  service: VisitServiceInfo
  status: VisitStatus
  keluhan: string | null
  estimasi_menit: number
}

export interface ActiveExaminingItem {
  visit_id: string
  queue_number: number
  patient: VisitPatient
  service: VisitServiceInfo
}

export interface ActiveQueueResponse {
  visit_date: string
  sesi: QueueSession
  sedang_diperiksa: ActiveExaminingItem | null
  items: ActiveQueueItem[]
}
