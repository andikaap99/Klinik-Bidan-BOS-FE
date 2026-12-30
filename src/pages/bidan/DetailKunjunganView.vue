<template>
  <div v-if="isLoadingVisit" class="text-center py-8 text-xs text-ink-muted">
    Memuat data kunjungan...
  </div>

  <div v-else-if="visit" class="space-y-3">
    <div class="flex flex-wrap items-start justify-between gap-2">
      <div>
        <router-link
          to="/bidan/antrean"
          class="text-[11px] font-medium text-ink-muted hover:text-ink inline-flex items-center gap-1"
        >
          <ArrowLeft class="w-3 h-3" /> Kembali ke Daftar Antrean
        </router-link>
        <h1 class="text-xl font-bold text-ink mt-1 leading-tight">{{ visit.patient.nama_lengkap }}</h1>
        <p class="text-xs text-ink-muted mt-0.5">Detail kunjungan dan rekam medis pasien.</p>
      </div>
      <div class="flex items-center gap-2">
        <span
          class="text-[11px] font-semibold px-2 py-0.5 rounded-md border"
          :class="visitStatusStyle(visit.status).badge"
        >
          {{ visitStatusStyle(visit.status).label }}
        </span>
        <span class="text-xs text-ink-muted tabular-nums">{{ formatDate(visit.visit_date) }}</span>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-3">
      <section class="bg-surface rounded-2xl border border-line p-4">
        <h2 class="text-sm font-bold text-ink mb-2">Data Pasien</h2>
        <dl class="space-y-1.5 text-xs">
          <div class="flex items-start justify-between gap-3">
            <dt class="text-ink-muted">No. Rekam Medis</dt>
            <dd class="font-semibold text-ink tabular-nums">{{ visit.patient.no_rm }}</dd>
          </div>
          <div class="flex items-start justify-between gap-3">
            <dt class="text-ink-muted">Nama Lengkap</dt>
            <dd class="font-semibold text-ink text-right">{{ visit.patient.nama_lengkap }}</dd>
          </div>
          <div class="flex items-start justify-between gap-3">
            <dt class="text-ink-muted">Keluhan Awal</dt>
            <dd class="font-medium text-ink text-right">{{ visit.keluhan || '-' }}</dd>
          </div>
          <div class="flex items-start justify-between gap-3">
            <dt class="text-ink-muted">Waktu Pendaftaran</dt>
            <dd class="font-medium text-ink text-right">{{ formatDateTime(visit.registered_at) }}</dd>
          </div>
        </dl>
      </section>

      <section class="bg-surface rounded-2xl border border-line p-4">
        <h2 class="text-sm font-bold text-ink mb-2">Kunjungan</h2>
        <dl class="space-y-1.5 text-xs">
          <div class="flex items-start justify-between gap-3">
            <dt class="text-ink-muted">Tanggal Kunjungan</dt>
            <dd class="font-semibold text-ink text-right">{{ formatDate(visit.visit_date) }}</dd>
          </div>
          <div class="flex items-start justify-between gap-3">
            <dt class="text-ink-muted">Sesi & Jam Praktik</dt>
            <dd class="font-medium text-ink text-right">{{ visitSessionLabel(visit.sesi) }}</dd>
          </div>
          <div class="flex items-start justify-between gap-3">
            <dt class="text-ink-muted">Pilihan Layanan</dt>
            <dd class="font-medium text-ink text-right">{{ visit.service.nama }}</dd>
          </div>
          <div class="flex items-start justify-between gap-3">
            <dt class="text-ink-muted">Mulai Pemeriksaan</dt>
            <dd class="font-medium text-ink text-right">
              {{ visit.started_at ? formatDateTime(visit.started_at) : 'Belum dimulai' }}
            </dd>
          </div>
          <div class="flex items-start justify-between gap-3">
            <dt class="text-ink-muted">Selesai Pemeriksaan</dt>
            <dd class="font-medium text-ink text-right">
              {{ visit.finished_at ? formatDateTime(visit.finished_at) : '-' }}
            </dd>
          </div>
        </dl>
      </section>
    </div>

    <section class="bg-surface rounded-2xl border border-line p-4">
      <div class="flex flex-wrap items-start justify-between gap-3 mb-3">
        <div>
          <h2 class="text-sm font-bold text-ink">Hasil Pemeriksaan & Rekam Medis (SOAP)</h2>
          <p class="text-[11px] text-ink-muted mt-0.5">
            Subjective, objective, assessment, dan plan pemeriksaan kebidanan.
          </p>
        </div>
        <span v-if="medicalRecord?.created_at" class="text-[11px] text-ink-muted">
          Tercatat {{ formatDateTime(medicalRecord.created_at) }}
        </span>
      </div>

      <div v-if="isLoadingRecord" class="text-xs text-ink-muted">Memuat rekam medis...</div>

      <div v-else-if="recordError" class="text-xs text-ink-muted">
        {{ recordError }}
        <button type="button" class="font-semibold text-brand hover:underline ml-1" @click="loadMedicalRecord">
          Coba lagi
        </button>
      </div>

      <div v-else-if="medicalRecord" class="space-y-3">
        <div>
          <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Subjective
          </p>
          <p class="text-[13px] text-ink mt-0.5 whitespace-pre-line">
            {{ medicalRecord.subjective || '-' }}
          </p>
        </div>

        <div>
          <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Objective
          </p>
          <div
            v-if="objectiveEntries.length"
            class="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-1.5"
          >
            <div v-for="[key, value] in objectiveEntries" :key="key" class="bg-page rounded-lg p-2.5">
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
          <p class="text-[13px] text-ink mt-0.5 whitespace-pre-line">
            {{ medicalRecord.assessment || '-' }}
          </p>
        </div>

        <div>
          <p class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">Plan</p>
          <p class="text-[13px] text-ink mt-0.5 whitespace-pre-line">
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
              class="bg-page rounded-lg p-2.5"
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
          <p class="text-[13px] text-ink mt-0.5 whitespace-pre-line">
            {{ medicalRecord.patient_note || '-' }}
          </p>
        </div>

        <div class="flex items-start justify-between gap-3 text-xs border-t border-line pt-2.5">
          <span class="text-ink-muted">Jadwal Kontrol Berikutnya</span>
          <span class="font-semibold text-ink">{{ formatDate(medicalRecord.next_control_date) }}</span>
        </div>
      </div>

      <div v-else>
        <div
          v-if="visit.status === 'batal'"
          class="rounded-lg border border-status-batal-line bg-status-batal-soft p-2.5 text-xs text-status-batal-text"
        >
          Kunjungan ini dibatalkan, sehingga rekam medis tidak dapat diisi.
        </div>

        <template v-else>
          <div
            v-if="visit.status === 'antre'"
            class="rounded-lg border border-status-antre-line bg-status-antre-soft p-2.5 text-xs text-status-antre-text mb-3"
          >
            <p>
              Pasien masih berstatus antre. Panggil dan mulai pemeriksaan terlebih dahulu sebelum
              mengisi rekam medis.
            </p>
            <button
              type="button"
              :disabled="isUpdatingStatus"
              class="mt-1.5 bg-brand hover:bg-brand-strong text-white text-xs font-semibold px-3 py-1.5 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              @click="startExamination"
            >
              {{ isUpdatingStatus ? 'Memproses...' : 'Mulai Pemeriksaan' }}
            </button>
          </div>

          <form class="space-y-3" @submit.prevent="askSave">
            <fieldset
              :disabled="visit.status === 'antre'"
              class="space-y-3"
              :class="visit.status === 'antre' ? 'opacity-60' : ''"
            >
            <div>
              <label class="field-label">Subjective</label>
              <textarea
                v-model="soapForm.subjective"
                rows="2"
                placeholder="Keluhan / anamnesis subjektif"
                class="field-control mt-1"
              ></textarea>
            </div>

            <div>
              <p class="field-label mb-1.5">Objective — Tanda Vital</p>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label class="field-label">Tekanan Darah</label>
                  <input
                    v-model="objectiveForm.tekanan_darah"
                    placeholder="110/70"
                    class="field-control mt-1"
                  />
                </div>
                <div>
                  <label class="field-label">Berat Badan (kg)</label>
                  <input
                    v-model="objectiveForm.berat_badan"
                    type="number"
                    min="0"
                    step="0.1"
                    placeholder="58"
                    class="field-control mt-1"
                  />
                </div>
                <div>
                  <label class="field-label">DJJ (bpm)</label>
                  <input
                    v-model="objectiveForm.djj"
                    type="number"
                    min="0"
                    placeholder="140"
                    class="field-control mt-1"
                  />
                </div>
              </div>
              <div v-for="(row, index) in objectiveExtra" :key="index" class="flex gap-2 mt-1.5">
                <input v-model="row.key" placeholder="Nama field" class="field-control" />
                <input v-model="row.value" placeholder="Nilai" class="field-control" />
                <button
                  type="button"
                  class="text-xs font-semibold text-ink-muted hover:text-status-batal-text shrink-0 px-2"
                  @click="objectiveExtra.splice(index, 1)"
                >
                  Hapus
                </button>
              </div>
              <button
                type="button"
                class="text-xs font-semibold text-brand hover:underline mt-1.5"
                @click="objectiveExtra.push({ key: '', value: '' })"
              >
                + Tambah tanda vital lain
              </button>
            </div>

            <div>
              <p class="field-label mb-1.5">Service Details</p>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label class="field-label">HPHT</label>
                  <input v-model="serviceDetailsForm.hpht" type="date" class="field-control mt-1" />
                </div>
                <div>
                  <label class="field-label">Usia Kehamilan (minggu)</label>
                  <input
                    v-model="serviceDetailsForm.usia_kehamilan_minggu"
                    type="number"
                    min="0"
                    placeholder="12"
                    class="field-control mt-1"
                  />
                </div>
              </div>
              <div v-for="(row, index) in serviceDetailsExtra" :key="index" class="flex gap-2 mt-1.5">
                <input v-model="row.key" placeholder="Nama field" class="field-control" />
                <input v-model="row.value" placeholder="Nilai" class="field-control" />
                <button
                  type="button"
                  class="text-xs font-semibold text-ink-muted hover:text-status-batal-text shrink-0 px-2"
                  @click="serviceDetailsExtra.splice(index, 1)"
                >
                  Hapus
                </button>
              </div>
              <button
                type="button"
                class="text-xs font-semibold text-brand hover:underline mt-1.5"
                @click="serviceDetailsExtra.push({ key: '', value: '' })"
              >
                + Tambah detail layanan lain
              </button>
            </div>

            <div>
              <label class="field-label">Assessment</label>
              <textarea
                v-model="soapForm.assessment"
                rows="2"
                placeholder="Diagnosis / asesmen kebidanan"
                class="field-control mt-1"
              ></textarea>
            </div>

            <div>
              <label class="field-label">Plan</label>
              <textarea
                v-model="soapForm.plan"
                rows="2"
                placeholder="Rencana terapi, tindakan, dan edukasi"
                class="field-control mt-1"
              ></textarea>
            </div>

            <div>
              <label class="field-label">Catatan untuk Pasien</label>
              <textarea
                v-model="soapForm.patient_note"
                rows="2"
                placeholder="Catatan yang dapat dibaca pasien"
                class="field-control mt-1"
              ></textarea>
            </div>

            <div class="max-w-xs">
              <label class="field-label">Jadwal Kontrol Berikutnya</label>
              <input
                v-model="soapForm.next_control_date"
                type="date"
                class="field-control mt-1"
              />
            </div>
            </fieldset>

            <p class="text-xs text-ink-muted bg-page border border-line rounded-lg p-2.5">
              Rekam medis hanya dapat disimpan satu kali dan tidak dapat diubah setelah disimpan.
            </p>

            <p v-if="submitError" class="text-xs text-status-batal-text">{{ submitError }}</p>

            <div
              v-if="showConfirm"
              class="rounded-lg border border-line bg-page p-2.5 flex flex-wrap items-center justify-between gap-2.5"
            >
              <p class="text-xs text-ink">
                Simpan rekam medis sekarang? Data tidak dapat diubah setelah disimpan.
              </p>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  class="text-xs font-semibold text-ink-muted px-2.5 py-1 rounded-md border border-line hover:bg-surface transition-colors"
                  @click="showConfirm = false"
                >
                  Batal
                </button>
                <button
                  type="button"
                  :disabled="isSaving"
                  class="text-xs font-semibold text-white bg-brand hover:bg-brand-strong px-2.5 py-1 rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  @click="saveRecord"
                >
                  {{ isSaving ? 'Menyimpan...' : 'Ya, Simpan' }}
                </button>
              </div>
            </div>

            <button
              v-else
              type="submit"
              :disabled="!canSubmit || isSaving"
              class="bg-brand hover:bg-brand-strong text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Simpan Rekam Medis
            </button>
          </form>
        </template>
      </div>
    </section>

    <section class="bg-surface rounded-2xl border border-line p-4">
      <div class="flex items-start justify-between gap-3 mb-2">
        <div>
          <h2 class="text-sm font-bold text-ink">Riwayat Kedatangan Pasien</h2>
          <p class="text-[11px] text-ink-muted mt-0.5">
            Rekam medis kunjungan pasien sebelumnya.
          </p>
        </div>
      </div>

      <div v-if="isLoadingHistory" class="text-xs text-ink-muted">Memuat riwayat...</div>
      <div v-else-if="historyError" class="text-xs text-ink-muted">{{ historyError }}</div>
      <div v-else-if="!history.length" class="text-xs text-ink-muted">
        Belum ada riwayat kedatangan sebelumnya.
      </div>
      <div v-else>
        <div
          v-for="record in history"
          :key="record.visit_id"
          class="flex flex-wrap items-start justify-between gap-3 py-2 border-t border-line first:border-t-0 first:pt-0"
        >
          <div class="min-w-0">
            <p class="text-[13px] font-semibold text-ink">{{ formatDate(record.visit_date) }}</p>
            <p class="text-xs text-ink-muted mt-0.5">{{ record.service.nama }}</p>
            <p class="text-xs text-ink mt-1">{{ record.keluhan || 'Tanpa keluhan tercatat' }}</p>
            <p v-if="record.patient_note" class="text-xs text-ink-muted mt-1">
              Catatan: {{ record.patient_note }}
            </p>
            <p v-if="record.next_control_date" class="text-xs text-ink-muted mt-1">
              Kontrol berikutnya: {{ formatDate(record.next_control_date) }}
            </p>
          </div>
          <button
            type="button"
            class="text-[11px] font-semibold text-brand px-2.5 py-1 rounded-md border border-line hover:bg-page transition-colors shrink-0"
            @click="openPatientRecord(record.visit_id)"
          >
            Lihat Rekam Medis
          </button>
        </div>
      </div>
    </section>

    <div v-if="medicalRecord && visit.status === 'diperiksa'" class="flex justify-end pb-4">
      <button
        type="button"
        :disabled="isUpdatingStatus"
        class="bg-brand hover:bg-brand-strong text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        @click="completeVisit"
      >
        {{ isUpdatingStatus ? 'Memproses...' : 'Selesaikan Kunjungan' }}
      </button>
    </div>
  </div>

  <div v-else class="text-center py-8">
    <p class="text-[13px] font-semibold text-ink">
      {{ visitError || 'Data pasien tidak ditemukan.' }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
import { ApiError, visitService } from '../../services/visitService'
import type { VisitDetail } from '../../types/visit'
import type {
  MedicalRecordCreatePayload,
  MedicalRecordDetail,
  MedicalRecordValue,
  PatientMedicalHistoryRecord,
} from '../../types/medicalRecord'
import { visitSessionLabel } from '../../utils/visitSession'
import { visitStatusStyle } from '../../constants/visitStatus'

interface KeyValueRow {
  key: string
  value: string
}

const route = useRoute()
const router = useRouter()
const visitId = computed(() => String(route.params.visitId ?? ''))

const visit = ref<VisitDetail | null>(null)
const isLoadingVisit = ref(true)
const visitError = ref('')

const medicalRecord = ref<MedicalRecordDetail | null>(null)
const isLoadingRecord = ref(false)
const recordError = ref('')

const history = ref<PatientMedicalHistoryRecord[]>([])
const isLoadingHistory = ref(false)
const historyError = ref('')

const soapForm = reactive({
  subjective: '',
  assessment: '',
  plan: '',
  patient_note: '',
  next_control_date: '',
})
const objectiveForm = reactive({ tekanan_darah: '', berat_badan: '', djj: '' })
const serviceDetailsForm = reactive({ hpht: '', usia_kehamilan_minggu: '' })
const objectiveExtra = ref<KeyValueRow[]>([])
const serviceDetailsExtra = ref<KeyValueRow[]>([])

const isUpdatingStatus = ref(false)
const isSaving = ref(false)
const showConfirm = ref(false)
const submitError = ref('')

const canSubmit = computed(
  () =>
    !!visit.value &&
    (visit.value.status === 'diperiksa' || visit.value.status === 'selesai') &&
    !medicalRecord.value,
)

const objectiveEntries = computed<[string, MedicalRecordValue][]>(() =>
  Object.entries(medicalRecord.value?.objective ?? {}),
)
const serviceDetailEntries = computed<[string, MedicalRecordValue][]>(() =>
  Object.entries(medicalRecord.value?.service_details ?? {}),
)

function resetForm() {
  soapForm.subjective = ''
  soapForm.assessment = ''
  soapForm.plan = ''
  soapForm.patient_note = ''
  soapForm.next_control_date = ''
  objectiveForm.tekanan_darah = ''
  objectiveForm.berat_badan = ''
  objectiveForm.djj = ''
  serviceDetailsForm.hpht = ''
  serviceDetailsForm.usia_kehamilan_minggu = ''
  objectiveExtra.value = []
  serviceDetailsExtra.value = []
  showConfirm.value = false
  submitError.value = ''
}

async function loadMedicalRecord() {
  isLoadingRecord.value = true
  recordError.value = ''
  try {
    medicalRecord.value = await visitService.getMedicalRecord(visitId.value)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      medicalRecord.value = null
    } else {
      recordError.value = 'Gagal memuat rekam medis.'
    }
  } finally {
    isLoadingRecord.value = false
  }
}

