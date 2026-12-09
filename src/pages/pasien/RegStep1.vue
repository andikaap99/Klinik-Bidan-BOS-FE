<template>
  <div class="min-h-screen bg-slate-50 pb-24">
    <TopHeader title="Registrasi Pasien (1/3)" back="/pasien/home" />
    <div class="max-w-md mx-auto px-4 mt-4 space-y-4">
      <div class="bg-white rounded-2xl p-4 shadow-sm">
        <h1 class="font-bold text-slate-800 mb-3">Data Pasien</h1>

        <div class="grid gap-2" :class="patients.length ? 'grid-cols-3' : 'grid-cols-2'">
          <BaseButton
            v-if="patients.length"
            size="sm"
            block
            :variant="mode === 'existing' ? 'primary' : 'secondary'"
            @click="setMode('existing')"
          >
            Sudah Terdaftar
          </BaseButton>
          <BaseButton
            size="sm"
            block
            :variant="mode === 'claim' ? 'primary' : 'secondary'"
            @click="setMode('claim')"
          >
            Pernah Periksa
          </BaseButton>
          <BaseButton
            size="sm"
            block
            :variant="mode === 'new' ? 'primary' : 'secondary'"
            @click="setMode('new')"
          >
            Pasien Baru
          </BaseButton>
        </div>

        <p class="mt-3 text-xs text-slate-500 bg-slate-50 rounded-xl p-3">
          <template v-if="mode === 'existing'">
            Ketuk salah satu nama pasien di bawah ini untuk melanjutkan pendaftaran.
          </template>
          <template v-else-if="mode === 'claim'">
            Sudah pernah periksa di klinik tapi nama belum muncul? Masukkan NIK dan tanggal lahir
            untuk mengambil data lama Anda.
          </template>
          <template v-else>
            Lengkapi data diri di bawah ini untuk pasien yang baru pertama kali berkunjung ke
            klinik.
          </template>
        </p>

        <div v-if="mode === 'existing'" class="mt-4">
          <div class="text-xs font-semibold text-gray-500 mb-2">Pilih Pasien Terdaftar</div>

          <div
            v-if="patients.length && !hasAvailablePatient"
            class="mb-3 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800"
          >
            <p>
              Semua pasien terdaftar di akun Anda saat ini sedang memiliki antrean aktif. Silakan
              daftarkan pasien baru terlebih dahulu jika ingin melakukan booking untuk pasien lain.
            </p>
            <BaseButton size="sm" class="mt-2" @click="setMode('new')">
              Daftarkan Pasien Baru
            </BaseButton>
          </div>

          <div v-if="isLoadingPatients" class="space-y-2">
            <div v-for="n in 2" :key="n" class="h-16 bg-slate-100 rounded-2xl animate-pulse"></div>
          </div>

          <div v-else-if="patientsError" class="text-sm text-rose-600">
            {{ patientsError }}
            <BaseButton variant="secondary" size="sm" class="mt-2" @click="loadPatients">
              Muat Ulang
            </BaseButton>
          </div>

          <div v-else class="space-y-2">
            <button
              v-for="p in patients"
              :key="p.id"
              :disabled="isPatientActive(p.id)"
              @click="selectPatient(p)"
              class="w-full text-left rounded-2xl border p-3 disabled:cursor-not-allowed disabled:opacity-60"
              :class="
                selectedPatientId === p.id ? 'border-[#B81D75] bg-pink-50/40' : 'border-slate-100'
              "
            >
              <div class="flex items-start justify-between gap-2">
                <span class="font-semibold text-slate-800 text-sm">{{ p.nama_lengkap }}</span>
                <span
                  class="text-[11px] font-semibold bg-pink-100 text-[#B81D75] px-2 py-0.5 rounded-full whitespace-nowrap"
                  >{{ p.no_rm }}</span
                >
              </div>
              <div class="mt-1 text-xs text-gray-500">
                {{ formatDate(p.tanggal_lahir) }} · {{ genderLabel(p.jenis_kelamin) }}
              </div>
              <div class="text-xs text-gray-500">PJ: {{ p.nama_penanggung_jawab }}</div>
              <div v-if="isPatientActive(p.id)" class="mt-1 text-xs font-semibold text-rose-600">
                Sedang dalam antrean aktif
              </div>
            </button>
          </div>

          <p v-if="detailError" class="mt-2 text-sm text-rose-600">{{ detailError }}</p>

          <div
            v-if="selectedPatient"
            class="mt-3 bg-pink-50/60 border border-pink-100 rounded-2xl p-3"
          >
            <div class="text-xs font-semibold text-gray-500 mb-2">Pasien Terpilih</div>
            <div class="flex items-start justify-between gap-2">
              <div class="font-semibold text-slate-800 text-sm">
                {{ selectedPatient.nama_lengkap }}
              </div>
              <span
                class="text-[11px] font-semibold bg-pink-100 text-[#B81D75] px-2 py-0.5 rounded-full whitespace-nowrap"
                >{{ selectedPatient.no_rm }}</span
              >
            </div>
            <div class="mt-2 space-y-1 text-xs text-gray-600">
              <div>Tanggal Lahir: {{ formatDate(selectedPatient.tanggal_lahir) }}</div>
              <div>Jenis Kelamin: {{ genderLabel(selectedPatient.jenis_kelamin) }}</div>
              <div>Penanggung Jawab: {{ selectedPatient.nama_penanggung_jawab }}</div>
              <div v-if="selectedPatient.nik">NIK: {{ selectedPatient.nik }}</div>
              <div v-if="selectedPatient.nomor_wa">No. WA: {{ selectedPatient.nomor_wa }}</div>
              <div v-if="selectedPatient.alamat">Alamat: {{ selectedPatient.alamat }}</div>
            </div>
          </div>

          <BaseButton
            block
            class="mt-4"
            :disabled="!hasAvailablePatient || !selectedPatient || isLoadingDetail"
            :loading="isLoadingDetail"
            @click="goToStep2"
          >
            {{
              isLoadingDetail
                ? 'Memuat...'
                : !hasAvailablePatient
                  ? 'Semua Pasien Sedang Antre'
                  : selectedPatient
                    ? 'Lanjut'
                    : 'Pilih Pasien Terlebih Dahulu'
            }}
          </BaseButton>
        </div>

        <form v-else-if="mode === 'claim'" class="mt-4 space-y-3" @submit.prevent="handleClaim">
          <div>
            <label class="text-xs text-gray-500">NIK <span class="text-red-500">*</span></label>
            <input
              v-model="claimForm.nik"
              type="tel"
              inputmode="numeric"
              maxlength="16"
              placeholder="16 digit NIK"
              class="w-full bg-blue-50/50 rounded-xl px-3 py-3 mt-1"
            />
          </div>
          <div>
            <label class="text-xs text-gray-500"
              >Tanggal Lahir <span class="text-red-500">*</span></label
            >
            <input
              v-model="claimForm.tanggal_lahir"
              type="date"
              :max="today"
              class="w-full bg-blue-50/50 rounded-xl px-3 py-3 mt-1"
            />
          </div>
          <p v-if="claimError" class="text-sm text-rose-600">{{ claimError }}</p>
          <BaseButton type="submit" block :loading="isClaiming">
            {{ isClaiming ? 'Memproses...' : 'Klaim & Lanjutkan' }}
          </BaseButton>
        </form>

        <form v-else class="mt-4 space-y-3" @submit.prevent="handleSubmit">
          <div>
            <label class="text-xs text-gray-500">NIK</label>
            <p class="text-[11px] text-gray-400 mt-0.5">
              Opsional untuk bayi. Jika diisi, harus 16 digit angka.
            </p>
            <input
              v-model="form.nik"
              placeholder="NIK (opsional untuk bayi)"
              class="w-full bg-blue-50/50 rounded-xl px-3 py-3 mt-1"
            />
          </div>
          <div>
            <label class="text-xs text-gray-500"
              >Nama Lengkap <span class="text-red-500">*</span></label
            >
            <input
              v-model="form.patientName"
              placeholder="Nama Lengkap"
              class="w-full bg-blue-50/50 rounded-xl px-3 py-3 mt-1"
            />
          </div>
          <div>
            <label class="text-xs text-gray-500"
              >Tanggal Lahir <span class="text-red-500">*</span></label
            >
            <input
              v-model="form.birthDate"
              type="date"
              :max="today"
              class="w-full bg-blue-50/50 rounded-xl px-3 py-3 mt-1"
            />
          </div>
          <div class="flex gap-2">
            <BaseButton
              size="sm"
              class="flex-1"
              :variant="form.gender === 'female' ? 'primary' : 'secondary'"
              @click="form.gender = 'female'"
            >
              Perempuan
            </BaseButton>
            <BaseButton
              size="sm"
              class="flex-1"
              :variant="form.gender === 'male' ? 'primary' : 'secondary'"
              @click="form.gender = 'male'"
            >
              Laki-laki
            </BaseButton>
          </div>
          <div>
            <label class="text-xs text-gray-500">Penanggung Jawab</label>
            <p class="text-[11px] text-gray-400 mt-0.5">Opsional.</p>
            <input
              v-model="form.guardianName"
              placeholder="Penanggung Jawab"
              class="w-full bg-blue-50/50 rounded-xl px-3 py-3 mt-1"
            />
          </div>
          <div>
            <label class="text-xs text-gray-500">No. WA</label>
            <p class="text-[11px] text-gray-400 mt-0.5">Opsional.</p>
            <input
              v-model="form.phoneNumber"
              placeholder="No WA"
              class="w-full bg-blue-50/50 rounded-xl px-3 py-3 mt-1"
            />
          </div>
          <div>
            <label class="text-xs text-gray-500">Alamat</label>
            <p class="text-[11px] text-gray-400 mt-0.5">Opsional.</p>
            <textarea
              v-model="form.address"
              placeholder="Alamat"
              class="w-full bg-blue-50/50 rounded-xl px-3 py-3 mt-1"
              rows="2"
            ></textarea>
          </div>
          <BaseButton type="submit" block :loading="isSavingPatient">
            {{ isSavingPatient ? 'Menyimpan...' : 'Lanjut' }}
          </BaseButton>
        </form>

        <Popup
          v-if="popupVisible"
          :title="popupTitle"
          :message="popupMessage"
          @close="handlePopupClose"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BaseButton from '@/components/BaseButton.vue'
