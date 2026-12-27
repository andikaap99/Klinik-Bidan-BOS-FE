import type { PatientMedicalRecordGroup } from '@/types/medicalRecord'

const groups = new Map<string, PatientMedicalRecordGroup>()

export function rememberMedicalRecordGroup(group: PatientMedicalRecordGroup) {
  groups.set(group.patient.id, group)
}

export function recalledMedicalRecordGroup(patientId: string): PatientMedicalRecordGroup | null {
  return groups.get(patientId) ?? null
}
