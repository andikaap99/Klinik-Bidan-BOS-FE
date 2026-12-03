<template>
  <div class="min-h-screen bg-slate-50 pb-24">
    <TopHeader title="Daftar Pasien" />
    <div class="max-w-md mx-auto px-4 mt-4 space-y-4">
      <div>
        <div class="flex items-center justify-between mb-2 px-1">
          <div class="text-xs font-semibold text-gray-500">Pasien Terdaftar</div>
          <span class="text-xs bg-pink-100 text-[#B81D75] px-2 py-1 rounded-full"
            >{{ total }} Pasien</span
          >
        </div>
        <p class="text-[11px] text-gray-400 mb-3 px-1">
          Pasien yang terdaftar di akun Anda akan tampil di sini.
        </p>

        <div v-if="error" class="bg-white rounded-2xl shadow-sm p-4 text-center">
          <p class="text-sm text-rose-600">{{ error }}</p>
          <BaseButton variant="secondary" size="sm" class="mt-3" @click="loadPatients(0)">
            Muat Ulang
          </BaseButton>
        </div>

        <div v-if="isLoading" class="space-y-3">
          <div v-for="n in 2" :key="n" class="bg-white rounded-2xl shadow-sm p-4 animate-pulse">
            <div class="flex items-center justify-between">
              <div class="h-4 w-32 bg-slate-100 rounded"></div>
              <div class="h-4 w-16 bg-slate-100 rounded-full"></div>
            </div>
            <div class="mt-3 space-y-2">
              <div class="h-3 bg-slate-100 rounded"></div>
              <div class="h-3 w-4/5 bg-slate-100 rounded"></div>
              <div class="h-3 w-3/5 bg-slate-100 rounded"></div>
            </div>
          </div>
        </div>

        <div v-else-if="patients.length" class="space-y-3">
          <button
            v-for="p in patients"
            :key="p.id"
            @click="router.push(`/pasien/daftar-pasien/${p.id}`)"
            class="w-full text-left bg-white rounded-2xl shadow-sm p-4"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="font-semibold text-slate-800">{{ p.nama_lengkap }}</div>
              <div class="flex items-center gap-2">
                <span
                  class="text-[11px] font-semibold bg-pink-100 text-[#B81D75] px-2 py-0.5 rounded-full whitespace-nowrap"
                  >{{ p.no_rm }}</span
                >
                <ChevronRight class="w-4 h-4 text-gray-400" />
              </div>
            </div>
            <div class="mt-3 space-y-1 text-sm">
              <div class="flex justify-between">
                <span class="text-slate-500">Tanggal Lahir</span>
                <span class="font-medium text-slate-800">{{ formatDate(p.tanggal_lahir) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Jenis Kelamin</span>
                <span class="font-medium text-slate-800">{{ genderLabel(p.jenis_kelamin) }}</span>
              </div>
              <div class="flex justify-between gap-4">
                <span class="text-slate-500">Penanggung Jawab</span>
                <span class="font-medium text-slate-800 text-right">{{
                  p.nama_penanggung_jawab
                }}</span>
              </div>
            </div>
          </button>
          <BaseButton
            v-if="hasMore"
            variant="secondary"
            block
            :loading="isLoadingMore"
            @click="loadMore"
          >
            {{ isLoadingMore ? 'Memuat...' : 'Muat Lebih Banyak' }}
          </BaseButton>
        </div>

        <div v-else class="bg-white rounded-2xl shadow-sm p-5 text-center">
          <Users class="w-6 h-6 text-pink-500 mx-auto" />
          <p class="text-sm text-gray-500 mt-2">Belum ada pasien yang terdaftar pada akun ini.</p>
          <BaseButton class="mt-3" @click="goRegister('new')">
            Daftarkan Pasien Baru
          </BaseButton>
        </div>
      </div>
    </div>

    <BottomNav />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Search, UserPlus, Users, ChevronRight } from 'lucide-vue-next'
import BaseButton from '@/components/BaseButton.vue'
import TopHeader from '@/components/TopHeader.vue'
import BottomNav from '@/components/BottomNav.vue'
import type { PatientListResponse, PatientSummary } from '@/types/patient'

const router = useRouter()
const base = import.meta.env.VITE_API_BASE_URL || '/api/v1'

const PATIENT_LIMIT = 20
const patients = ref<PatientSummary[]>([])
const total = ref(0)
const error = ref('')
const isLoading = ref(false)
const isLoadingMore = ref(false)
const offset = ref(0)
const hasMore = computed(() => patients.value.length < total.value)

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

function formatDate(value: string): string {
  const [year, month, day] = value.split('-')
  const monthName = month ? MONTHS[Number(month) - 1] : undefined
  if (!year || !day || !monthName) return value
  return `${Number(day)} ${monthName} ${year}`
}

function genderLabel(value: string): string {
  if (value === 'L') return 'Laki-laki'
  if (value === 'P') return 'Perempuan'
  return '-'
}

function token(): string {
  return localStorage.getItem('token') || ''
}

async function loadPatients(nextOffset = 0) {
  const isReset = nextOffset === 0
  if (isReset) {
    isLoading.value = true
    error.value = ''
  } else {
    isLoadingMore.value = true
  }
  try {
    const res = await fetch(`${base}/patients?limit=${PATIENT_LIMIT}&offset=${nextOffset}`, {
      headers: { Authorization: `Bearer ${token()}` },
    })
    if (!res.ok) throw new Error('LOAD_PATIENTS_FAILED')
    const data = (await res.json()) as PatientListResponse
    patients.value = isReset ? data.items : [...patients.value, ...data.items]
    total.value = data.total
    offset.value = nextOffset + PATIENT_LIMIT
  } catch {
    error.value = 'Gagal memuat daftar pasien. Silakan coba lagi.'
  } finally {
    isLoading.value = false
    isLoadingMore.value = false
  }
}

function loadMore() {
  loadPatients(offset.value)
}

function goRegister(mode: 'new' | 'claim') {
  router.push({ path: '/pasien/reg-step1', query: { mode } })
}

onMounted(() => {
  loadPatients()
})
</script>
