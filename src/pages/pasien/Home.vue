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
        <div v-if="isCarousel" class="mb-2 flex items-center justify-between px-1 text-xs">
          <span class="font-semibold text-[#B81D75]">
            {{ currentSlide + 1 }} dari {{ activeVisits.length }} Antrean
          </span>
          <span class="text-slate-500">Geser untuk antrean lainnya</span>
        </div>
        <div
          ref="carouselRef"
          class="flex overflow-x-auto"
          :class="isCarousel ? 'gap-3 snap-x snap-mandatory scrollbar-none pb-1' : ''"
          @scroll.passive="onCarouselScroll"
        >
          <div
            v-for="visit in activeVisits"
            :key="visit.id"
            :class="isCarousel ? 'w-[88%] shrink-0 snap-start' : 'w-full'"
          >
            <QueueCard
              :visit-id="visit.id"
              :queue-number="visit.queue_number"
              :service-name="visit.service.nama"
              :visit-date="visit.visit_date"
              :sesi="visit.sesi"
              :status="visit.status"
              :patient-name="visit.patient.nama_lengkap"
              :no-rm="visit.patient.no_rm"
              :antrean-di-depan="estimationFor(visit.id)?.antrean_di_depan ?? 0"
              :estimasi-menit="estimationFor(visit.id)?.estimasi_menit ?? 0"
              :perkiraan-dipanggil="estimationFor(visit.id)?.perkiraan_dipanggil ?? ''"
              @cancel="handleCancel"
            />
          </div>
        </div>
        <div v-if="isCarousel" class="mt-3 flex justify-center gap-1.5">
          <span
            v-for="(visit, index) in activeVisits"
            :key="visit.id"
            class="h-1.5 rounded-full transition-all"
            :class="index === currentSlide ? 'w-4 bg-[#B81D75]' : 'w-1.5 bg-pink-200'"
          />
        </div>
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
import type { VisitApiSummary, VisitEstimation } from '@/types/visit'
import { visitService } from '@/services/visitService'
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
const activeVisits = ref<VisitApiSummary[]>([])
const estimations = ref<Record<string, VisitEstimation>>({})
const carouselRef = ref<HTMLElement | null>(null)
const currentSlide = ref(0)
const hasActiveQueue = computed(() => activeVisits.value.length > 0)
const isCarousel = computed(() => activeVisits.value.length > 1)

onMounted(async () => {
  const token = localStorage.getItem('token')
  if (!token) return
  const { visits, estimations: fetchedEstimations } = await visitService
    .getActiveVisitsWithEstimations()
    .catch(() => ({
      visits: [] as VisitApiSummary[],
      estimations: {} as Record<string, VisitEstimation>,
    }))
  activeVisits.value = visits
  estimations.value = fetchedEstimations
})

function estimationFor(id: string): VisitEstimation | null {
  return estimations.value[id] ?? null
}

function onCarouselScroll() {
  const el = carouselRef.value
  if (!el) return
  const left = el.getBoundingClientRect().left
  let nearest = 0
  let min = Infinity
  Array.from(el.children).forEach((child, index) => {
    const distance = Math.abs(child.getBoundingClientRect().left - left)
    if (distance < min) {
      min = distance
      nearest = index
    }
  })
  currentSlide.value = nearest
}
async function handleCancel(id: string) {
  try {
    await visitService.cancelVisit(id)
    activeVisits.value = activeVisits.value.filter((visit) => visit.id !== id)
    const remaining = { ...estimations.value }
    delete remaining[id]
    estimations.value = remaining
    if (currentSlide.value > activeVisits.value.length - 1) {
      currentSlide.value = Math.max(0, activeVisits.value.length - 1)
    }
  } catch {
    // keep the card visible so the patient can retry
  }
}
function goToRegistration() {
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
