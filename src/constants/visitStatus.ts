import type { VisitStatus } from '@/types/visit'

export interface VisitStatusStyle {
  label: string
  badge: string
}

// Warna status memakai token dari src/styles/theme.css (--color-status-*).
export const VISIT_STATUS_STYLES: Record<VisitStatus, VisitStatusStyle> = {
  antre: {
    label: 'Antre',
    badge: 'border-status-antre-line bg-status-antre-soft text-status-antre-text',
  },
  diperiksa: {
    label: 'Diperiksa',
    badge: 'border-status-diperiksa-line bg-status-diperiksa-soft text-status-diperiksa-text',
  },
  selesai: {
    label: 'Selesai',
    badge: 'border-status-selesai-line bg-status-selesai-soft text-status-selesai-text',
  },
  batal: {
    label: 'Dibatalkan',
    badge: 'border-status-batal-line bg-status-batal-soft text-status-batal-text',
  },
}

export function visitStatusStyle(status: VisitStatus): VisitStatusStyle {
  return VISIT_STATUS_STYLES[status]
}
