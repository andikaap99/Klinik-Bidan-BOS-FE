<template>
  <div class="rounded-3xl bg-white p-5 shadow-sm border border-slate-100 font-sans">
    <div class="flex items-start justify-between">
      <div>
        <div class="text-[11px] font-bold tracking-wider text-slate-400 uppercase">NOMOR ANTREAN ANDA</div>
        <span :class="statusBadgeClass" class="inline-block mt-1 text-xs font-semibold px-2 py-1 rounded-full">{{ statusLabel }}</span>
      </div>
      <div class="text-3xl font-extrabold text-pink-600">{{ formattedQueue }}</div>
    </div>
    <div class="mt-4 space-y-1 text-sm">
      <div class="flex justify-between items-center gap-2">
        <span class="text-slate-500">Nama Pasien</span>
        <span class="flex items-center gap-2 min-w-0">
          <span class="font-semibold text-slate-800 truncate">{{ patientName || '-' }}</span>
          <span v-if="noRm" class="text-[11px] font-semibold bg-pink-100 text-[#B81D75] px-2 py-0.5 rounded-full whitespace-nowrap">{{ noRm }}</span>
        </span>
      </div>
      <div class="flex justify-between"><span class="text-slate-500">Layanan</span><span class="font-semibold text-slate-800">{{ serviceName }}</span></div>
      <div class="flex justify-between"><span class="text-slate-500">Sesi</span><span class="font-semibold text-slate-800">{{ formattedSesi }}</span></div>
      <div class="flex justify-between"><span class="text-slate-500">Perkiraan Dipanggil</span><span class="font-semibold text-pink-600">{{ formattedTime }}</span></div>
    </div>
    <div class="grid grid-cols-3 gap-2 text-center bg-slate-50/80 p-3 rounded-2xl border border-slate-100 mt-4">
      <div>
        <div class="text-[11px] text-slate-500">Di Depan Anda</div>
        <div class="font-semibold text-slate-800">{{ antreanDiDepan }} Pasien</div>
      </div>
      <div>
        <div class="text-[11px] text-slate-500">Estimasi Tunggu</div>
        <div class="font-semibold text-slate-800">± {{ estimasiMenit }} Mnt</div>
      </div>
      <div>
        <div class="text-[11px] text-slate-500">Jam Dipanggil</div>
        <div class="font-semibold text-slate-800">{{ shortTime }}</div>
      </div>
    </div>
    <div class="mt-4 pt-3 border-t border-slate-100 space-y-2">
      <BaseButton block @click="openDetail">
        <Eye class="w-4 h-4" /> Detail Kunjungan
      </BaseButton>
      <BaseButton
        v-if="status === 'antre' || status === 'dipanggil'"
        variant="danger"
        block
        :loading="isCancelling"
        @click="showConfirm = true"
      >
        {{ isCancelling ? 'Membatalkan...' : 'Batalkan Kunjungan' }}
      </BaseButton>
    </div>
    <div v-if="showConfirm" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div class="bg-white rounded-2xl p-5 max-w-sm mx-4 shadow-xl text-center">
        <p class="text-slate-800 font-semibold mb-3">Batalkan kunjungan ini?</p>
        <div class="flex gap-2">
          <BaseButton variant="ghost" class="flex-1" @click="showConfirm = false">Tidak</BaseButton>
          <BaseButton variant="danger" class="flex-1" :loading="isCancelling" @click="confirmCancel">Ya, Batalkan</BaseButton>
        </div>
      </div>
    </div>

    <div v-if="showDetail" class="fixed inset-0 bg-black/40 flex items-center justify-center z-[60] px-4">
      <div class="bg-white rounded-2xl p-5 max-w-sm w-full shadow-xl max-h-[85vh] overflow-y-auto">
        <div class="flex items-start justify-between gap-2">
          <div class="font-bold text-slate-800">Detail Kunjungan</div>
          <button @click="closeDetail" class="text-gray-400">
            <X class="w-5 h-5" />
          </button>
        </div>

        <div v-if="isLoadingDetail" class="mt-4 space-y-2 animate-pulse">
          <div class="h-16 bg-slate-100 rounded-2xl"></div>
          <div class="h-3 bg-slate-100 rounded"></div>
          <div class="h-3 bg-slate-100 rounded"></div>
          <div class="h-3 w-4/5 bg-slate-100 rounded"></div>
          <div class="h-3 w-3/5 bg-slate-100 rounded"></div>
        </div>

        <div v-else-if="detailError" class="mt-4 text-center">
          <p class="text-sm text-rose-600">{{ detailError }}</p>
          <BaseButton variant="secondary" size="sm" class="mt-3" @click="loadDetail">
            Coba Lagi
          </BaseButton>
        </div>

        <div v-else-if="detail" class="mt-4">
          <div class="flex items-center justify-between bg-slate-50 rounded-2xl p-3">
            <div>
              <div class="text-[11px] text-slate-500">Nomor Antrean</div>
              <div class="text-2xl font-extrabold text-pink-600">{{ detail.queue_number }}</div>
            </div>
            <span class="text-xs font-semibold px-2 py-1 rounded-full" :class="statusBadge(detail.status)">
              {{ statusText(detail.status) }}
            </span>
          </div>

          <div class="mt-3 space-y-2 text-sm">
            <div class="flex justify-between items-center gap-3">
              <span class="text-slate-500">Nama Pasien</span>
              <span class="flex items-center gap-2 min-w-0">
                <span class="font-semibold text-slate-800 truncate">{{ detail.patient.nama_lengkap }}</span>
                <span class="text-[11px] font-semibold bg-pink-100 text-[#B81D75] px-2 py-0.5 rounded-full whitespace-nowrap">{{ detail.patient.no_rm }}</span>
              </span>
            </div>
            <div class="flex justify-between gap-3">
              <span class="text-slate-500">Layanan</span>
              <span class="font-semibold text-slate-800 text-right">{{ detail.service.nama }}</span>
            </div>
            <div class="flex justify-between gap-3">
              <span class="text-slate-500">Tanggal Kunjungan</span>
              <span class="font-semibold text-slate-800 text-right">{{ formatVisitDate(detail.visit_date) }}</span>
            </div>
            <div class="flex justify-between gap-3">
              <span class="text-slate-500">Sesi</span>
              <span class="font-semibold text-slate-800 text-right">{{ sesiLabel(detail.sesi) }}</span>
            </div>
            <div class="flex justify-between gap-3">
              <span class="text-slate-500">Keluhan</span>
              <span class="font-semibold text-slate-800 text-right">{{ detail.keluhan || '-' }}</span>
            </div>
            <div class="flex justify-between gap-3">
              <span class="text-slate-500">Waktu Pendaftaran</span>
              <span class="font-semibold text-slate-800 text-right">{{ formatDateTime(detail.registered_at) }}</span>
            </div>
            <div class="flex justify-between gap-3">
              <span class="text-slate-500">Mulai Pemeriksaan</span>
              <span class="font-semibold text-slate-800 text-right">
                {{ detail.started_at ? formatDateTime(detail.started_at) : 'Belum dimulai' }}
              </span>
            </div>
            <div class="flex justify-between gap-3">
              <span class="text-slate-500">Selesai Pemeriksaan</span>
              <span class="font-semibold text-slate-800 text-right">
                {{ detail.finished_at ? formatDateTime(detail.finished_at) : '-' }}
              </span>
            </div>
          </div>
        </div>

        <BaseButton block class="mt-4" @click="closeDetail">Tutup</BaseButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { Eye, X } from 'lucide-vue-next'
