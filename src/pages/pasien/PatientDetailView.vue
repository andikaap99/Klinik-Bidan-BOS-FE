<template>
  <div class="min-h-screen bg-slate-50 pb-24">
    <TopHeader title="Detail Pasien" back="/pasien/daftar-pasien" />
    <div class="max-w-md mx-auto px-4 mt-4 space-y-4">
      <div
        v-if="successMessage"
        class="bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-sm text-emerald-700"
      >
        {{ successMessage }}
      </div>

      <div v-if="isLoading" class="bg-white rounded-2xl shadow-sm p-4 animate-pulse">
        <div class="flex items-center justify-between">
          <div class="h-4 w-32 bg-slate-100 rounded"></div>
          <div class="h-4 w-16 bg-slate-100 rounded-full"></div>
        </div>
        <div class="mt-4 space-y-2">
          <div class="h-3 bg-slate-100 rounded"></div>
          <div class="h-3 bg-slate-100 rounded"></div>
          <div class="h-3 w-4/5 bg-slate-100 rounded"></div>
          <div class="h-3 w-3/5 bg-slate-100 rounded"></div>
        </div>
      </div>

      <div v-else-if="errorStatus" class="bg-white rounded-2xl shadow-sm p-5 text-center">
        <AlertCircle class="w-6 h-6 text-rose-500 mx-auto" />
        <p class="text-sm text-slate-600 mt-2">{{ errorMessage }}</p>
        <BaseButton class="mt-3" @click="router.push('/pasien/daftar-pasien')">
          Kembali ke Daftar Pasien
        </BaseButton>
      </div>

      <template v-else-if="patient">
        <template v-if="!isEditing">
          <div class="bg-white rounded-2xl shadow-sm p-4">
            <div class="flex items-start justify-between gap-2">
              <div class="font-bold text-slate-800">{{ patient.nama_lengkap }}</div>
              <span
                class="text-[11px] font-semibold bg-pink-100 text-[#B81D75] px-2 py-0.5 rounded-full whitespace-nowrap"
                >{{ patient.no_rm }}</span
              >
            </div>
            <div class="mt-3 space-y-2 text-sm">
              <div class="flex justify-between gap-4">
                <span class="text-slate-500">NIK</span>
                <span class="font-medium text-slate-800 text-right">{{ patient.nik || '-' }}</span>
              </div>
              <p class="text-[11px] text-gray-500 leading-relaxed">
                NIK tidak dapat diubah secara mandiri. Jika terdapat kesalahan penulisan NIK,
                silakan hubungi admin/petugas klinik.
              </p>
              <div class="flex justify-between">
                <span class="text-slate-500">Tanggal Lahir</span>
                <span class="font-medium text-slate-800">{{ formatDate(patient.tanggal_lahir) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Jenis Kelamin</span>
                <span class="font-medium text-slate-800">{{ genderLabel(patient.jenis_kelamin) }}</span>
              </div>
              <div class="flex justify-between gap-4">
                <span class="text-slate-500">Penanggung Jawab</span>
                <span class="font-medium text-slate-800 text-right">{{ patient.nama_penanggung_jawab }}</span>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-2xl shadow-sm p-4">
            <div class="text-xs font-semibold text-gray-500 mb-3">Kontak & Alamat</div>
            <div class="space-y-2 text-sm">
              <div class="flex justify-between gap-4">
                <span class="text-slate-500">No. WhatsApp</span>
                <span class="font-medium text-slate-800 text-right">{{ patient.nomor_wa || '-' }}</span>
              </div>
              <div class="flex justify-between gap-4">
                <span class="text-slate-500">Alamat</span>
                <span class="font-medium text-slate-800 text-right">{{ patient.alamat || '-' }}</span>
              </div>
            </div>
          </div>

          <BaseButton block @click="startEdit">
            <Pencil class="w-3.5 h-3.5" /> Ubah Data Pasien
          </BaseButton>
        </template>

        <form v-else class="bg-white rounded-2xl shadow-sm p-4 space-y-3" @submit.prevent="savePatient">
          <h2 class="font-bold text-slate-800">Ubah Data Pasien</h2>

          <div>
            <label class="text-xs text-gray-500">NIK</label>
            <input
              :value="patient.nik || '-'"
              disabled
              class="w-full bg-slate-100 text-slate-500 rounded-xl px-3 py-3 mt-1"
            />
            <p class="text-[11px] text-gray-500 leading-relaxed mt-1">
              NIK tidak dapat diubah secara mandiri. Jika terdapat kesalahan penulisan NIK,
              silakan hubungi admin/petugas klinik.
            </p>
          </div>

          <div>
            <label class="text-xs text-gray-500">No. Rekam Medis</label>
            <input
              :value="patient.no_rm"
              disabled
              class="w-full bg-slate-100 text-slate-500 rounded-xl px-3 py-3 mt-1"
            />
          </div>

          <div>
            <label class="text-xs text-gray-500">Nama Lengkap <span class="text-red-500">*</span></label>
            <input v-model="form.nama_lengkap" class="w-full bg-blue-50/50 rounded-xl px-3 py-3 mt-1" />
          </div>

          <div>
            <label class="text-xs text-gray-500">Tanggal Lahir <span class="text-red-500">*</span></label>
            <input v-model="form.tanggal_lahir" type="date" :max="today" class="w-full bg-blue-50/50 rounded-xl px-3 py-3 mt-1" />
          </div>

          <div>
            <label class="text-xs text-gray-500">Jenis Kelamin <span class="text-red-500">*</span></label>
            <div class="flex gap-2 mt-1">
              <BaseButton
                size="sm"
                class="flex-1"
                :variant="form.jenis_kelamin === 'P' ? 'primary' : 'secondary'"
                @click="form.jenis_kelamin = 'P'"
              >
                Perempuan
              </BaseButton>
              <BaseButton
                size="sm"
                class="flex-1"
                :variant="form.jenis_kelamin === 'L' ? 'primary' : 'secondary'"
                @click="form.jenis_kelamin = 'L'"
              >
                Laki-laki
              </BaseButton>
            </div>
          </div>

          <div>
            <label class="text-xs text-gray-500">Penanggung Jawab</label>
            <input v-model="form.nama_penanggung_jawab" class="w-full bg-blue-50/50 rounded-xl px-3 py-3 mt-1" />
          </div>

          <div>
            <label class="text-xs text-gray-500">No. WhatsApp</label>
            <input v-model="form.nomor_wa" type="tel" class="w-full bg-blue-50/50 rounded-xl px-3 py-3 mt-1" />
          </div>

          <div>
            <label class="text-xs text-gray-500">Alamat</label>
            <textarea v-model="form.alamat" rows="3" class="w-full bg-blue-50/50 rounded-xl px-3 py-3 mt-1"></textarea>
          </div>

          <p v-if="saveError" class="text-sm text-rose-600">{{ saveError }}</p>

          <div class="flex gap-2">
            <BaseButton variant="secondary" class="flex-1" @click="cancelEdit">Batal</BaseButton>
            <BaseButton type="submit" class="flex-1" :loading="isSaving">
              {{ isSaving ? 'Menyimpan...' : 'Simpan Perubahan' }}
            </BaseButton>
          </div>
        </form>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AlertCircle, Pencil } from 'lucide-vue-next'
import BaseButton from '@/components/BaseButton.vue'
import TopHeader from '@/components/TopHeader.vue'
import type { PatientDetail } from '@/types/patient'
import { todayISO } from '@/utils/date'

interface UpdatePatientPayload {
  nama_lengkap: string
  tanggal_lahir: string
  jenis_kelamin: 'L' | 'P'
  nama_penanggung_jawab: string
  nomor_wa: string
  alamat: string
}

const route = useRoute()
const router = useRouter()
const base = import.meta.env.VITE_API_BASE_URL || '/api/v1'
const today = todayISO()
const patientId = Array.isArray(route.params.id) ? route.params.id[0] || '' : String(route.params.id || '')

const patient = ref<PatientDetail | null>(null)
const isLoading = ref(false)
const errorStatus = ref(0)
const errorMessage = ref('')

const isEditing = ref(false)
const isSaving = ref(false)
const saveError = ref('')
const successMessage = ref('')
const form = reactive<UpdatePatientPayload>({
  nama_lengkap: '',
  tanggal_lahir: '',
  jenis_kelamin: 'P',
  nama_penanggung_jawab: '',
  nomor_wa: '',
  alamat: '',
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

async function loadPatient() {
  isLoading.value = true
  errorStatus.value = 0
  errorMessage.value = ''
  try {
    const res = await fetch(`${base}/patients/${patientId}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token') || ''}` },
    })
    if (!res.ok) {
      errorStatus.value = res.status
      errorMessage.value =
        res.status === 404
          ? 'Data pasien tidak ditemukan atau bukan milik akun ini.'
          : res.status === 403
            ? 'Anda tidak memiliki akses untuk melihat data pasien ini.'
            : 'Gagal memuat data pasien. Silakan coba lagi.'
      return
    }
    patient.value = (await res.json()) as PatientDetail
  } catch {
    errorStatus.value = 500
    errorMessage.value = 'Gagal memuat data pasien. Periksa koneksi lalu coba lagi.'
  } finally {
    isLoading.value = false
  }
}

function startEdit() {
  if (!patient.value) return
  form.nama_lengkap = patient.value.nama_lengkap
  form.tanggal_lahir = patient.value.tanggal_lahir
  form.jenis_kelamin = patient.value.jenis_kelamin
  form.nama_penanggung_jawab = patient.value.nama_penanggung_jawab
  form.nomor_wa = patient.value.nomor_wa || ''
  form.alamat = patient.value.alamat || ''
  saveError.value = ''
  successMessage.value = ''
  isEditing.value = true
}

function cancelEdit() {
  isEditing.value = false
  saveError.value = ''
}

async function savePatient() {
  saveError.value = ''
  if (!form.nama_lengkap.trim() || !form.tanggal_lahir) {
    saveError.value = 'Nama lengkap dan tanggal lahir wajib diisi.'
    return
  }
  isSaving.value = true
  try {
    const payload: UpdatePatientPayload = { ...form }
    const res = await fetch(`${base}/patients/${patientId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
      },
      body: JSON.stringify(payload),
    })
    const data: unknown = await res.json().catch(() => null)
    if (!res.ok) {
      if (res.status === 403) {
        saveError.value = 'Anda tidak memiliki akses untuk mengubah data pasien ini.'
      } else {
        const error = data as { message?: string } | null
        saveError.value = error?.message || 'Gagal menyimpan perubahan. Silakan coba lagi.'
      }
      return
    }
    patient.value = data as PatientDetail
    isEditing.value = false
    successMessage.value = 'Data pasien berhasil diperbarui.'
    window.setTimeout(() => {
      successMessage.value = ''
    }, 3000)
  } catch {
    saveError.value = 'Gagal menyimpan perubahan. Periksa koneksi lalu coba lagi.'
  } finally {
    isSaving.value = false
  }
}

onMounted(() => {
  loadPatient()
})
</script>
