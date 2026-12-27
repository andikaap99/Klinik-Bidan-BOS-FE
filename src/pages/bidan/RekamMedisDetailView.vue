<template>
  <div>
    <router-link
      :to="backTarget"
      class="text-[11px] font-medium text-ink-muted hover:text-ink inline-flex items-center gap-1"
    >
      <ArrowLeft class="w-3 h-3" /> {{ backLabel }}
    </router-link>

    <div v-if="isLoading" class="text-center py-8 text-xs text-ink-muted">
      Memuat riwayat pasien...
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

    <template v-else-if="group">
      <div class="flex flex-wrap items-start justify-between gap-2 mt-2 mb-3">
        <div>
          <h1 class="text-xl font-bold text-ink leading-tight">{{ group.patient.nama_lengkap }}</h1>
          <p class="text-xs text-ink-muted mt-0.5">
            Riwayat rekam medis · <span class="tabular-nums">{{ group.patient.no_rm }}</span>
          </p>
        </div>
        <span class="text-[11px] font-semibold text-ink-muted px-2 py-0.5 rounded-md border border-line">
          {{ group.records.length }} riwayat
        </span>
      </div>

      <div class="bg-surface rounded-2xl p-4 border border-line">
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              <tr class="border-b border-line">
                <th class="px-3 py-2">TANGGAL KUNJUNGAN</th>
                <th class="px-3 py-2">LAYANAN</th>
                <th class="px-3 py-2">KELUHAN</th>
                <th class="px-3 py-2">CATATAN PASIEN</th>
                <th class="px-3 py-2">KONTROL BERIKUTNYA</th>
                <th class="px-3 py-2 text-right">AKSI</th>
              </tr>
            </thead>
            <tbody>
              <template v-if="group.records.length">
                <tr
                  v-for="record in group.records"
                  :key="record.visit_id"
                  class="border-b border-line/70 last:border-b-0 hover:bg-page transition-colors cursor-pointer"
                  @click="openRecord(record)"
                >
                  <td class="px-3 py-2 text-[13px] text-ink tabular-nums whitespace-nowrap">
                    {{ formatDate(record.visit_date) }}
                  </td>
                  <td class="px-3 py-2 text-[13px] text-ink">{{ record.service.nama }}</td>
                  <td class="px-3 py-2 text-xs text-ink">
                    <p class="line-clamp-2">{{ record.keluhan || '-' }}</p>
                  </td>
                  <td class="px-3 py-2 text-xs text-ink-muted">
                    <p class="line-clamp-2">{{ record.patient_note || '-' }}</p>
                  </td>
                  <td class="px-3 py-2 text-[13px] text-ink tabular-nums whitespace-nowrap">
                    {{ formatDate(record.next_control_date) }}
                  </td>
                  <td class="px-3 py-2 text-right">
                    <button
                      type="button"
                      class="text-[11px] font-semibold text-brand px-2.5 py-1 rounded-md border border-line hover:bg-brand/5 transition-colors whitespace-nowrap"
                      @click.stop="openRecord(record)"
                    >
                      Detail SOAP
                    </button>
                  </td>
                </tr>
              </template>
              <tr v-else>
                <td colspan="6" class="px-3 py-6 text-center text-xs text-ink-muted">
                  Belum ada riwayat rekam medis untuk pasien ini.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

    <div
      v-if="detailOpen"
      class="fixed inset-0 z-50 bg-black/40 flex items-center justify-center px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-label="Detail Rekam Medis"
      @click.self="closeDetail"
    >
      <div
        class="bg-surface rounded-2xl border border-line shadow-xl w-full max-w-2xl max-h-[85vh] overflow-y-auto p-4"
      >
        <div class="flex items-start justify-between gap-3">
          <div>
            <h2 class="text-sm font-bold text-ink">Detail Rekam Medis (SOAP)</h2>
            <p v-if="selectedRecord" class="text-[11px] text-ink-muted mt-0.5">
              {{ formatDate(selectedRecord.visit_date) }} ·
              {{ selectedRecord.service.nama }}
            </p>
          </div>
          <button
            type="button"
            aria-label="Tutup detail rekam medis"
            class="text-ink-muted hover:text-ink transition-colors shrink-0"
            @click="closeDetail"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <div v-if="isLoadingRecord" class="text-xs text-ink-muted py-6 text-center">
          Memuat detail rekam medis...
        </div>

        <div v-else-if="recordError" class="text-center py-6">
          <p class="text-xs text-ink-muted">{{ recordError }}</p>
          <button
            v-if="selectedRecord"
            type="button"
            class="mt-2 text-[11px] font-semibold text-brand hover:underline"
            @click="loadDetail(selectedRecord)"
          >
            Coba lagi
          </button>
        </div>

        <div v-else-if="medicalRecord" class="mt-3 space-y-3">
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

        <div class="flex justify-end mt-4">
          <button
            type="button"
            class="text-xs font-semibold text-ink px-3 py-1.5 rounded-lg border border-line hover:bg-page transition-colors"
            @click="closeDetail"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowLeft, X } from 'lucide-vue-next'
