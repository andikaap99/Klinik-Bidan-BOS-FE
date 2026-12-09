import type { VisitSession } from '@/types/visit'

export interface VisitSessionOption {
  value: VisitSession
  label: string
  time: string
}

export const VISIT_SESSIONS: VisitSessionOption[] = [
  { value: 'pagi_siang', label: 'Pagi – Siang', time: '09:00 – 12:00 WIB' },
  { value: 'sore_malam', label: 'Sore – Malam', time: '16:00 – 21:00 WIB' },
]

export function visitSessionLabel(value: string | null | undefined): string {
  const session = VISIT_SESSIONS.find((item) => item.value === value)
  if (!session) return value || '-'
  return `${session.label} (${session.time.replace(' WIB', '')})`
}
