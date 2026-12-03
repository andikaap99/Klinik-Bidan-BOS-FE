<template>
  <div class="min-h-screen bg-slate-50 pb-24">
    <TopHeader />

    <div class="max-w-md mx-auto px-4 mt-4">
      <div v-if="!isLoggedIn" class="text-center mt-2">
        <span class="inline-block bg-pink-100 text-[#B81D75] text-xs px-3 py-1 rounded-full"
          >Layanan Ibu & Anak Terpadu</span
        >
        <h1 class="text-xl font-bold text-slate-800 mt-3">
          Selamat Datang di Klinik Bersalin Bdn. Okti Susanti, S.Keb
        </h1>
        <p class="text-gray-500 text-sm mt-2">
          Sahabat Sehat Bunda & Buah Hati. Masuk atau buat akun untuk kemudahan antrean & riwayat
          pemeriksaan.
        </p>
        <div class="flex gap-3 mt-4">
          <router-link
            to="/pasien/login"
            class="flex-1 border border-[#B81D75] text-[#B81D75] rounded-full py-3 text-center font-semibold flex items-center justify-center gap-2"
          >
            <LogIn class="w-4 h-4" /> Masuk
          </router-link>
          <router-link
            to="/pasien/register"
            class="flex-1 bg-[#B81D75] text-white rounded-full py-3 text-center font-semibold flex items-center justify-center gap-2"
          >
            <UserPlus class="w-4 h-4" /> Daftar
          </router-link>
        </div>
      </div>
      <div v-else>
        <h1 class="text-xl font-bold text-slate-800">Selamat {{ greeting }}, {{ userName }}</h1>
        <p class="text-gray-500 text-sm mt-1">
          Semoga bunda dan calon buah hati senantiasa sehat dan bahagia.
        </p>
      </div>

      <div v-if="isLoggedIn && hasActiveQueue" class="mt-5">
        <QueueCard
          :visit-id="activeVisit?.id ?? ''"
          :queue-number="activeVisit?.queue_number ?? 0"
          :service-name="activeVisit?.service?.nama"
          :sesi="activeVisit?.sesi ?? ''"
          :status="activeVisit?.status ?? 'antre'"
          :patient-name="activeVisit?.patient?.nama_lengkap"
          :no-rm="activeVisit?.patient?.no_rm"
          :antrean-di-depan="estimation?.antrean_di_depan ?? 0"
          :estimasi-menit="estimation?.estimasi_menit ?? 0"
          :perkiraan-dipanggil="estimation?.perkiraan_dipanggil ?? ''"
          @cancel="handleCancel"
        />
      </div>

      <div class="mt-6">
        <div class="flex items-center justify-between">
          <h2 class="font-bold text-slate-800">Layanan</h2>
          <span class="text-xs bg-pink-100 text-[#B81D75] px-2 py-1 rounded-full">8 Layanan</span>
        </div>
        <p class="text-gray-500 text-sm mt-1">
          Berikut layanan kesehatan yang tersedia di klinik kami.
        </p>
        <div class="grid grid-cols-4 gap-3 mt-4">
          <div
            v-for="s in services"
            :key="s.name"
            class="flex flex-col items-center gap-1 p-3 rounded-2xl shadow-sm"
            :class="s.bg"
          >
            <component :is="s.icon" class="w-6 h-6" :class="s.color" />
            <span class="text-xs font-medium text-slate-700 text-center">{{ s.name }}</span>
          </div>
        </div>
        <p class="text-xs text-gray-500 text-center mt-10">
          Tekan tombol untuk melakukan kunjungan klinik
        </p>
        <BaseButton block class="mt-4" @click="goToRegistration">
          <ClipboardList class="w-4 h-4" /> Ambil Antrean
        </BaseButton>
      </div>
    </div>

    <div v-if="showBlocked" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div class="bg-white rounded-2xl p-5 max-w-sm mx-4 shadow-xl text-center">
        <p class="text-slate-800 font-semibold mb-3">
          Anda masih memiliki antrian aktif. Tunggu hingga diperiksa atau batalkan kunjungan
          terlebih dahulu.
        </p>
        <BaseButton @click="showBlocked = false">OK</BaseButton>
      </div>
    </div>
    <BottomNav />
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'HomeView' })
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import BaseButton from '@/components/BaseButton.vue'
import BottomNav from '@/components/BottomNav.vue'
import QueueCard from '@/components/QueueCard.vue'
import TopHeader from '@/components/TopHeader.vue'
import type { VisitApiSummary } from '@/types/visit'
import {
  Heart,
  Baby,
  Stethoscope,
  Activity,
  Pill,
  Syringe,
  Scan,
  HeartPulse,
  LogIn,
  UserPlus,
  ClipboardList,
} from 'lucide-vue-next'

