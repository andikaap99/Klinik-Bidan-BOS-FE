<template>
  <div class="min-h-screen bg-slate-50 pb-24">
    <TopHeader title="Riwayat Kunjungan" />
    <div class="max-w-md mx-auto px-4 mt-4 space-y-4">
      <div v-if="patients.length">
        <label for="riwayat-patient-filter" class="block text-xs font-semibold text-gray-500 mb-2 px-1">
          Pilih Pasien
        </label>
        <select
          id="riwayat-patient-filter"
          v-model="selectedPatientId"
          @change="loadRecords(0)"
          class="w-full bg-white border border-slate-200 rounded-xl px-3 py-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#B81D75]/30 focus:border-[#B81D75]"
        >
          <option value="">Semua Pasien</option>
          <option v-for="p in patients" :key="p.id" :value="p.id">
            {{ p.nama_lengkap }} ({{ p.no_rm }})
          </option>
        </select>
      </div>

      <div v-if="error" class="bg-white rounded-2xl shadow-sm p-4 text-center">
        <p class="text-sm text-rose-600">{{ error }}</p>
        <BaseButton variant="secondary" size="sm" class="mt-3" @click="loadRecords(0)">
          Muat Ulang
        </BaseButton>
      </div>

      <div v-else-if="isLoading" class="space-y-3">
        <div v-for="n in 2" :key="n" class="bg-white rounded-2xl shadow-sm p-4 animate-pulse">
          <div class="flex items-center justify-between">
            <div class="h-3 w-28 bg-slate-100 rounded"></div>
            <div class="h-4 w-16 bg-slate-100 rounded-full"></div>
          </div>
          <div class="mt-3 space-y-2">
            <div class="h-3 bg-slate-100 rounded"></div>
            <div class="h-3 w-4/5 bg-slate-100 rounded"></div>
            <div class="h-3 w-3/5 bg-slate-100 rounded"></div>
          </div>
        </div>
      </div>

      <div v-else-if="groups.length" class="space-y-5">
        <div v-for="group in groups" :key="group.patient.id" class="space-y-2">
          <div class="flex items-center justify-between gap-2 px-1">
            <div class="font-semibold text-slate-800">{{ group.patient.nama_lengkap }}</div>
            <span class="text-[11px] font-semibold bg-pink-100 text-[#B81D75] px-2 py-0.5 rounded-full whitespace-nowrap">
              {{ group.patient.no_rm }}
            </span>
          </div>

          <button
            v-for="rec in group.records"
            :key="rec.visit_id"
            @click="openDetail(rec, group.patient)"
            class="w-full text-left bg-white rounded-2xl shadow-sm p-4"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="text-sm font-semibold text-slate-800">{{ formatDate(rec.visit_date) }}</div>
              <span class="text-[11px] font-semibold bg-pink-50 text-[#B81D75] px-2 py-0.5 rounded-full whitespace-nowrap">
                {{ rec.service.nama }}
              </span>
            </div>
            <div v-if="rec.keluhan" class="mt-2 text-sm">
              <span class="text-slate-500">Keluhan: </span>
              <span class="text-slate-800">{{ rec.keluhan }}</span>
            </div>
            <div v-if="rec.patient_note" class="mt-1 text-sm text-slate-600 line-clamp-2">
              {{ rec.patient_note }}
            </div>
            <div
              v-if="rec.next_control_date"
              class="mt-2 bg-pink-50 text-[#B81D75] text-xs font-semibold rounded-xl px-3 py-2"
            >
              Kontrol Berikutnya: {{ formatDate(rec.next_control_date) }}
            </div>
            <div class="mt-2 flex items-center justify-end gap-1 text-xs font-semibold text-[#B81D75]">
              Lihat Detail <ChevronRight class="w-4 h-4" />
            </div>
          </button>

          <div v-if="!group.records.length" class="bg-white rounded-2xl shadow-sm p-4 text-sm text-gray-500">
            Belum ada riwayat pemeriksaan untuk pasien ini.
          </div>
        </div>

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
        <History class="w-6 h-6 text-pink-500 mx-auto" />
        <p class="text-sm text-gray-500 mt-2">
          {{
            selectedPatientId
              ? 'Belum ada riwayat pemeriksaan untuk pasien ini.'
              : 'Belum ada riwayat kunjungan pada akun ini.'
          }}
        </p>
        <BaseButton class="mt-3" @click="router.push('/pasien/reg-step1')">
          Daftar Kunjungan
        </BaseButton>
      </div>
    </div>

    <div v-if="detailOpen" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div class="bg-white rounded-2xl p-5 max-w-sm w-full shadow-xl max-h-[85vh] overflow-y-auto">
        <div class="flex items-start justify-between gap-2">
          <div class="font-bold text-slate-800">Detail Kunjungan</div>
          <button @click="closeDetail" class="text-gray-400">
            <X class="w-5 h-5" />
          </button>
        </div>

        <div v-if="detailEntry" class="mt-4">
          <div class="flex items-start justify-between gap-2">
            <div class="font-semibold text-slate-800">{{ detailPatient?.nama_lengkap }}</div>
            <span class="text-[11px] font-semibold bg-pink-100 text-[#B81D75] px-2 py-0.5 rounded-full whitespace-nowrap">
              {{ detailPatient?.no_rm }}
            </span>
          </div>
          <div class="mt-3 space-y-1 text-sm">
            <div class="flex justify-between">
              <span class="text-slate-500">Tanggal</span>
              <span class="font-medium text-slate-800">{{ formatDate(detailEntry.visit_date) }}</span>
            </div>
            <div class="flex justify-between gap-4">
              <span class="text-slate-500">Layanan</span>
              <span class="font-medium text-slate-800 text-right">{{ detailEntry.service.nama }}</span>
            </div>
            <div class="flex justify-between gap-4">
              <span class="text-slate-500">Keluhan</span>
              <span class="font-medium text-slate-800 text-right">{{ detailEntry.keluhan || '-' }}</span>
            </div>
          </div>

          <div class="mt-4 pt-3 border-t border-slate-100">
            <div class="text-xs font-semibold text-gray-500 mb-2">Catatan Bidan</div>
            <div v-if="isLoadingDetail" class="space-y-2 animate-pulse">
              <div class="h-3 bg-slate-100 rounded"></div>
              <div class="h-3 w-4/5 bg-slate-100 rounded"></div>
            </div>
            <p v-else-if="detailError" class="text-sm text-slate-600">{{ detailError }}</p>
            <p v-else-if="detailNote" class="text-sm text-slate-800">{{ detailNote }}</p>
            <p v-else class="text-sm text-gray-500">Belum ada catatan dari bidan.</p>

            <div
              v-if="!isLoadingDetail && detailNextControlDate"
              class="mt-3 bg-pink-50 text-[#B81D75] text-sm font-semibold rounded-xl px-3 py-2"
            >
              Kontrol Berikutnya: {{ formatDate(detailNextControlDate) }}
            </div>
          </div>
        </div>

        <BaseButton block class="mt-4" @click="closeDetail">Tutup</BaseButton>
      </div>
    </div>

    <BottomNav />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ChevronRight, History, X } from 'lucide-vue-next'
