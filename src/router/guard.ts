import type { RouteLocationNormalized, RouteLocationRaw } from 'vue-router'

function userRole(): string {
  try {
    const user = JSON.parse(localStorage.getItem('user') || 'null') as { role?: string } | null
    return user?.role || ''
  } catch {
    return ''
  }
}

export function roleGuard(
  to: Pick<RouteLocationNormalized, 'path' | 'meta' | 'fullPath'>,
): true | RouteLocationRaw {
  const isBidanArea = to.path.startsWith('/bidan')
  const isPasienArea = to.path.startsWith('/pasien')
  const token = localStorage.getItem('token')
  const role = userRole()
  if (token && isPasienArea && role === 'bidan') return '/bidan/antrean'
  if (token && isBidanArea && role === 'pasien') return '/pasien/home'
  if (!to.meta.requiresAuth) return true
  if (!token) {
    return {
      path: isBidanArea ? '/bidan/login' : '/pasien/login',
      query: { redirect: to.fullPath },
    }
  }
  return true
}
