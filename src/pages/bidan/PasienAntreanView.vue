<template>
  <div>
    <div class="flex items-start justify-between gap-3 mb-4">
      <div>
        <h1 class="text-xl font-bold text-ink">Pasien & Antrean</h1>
        <p class="text-xs text-ink-muted mt-0.5">
          Kelola antrean pemeriksaan pasien berdasarkan tanggal dan sesi praktik.
        </p>
      </div>
      <button
        @click="openWalkIn"
        class="bg-brand hover:bg-brand-strong text-white text-xs font-semibold px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 transition-colors shrink-0"
      >
        <UserPlus class="w-3.5 h-3.5" /> Pasien Darurat
      </button>
    </div>

    <div
      v-if="successNotice"
      role="status"
      class="mb-4 rounded-xl border border-status-selesai-line bg-status-selesai-soft px-3 py-2.5 text-xs text-status-selesai-text flex items-start justify-between gap-3"
    >
      <span>{{ successNotice }}</span>
      <button
        type="button"
        aria-label="Tutup notifikasi"
        class="font-semibold shrink-0 hover:underline"
        @click="successNotice = ''"
      >
        Tutup
      </button>
    </div>

    <div class="bg-surface rounded-2xl p-4 border border-line">
      <div class="flex flex-wrap items-center gap-2.5 mb-4">
        <div class="flex-1 min-w-[200px] max-w-xs relative">
          <Search class="w-3.5 h-3.5 text-ink-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            v-model="search"
            aria-label="Cari pasien"
            placeholder="Cari nama atau No. RM..."
            class="w-full bg-page border border-line rounded-lg pl-8 pr-3 py-1.5 text-xs text-ink placeholder:text-ink-muted/70 outline-none focus:border-brand/40"
          />
        </div>

        <div class="flex items-center gap-2">
          <input
            v-model="visitDate"
            type="date"
            aria-label="Pilih tanggal kunjungan"
            class="bg-page border border-line rounded-lg px-2.5 py-1.5 text-xs text-ink tabular-nums outline-none focus:border-brand/40"
          />
          <button
            v-if="visitDate !== today"
            type="button"
            class="text-xs font-semibold text-brand px-2.5 py-1.5 rounded-lg border border-line hover:bg-brand/5 transition-colors"
            @click="visitDate = today"
          >
            Hari Ini
          </button>
        </div>

        <div class="flex items-center gap-1.5">
          <button
            v-for="session in VISIT_SESSIONS"
            :key="session.value"
            type="button"
            :title="session.time"
            class="text-xs px-3 py-1.5 rounded-full transition-colors"
            :class="
              sesi === session.value
                ? 'bg-brand text-white font-semibold'
                : 'bg-page text-ink-muted hover:bg-line/60 font-medium'
            "
            @click="sesi = session.value"
          >
            {{ session.label }}
          </button>
        </div>
      </div>

      <div v-if="isLoading" class="py-8 text-center text-xs text-ink-muted">Memuat antrean...</div>

      <template v-else>
        <div
          v-if="queue?.sedang_diperiksa"
          class="mb-3 rounded-xl border border-status-diperiksa-line bg-status-diperiksa-soft px-3 py-2.5 flex flex-wrap items-center justify-between gap-3"
        >
          <div class="flex items-center gap-3 min-w-0">
            <span class="text-xl font-bold text-status-diperiksa-text tabular-nums">
              #{{ queue.sedang_diperiksa.queue_number }}
            </span>
            <div class="min-w-0 border-l border-status-diperiksa-line pl-3">
              <p
                class="text-[10px] font-semibold uppercase tracking-wider text-status-diperiksa-text"
              >
                Sedang diperiksa
              </p>
              <p class="text-[13px] font-semibold text-ink truncate">
                {{ queue.sedang_diperiksa.patient.nama_lengkap }}
              </p>
              <p class="text-[11px] text-ink-muted mt-0.5">
                {{ queue.sedang_diperiksa.patient.no_rm }} ·
                {{ queue.sedang_diperiksa.service.nama }}
              </p>
            </div>
          </div>
          <button
            type="button"
            class="bg-surface border border-status-diperiksa-line text-status-diperiksa-text text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-surface/60 transition-colors"
            @click="router.push(`/bidan/antrean/${queue.sedang_diperiksa.visit_id}`)"
          >
            Detail / Rekam Medis
          </button>
        </div>
        <p v-else class="text-xs text-ink-muted mb-3">
          Belum ada pasien yang sedang diperiksa pada sesi ini.
        </p>

        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              <tr class="border-b border-line">
                <th class="px-3 py-2">PASIEN & NO. REKAM MEDIS</th>
                <th class="px-3 py-2">LAYANAN & KELUHAN</th>
                <th class="px-3 py-2">ESTIMASI TUNGGU</th>
                <th class="px-3 py-2">STATUS</th>
                <th class="px-3 py-2 text-right">AKSI</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="item in filteredItems"
                :key="item.visit_id"
                class="border-b border-line/70 last:border-b-0 hover:bg-page transition-colors"
              >
                <td class="px-3 py-2">
                  <div class="flex items-baseline gap-2">
                    <span class="text-[11px] font-semibold text-ink-muted tabular-nums"
                      >#{{ item.queue_number }}</span
                    >
                    <div class="min-w-0">
                      <p class="text-[13px] font-semibold text-ink truncate">
                        {{ item.patient.nama_lengkap }}
                      </p>
                      <p class="text-[11px] text-ink-muted tabular-nums mt-0.5">
                        {{ item.patient.no_rm }}
                      </p>
                    </div>
                  </div>
                </td>
                <td class="px-3 py-2">
                  <p class="text-[13px] text-ink">{{ item.service.nama }}</p>
                  <p v-if="item.keluhan" class="text-[11px] text-ink-muted mt-0.5">
                    {{ item.keluhan }}
                  </p>
                </td>
                <td class="px-3 py-2 text-xs text-ink tabular-nums">
                  ± {{ item.estimasi_menit }} menit
                </td>
                <td class="px-3 py-2">
                  <span
                    class="inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold"
                    :class="visitStatusStyle(item.status).badge"
                  >
                    {{ visitStatusStyle(item.status).label }}
                  </span>
                </td>
                <td class="px-3 py-2 text-right">
                  <button
                    type="button"
                    class="text-[11px] font-semibold text-brand px-2.5 py-1 rounded-md border border-line hover:bg-brand/5 transition-colors"
                    @click="router.push(`/bidan/antrean/${item.visit_id}`)"
                  >
                    Detail
                  </button>
                </td>
              </tr>
              <tr v-if="!filteredItems.length">
                <td colspan="5" class="px-3 py-6 text-center text-xs text-ink-muted">
                  {{ loadError || 'Tidak ada pasien menunggu pada sesi ini.' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="pt-3 mt-1 text-xs text-ink-muted">
          Total <span class="font-bold text-ink tabular-nums">{{ queue?.items.length ?? 0 }}</span>
          pasien menunggu pada sesi ini
        </div>
      </template>
    </div>

    <div
      v-if="showWalkInModal"
      class="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
      @click.self="closeWalkIn"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="walk-in-title"
        class="bg-surface rounded-2xl border border-line w-full max-w-md p-4 shadow-xl"
      >
        <div class="flex items-start justify-between gap-3 mb-3">
          <div>
            <h2 id="walk-in-title" class="text-sm font-bold text-ink">Pasien Darurat</h2>
            <p class="text-[11px] text-ink-muted mt-0.5">
              Daftarkan kunjungan darurat bidan untuk ibu hamil.
            </p>
          </div>
          <button
            type="button"
            aria-label="Tutup modal Pasien Darurat"
            class="text-ink-muted hover:text-ink transition-colors"
            @click="closeWalkIn"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <p
          class="mb-3 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-2 text-[11px] leading-relaxed text-rose-700"
        >
          Layanan ini khusus untuk <strong>ibu hamil (persalinan darurat)</strong> — kode
          layanan <strong>IBU_BERSALIN</strong>.
        </p>

        <form class="space-y-3" @submit.prevent="submitWalkIn">
          <div>
            <label for="walk-in-patient" class="field-label mb-1">Pilih Pasien</label>
            <select
              id="walk-in-patient"
              v-model="walkInPatientId"
              class="field-control"
              :disabled="isLoadingWalkInPatients || isSubmittingWalkIn"
            >
              <option value="">
                {{ isLoadingWalkInPatients ? 'Memuat pasien...' : 'Pilih pasien...' }}
              </option>
              <option v-for="patient in walkInPatients" :key="patient.id" :value="patient.id">
                {{ patient.nama_lengkap }} ({{ patient.no_rm }})
              </option>
            </select>
            <p v-if="walkInPatientsError" class="text-[11px] text-rose-600 mt-1">
              {{ walkInPatientsError }}
            </p>
          </div>

          <div>
            <label for="walk-in-keluhan" class="field-label mb-1">Keluhan</label>
            <textarea
              id="walk-in-keluhan"
              v-model="walkInKeluhan"
              rows="3"
              placeholder="Tuliskan keluhan pasien..."
              class="field-control resize-none"
              :disabled="isSubmittingWalkIn"
            ></textarea>
          </div>

          <p
            v-if="walkInError"
            role="alert"
            class="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-2 text-[11px] text-rose-700"
          >
            {{ walkInError }}
          </p>

          <div class="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              class="text-xs font-semibold text-ink-muted px-3 py-1.5 rounded-lg border border-line hover:bg-page transition-colors"
              :disabled="isSubmittingWalkIn"
              @click="closeWalkIn"
            >
              Batal
            </button>
            <button
              type="submit"
              class="bg-brand hover:bg-brand-strong text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-60"
              :disabled="isSubmittingWalkIn || isLoadingWalkInPatients"
            >
              {{ isSubmittingWalkIn ? 'Memproses...' : 'Daftarkan Pasien' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { UserPlus, Search, X } from 'lucide-vue-next'
import { ApiError, visitService } from '../../services/visitService'
import type { ActiveQueueResponse, QueueSession } from '../../types/visit'
import type { PatientListResponse, PatientSummary } from '../../types/patient'
import { VISIT_SESSIONS, visitSessionLabel } from '../../utils/visitSession'
import { todayJakartaISO } from '../../utils/date'
import { visitStatusStyle } from '../../constants/visitStatus'

const router = useRouter()
const base = import.meta.env.VITE_API_BASE_URL || '/api/v1'
const today = todayJakartaISO()
const search = ref('')
const visitDate = ref(today)
const sesi = ref<QueueSession>('pagi_siang')
const queue = ref<ActiveQueueResponse | null>(null)
const isLoading = ref(false)
const loadError = ref('')

const showWalkInModal = ref(false)
const walkInPatients = ref<PatientSummary[]>([])
const isLoadingWalkInPatients = ref(false)
const walkInPatientsError = ref('')
const walkInPatientId = ref('')
const walkInKeluhan = ref('')
const isSubmittingWalkIn = ref(false)
const walkInError = ref('')
const successNotice = ref('')

const filteredItems = computed(() => {
  const q = search.value.trim().toLowerCase()
  const items = queue.value?.items ?? []
  if (!q) return items
  return items.filter(
    (item) =>
      item.patient.nama_lengkap.toLowerCase().includes(q) ||
      item.patient.no_rm.toLowerCase().includes(q) ||
      item.service.nama.toLowerCase().includes(q),
  )
})

let requestSeq = 0

async function load() {
  const seq = ++requestSeq
  isLoading.value = true
  loadError.value = ''
  try {
    const res = await visitService.getQueue({
      visit_date: visitDate.value || today,
      sesi: sesi.value,
    })
    if (seq !== requestSeq) return
    queue.value = res
  } catch {
    if (seq !== requestSeq) return
    queue.value = null
    loadError.value = 'Gagal memuat antrean pada sesi ini.'
  } finally {
    if (seq === requestSeq) isLoading.value = false
  }
}

watch([visitDate, sesi], load, { immediate: true })

function handleAuthFailure() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  router.push('/bidan/login')
}

function closeWalkIn() {
  if (isSubmittingWalkIn.value) return
  showWalkInModal.value = false
}

async function openWalkIn() {
  walkInPatientId.value = ''
  walkInKeluhan.value = ''
  walkInError.value = ''
  showWalkInModal.value = true
  isLoadingWalkInPatients.value = true
  walkInPatientsError.value = ''
  try {
    const res = await fetch(`${base}/patients?limit=100&offset=0`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token') || ''}` },
    })
    if (res.status === 401 || res.status === 403) {
      handleAuthFailure()
      return
    }
    if (!res.ok) throw new Error('LOAD_PATIENTS_FAILED')
    const data = (await res.json()) as PatientListResponse
    walkInPatients.value = data.items
  } catch {
    walkInPatients.value = []
    walkInPatientsError.value = 'Gagal memuat daftar pasien. Silakan coba lagi.'
  } finally {
    isLoadingWalkInPatients.value = false
  }
}

async function submitWalkIn() {
  walkInError.value = ''
  if (!walkInPatientId.value) {
    walkInError.value = 'Pilih pasien terlebih dahulu.'
    return
  }
  const keluhan = walkInKeluhan.value.trim()
  if (!keluhan) {
    walkInError.value = 'Keluhan wajib diisi.'
    return
  }

  isSubmittingWalkIn.value = true
  try {
    const res = await visitService.createWalkIn({
      patient_id: walkInPatientId.value,
      keluhan,
    })
    showWalkInModal.value = false
    successNotice.value = `Pasien darurat berhasil didaftarkan. Nomor antrean #${res.queue_number}, sesi ${visitSessionLabel(res.sesi)}.`
    await load()
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401 || error.status === 403) {
        handleAuthFailure()
        return
      }
      if (error.status === 409) {
        walkInError.value = 'Pasien sudah punya kunjungan persalinan aktif hari ini.'
      } else if (error.status === 404) {
        walkInError.value = 'Pasien atau layanan tidak ditemukan.'
      } else if (error.status === 422) {
        walkInError.value =
          error.message && error.message !== error.code
            ? error.message
            : 'Validasi input gagal. Periksa kembali data pasien dan keluhan.'
      } else {
        walkInError.value = 'Gagal mendaftarkan pasien darurat. Silakan coba lagi.'
      }
    } else {
      walkInError.value = 'Gagal mendaftarkan pasien darurat. Silakan coba lagi.'
    }
  } finally {
    isSubmittingWalkIn.value = false
  }
}
</script>