const router = useRouter()
const isLoggedIn = ref(!!localStorage.getItem('user'))
const userName = ref(JSON.parse(localStorage.getItem('user') || '{}').nama_lengkap || 'Bunda Sarah')
const greeting = computed(() => {
  const h = new Date().getHours()
  if (h < 11) return 'Pagi'
  if (h < 15) return 'Siang'
  if (h < 18) return 'Sore'
  return 'Malam'
})
const hasActiveQueue = ref(false)
interface QueueEstimation {
  antrean_di_depan: number
  estimasi_menit: number
  perkiraan_dipanggil: string
}
const activeVisit = ref<VisitApiSummary | null>(null)
const showBlocked = ref(false)
const estimation = ref<QueueEstimation | null>(null)
onMounted(async () => {
  const token = localStorage.getItem('token')
  if (!token) return
  const res = await fetch(`${import.meta.env.VITE_API_BASE_URL || '/api/v1'}/visits?status=antre`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (res.ok) {
    const data = (await res.json()) as { items: VisitApiSummary[] }
    const lastVisit = data.items[data.items.length - 1]
    if (lastVisit) {
      hasActiveQueue.value = true
      activeVisit.value = lastVisit
    }
  }
  if (activeVisit.value?.id) {
    const eres = await fetch(
      `${import.meta.env.VITE_API_BASE_URL || '/api/v1'}/estimation?visit_id=${activeVisit.value.id}`,
      { headers: { Authorization: `Bearer ${token}` } },
    )
    if (eres.ok) estimation.value = (await eres.json()) as QueueEstimation
  }
})
const activeQueue = ref({
  queueNumber: 'B-014',
  currentCalled: 'B-012',
  remainingCount: 2,
  estimatedTime: '± 15 Mnt',
})

function login() {
  localStorage.setItem('user', JSON.stringify({ nama_lengkap: userName.value }))
  isLoggedIn.value = true
}
function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  localStorage.removeItem('hasActiveQueue')
  isLoggedIn.value = false
  hasActiveQueue.value = false
  userName.value = 'Bunda Sarah'
}
function takeQueue() {
  hasActiveQueue.value = true
}
async function handleCancel(id: string) {
  const token = localStorage.getItem('token')
  if (!token) return
  const base = import.meta.env.VITE_API_BASE_URL || '/api/v1'
  await fetch(`${base}/visits/${id}/cancel`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  })
  hasActiveQueue.value = false
  activeVisit.value = null
  estimation.value = null
}
function goToRegistration() {
  if (hasActiveQueue.value) {
    showBlocked.value = true
    return
  }
  localStorage.removeItem('selectedService')
  router.push('/pasien/reg-step1')
}

const services = [
  { name: 'Ibu Hamil', icon: Heart, bg: 'bg-pink-50', color: 'text-pink-500' },
  { name: 'Ibu Bersalin', icon: Baby, bg: 'bg-pink-50', color: 'text-pink-500' },
  { name: 'Imunisasi', icon: Syringe, bg: 'bg-sky-50', color: 'text-sky-500' },
  { name: 'KB', icon: Pill, bg: 'bg-sky-50', color: 'text-sky-500' },
  { name: 'Berobat', icon: Stethoscope, bg: 'bg-sky-50', color: 'text-sky-500' },
  { name: 'Pijat Bayi', icon: HeartPulse, bg: 'bg-pink-50', color: 'text-pink-500' },
  { name: 'USG', icon: Scan, bg: 'bg-sky-50', color: 'text-sky-500' },
  { name: 'Promil', icon: Activity, bg: 'bg-pink-50', color: 'text-pink-500' },
]
</script>
