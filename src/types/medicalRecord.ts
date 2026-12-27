export interface MedicalRecordPatient {
  id: string
  no_rm: string
  nama_lengkap: string
}

export interface MedicalRecordService {
  id: number
  nama: string
}

export interface MedicalRecordEntry {
  visit_id: string
  visit_date: string
  service: MedicalRecordService
  keluhan?: string | null
  patient_note?: string | null
  next_control_date?: string | null
}

export interface PatientMedicalRecordGroup {
  patient: MedicalRecordPatient
  records: MedicalRecordEntry[]
}

export interface MedicalRecordListResponse {
  items: PatientMedicalRecordGroup[]
  total: number
  limit: number
  offset: number
}

export interface MedicalRecordListParams {
  patient_id?: string
  limit?: number
  offset?: number
}

export interface VisitMedicalRecordDetail {
  visit_id: string
  patient_note?: string | null
  next_control_date?: string | null
}

export type MedicalRecordValue = string | number | null
export type MedicalRecordFields = Record<string, MedicalRecordValue>

export interface MedicalRecordDetail {
  visit_id: string
  subjective?: string | null
  objective?: MedicalRecordFields
  assessment?: string | null
  plan?: string | null
  service_details?: MedicalRecordFields
  patient_note?: string | null
  next_control_date?: string | null
  examined_by?: string | null
  created_at?: string | null
}

export interface MedicalRecordCreatePayload {
  subjective?: string
  objective?: Record<string, string | number>
  assessment?: string
  plan?: string
  service_details?: Record<string, string | number>
  patient_note?: string
  next_control_date?: string
}

export type PatientMedicalHistoryRecord = MedicalRecordEntry
export type PatientMedicalHistoryGroup = PatientMedicalRecordGroup
export type PatientMedicalHistoryResponse = MedicalRecordListResponse
