<template>
  <div>
    <router-link
      :to="backTarget"
      class="text-[11px] font-medium text-ink-muted hover:text-ink inline-flex items-center gap-1"
    >
      <ArrowLeft class="w-3 h-3" /> {{ backLabel }}
    </router-link>

    <div v-if="isLoading" class="text-center py-8 text-xs text-ink-muted">
      Memuat detail rekam medis...
    </div>

    <div
      v-else-if="loadError"
      class="mt-2 bg-surface rounded-2xl border border-line p-4 text-center"
    >
      <p class="text-[13px] font-semibold text-ink">{{ loadError }}</p>
      <router-link
        :to="backTarget"
        class="inline-block mt-3 text-[11px] font-semibold text-brand px-2.5 py-1 rounded-md border border-line hover:bg-brand/5 transition-colors"
      >
        {{ backLabel }}
      </router-link>
    </div>

    <template v-else-if="visit">
      <div class="flex flex-wrap items-start justify-between gap-2 mt-2 mb-3">
        <div>
          <h1 class="text-xl font-bold text-ink leading-tight">{{ visit.patient.nama_lengkap }}</h1>
          <p class="text-xs text-ink-muted mt-0.5">
            Detail Rekam Medis (SOAP) ·
            <span class="tabular-nums">{{ visit.patient.no_rm }}</span>
          </p>
        </div>
        <div class="text-right">
          <p class="text-xs font-semibold text-ink tabular-nums">
            {{ formatDate(visit.visit_date) }}
          </p>
          <p class="text-[11px] text-ink-muted">{{ visit.service.nama }}</p>
        </div>
      </div>

      <div
        v-if="recordError"
        class="bg-surface rounded-2xl border border-line p-4 text-center text-xs text-ink-muted"
      >
        {{ recordError }}
      </div>

      <div v-else-if="medicalRecord" class="bg-surface rounded-2xl border border-line p-4 space-y-3">
        <div>
          <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Subjective
          </p>
          <p class="text-[13px] text-ink mt-1 whitespace-pre-line">
            {{ medicalRecord.subjective || '-' }}
          </p>
        </div>

        <div>
          <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Objective
          </p>
          <div v-if="objectiveEntries.length" class="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-1.5">
            <div
              v-for="[key, value] in objectiveEntries"
              :key="key"
              class="bg-page rounded-lg px-2.5 py-1.5"
            >
              <p class="text-[10px] uppercase tracking-wider text-ink-muted">{{ key }}</p>
              <p class="text-xs font-medium text-ink mt-0.5">{{ formatValue(value) }}</p>
            </div>
          </div>
          <p v-else class="text-xs text-ink-muted mt-1">-</p>
        </div>

        <div>
          <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Assessment
          </p>
          <p class="text-[13px] text-ink mt-1 whitespace-pre-line">
            {{ medicalRecord.assessment || '-' }}
          </p>
        </div>

        <div>
          <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">Plan</p>
          <p class="text-[13px] text-ink mt-1 whitespace-pre-line">
            {{ medicalRecord.plan || '-' }}
          </p>
        </div>

        <div>
          <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Detail Layanan
          </p>
          <div
            v-if="serviceDetailEntries.length"
            class="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-1.5"
          >
            <div
              v-for="[key, value] in serviceDetailEntries"
              :key="key"
              class="bg-page rounded-lg px-2.5 py-1.5"
            >
              <p class="text-[10px] uppercase tracking-wider text-ink-muted">{{ key }}</p>
              <p class="text-xs font-medium text-ink mt-0.5">{{ formatValue(value) }}</p>
            </div>
          </div>
          <p v-else class="text-xs text-ink-muted mt-1">-</p>
        </div>

        <div>
          <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Catatan untuk Pasien
          </p>
          <p class="text-[13px] text-ink mt-1 whitespace-pre-line">
            {{ medicalRecord.patient_note || '-' }}
          </p>
        </div>

        <div
          class="flex flex-wrap items-start justify-between gap-3 text-xs border-t border-line pt-2.5"
        >
          <span class="text-ink-muted">Jadwal Kontrol Berikutnya</span>
          <span class="font-semibold text-ink tabular-nums">
            {{ formatDate(medicalRecord.next_control_date) }}
          </span>
        </div>
        <p v-if="medicalRecord.created_at" class="text-[11px] text-ink-muted">
          Tercatat {{ formatDateTime(medicalRecord.created_at) }}
        </p>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
import { ApiError, visitService } from '@/services/visitService'
import type { MedicalRecordDetail, MedicalRecordValue } from '@/types/medicalRecord'
import type { VisitDetail } from '@/types/visit'
import { formatDate, formatDateTime } from '@/utils/date'

const route = useRoute()
const patientId = computed(() => String(route.params.patientId ?? ''))
const visitId = computed(() => String(route.params.visitId ?? ''))
const fromPath = computed(() => {
  const from = route.query.from
  return typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') ? from : null
})
const backTarget = computed(() => fromPath.value ?? `/bidan/rekam-medis/${patientId.value}`)
const backLabel = computed(() =>
  fromPath.value?.startsWith('/bidan/rekam-medis')
    ? 'Kembali ke Riwayat Pasien'
    : 'Kembali ke Detail Kunjungan',
)

const visit = ref<VisitDetail | null>(null)
const medicalRecord = ref<MedicalRecordDetail | null>(null)
const isLoading = ref(true)
const loadError = ref('')
const recordError = ref('')

const objectiveEntries = computed<[string, MedicalRecordValue][]>(() =>
  Object.entries(medicalRecord.value?.objective ?? {}),
)
const serviceDetailEntries = computed<[string, MedicalRecordValue][]>(() =>
  Object.entries(medicalRecord.value?.service_details ?? {}),
)

function formatValue(value: MedicalRecordValue): string {
  return value === null || value === '' ? '-' : String(value)
}

let loadSeq = 0

async function load() {
  const seq = ++loadSeq
  isLoading.value = true
  loadError.value = ''
  recordError.value = ''
  visit.value = null
  medicalRecord.value = null

  try {
    const [visitDetail, record] = await Promise.all([
      visitService.getVisitDetail(visitId.value),
      visitService.getMedicalRecord(visitId.value).catch((error: unknown) => {
        if (error instanceof ApiError && error.status === 404) return null
        throw error
      }),
    ])
    if (seq !== loadSeq) return
    visit.value = visitDetail
    medicalRecord.value = record
    if (!record) recordError.value = 'Rekam medis untuk kunjungan ini belum tersedia.'
  } catch (error) {
    if (seq !== loadSeq) return
    loadError.value =
      error instanceof ApiError && error.status === 404
        ? 'Data kunjungan tidak ditemukan.'
        : 'Gagal memuat detail rekam medis.'
  } finally {
    if (seq === loadSeq) isLoading.value = false
  }
}

watch(visitId, load, { immediate: true })
</script>