import TopHeader from '@/components/TopHeader.vue'
import Popup from '@/components/Popup.vue'
import { visitService } from '@/services/visitService'
import type {
  CreatePatientPayload,
  PatientDetail,
  PatientListResponse,
  PatientSummary,
} from '@/types/patient'
import { todayISO } from '@/utils/date'

const router = useRouter()
const route = useRoute()
const base = import.meta.env.VITE_API_BASE_URL || '/api/v1'
const token = () => localStorage.getItem('token') || ''
const today = todayISO()

type Mode = 'existing' | 'claim' | 'new'
const mode = ref<Mode>('new')

const patients = ref<PatientSummary[]>([])
const activePatientIds = ref<string[]>([])
const isLoadingPatients = ref(false)
const patientsError = ref('')
const selectedPatientId = ref('')
const selectedPatient = ref<PatientDetail | null>(null)
const isLoadingDetail = ref(false)
const detailError = ref('')
const hasAvailablePatient = computed(() =>
  patients.value.some((patient) => !isPatientActive(patient.id)),
)

function isPatientActive(patientId: string): boolean {
  return activePatientIds.value.includes(patientId)
}

const claimForm = reactive({ nik: '', tanggal_lahir: '' })
const claimError = ref('')
const isClaiming = ref(false)

const isSavingPatient = ref(false)
const cachedPatient = ref<unknown>(null)
const useCached = ref(false)
const popupVisible = ref(false)
const popupTitle = ref('')
const popupMessage = ref('')
const redirectOnClose = ref(false)
const switchToClaimOnClose = ref(false)
const form = reactive({
  nik: '',
  patientName: '',
  birthDate: '',
  gender: 'female' as 'female' | 'male',
  guardianName: '',
  phoneNumber: '',
  address: '',
})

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

