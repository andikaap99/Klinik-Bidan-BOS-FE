import { afterEach, describe, expect, it, vi } from 'vitest'
import { visitService } from '@/services/visitService'
import { recalledMedicalRecordGroup, rememberMedicalRecordGroup } from '@/utils/medicalRecordCache'
import type { PatientMedicalRecordGroup } from '@/types/medicalRecord'

const okResponse = {
  items: [],
  total: 0,
  limit: 20,
  offset: 0,
}

afterEach(() => {
  vi.unstubAllGlobals()
  localStorage.clear()
})

describe('medical record API helpers', () => {
  it('requests grouped medical records with limit and offset', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify(okResponse)))
    vi.stubGlobal('fetch', fetchMock)
    localStorage.setItem('token', 'bidan-token')

    await visitService.getMedicalRecords({ limit: 20, offset: 40 })

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toContain('/medical_record?limit=20&offset=40')
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer bidan-token')
  })

  it('requests patient history by patient_id', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify(okResponse)))
    vi.stubGlobal('fetch', fetchMock)

    await visitService.getPatientMedicalHistory('patient-1')

    const [url] = fetchMock.mock.calls[0] as [string]
    expect(url).toContain('/medical_record?patient_id=patient-1')
  })
})

describe('medical record group cache', () => {
  it('remembers a patient group for the detail page', () => {
    const group: PatientMedicalRecordGroup = {
      patient: { id: 'patient-1', no_rm: 'RM-000001', nama_lengkap: 'Siti Aminah' },
      records: [],
    }
    rememberMedicalRecordGroup(group)
    expect(recalledMedicalRecordGroup('patient-1')).toEqual(group)
    expect(recalledMedicalRecordGroup('missing')).toBeNull()
  })
})