import BaseButton from '@/components/BaseButton.vue'
import TopHeader from '@/components/TopHeader.vue'
import BottomNav from '@/components/BottomNav.vue'
import type { PatientListResponse, PatientSummary } from '@/types/patient'
import type {
  MedicalRecordEntry,
  MedicalRecordListResponse,
  MedicalRecordPatient,
  PatientMedicalRecordGroup,
  VisitMedicalRecordDetail,
} from '@/types/medicalRecord'

const router = useRouter()
const base = import.meta.env.VITE_API_BASE_URL || '/api/v1'
const RECORD_LIMIT = 20

const patients = ref<PatientSummary[]>([])
const selectedPatientId = ref('')
const groups = ref<PatientMedicalRecordGroup[]>([])
const total = ref(0)
const offset = ref(0)
const isLoading = ref(false)
const isLoadingMore = ref(false)
const error = ref('')
const hasMore = computed(() => groups.value.length < total.value)

const detailOpen = ref(false)
const detailEntry = ref<MedicalRecordEntry | null>(null)
const detailPatient = ref<MedicalRecordPatient | null>(null)
const isLoadingDetail = ref(false)
const detailError = ref('')
const detailNote = ref('')
const detailNextControlDate = ref('')

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

function formatDate(value: string): string {
  const [year, month, day] = value.split('-')
  const monthName = month ? MONTHS[Number(month) - 1] : undefined
  if (!year || !day || !monthName) return value
  return `${Number(day)} ${monthName} ${year}`
}

function token(): string {
  return localStorage.getItem('token') || ''
}

async function loadPatients() {
  try {
    const res = await fetch(`${base}/patients?limit=20&offset=0`, {
      headers: { Authorization: `Bearer ${token()}` },
    })
    if (!res.ok) return
    const data = (await res.json()) as PatientListResponse
    patients.value = data.items
  } catch {
    patients.value = []
  }
}

async function loadRecords(nextOffset = 0) {
  const isReset = nextOffset === 0
  if (isReset) {
    isLoading.value = true
    error.value = ''
  } else {
    isLoadingMore.value = true
  }
  try {
    const params = new URLSearchParams({ limit: String(RECORD_LIMIT), offset: String(nextOffset) })
    if (selectedPatientId.value) params.set('patient_id', selectedPatientId.value)
    const res = await fetch(`${base}/medical_record?${params.toString()}`, {
      headers: { Authorization: `Bearer ${token()}` },
    })
    if (!res.ok) throw new Error('LOAD_RECORDS_FAILED')
    const data = (await res.json()) as MedicalRecordListResponse
    groups.value = isReset ? data.items : [...groups.value, ...data.items]
    total.value = data.total
    offset.value = nextOffset + RECORD_LIMIT
  } catch {
    error.value = 'Gagal memuat riwayat kunjungan. Silakan coba lagi.'
  } finally {
    isLoading.value = false
    isLoadingMore.value = false
  }
}

function loadMore() {
  loadRecords(offset.value)
}

async function openDetail(entry: MedicalRecordEntry, patient: MedicalRecordPatient) {
  detailOpen.value = true
  detailEntry.value = entry
  detailPatient.value = patient
  detailNote.value = ''
  detailNextControlDate.value = ''
  detailError.value = ''
  isLoadingDetail.value = true
  try {
    const res = await fetch(`${base}/visits/${entry.visit_id}/medical_record`, {
      headers: { Authorization: `Bearer ${token()}` },
    })
    if (res.status === 404) {
      detailError.value = 'Catatan pemeriksaan dari bidan untuk kunjungan ini belum tersedia.'
      return
    }
    if (!res.ok) throw new Error('LOAD_DETAIL_FAILED')
    const data = (await res.json()) as VisitMedicalRecordDetail
    detailNote.value = data.patient_note || ''
    detailNextControlDate.value = data.next_control_date || ''
  } catch {
    detailError.value = 'Gagal memuat catatan kunjungan. Silakan coba lagi.'
  } finally {
    isLoadingDetail.value = false
  }
}

function closeDetail() {
  detailOpen.value = false
  detailEntry.value = null
  detailPatient.value = null
}

onMounted(() => {
  loadPatients()
  loadRecords()
})
</script>