import BaseButton from '@/components/BaseButton.vue'
import type { VisitDetail } from '@/types/visit'

const emit = defineEmits(['cancel'])
const props = defineProps<{
  visitId: string
  queueNumber: number | string
  serviceName?: string
  sesi: string
  status: 'antre' | 'dipanggil' | 'diperiksa' | 'selesai' | 'batal'
  antreanDiDepan: number
  estimasiMenit: number
  perkiraanDipanggil: string
  patientName?: string
  noRm?: string
}>()

const isCancelling = ref(false)
const showConfirm = ref(false)
const showDetail = ref(false)
const detail = ref<VisitDetail | null>(null)
const isLoadingDetail = ref(false)
const detailError = ref('')

async function confirmCancel() {
  isCancelling.value = true
  emit('cancel', props.visitId)
  showConfirm.value = false
  isCancelling.value = false
}

async function loadDetail() {
  isLoadingDetail.value = true
  detailError.value = ''
  try {
    const base = import.meta.env.VITE_API_BASE_URL || '/api/v1'
    const res = await fetch(`${base}/visits/${props.visitId}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token') || ''}` },
    })
    if (!res.ok) throw new Error('LOAD_VISIT_FAILED')
    detail.value = (await res.json()) as VisitDetail
  } catch {
    detailError.value = 'Gagal memuat detail kunjungan. Silakan coba lagi.'
  } finally {
    isLoadingDetail.value = false
  }
}

function openDetail() {
  showDetail.value = true
  detail.value = null
  loadDetail()
}

function closeDetail() {
  showDetail.value = false
  detail.value = null
  detailError.value = ''
}

const formattedQueue = computed(() => String(props.queueNumber))
const formattedSesi = computed(() => sesiLabel(props.sesi))
const formattedTime = computed(() => formatTime(props.perkiraanDipanggil))
const shortTime = computed(() => formatTime(props.perkiraanDipanggil, true))

function sesiLabel(value: string): string {
  return value === 'pagi_siang' ? 'Pagi / Siang' : value === 'sore_malam' ? 'Sore / Malam' : value
}

function formatTime(iso: string, short = false) {
  const d = new Date(iso)
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return short ? `${hh}:${mm}` : `${hh}:${mm} WIB`
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

function formatVisitDate(value: string): string {
  const [year, month, day] = value.split('-')
  const monthName = month ? MONTHS[Number(month) - 1] : undefined
  if (!year || !day || !monthName) return value
  return `${Number(day)} ${monthName} ${year}`
}

function formatDateTime(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  const formatted = date.toLocaleString('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
  return `${formatted} WIB`
}

const STATUS_LABELS: Record<string, string> = {
  antre: 'Antre',
  dipanggil: 'Dipanggil',
  diperiksa: 'Diperiksa',
  selesai: 'Selesai',
  batal: 'Dibatalkan',
}

const STATUS_BADGES: Record<string, string> = {
  antre: 'bg-amber-100 text-amber-700',
  dipanggil: 'bg-blue-100 text-blue-700',
  diperiksa: 'bg-purple-100 text-purple-700',
  selesai: 'bg-green-100 text-green-700',
  batal: 'bg-red-100 text-red-700',
}

function statusText(status: string): string {
  return STATUS_LABELS[status] || status
}

function statusBadge(status: string): string {
  return STATUS_BADGES[status] || 'bg-slate-100 text-slate-700'
}

const statusLabel = computed(() => statusText(props.status))
const statusBadgeClass = computed(() => statusBadge(props.status))
</script>