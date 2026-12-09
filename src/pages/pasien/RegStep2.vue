<template>
  <div class="min-h-screen bg-slate-50 pb-24">
    <TopHeader title="Registrasi Pasien (2/3)" back="/pasien/reg-step1" />
    <div class="max-w-md mx-auto px-4 mt-4 space-y-4">
      <div class="bg-white rounded-2xl p-4 shadow-sm">
        <h1 class="font-bold text-slate-800 mb-3">Pendaftaran Kunjungan</h1>

        <div v-if="patient" class="mb-3 flex items-center justify-between gap-2 bg-pink-50/60 border border-pink-100 rounded-2xl px-3 py-2">
          <span class="text-sm font-semibold text-slate-800">{{ patient.nama_lengkap }}</span>
          <span
            v-if="patient.no_rm"
            class="text-[11px] font-semibold bg-pink-100 text-[#B81D75] px-2 py-0.5 rounded-full whitespace-nowrap"
            >{{ patient.no_rm }}</span
          >
        </div>

        <form class="space-y-3" @submit.prevent="handleSubmit">
          <div>
            <label class="text-xs text-gray-500">Tanggal Kunjungan <span class="text-red-500">*</span></label>
            <input v-model="form.visitDate" type="date" :min="today" required class="w-full bg-blue-50/50 rounded-xl px-3 py-3 mt-1" />
          </div>
          <div>
            <label class="text-xs text-gray-500">Sesi Kunjungan <span class="text-red-500">*</span></label>
            <div class="grid grid-cols-2 gap-2 mt-1">
              <label
                v-for="s in VISIT_SESSIONS"
                :key="s.value"
                class="cursor-pointer rounded-xl border px-3 py-2.5 transition-colors"
                :class="
                  form.sesi === s.value
                    ? 'border-[#AD1457] bg-pink-50 text-[#AD1457]'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-pink-200'
                "
              >
                <input v-model="form.sesi" type="radio" name="sesi" :value="s.value" class="sr-only" />
                <span class="block text-sm font-semibold">{{ s.label }}</span>
                <span class="block text-[11px] mt-0.5" :class="form.sesi === s.value ? 'text-[#AD1457]/80' : 'text-slate-500'">
                  {{ s.time }}
                </span>
              </label>
            </div>
          </div>
          <div>
            <label class="text-xs text-gray-500">Layanan <span class="text-red-500">*</span></label>
            <select v-model="form.selectedService" class="w-full bg-blue-50/50 rounded-xl px-3 py-3 mt-1">
              <option v-for="s in services" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>
          <div>
            <label class="text-xs text-gray-500">Keluhan</label>
            <textarea
              v-model="form.complaint"
              placeholder="Keluhan"
              class="w-full bg-blue-50/50 rounded-xl px-3 py-3 mt-1"
              rows="3"
            ></textarea>
          </div>
          <BaseButton type="submit" block :disabled="!form.sesi">Lanjut</BaseButton>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import BaseButton from '@/components/BaseButton.vue'
import TopHeader from '@/components/TopHeader.vue'
import type { PatientDetail } from '@/types/patient'
import type { VisitSession } from '@/types/visit'
import { VISIT_SESSIONS } from '@/utils/visitSession'
import { todayISO } from '@/utils/date'

const router = useRouter()
const today = todayISO()
const patient = ref<PatientDetail | null>(null)
const services = ['Ibu Hamil', 'Ibu Bersalin', 'Imunisasi', 'KB', 'Berobat', 'Pijat Bayi', 'USG', 'Promil']
const serviceMap: Record<string, number> = {
  'Ibu Hamil': 1,
  'Ibu Bersalin': 2,
  Imunisasi: 3,
  KB: 4,
  Berobat: 5,
  'Pijat Bayi': 6,
  USG: 7,
  Promil: 8,
}
const form = reactive<{
  visitDate: string
  selectedService: string
  sesi: VisitSession | ''
  complaint: string
}>({
  visitDate: todayISO(),
  selectedService: 'Ibu Hamil',
  sesi: '',
  complaint: '',
})

onMounted(() => {
  if (!localStorage.getItem('regPatientId')) {
    router.replace('/pasien/reg-step1')
    return
  }
  try {
    patient.value = JSON.parse(localStorage.getItem('regPatient') || 'null') as PatientDetail | null
  } catch {
    patient.value = null
  }
  const selected = localStorage.getItem('selectedService')
  if (selected && services.includes(selected)) form.selectedService = selected
})

function handleSubmit() {
  const patientId = localStorage.getItem('regPatientId') || ''
  if (!patientId) {
    router.replace('/pasien/reg-step1')
    return
  }
  if (!form.sesi) return
  localStorage.setItem(
    'regVisitDraft',
    JSON.stringify({
      patient_id: patientId,
      service_id: serviceMap[form.selectedService] || 1,
      service_name: form.selectedService,
      visit_date: form.visitDate,
      sesi: form.sesi,
      keluhan: form.complaint || undefined,
    }),
  )
  router.push('/pasien/reg-result')
}
</script>
