<template>
  <div class="min-h-screen bg-slate-50 pb-24">
    <TopHeader title="Registrasi Pasien (3/3)" back="/pasien/reg-step2" />
    <div class="max-w-md mx-auto px-4 mt-4">
      <template v-if="!result">
        <div v-if="draft" class="space-y-4">
          <div class="bg-white rounded-2xl p-4 shadow-sm">
            <h2 class="font-bold text-slate-800 mb-3">Identitas Pasien</h2>
            <div class="flex items-start justify-between gap-2">
              <div class="font-semibold text-slate-800">{{ patient?.nama_lengkap || '-' }}</div>
              <span
                v-if="patient?.no_rm"
                class="text-[11px] font-semibold bg-pink-100 text-[#B81D75] px-2 py-0.5 rounded-full whitespace-nowrap"
                >{{ patient.no_rm }}</span
              >
            </div>
            <div class="mt-3 space-y-1 text-sm">
              <div class="flex justify-between">
                <span class="text-slate-500">Tanggal Lahir</span>
                <span class="font-medium text-slate-800">{{ formatDate(patient?.tanggal_lahir || '') }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Jenis Kelamin</span>
                <span class="font-medium text-slate-800">{{ genderLabel(patient?.jenis_kelamin || '') }}</span>
              </div>
              <div class="flex justify-between gap-4">
                <span class="text-slate-500">Penanggung Jawab</span>
                <span class="font-medium text-slate-800 text-right">{{ patient?.nama_penanggung_jawab || '-' }}</span>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-2xl p-4 shadow-sm">
            <h2 class="font-bold text-slate-800 mb-3">Detail Kunjungan</h2>
            <div class="space-y-1 text-sm">
              <div class="flex justify-between">
                <span class="text-slate-500">Layanan</span>
                <span class="font-medium text-slate-800">{{ draft.service_name }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Tanggal</span>
                <span class="font-medium text-slate-800">{{ formatDate(draft.visit_date) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Sesi</span>
                <span class="font-medium text-slate-800">{{ sesiLabel(draft.sesi) }}</span>
              </div>
              <div v-if="draft.keluhan" class="flex justify-between gap-4">
                <span class="text-slate-500">Keluhan</span>
                <span class="font-medium text-slate-800 text-right">{{ draft.keluhan }}</span>
              </div>
            </div>
          </div>

          <div v-if="submitError" class="bg-rose-50 border border-rose-100 rounded-2xl p-3 text-sm text-rose-600">
            {{ submitError }}
          </div>

          <BaseButton block :loading="isSubmitting" @click="submitVisit">
            {{ isSubmitting ? 'Memproses...' : 'Konfirmasi & Daftar Kunjungan' }}
          </BaseButton>
        </div>
      </template>

      <div v-else class="bg-white rounded-2xl p-5 shadow-md text-center">
        <div class="text-xs text-gray-500">NOMOR ANTREAN ANDA</div>
        <div class="text-3xl font-bold text-[#B81D75] mt-1">{{ result.queue_number }}</div>
        <div class="mt-4 text-sm text-gray-600">{{ patient?.nama_lengkap }}</div>
        <div v-if="patient?.no_rm" class="text-xs text-gray-500">{{ patient.no_rm }}</div>
        <div class="mt-4 text-sm text-gray-600">{{ result.service?.nama || draft?.service_name }}</div>
        <div class="text-sm text-gray-600">{{ formatDate(result.visit_date || draft?.visit_date || '') }}</div>
        <div class="text-sm text-gray-600">{{ sesiLabel(result.sesi || draft?.sesi || '') }}</div>
        <div class="text-sm text-gray-600">Status: {{ result.status }}</div>
      </div>

      <BaseButton v-if="result" block class="mt-4" @click="router.push('/pasien/home')">
        Selesai
      </BaseButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import BaseButton from '@/components/BaseButton.vue'
import TopHeader from '@/components/TopHeader.vue'
import type { PatientDetail } from '@/types/patient'
import type { CreateVisitPayload, CreateVisitResponse } from '@/types/visit'
import { visitService } from '@/services/visitService'
import { visitSessionLabel } from '@/utils/visitSession'

interface VisitDraft extends CreateVisitPayload {
  service_name: string
}

const router = useRouter()
const patient = ref<PatientDetail | null>(null)
const draft = ref<VisitDraft | null>(null)
const result = ref<CreateVisitResponse | null>(null)
const submitError = ref('')
const isSubmitting = ref(false)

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

const sesiLabel = visitSessionLabel

onMounted(() => {
  try {
    patient.value = JSON.parse(localStorage.getItem('regPatient') || 'null') as PatientDetail | null
    draft.value = JSON.parse(localStorage.getItem('regVisitDraft') || 'null') as VisitDraft | null
  } catch {
    patient.value = null
    draft.value = null
  }
  if (!draft.value?.patient_id) {
    router.replace(localStorage.getItem('regPatientId') ? '/pasien/reg-step2' : '/pasien/reg-step1')
  }
})

async function submitVisit() {
  if (!draft.value) return
  isSubmitting.value = true
  submitError.value = ''
  try {
    const activePatientIds = await visitService.getActivePatientIds()
    if (activePatientIds.includes(draft.value.patient_id)) {
      submitError.value =
        'Pasien ini sedang memiliki antrean aktif. Pilih pasien lain atau tunggu antreannya selesai/dibatalkan.'
      return
    }
    const data = await visitService.createVisit({
      patient_id: draft.value.patient_id,
      service_id: draft.value.service_id,
      visit_date: draft.value.visit_date,
      sesi: draft.value.sesi,
      keluhan: draft.value.keluhan,
    })
    result.value = data
    localStorage.setItem('regResult', JSON.stringify(data))
  } catch (e: unknown) {
    submitError.value = (e as { message?: string })?.message || 'Terjadi kesalahan'
  } finally {
    isSubmitting.value = false
  }
}
</script>
