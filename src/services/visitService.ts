import type { VisitListParams, VisitListResponse, VisitSummary } from '../types/visit'

const mockVisits: VisitSummary[] = []

export const visitService = {
  async getVisits(params?: VisitListParams): Promise<VisitListResponse> {
    let items = [...mockVisits]
    if (params?.patient_id) {
      const q = params.patient_id.toLowerCase()
      items = items.filter((v) => v.no_rm.toLowerCase().includes(q) || v.patient_id.toLowerCase().includes(q) || v.patient_name.toLowerCase().includes(q))
    }
    if (params?.status) items = items.filter((v) => v.status === params.status)
    if (params?.visit_date) items = items.filter((v) => v.visit_date === params.visit_date)
    if (params?.date_from) items = items.filter((v) => v.visit_date >= params.date_from!)
    if (params?.date_to) items = items.filter((v) => v.visit_date <= params.date_to!)
    const total = items.length
    const limit = params?.limit ?? 6
    const offset = params?.offset ?? 0
    items = items.slice(offset, offset + limit)
    return { items, total, limit, offset }
  },
  async getVisitDetail(idOrNoRm: string): Promise<VisitSummary | undefined> {
    return mockVisits.find((v) => v.id === idOrNoRm || v.no_rm === idOrNoRm)
  },
}
