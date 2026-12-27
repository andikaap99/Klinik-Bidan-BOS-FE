import type {
  ActiveQueueParams,
  ActiveQueueResponse,
  CreateVisitPayload,
  CreateVisitResponse,
  WalkInVisitPayload,
  VisitApiSummary,
  VisitDetailResponse,
  VisitEstimationResponse,
  VisitListParams,
  VisitListResponse,
  VisitStatus,
} from '../types/visit'
import type {
  MedicalRecordCreatePayload,
  MedicalRecordDetail,
  MedicalRecordListParams,
  MedicalRecordListResponse,
  PatientMedicalHistoryResponse,
} from '../types/medicalRecord'

const base = import.meta.env.VITE_API_BASE_URL || 'https://api.delta-zero.my.id/api/v1'
const ACTIVE_VISIT_STATUSES: VisitStatus[] = ['antre', 'diperiksa']

export class ApiError extends Error {
  readonly status: number
  readonly code?: string
  constructor(status: number, message: string, code?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const token = localStorage.getItem('token')
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  })
  if (!res.ok) {
    const error = (await res.json().catch(() => null)) as { code?: string; message?: string } | null
    throw new ApiError(res.status, error?.message || error?.code || 'REQUEST_FAILED', error?.code)
  }
  return res.json() as Promise<T>
}

function getVisits(params: VisitListParams = {}): Promise<VisitListResponse> {
  const query = new URLSearchParams()
  if (params.patient_id) query.set('patient_id', params.patient_id)
  if (params.status) query.set('status', params.status)
  if (params.visit_date) query.set('visit_date', params.visit_date)
  if (params.date_from) query.set('date_from', params.date_from)
  if (params.date_to) query.set('date_to', params.date_to)
  if (params.limit !== undefined) query.set('limit', String(params.limit))
  if (params.offset !== undefined) query.set('offset', String(params.offset))
  const qs = query.toString()
  return request<VisitListResponse>(`/visits${qs ? `?${qs}` : ''}`)
}

export const visitService = {
  createVisit(payload: CreateVisitPayload): Promise<CreateVisitResponse> {
    return request<CreateVisitResponse>('/visits', 'POST', payload)
  },

  createWalkIn(payload: WalkInVisitPayload): Promise<CreateVisitResponse> {
    return request<CreateVisitResponse>('/visits/walk-in', 'POST', payload)
  },

  getVisits,

  getQueue(params: ActiveQueueParams = {}): Promise<ActiveQueueResponse> {
    const query = new URLSearchParams()
    if (params.visit_date) query.set('visit_date', params.visit_date)
    if (params.sesi) query.set('sesi', params.sesi)
    const qs = query.toString()
    return request<ActiveQueueResponse>(`/queue${qs ? `?${qs}` : ''}`)
  },

  async getActiveVisits(): Promise<VisitApiSummary[]> {
    // shortcut: assumes fewer than 100 active visits per status, paginate when the clinic grows
    const responses = await Promise.all(
      ACTIVE_VISIT_STATUSES.map((status) => getVisits({ status, limit: 100 })),
    )
    return responses.flatMap((response) => response.items)
  },

  async getActiveVisitsWithEstimations(): Promise<{
    visits: VisitApiSummary[]
    estimations: Record<string, VisitEstimationResponse>
  }> {
    const visits = await this.getActiveVisits()
    const estimations: Record<string, VisitEstimationResponse> = {}
    const active = await Promise.all(
      visits.map(async (visit): Promise<VisitApiSummary | null> => {
        try {
          estimations[visit.id] = await this.getEstimation(visit.id)
          return visit
        } catch (error) {
          // 404 = kunjungan sudah selesai/batal, keluarkan dari antrean aktif
          if (error instanceof ApiError && error.status === 404) return null
          return visit
        }
      }),
    )
    return { visits: active.filter((visit): visit is VisitApiSummary => visit !== null), estimations }
  },

  async getActivePatientIds(): Promise<string[]> {
    const visits = await this.getActiveVisits()
    return [...new Set(visits.map((visit) => visit.patient.id))]
  },

  getVisitDetail(id: string): Promise<VisitDetailResponse> {
    return request<VisitDetailResponse>(`/visits/${encodeURIComponent(id)}`)
  },

  getEstimation(visitId: string): Promise<VisitEstimationResponse> {
    return request<VisitEstimationResponse>(`/estimation?visit_id=${encodeURIComponent(visitId)}`)
  },

  cancelVisit(id: string): Promise<VisitDetailResponse> {
    return request<VisitDetailResponse>(`/visits/${encodeURIComponent(id)}/cancel`, 'POST')
  },

  updateVisitStatus(
    id: string,
    status: 'diperiksa' | 'selesai',
  ): Promise<VisitDetailResponse> {
    return request<VisitDetailResponse>(`/visits/${encodeURIComponent(id)}/status`, 'PATCH', {
      status,
    })
  },

  getMedicalRecord(visitId: string): Promise<MedicalRecordDetail> {
    return request<MedicalRecordDetail>(
      `/visits/${encodeURIComponent(visitId)}/medical_record`,
    )
  },

  createMedicalRecord(
    visitId: string,
    payload: MedicalRecordCreatePayload,
  ): Promise<MedicalRecordDetail> {
    return request<MedicalRecordDetail>(
      `/visits/${encodeURIComponent(visitId)}/medical_record`,
      'POST',
      payload,
    )
  },

  getMedicalRecords(params: MedicalRecordListParams = {}): Promise<MedicalRecordListResponse> {
    const query = new URLSearchParams()
    if (params.patient_id) query.set('patient_id', params.patient_id)
    if (params.limit !== undefined) query.set('limit', String(params.limit))
    if (params.offset !== undefined) query.set('offset', String(params.offset))
    const qs = query.toString()
    return request<MedicalRecordListResponse>(`/medical_record${qs ? `?${qs}` : ''}`)
  },

  getPatientMedicalHistory(patientId: string): Promise<PatientMedicalHistoryResponse> {
    return this.getMedicalRecords({ patient_id: patientId, limit: 100 })
  },
}