import { ApiError, visitService } from '@/services/visitService'
import type {
  MedicalRecordDetail,
  MedicalRecordEntry,
  MedicalRecordValue,
  PatientMedicalRecordGroup,
} from '@/types/medicalRecord'
import { formatDate, formatDateTime } from '@/utils/date'
import {
  recalledMedicalRecordGroup,
  rememberMedicalRecordGroup,
} from '@/utils/medicalRecordCache'

const route = useRoute()
const patientId = computed(() => String(route.params.patientId ?? ''))
const fromPath = computed(() => {
  const from = route.query.from
  return typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') ? from : null
})
const backTarget = computed(() => fromPath.value ?? '/bidan/rekam-medis')
const backLabel = computed(() =>
  fromPath.value ? 'Kembali ke Detail Kunjungan' : 'Kembali ke Rekam Medis',
)

const group = ref<PatientMedicalRecordGroup | null>(null)
const isLoading = ref(true)
const loadError = ref('')

const detailOpen = ref(false)
const selectedRecord = ref<MedicalRecordEntry | null>(null)
const medicalRecord = ref<MedicalRecordDetail | null>(null)
const isLoadingRecord = ref(false)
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
  const id = patientId.value
  isLoading.value = true
  loadError.value = ''
  group.value = null
  closeDetail()

  if (!id) {
    loadError.value = 'Data pasien tidak ditemukan.'
    isLoading.value = false
    return
  }

  const cached = recalledMedicalRecordGroup(id)
  if (cached) {
    group.value = cached
    isLoading.value = false
    return
  }

  try {
    const res = await visitService.getPatientMedicalHistory(id)
    if (seq !== loadSeq) return
    const found = res.items.find((item) => item.patient.id === id) ?? res.items[0] ?? null
    if (!found) {
      loadError.value = 'Riwayat rekam medis pasien tidak ditemukan.'
    } else {
      group.value = found
      rememberMedicalRecordGroup(found)
    }
  } catch {
    if (seq !== loadSeq) return
    loadError.value = 'Gagal memuat riwayat rekam medis pasien.'
  } finally {
    if (seq === loadSeq) isLoading.value = false
  }
}

let recordSeq = 0

async function loadDetail(record: MedicalRecordEntry) {
  const seq = ++recordSeq
  isLoadingRecord.value = true
  recordError.value = ''
  medicalRecord.value = null
  try {
    const detail = await visitService.getMedicalRecord(record.visit_id)
    if (seq !== recordSeq) return
    medicalRecord.value = detail
  } catch (error) {
    if (seq !== recordSeq) return
    recordError.value =
      error instanceof ApiError && error.status === 404
        ? 'Rekam medis untuk kunjungan ini belum tersedia.'
        : 'Gagal memuat detail rekam medis.'
  } finally {
    if (seq === recordSeq) isLoadingRecord.value = false
  }
}

function openRecord(record: MedicalRecordEntry) {
  selectedRecord.value = record
  detailOpen.value = true
  void loadDetail(record)
}

function closeDetail() {
  recordSeq++
  detailOpen.value = false
  selectedRecord.value = null
  medicalRecord.value = null
  recordError.value = ''
  isLoadingRecord.value = false
}

watch(patientId, load, { immediate: true })
</script>
