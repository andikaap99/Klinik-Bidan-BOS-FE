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

export interface VisitMedicalRecordDetail {
  visit_id: string
  patient_note?: string | null
  next_control_date?: string | null
}
