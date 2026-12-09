import type {
  ChangePasswordPayload,
  ChangePasswordResponse,
  MeResponse,
  UpdateMePayload,
} from '@/types/auth'

const base = import.meta.env.VITE_API_BASE_URL || '/api/v1'

export class AccountApiError extends Error {
  readonly status: number
  readonly code?: string
  constructor(status: number, message: string, code?: string) {
    super(message)
    this.name = 'AccountApiError'
    this.status = status
    this.code = code
  }
}

async function authorizedRequest<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const token = localStorage.getItem('token')
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  })
  if (!res.ok) {
    const error = (await res.json().catch(() => null)) as { code?: string; message?: string } | null
    throw new AccountApiError(
      res.status,
      error?.message || error?.code || 'REQUEST_FAILED',
      error?.code,
    )
  }
  return res.json() as Promise<T>
}

export const authService = {
  async login(payload: { username: string; password: string }) {
    const res = await fetch(`${base}/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    if (!res.ok) throw new Error('INVALID_CREDENTIALS')
    return res.json()
  },
  async register(payload: { nama?: string; nama_lengkap?: string; whatsapp?: string; nomor_wa?: string; username: string; password: string }) {
    const body = { nama_lengkap: payload.nama_lengkap || payload.nama, nomor_wa: payload.nomor_wa || payload.whatsapp, username: payload.username, password: payload.password }
    const res = await fetch(`${base}/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    if (!res.ok) throw new Error('REGISTER_FAILED')
    return res.json()
  },
  getMe(): Promise<MeResponse> {
    return authorizedRequest<MeResponse>('/me')
  },
  updateMe(payload: UpdateMePayload): Promise<MeResponse> {
    return authorizedRequest<MeResponse>('/me', 'PATCH', payload)
  },
  changePassword(payload: ChangePasswordPayload): Promise<ChangePasswordResponse> {
    return authorizedRequest<ChangePasswordResponse>('/me/password', 'POST', payload)
  },
}