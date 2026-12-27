<template>
  <div>
    <router-link
      to="/bidan/riwayat"
      class="text-[11px] font-medium text-ink-muted hover:text-ink inline-flex items-center gap-1"
    >
      <ArrowLeft class="w-3 h-3" /> Kembali ke Riwayat Kunjungan
    </router-link>

    <div v-if="isLoading" class="text-center py-8 text-xs text-ink-muted">
      Memuat detail kunjungan...
    </div>

    <div
      v-else-if="!visit"
      class="mt-2 bg-surface rounded-2xl border border-line p-4 text-center"
    >
      <p class="text-[13px] font-semibold text-ink">{{ loadError }}</p>
      <router-link
        to="/bidan/riwayat"
        class="inline-block mt-3 text-[11px] font-semibold text-brand px-2.5 py-1 rounded-md border border-line hover:bg-brand/5 transition-colors"
      >
        Kembali ke Riwayat Kunjungan
      </router-link>
    </div>

    <template v-else>
      <div class="flex flex-wrap items-start justify-between gap-2 mt-2 mb-3">
        <div>
          <h1 class="text-xl font-bold text-ink leading-tight">{{ visit.patient.nama_lengkap }}</h1>
          <p class="text-xs text-ink-muted mt-0.5">
            Detail kunjungan · <span class="tabular-nums">{{ visit.patient.no_rm }}</span>
          </p>
        </div>
        <span
          class="text-[11px] font-semibold px-2 py-0.5 rounded-md border"
          :class="visitStatusStyle(visit.status).badge"
        >
          {{ visitStatusStyle(visit.status).label }}
        </span>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <section class="bg-surface rounded-2xl border border-line p-4">
          <h2 class="text-sm font-bold text-ink mb-2">Data Pasien</h2>
          <dl class="space-y-1.5 text-xs">
            <div class="flex items-start justify-between gap-3">
              <dt class="text-ink-muted">Nama Lengkap</dt>
              <dd class="font-semibold text-ink text-right">{{ visit.patient.nama_lengkap }}</dd>
            </div>
            <div class="flex items-start justify-between gap-3">
              <dt class="text-ink-muted">No. Rekam Medis</dt>
              <dd class="font-semibold text-ink tabular-nums">{{ visit.patient.no_rm }}</dd>
            </div>
          </dl>
        </section>

        <section class="bg-surface rounded-2xl border border-line p-4">
          <h2 class="text-sm font-bold text-ink mb-2">Data Kunjungan</h2>
          <dl class="space-y-1.5 text-xs">
            <div class="flex items-start justify-between gap-3">
              <dt class="text-ink-muted">Nomor Antrean</dt>
              <dd class="font-semibold text-ink tabular-nums">#{{ visit.queue_number }}</dd>
            </div>
            <div class="flex items-start justify-between gap-3">
              <dt class="text-ink-muted">Tanggal Kunjungan</dt>
              <dd class="font-semibold text-ink text-right tabular-nums">
                {{ formatDate(visit.visit_date) }}
              </dd>
            </div>
            <div class="flex items-start justify-between gap-3">
              <dt class="text-ink-muted">Sesi & Jam Praktik</dt>
              <dd class="font-medium text-ink text-right">{{ visitSessionLabel(visit.sesi) }}</dd>
            </div>
            <div class="flex items-start justify-between gap-3">
              <dt class="text-ink-muted">Layanan</dt>
              <dd class="font-medium text-ink text-right">{{ visit.service.nama }}</dd>
            </div>
          </dl>
        </section>
      </div>

      <section class="mt-3 bg-surface rounded-2xl border border-line p-4">
        <h2 class="text-sm font-bold text-ink">Keluhan & Linimasa Waktu</h2>

        <p class="text-[13px] text-ink mt-1.5 whitespace-pre-line">
          {{ visit.keluhan?.trim() || 'Tidak ada keluhan' }}
        </p>

        <dl class="mt-3 pt-3 border-t border-line space-y-1.5 text-xs">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <dt class="text-ink-muted">Terdaftar</dt>
            <dd class="font-semibold text-ink text-right tabular-nums">
              {{ formatDateTime(visit.registered_at) }}
            </dd>
          </div>
          <div
            v-if="visit.started_at"
            class="flex flex-wrap items-start justify-between gap-3"
          >
            <dt class="text-ink-muted">Mulai diperiksa</dt>
            <dd class="font-semibold text-ink text-right tabular-nums">
              {{ formatDateTime(visit.started_at) }}
            </dd>
          </div>
          <div
            v-if="visit.finished_at"
            class="flex flex-wrap items-start justify-between gap-3"
          >
            <dt class="text-ink-muted">Selesai diperiksa</dt>
            <dd class="font-semibold text-ink text-right tabular-nums">
              {{ formatDateTime(visit.finished_at) }}
            </dd>
          </div>
        </dl>
      </section>

      <section v-if="visit.status === 'selesai'" class="mt-3 bg-surface rounded-2xl border border-line p-4">
        <h2 class="text-sm font-bold text-ink">Rekam Medis</h2>

        <div v-if="isLoadingRecord" class="text-xs text-ink-muted mt-2">
          Memuat rekam medis...
        </div>

        <p v-else-if="!medicalRecord" class="text-xs text-ink-muted mt-2">
          {{ recordError || 'Tidak ada catatan rekam medis untuk kunjungan ini.' }}
        </p>

        <div v-else class="mt-3 space-y-3">
          <div v-if="medicalRecord.subjective">
            <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Subjective
            </p>
            <p class="text-[13px] text-ink mt-1 whitespace-pre-line">
              {{ medicalRecord.subjective }}
            </p>
          </div>

          <div v-if="objectiveEntries.length">
            <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Objective
            </p>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-1.5">
              <div
                v-for="[key, value] in objectiveEntries"
                :key="key"
                class="bg-page rounded-lg px-2.5 py-1.5"
              >
                <p class="text-[10px] uppercase tracking-wider text-ink-muted">{{ key }}</p>
                <p class="text-xs font-medium text-ink mt-0.5">{{ formatValue(value) }}</p>
              </div>
            </div>
          </div>

          <div v-if="medicalRecord.assessment">
            <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Assessment
            </p>
            <p class="text-[13px] text-ink mt-1 whitespace-pre-line">
              {{ medicalRecord.assessment }}
            </p>
          </div>

          <div v-if="medicalRecord.plan">
            <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Plan
            </p>
            <p class="text-[13px] text-ink mt-1 whitespace-pre-line">{{ medicalRecord.plan }}</p>
          </div>

          <div v-if="serviceDetailEntries.length">
            <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Detail Layanan
            </p>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-1.5">
              <div
                v-for="[key, value] in serviceDetailEntries"
                :key="key"
                class="bg-page rounded-lg px-2.5 py-1.5"
              >
                <p class="text-[10px] uppercase tracking-wider text-ink-muted">{{ key }}</p>
                <p class="text-xs font-medium text-ink mt-0.5">{{ formatValue(value) }}</p>
              </div>
            </div>
          </div>

          <div v-if="medicalRecord.patient_note">
            <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Catatan untuk Pasien
            </p>
            <p class="text-[13px] text-ink mt-1 whitespace-pre-line">
              {{ medicalRecord.patient_note }}
            </p>
          </div>

          <div
            v-if="medicalRecord.next_control_date"
            class="flex flex-wrap items-start justify-between gap-3 text-xs border-t border-line pt-2.5"
          >
            <span class="text-ink-muted">Jadwal Kontrol Berikutnya</span>
            <span class="font-semibold text-ink">{{ formatDate(medicalRecord.next_control_date) }}</span>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