async function loadHistory(patientId: string) {
  isLoadingHistory.value = true
  historyError.value = ''
  try {
    const res = await visitService.getPatientMedicalHistory(patientId)
    history.value = res.items.flatMap((group) => group.records)
  } catch {
    historyError.value = 'Gagal memuat riwayat kedatangan pasien.'
  } finally {
    isLoadingHistory.value = false
  }
}

async function loadVisit() {
  isLoadingVisit.value = true
  visitError.value = ''
  medicalRecord.value = null
  history.value = []
  resetForm()

  try {
    visit.value = await visitService.getVisitDetail(visitId.value)
  } catch {
    visit.value = null
    visitError.value = 'Data kunjungan tidak ditemukan.'
    isLoadingVisit.value = false
    return
  }

  isLoadingVisit.value = false
  await Promise.all([loadMedicalRecord(), loadHistory(visit.value.patient.id)])
}

watch(visitId, loadVisit, { immediate: true })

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

function buildObjective(): Record<string, string | number> {
  const result: Record<string, string | number> = {}
  const tekananDarah = objectiveForm.tekanan_darah.trim()
  if (tekananDarah) result.tekanan_darah = tekananDarah
  const beratBadan = Number(objectiveForm.berat_badan)
  if (objectiveForm.berat_badan.trim() && Number.isFinite(beratBadan)) {
    result.berat_badan = beratBadan
  }
  const djj = Number(objectiveForm.djj)
  if (objectiveForm.djj.trim() && Number.isFinite(djj)) result.djj = djj
  for (const row of objectiveExtra.value) {
    const key = row.key.trim()
    const value = row.value.trim()
    if (key && value) result[key] = value
  }
  return result
}

