import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { roleGuard } from '@/router/guard'
import BidanLogin from '@/pages/bidan/BidanLoginView.vue'
import PasienLogin from '@/pages/pasien/Login.vue'
import { authService } from '@/services/authService'

vi.mock('@/services/authService', () => ({
  authService: { login: vi.fn<typeof authService.login>() },
}))

const testRouter = () =>
  createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div />' } },
      { path: '/bidan/login', component: { template: '<div />' } },
      { path: '/bidan/dashboard', component: { template: '<div />' } },
      { path: '/pasien/login', component: { template: '<div />' } },
      { path: '/pasien/home', component: { template: '<div />' } },
    ],
  })

afterEach(() => {
  localStorage.clear()
  vi.mocked(authService.login).mockReset()
})

const to = (path: string, requiresAuth = false) => ({ path, fullPath: path, meta: { requiresAuth } })

describe('role guard', () => {
  it('blocks logged-in bidan from patient pages', () => {
    localStorage.setItem('token', 'bidan-token')
    localStorage.setItem('user', JSON.stringify({ role: 'bidan' }))
    expect(roleGuard(to('/pasien/home'))).toBe('/bidan/antrean')
    expect(roleGuard(to('/pasien/profile', true))).toBe('/bidan/antrean')
  })

  it('allows guests to open public patient pages', () => {
    expect(roleGuard(to('/pasien/home'))).toBe(true)
  })
})

async function submitLogin(component: typeof BidanLogin | typeof PasienLogin, username: string) {
  const r = testRouter()
  await r.push('/')
  await r.isReady()
  const wrapper = mount(component, { global: { plugins: [r] } })
  const inputs = wrapper.findAll('input')
  await inputs[0]!.setValue(username)
  await inputs[1]!.setValue('rahasia')
  await wrapper.get('form').trigger('submit')
  await flushPromises()
}

describe('login clears previous session', () => {
  it('clears old session when bidan logs in', async () => {
    localStorage.setItem('token', 'old-patient-token')
    localStorage.setItem('user', JSON.stringify({ role: 'pasien', nama_lengkap: 'Pasien Lama' }))
    localStorage.setItem('regPatient', 'stale')
    vi.mocked(authService.login).mockResolvedValue({
      access_token: 'bidan-token',
      user: { id: '1', username: 'bidan1', nama_lengkap: 'Bidan', role: 'bidan' },
    })

    await submitLogin(BidanLogin, 'bidan1')

    expect(localStorage.getItem('token')).toBe('bidan-token')
    expect(JSON.parse(localStorage.getItem('user') || '{}').role).toBe('bidan')
    expect(localStorage.getItem('regPatient')).toBeNull()
  })

  it('clears old session when patient logs in', async () => {
    localStorage.setItem('token', 'old-bidan-token')
    localStorage.setItem('user', JSON.stringify({ role: 'bidan', nama_lengkap: 'Bidan Lama' }))
    localStorage.setItem('regPatient', 'stale')
    vi.mocked(authService.login).mockResolvedValue({
      access_token: 'pasien-token',
      user: { id: '2', username: 'siti', nama_lengkap: 'Siti', role: 'pasien' },
    })

    await submitLogin(PasienLogin, 'siti')

    expect(localStorage.getItem('token')).toBe('pasien-token')
    expect(JSON.parse(localStorage.getItem('user') || '{}').role).toBe('pasien')
    expect(localStorage.getItem('regPatient')).toBeNull()
  })
})
