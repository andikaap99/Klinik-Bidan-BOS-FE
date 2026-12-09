export interface PatientSummary {
  id: string
  no_rm: string
  nama_lengkap: string
  tanggal_lahir: string
  jenis_kelamin: 'L' | 'P'
  nama_penanggung_jawab: string
}

export interface PatientDetail extends PatientSummary {
  nik?: string | null
  nomor_wa?: string | null
  alamat?: string | null
}

export interface CreatePatientPayload {
  nama_lengkap: string
  tanggal_lahir: string
  jenis_kelamin: 'L' | 'P'
  nik?: string
  nama_penanggung_jawab?: string
  nomor_wa?: string
  alamat?: string
}

export interface PatientListResponse {
  items: PatientSummary[]
  total: number
  limit: number
  offset: number
}
