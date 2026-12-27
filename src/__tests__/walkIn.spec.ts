import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import PasienAntreanView from '@/pages/bidan/PasienAntreanView.vue'
import { visitService } from '@/services/visitService'

const patient = {
  id: 'patient-1',
  no_rm: 'RM-000001',
  nama_lengkap: 'Siti Aminah',
  tanggal_lahir: '1995-04-12',
  jenis_kelamin: 'P' as const,
  nama_penanggung_jawab: 'Budi',
}

const queueResponse = {
  visit_date: '2026-12-27',
  sesi: 'pagi_siang',
  sedang_diperiksa: null,
  items: [],
}

const walkInResponse = {
  id: 'visit-1',
  patient_id: 'patient-1',
  service: { id: 1, nama: 'Persalinan Darurat' },
  visit_date: '2026-12-27',
  sesi: 'pagi_siang',
  queue_number: 7,
  status: 'antre',
}

function mockFetch(walkInStatus = 201, walkInBody: unknown = walkInResponse) {
  const fetchMock = vi.fn<typeof fetch>(async (input) => {
    const url = String(input)
    if (url.includes('/patients')) {
      return new Response(
        JSON.stringify({ items: [patient], total: 1, limit: 100, offset: 0 }),
        { status: 200 },
      )
    }
    if (url.includes('/queue')) {
      return new Response(JSON.stringify(queueResponse), { status: 200 })
    }
    if (url.includes('/visits/walk-in')) {
      return new Response(JSON.stringify(walkInBody), { status: walkInStatus })
    }
    return new Response(JSON.stringify({}), { status: 404 })
  })
  vi.stubGlobal('fetch', fetchMock)
  localStorage.setItem('token', 'bidan-token')
  return fetchMock
}

async function mountPage() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div />' } },
      { path: '/bidan/login', component: { template: '<div />' } },
      { path: '/bidan/antrean/:visitId', component: { template: '<div />' } },
    ],
  })
  await router.push('/')
  await router.isReady()
  return mount(PasienAntreanView, { global: { plugins: [router] } })
}

async function openAndSubmit(wrapper: Awaited<ReturnType<typeof mountPage>>) {
  await flushPromises()
  await wrapper.get('button:has(svg)').trigger('click')
  await flushPromises()
  await wrapper.get('#walk-in-patient').setValue('patient-1')
  await wrapper.get('#walk-in-keluhan').setValue('Kontraksi kuat')
  await wrapper.get('form').trigger('submit')
  await flushPromises()
}

afterEach(() => {
  vi.unstubAllGlobals()
  localStorage.clear()
})

describe('Pasien Darurat walk-in', () => {
  it('posts only patient_id and keluhan and shows queue number and session', async () => {
    const fetchMock = mockFetch()
    const wrapper = await mountPage()
    await flushPromises()
    await wrapper.get('button:has(svg)').trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('ibu hamil (persalinan darurat)')
    expect(wrapper.text()).toContain('IBU_BERSALIN')

    await wrapper.get('#walk-in-patient').setValue('patient-1')
    await wrapper.get('#walk-in-keluhan').setValue('Kontraksi kuat')
    await wrapper.get('form').trigger('submit')
    await flushPromises()

    expect(wrapper.text()).toContain('#7')
    expect(wrapper.text()).toContain('Pagi – Siang')

    const walkInCall = fetchMock.mock.calls.find(([url]) =>
      String(url).includes('/visits/walk-in'),
    )
    const [, init] = walkInCall as [string, RequestInit]
    expect(init.method).toBe('POST')
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer bidan-token')
    expect(JSON.parse(String(init.body))).toEqual({
      patient_id: 'patient-1',
      keluhan: 'Kontraksi kuat',
    })

    const queueCalls = fetchMock.mock.calls.filter(([url]) => String(url).includes('/queue'))
    expect(queueCalls.length).toBeGreaterThanOrEqual(2)
  })

  it.each([
    [409, { code: 'VISIT_DUPLICATE', message: 'duplicate' }, 'sudah punya kunjungan'],
    [404, { code: 'NOT_FOUND', message: 'missing' }, 'tidak ditemukan'],
    [422, { code: 'VALIDATION_ERROR', message: 'patient_id wajib diisi' }, 'patient_id wajib diisi'],
  ])('shows message for %i response', async (status, body, expected) => {
    mockFetch(status, body)
    const wrapper = await mountPage()
    await openAndSubmit(wrapper)

    expect(wrapper.get('[role="alert"]').text()).toContain(expected)
  })

  it('logs out on 401', async () => {
    mockFetch(401, { code: 'UNAUTHORIZED', message: 'expired' })
    const wrapper = await mountPage()
    await openAndSubmit(wrapper)

    expect(localStorage.getItem('token')).toBeNull()
  })

  it('sends the walk-in request through visitService', async () => {
    const fetchMock = mockFetch()
    await visitService.createWalkIn({ patient_id: 'patient-1', keluhan: 'Darurat' })

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toContain('/visits/walk-in')
    expect(init.method).toBe('POST')
  })
})