function savePatient(patient: PatientDetail) {
  localStorage.setItem('regPatientId', patient.id)
  localStorage.setItem('regPatient', JSON.stringify(patient))
  localStorage.removeItem('regVisitDraft')
  localStorage.removeItem('regResult')
}

function setMode(next: Mode) {
  mode.value = next
  selectedPatientId.value = ''
  selectedPatient.value = null
  detailError.value = ''
  claimError.value = ''
  patientsError.value = ''
}

async function loadPatients() {
  isLoadingPatients.value = true
  patientsError.value = ''
  try {
    const [res, activeIds] = await Promise.all([
      fetch(`${base}/patients?limit=20&offset=0`, {
        headers: { Authorization: `Bearer ${token()}` },
      }),
      visitService.getActivePatientIds().catch(() => [] as string[]),
    ])
    if (!res.ok) throw new Error('LOAD_PATIENTS_FAILED')
    const data = (await res.json()) as PatientListResponse
    patients.value = data.items
    activePatientIds.value = activeIds
    mode.value = data.items.length ? 'existing' : 'new'
    await selectDefaultPatient()
  } catch {
    patientsError.value = 'Gagal memuat daftar pasien. Silakan coba lagi.'
    mode.value = 'new'
  } finally {
    isLoadingPatients.value = false
  }
}

