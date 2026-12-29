export interface PredictionService {
  service_id: number
  kode: string
  nama: string
  predicted_count: number
}

export interface PredictionDay {
  target_date: string
  total: number
  layanan: PredictionService[]
}

export interface PredictionResponse {
  generated_at: string | null
  data: PredictionDay[]
}

export type AgeSegmentName = 'Bayi' | 'Anak' | 'Dewasa'

export interface AgeSegmentTopService {
  kode: string
  nama: string
  jumlah: number
}

export interface AgeSegment {
  segmen: AgeSegmentName
  jumlah_kunjungan: number
  persentase: number
  layanan_top3: AgeSegmentTopService[]
}

export interface AgeClusteringResponse {
  periode: { dari: string | null; sampai: string | null }
  total_kunjungan: number
  terbanyak: {
    segmen: AgeSegmentName
    jumlah_kunjungan: number
    persentase: number
  } | null
  segmen: AgeSegment[]
}

export type NormalBandMethod = 'stddev' | 'iqr' | 'poisson'

export interface MonthlyVisit {
  month: number
  label: string
  visits: number
  normal_min: number
  normal_max: number
}

export interface WeekdayAverage {
  weekday: number
  label: string
  label_en: string
  average_visits: number
}

export interface PoissonPmfPoint {
  k: number
  probability: number
}

export interface DailyPoisson {
  average_per_day: number
  unit: string
  by_weekday: WeekdayAverage[]
  poisson_pmf: PoissonPmfPoint[]
}

export interface VisitDistributionResponse {
  year: number
  timezone: string
  monthly: MonthlyVisit[]
  daily_poisson: DailyPoisson
}

export interface InsightPrediksiResponse {
  generated_at: string | null
  sumber: 'llm' | 'fallback' | null
  periode: { dari: string | null; sampai: string | null }
  ringkasan_prediksi_jatuh_tempo: string[]
  ringkasan_distribusi_statistik: string[]
}
