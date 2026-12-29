import type {
  AgeClusteringResponse,
  InsightPrediksiResponse,
  NormalBandMethod,
  PredictionResponse,
  VisitDistributionResponse,
} from '@/types/analytics'
import { ApiError } from './visitService'

const base = import.meta.env.VITE_API_BASE_URL || '/api/v1'

async function request<T>(path: string): Promise<T> {
  const token = localStorage.getItem('token')
  const res = await fetch(`${base}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!res.ok) {
    const error = (await res.json().catch(() => null)) as { code?: string; message?: string } | null
    throw new ApiError(res.status, error?.message || error?.code || 'REQUEST_FAILED', error?.code)
  }
  return res.json() as Promise<T>
}

export const analyticsService = {
  getPrediction(serviceId?: number): Promise<PredictionResponse> {
    const query = new URLSearchParams()
    if (serviceId !== undefined) query.set('service_id', String(serviceId))
    const qs = query.toString()
    return request<PredictionResponse>(`/predict${qs ? `?${qs}` : ''}`)
  },

  getAgeClustering(dateFrom?: string, dateTo?: string): Promise<AgeClusteringResponse> {
    const query = new URLSearchParams()
    if (dateFrom) query.set('date_from', dateFrom)
    if (dateTo) query.set('date_to', dateTo)
    const qs = query.toString()
    return request<AgeClusteringResponse>(`/analytics/clustering${qs ? `?${qs}` : ''}`)
  },

  getVisitDistribution(
    year: number,
    normalBandMethod: NormalBandMethod,
  ): Promise<VisitDistributionResponse> {
    const query = new URLSearchParams({
      year: String(year),
      normal_band_method: normalBandMethod,
    })
    return request<VisitDistributionResponse>(`/patient-visit-distribution?${query}`)
  },

  getInsightPrediksi(): Promise<InsightPrediksiResponse> {
    return request<InsightPrediksiResponse>('/analytics/insight/prediksi')
  },
}
