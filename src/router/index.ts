import { createRouter, createWebHistory } from 'vue-router'
import Home from '../pages/pasien/Home.vue'
import Login from '../pages/pasien/Login.vue'
import Register from '../pages/pasien/Register.vue'
import Profile from '../pages/pasien/ProfileView.vue'
import PatientsView from '../pages/pasien/PatientsView.vue'
import PatientDetailView from '../pages/pasien/PatientDetailView.vue'
import RiwayatKunjunganView from '../pages/pasien/RiwayatKunjunganView.vue'
import EditProfileView from '../pages/pasien/EditProfileView.vue'
import RegStep1 from '../pages/pasien/RegStep1.vue'
import RegStep2 from '../pages/pasien/RegStep2.vue'
import RegResult from '../pages/pasien/RegResult.vue'
import ChangePasswordView from '../pages/pasien/ChangePasswordView.vue'
import BidanLogin from '../pages/bidan/BidanLoginView.vue'
import BidanDashboard from '../pages/bidan/BidanDashboardView.vue'
import PasienAntrean from '../pages/bidan/PasienAntreanView.vue'
import RiwayatKunjunganBidan from '../pages/bidan/RiwayatKunjunganView.vue'
import RiwayatDetailBidan from '../pages/bidan/RiwayatDetailView.vue'
import ProfilBidan from '../pages/bidan/ProfilView.vue'
import DetailKunjungan from '../pages/bidan/DetailKunjunganView.vue'
import RekamMedisBidan from '../pages/bidan/RekamMedisView.vue'
import RekamMedisDetailBidan from '../pages/bidan/RekamMedisDetailView.vue'
import BidanLayout from '../components/BidanLayout.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/pasien/home' },
    { path: '/pasien/home', name: 'pasien-home', component: Home },
    { path: '/pasien/login', name: 'pasien-login', component: Login },
    { path: '/pasien/register', name: 'pasien-register', component: Register },
{ path: '/pasien/profile', name: 'pasien-profile', component: Profile, meta: { requiresAuth: true } },
{ path: '/pasien/daftar-pasien', name: 'pasien-patients', component: PatientsView, meta: { requiresAuth: true } },
{ path: '/pasien/daftar-pasien/:id', name: 'pasien-patient-detail', component: PatientDetailView, meta: { requiresAuth: true } },
{ path: '/pasien/riwayat-kunjungan', name: 'pasien-riwayat-kunjungan', component: RiwayatKunjunganView, meta: { requiresAuth: true } },
{ path: '/pasien/edit-profile', name: 'pasien-edit-profile', component: EditProfileView, meta: { requiresAuth: true } },
{ path: '/pasien/change-password', name: 'pasien-change-password', component: ChangePasswordView, meta: { requiresAuth: true } },

{ path: '/pasien/reg-step1', name: 'pasien-reg-step1', component: RegStep1, meta: { requiresAuth: true } },
{ path: '/pasien/reg-step2', name: 'pasien-reg-step2', component: RegStep2, meta: { requiresAuth: true } },
{ path: '/pasien/reg-result', name: 'pasien-reg-result', component: RegResult, meta: { requiresAuth: true } },
    { path: '/bidan/login', name: 'bidan-login', component: BidanLogin, alias: '/login' },
{ path: '/bidan', component: BidanLayout, redirect: '/bidan/dashboard', meta: { requiresAuth: true }, children: [
  { path: 'dashboard', name: 'bidan-dashboard', component: BidanDashboard },
  { path: 'profil', name: 'bidan-profil', component: ProfilBidan },
  { path: 'antrean', name: 'bidan-antrean', component: PasienAntrean },
  { path: 'riwayat', name: 'bidan-riwayat', component: RiwayatKunjunganBidan },
  { path: 'riwayat/:visitId', name: 'bidan-riwayat-detail', component: RiwayatDetailBidan },
  { path: 'antrean/:visitId', name: 'bidan-antrean-detail', component: DetailKunjungan },
  { path: 'rekam-medis', name: 'bidan-rekam-medis', component: RekamMedisBidan },
  { path: 'rekam-medis/:patientId', name: 'bidan-rekam-medis-detail', component: RekamMedisDetailBidan },
] },
  ],
})

function userRole(): string {
  try {
    const user = JSON.parse(localStorage.getItem('user') || 'null') as { role?: string } | null
    return user?.role || ''
  } catch {
    return ''
  }
}

router.beforeEach((to) => {
  const isBidanArea = to.path.startsWith('/bidan')
  if (!to.meta.requiresAuth) return true
  if (!localStorage.getItem('token')) {
    return {
      path: isBidanArea ? '/bidan/login' : '/pasien/login',
      query: { redirect: to.fullPath },
    }
  }
  const role = userRole()
  if (isBidanArea && role === 'pasien') return '/pasien/home'
  if (!isBidanArea && role === 'bidan') return '/bidan/antrean'
  return true
})

export default router