async function selectDefaultPatient() {
  const current = patients.value.find((patient) => patient.id === selectedPatientId.value)
  if (current && !isPatientActive(current.id)) return

  const available = patients.value.filter((patient) => !isPatientActive(patient.id))
  const previousId = localStorage.getItem('regPatientId') || ''
  const preferred = available.find((patient) => patient.id === previousId) ?? available[0]

  selectedPatientId.value = ''
  selectedPatient.value = null
  if (preferred) await selectPatient(preferred)
}

async function selectPatient(patient: PatientSummary) {
  if (isPatientActive(patient.id)) return
  selectedPatientId.value = patient.id
  selectedPatient.value = null
  detailError.value = ''
  isLoadingDetail.value = true
  try {
    const res = await fetch(`${base}/patients/${patient.id}`, {
      headers: { Authorization: `Bearer ${token()}` },
    })
    if (!res.ok) throw new Error('LOAD_PATIENT_FAILED')
    const detail = (await res.json()) as PatientDetail
    selectedPatient.value = detail
    savePatient(detail)
  } catch {
    selectedPatientId.value = ''
    detailError.value = 'Gagal memuat detail pasien. Silakan pilih ulang.'
  } finally {
    isLoadingDetail.value = false
  }
}

function goToStep2() {
  if (!selectedPatient.value || isPatientActive(selectedPatient.value.id)) return
  router.push('/pasien/reg-step2')
}

