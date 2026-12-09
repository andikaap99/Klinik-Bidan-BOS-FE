import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { MeResponse } from '@/types/auth'

interface StoredUser {
  id?: string
  username?: string
  nama_lengkap?: string
  nama?: string
  nomor_wa?: string | null
  whatsapp?: string | null
  role?: MeResponse['role']
}

function readStoredUser(): MeResponse | null {
  try {
    const raw = localStorage.getItem('user')
    if (!raw) return null
    const user = JSON.parse(raw) as StoredUser
    if (!user.id) return null
    return {
      id: user.id,
      username: user.username ?? '',
      nama_lengkap: user.nama_lengkap ?? user.nama ?? 'Bidan',
      nomor_wa: user.nomor_wa ?? user.whatsapp ?? null,
      role: user.role ?? 'bidan',
    }
  } catch {
    return null
  }
}

export const useProfileStore = defineStore('profile', () => {
  const profile = ref<MeResponse | null>(readStoredUser())

  function syncFromStorage() {
    profile.value = readStoredUser() ?? profile.value
  }

  function setProfile(me: MeResponse) {
    profile.value = me
    localStorage.setItem('user', JSON.stringify(me))
  }

  return { profile, syncFromStorage, setProfile }
})
