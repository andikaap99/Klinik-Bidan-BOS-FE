export interface User {
  id: string
  username: string
  nama: string
  whatsapp: string
}

export interface LoginPayload {
  username: string
  password: string
}

export interface RegisterPayload {
  username: string
  nama: string
  whatsapp: string
  password: string
}

export interface AuthResponse {
  user: User
  token: string
}

export type AccountRole = 'pasien' | 'bidan' | 'admin'

export interface MeResponse {
  id: string
  username: string
  nama_lengkap: string
  nomor_wa: string | null
  role: AccountRole
}

export interface UpdateMePayload {
  nama_lengkap: string
  nomor_wa: string
}

export interface ChangePasswordPayload {
  password_lama: string
  password_baru: string
}

export interface ChangePasswordResponse {
  message: string
}