async function handleClaim() {
  claimError.value = ''
  if (!/^\d{16}$/.test(claimForm.nik)) {
    claimError.value = 'NIK harus 16 digit angka.'
    return
  }
  if (!claimForm.tanggal_lahir) {
    claimError.value = 'Tanggal lahir wajib diisi.'
    return
  }
  isClaiming.value = true
  try {
    const res = await fetch(`${base}/patients/claim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
      body: JSON.stringify({ nik: claimForm.nik, tanggal_lahir: claimForm.tanggal_lahir }),
    })
    const data: unknown = await res.json().catch(() => null)
    if (!res.ok) {
      const error = data as { message?: string } | null
      claimError.value = error?.message || 'Klaim pasien gagal. Periksa NIK dan tanggal lahir.'
      return
    }
    savePatient(data as PatientDetail)
    router.push('/pasien/reg-step2')
  } catch {
    claimError.value = 'Klaim pasien gagal. Periksa koneksi lalu coba lagi.'
  } finally {
    isClaiming.value = false
  }
}

async function handleSubmit() {
  const nama = form.patientName.trim()
  const nik = form.nik.trim()
  const penanggung = form.guardianName.trim()
  const wa = form.phoneNumber.trim()
  const alamat = form.address.trim()

  if (!nama) return showFallback('Nama lengkap wajib diisi.')
  if (!form.birthDate) return showFallback('Tanggal lahir wajib diisi.')
  if (nik && !/^\d{16}$/.test(nik)) return showFallback('NIK harus 16 digit angka.')

  isSavingPatient.value = true
  redirectOnClose.value = false
  switchToClaimOnClose.value = false
  try {
    const payload: CreatePatientPayload = {
      nama_lengkap: nama,
      tanggal_lahir: form.birthDate,
      jenis_kelamin: form.gender === 'female' ? 'P' : 'L',
      ...(nik ? { nik } : {}),
      ...(penanggung ? { nama_penanggung_jawab: penanggung } : {}),
      ...(wa ? { nomor_wa: wa } : {}),
      ...(alamat ? { alamat } : {}),
    }
    const res = await fetch(`${base}/patients`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
      body: JSON.stringify(payload),
    })
    if (!res.ok) {
      const error = (await res.json().catch(() => null)) as {
        code?: string
        message?: string
      } | null
      if (error?.code === 'PATIENT_EXISTS') {
        if (nik) {
          claimForm.nik = nik
          claimForm.tanggal_lahir = form.birthDate
          switchToClaimOnClose.value = true
        }
        showFallback(error.message || 'Data sudah terdaftar. Silakan klaim data lama Anda.')
        return
      }
      showFallback(error?.message || 'Gagal menyimpan data pasien')
      return
    }
    const data = (await res.json()) as PatientDetail
    savePatient(data)
    localStorage.setItem(
      'cachedPatientData',
      JSON.stringify({
        nik: form.nik,
        patientName: form.patientName,
        birthDate: form.birthDate,
        gender: form.gender,
        guardianName: form.guardianName,
        phoneNumber: form.phoneNumber,
        address: form.address,
      }),
    )
    popupTitle.value = 'Berhasil'
    popupMessage.value = 'Data pasien berhasil disimpan'
    redirectOnClose.value = true
    popupVisible.value = true
  } catch {
    showFallback('Gagal menyimpan data pasien. Periksa koneksi lalu coba lagi.')
  } finally {
    isSavingPatient.value = false
  }
}

function showFallback(message: string) {
  popupTitle.value = 'Gagal'
  popupMessage.value = message
  redirectOnClose.value = false
  popupVisible.value = true
}

function handlePopupClose() {
  popupVisible.value = false
  if (redirectOnClose.value) {
    router.push('/pasien/reg-step2')
    return
  }
  if (switchToClaimOnClose.value) {
    switchToClaimOnClose.value = false
    setMode('claim')
  }
}

function applyCached() {
  if (useCached.value && cachedPatient.value) {
    Object.assign(form, cachedPatient.value)
  }
}

onMounted(async () => {
  await loadPatients()
  const requestedMode = route.query.mode
  if (requestedMode === 'new' || requestedMode === 'claim') mode.value = requestedMode
  const cached = localStorage.getItem('cachedPatientData')
  if (cached) {
    try {
      cachedPatient.value = JSON.parse(cached)
    } catch {
      cachedPatient.value = null
    }
  }
  // const res = await fetch(`${base}/me`, { headers: { Authorization: `Bearer ${token()}` } })
  // if (res.ok) {
  //   const data = (await res.json()) as { nama_lengkap?: string; nomor_wa?: string }
  //   form.patientName = data.nama_lengkap || ''
  //   form.phoneNumber = data.nomor_wa || ''
  // }
})
</script>