function buildServiceDetails(): Record<string, string | number> {
  const result: Record<string, string | number> = {}
  if (serviceDetailsForm.hpht) result.hpht = serviceDetailsForm.hpht
  const usia = Number(serviceDetailsForm.usia_kehamilan_minggu)
  if (serviceDetailsForm.usia_kehamilan_minggu.trim() && Number.isFinite(usia)) {
    result.usia_kehamilan_minggu = usia
  }
  for (const row of serviceDetailsExtra.value) {
    const key = row.key.trim()
    const value = row.value.trim()
    if (key && value) result[key] = value
  }
  return result
}

function buildPayload(): MedicalRecordCreatePayload {
  const payload: MedicalRecordCreatePayload = {}
  if (soapForm.subjective.trim()) payload.subjective = soapForm.subjective.trim()
  if (soapForm.assessment.trim()) payload.assessment = soapForm.assessment.trim()
  if (soapForm.plan.trim()) payload.plan = soapForm.plan.trim()
  if (soapForm.patient_note.trim()) payload.patient_note = soapForm.patient_note.trim()
  if (soapForm.next_control_date) payload.next_control_date = soapForm.next_control_date

  const objective = buildObjective()
  if (Object.keys(objective).length) payload.objective = objective
  const serviceDetails = buildServiceDetails()
  if (Object.keys(serviceDetails).length) payload.service_details = serviceDetails

  return payload
}

