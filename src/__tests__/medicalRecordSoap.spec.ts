import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import RekamMedisSoapView from '@/pages/bidan/RekamMedisSoapView.vue'
import DetailKunjunganView from '@/pages/bidan/DetailKunjunganView.vue'
import { visitService } from '@/services/visitService'

const visit = {
  id: 'visit-1',
  patient: { id: 'patient-1', no_rm: 'RM-000001', nama_lengkap: 'Siti Aminah' },
  service: { id: 1, nama: 'Ibu Hamil' },
  visit_date: '2026-10-20',
  sesi: 'pagi_siang' as const,
  queue_number: 1,
  registered_at: '2026-10-20T09:00:00+07:00',
  status: 'selesai' as const,
}

const record = {
  visit_id: 'visit-1',
  subjective: 'Mual sejak 3 hari',
  objective: { tekanan_darah: '110/70' },
  assessment: 'Hamil 12 minggu',
  plan: 'Edukasi nutrisi',
  service_details: { hpht: '2026-08-01' },
  patient_note: 'Perbanyak istirahat',
  next_control_date: '2026-11-20',
  created_at: '2026-10-20T10:30:00+07:00',
}

const historyEntry = {
  visit_id: 'visit-2',
  visit_date: '2026-09-20',
  service: { id: 1, nama: 'Ibu Hamil' },
  keluhan: 'Kontrol rutin',
}

async function mountWithRoute(component: object, path: string) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/bidan/antrean/:visitId', component: { template: '<div />' } },
      { path: '/bidan/rekam-medis', component: { template: '<div />' } },
      { path: '/bidan/rekam-medis/:patientId', component: { template: '<div />' } },
      {
        path: '/bidan/rekam-medis/:patientId/soap/:visitId',
        name: 'bidan-rekam-medis-soap',
        component: { template: '<div />' },
      },
    ],
  })
  await router.push(path)
  await router.isReady()
  return { router, wrapper: mount(component, { global: { plugins: [router] } }) }
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('standalone SOAP page', () => {
  it('loads and renders the visit SOAP outside a popup', async () => {
    vi.spyOn(visitService, 'getVisitDetail').mockResolvedValue(visit)
    vi.spyOn(visitService, 'getMedicalRecord').mockResolvedValue(record)

    const { wrapper } = await mountWithRoute(
      RekamMedisSoapView,
      '/bidan/rekam-medis/patient-1/soap/visit-1',
    )
    await flushPromises()

    expect(wrapper.text()).toContain('Siti Aminah')
    expect(wrapper.text()).toContain('Detail Rekam Medis (SOAP)')
    expect(wrapper.text()).toContain('Mual sejak 3 hari')
    expect(wrapper.text()).toContain('Edukasi nutrisi')
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
  })
})

describe('Detail Pasien history link', () => {
  it('opens the matching SOAP page for the selected history record', async () => {
    vi.spyOn(visitService, 'getVisitDetail').mockResolvedValue(visit)
    vi.spyOn(visitService, 'getMedicalRecord').mockResolvedValue(record)
    vi.spyOn(visitService, 'getPatientMedicalHistory').mockResolvedValue({
      items: [{ patient: visit.patient, records: [historyEntry] }],
      total: 1,
      limit: 100,
      offset: 0,
    })

    const { router, wrapper } = await mountWithRoute(
      DetailKunjunganView,
      '/bidan/antrean/visit-1',
    )
    await flushPromises()

    const button = wrapper
      .findAll('button')
      .find((item) => item.text().includes('Lihat Rekam Medis'))
    expect(button).toBeDefined()
    await button!.trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('bidan-rekam-medis-soap')
    expect(router.currentRoute.value.params.patientId).toBe('patient-1')
    expect(router.currentRoute.value.params.visitId).toBe('visit-2')
  })
})