import { ApiError, visitService } from '@/services/visitService'
import type { VisitDetail } from '@/types/visit'
import type {
  MedicalRecordDetail,
  MedicalRecordValue,
} from '@/types/medicalRecord'
import { visitSessionLabel } from '@/utils/visitSession'
import { visitStatusStyle } from '@/constants/visitStatus'

const route = useRoute()
const visitId = computed(() => String(route.params.visitId ?? ''))

const visit = ref<VisitDetail | null>(null)
const isLoading = ref(true)
const loadError = ref('')

const medicalRecord = ref<MedicalRecordDetail | null>(null)
const isLoadingRecord = ref(false)
const recordError = ref('')

const objectiveEntries = computed<[string, MedicalRecordValue][]>(() =>
  Object.entries(medicalRecord.value?.objective ?? {}),
)
const serviceDetailEntries = computed<[string, MedicalRecordValue][]>(() =>
  Object.entries(medicalRecord.value?.service_details ?? {}),
)

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

function formatDate(value?: string | null): string {
  if (!value) return '-'
  const [year, month, day] = value.split('-')
  const monthName = month ? MONTHS[Number(month) - 1] : undefined
  if (!year || !day || !monthName) return value
  return `${Number(day)} ${monthName} ${year}`
}

function formatDateTime(value?: string | null): string {
  if (!value) return '-'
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

function formatValue(value: MedicalRecordValue): string {
  return value === null || value === '' ? '-' : String(value)
}

async function loadMedicalRecord() {
  isLoadingRecord.value = true
  recordError.value = ''
  medicalRecord.value = null
  try {
    medicalRecord.value = await visitService.getMedicalRecord(visitId.value)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      recordError.value = 'Tidak ada catatan rekam medis untuk kunjungan ini.'
    } else {
      recordError.value = 'Gagal memuat rekam medis.'
    }
  } finally {
    isLoadingRecord.value = false
  }
}

async function loadVisit() {
  isLoading.value = true
  loadError.value = ''
  visit.value = null
  medicalRecord.value = null
  recordError.value = ''

  try {
    visit.value = await visitService.getVisitDetail(visitId.value)
  } catch (error) {
    loadError.value =
      error instanceof ApiError && error.status === 404
        ? 'Data kunjungan tidak ditemukan.'
        : 'Gagal memuat detail kunjungan.'
    isLoading.value = false
    return
  }

  isLoading.value = false
  if (visit.value.status === 'selesai') {
    await loadMedicalRecord()
  }
}

watch(visitId, loadVisit, { immediate: true })
</script>