function askSave() {
  if (!canSubmit.value) return
  submitError.value = ''
  showConfirm.value = true
}

async function saveRecord() {
  if (!visit.value || !canSubmit.value) return
  isSaving.value = true
  submitError.value = ''
  try {
    medicalRecord.value = await visitService.createMedicalRecord(
      visit.value.id,
      buildPayload(),
    )
    showConfirm.value = false
    resetForm()
    await loadHistory(visit.value.patient.id)
  } catch (error) {
    if (error instanceof ApiError && error.status === 409 && error.code === 'RECORD_EXISTS') {
      showConfirm.value = false
      await loadMedicalRecord()
      submitError.value = 'Rekam medis untuk kunjungan ini sudah tersimpan.'
    } else if (
      error instanceof ApiError &&
      error.status === 409 &&
      error.code === 'VISIT_NOT_EXAMINABLE'
    ) {
      submitError.value =
        'Rekam medis belum dapat disimpan. Pasien harus berstatus diperiksa atau selesai.'
    } else {
      submitError.value = 'Gagal menyimpan rekam medis. Silakan coba lagi.'
    }
  } finally {
    isSaving.value = false
  }
}

async function startExamination() {
  if (!visit.value) return
  isUpdatingStatus.value = true
  try {
    visit.value = await visitService.updateVisitStatus(visit.value.id, 'diperiksa')
  } catch {
    submitError.value = 'Gagal mengubah status kunjungan menjadi diperiksa.'
  } finally {
    isUpdatingStatus.value = false
  }
}

async function completeVisit() {
  if (!visit.value) return
  isUpdatingStatus.value = true
  try {
    visit.value = await visitService.updateVisitStatus(visit.value.id, 'selesai')
  } catch {
    submitError.value = 'Gagal menyelesaikan kunjungan.'
  } finally {
    isUpdatingStatus.value = false
  }
}

function openPatientRecord(visitId: string) {
  if (!visit.value) return
  router.push({
    name: 'bidan-rekam-medis-soap',
    params: { patientId: visit.value.patient.id, visitId },
    query: { from: route.path },
  })
}
</script>
