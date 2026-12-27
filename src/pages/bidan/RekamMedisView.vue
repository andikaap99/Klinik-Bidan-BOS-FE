<template>
  <div>
    <header class="mb-4">
      <h1 class="text-xl font-bold text-ink">Rekam Medis</h1>
      <p class="text-xs text-ink-muted mt-0.5">
        Daftar pasien dan riwayat pemeriksaan kebidanan.
      </p>
    </header>

    <div class="bg-surface rounded-2xl p-4 border border-line">
      <div class="flex flex-wrap items-center gap-2 mb-3">
        <div class="relative w-full max-w-xs">
          <Search class="w-3.5 h-3.5 text-ink-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            v-model="search"
            aria-label="Cari pasien pada halaman ini"
            placeholder="Cari nama atau No. RM..."
            class="w-full bg-page border border-line rounded-lg pl-8 pr-3 py-1.5 text-xs text-ink placeholder:text-ink-muted/70 outline-none focus:border-brand/40"
          />
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left">
          <thead class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            <tr class="border-b border-line">
              <th class="px-3 py-2">PASIEN & NO. REKAM MEDIS</th>
              <th class="px-3 py-2">RIWAYAT</th>
              <th class="px-3 py-2">KUNJUNGAN TERAKHIR</th>
              <th class="px-3 py-2">KONTROL BERIKUTNYA</th>
              <th class="px-3 py-2 text-right">AKSI</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="isLoading">
              <td colspan="5" class="px-3 py-6 text-center text-xs text-ink-muted">
                Memuat daftar pasien...
              </td>
            </tr>
            <tr v-else-if="loadError">
              <td colspan="5" class="px-3 py-6 text-center text-xs text-ink-muted">
                {{ loadError }}
                <button
                  type="button"
                  class="font-semibold text-brand hover:underline ml-1"
                  @click="load"
                >
                  Coba lagi
                </button>
              </td>
            </tr>
            <template v-else>
              <tr
                v-for="group in filteredGroups"
                :key="group.patient.id"
                class="border-b border-line/70 last:border-b-0 hover:bg-page transition-colors cursor-pointer"
                @click="openPatient(group)"
              >
                <td class="px-3 py-2">
                  <p class="text-[13px] font-semibold text-ink truncate">
                    {{ group.patient.nama_lengkap }}
                  </p>
                  <p class="text-[11px] text-ink-muted tabular-nums mt-0.5">
                    {{ group.patient.no_rm }}
                  </p>
                </td>
                <td class="px-3 py-2 text-[13px] text-ink tabular-nums">
                  {{ group.records.length }} riwayat
                </td>
                <td class="px-3 py-2">
                  <template v-if="latestRecord(group)">
                    <p class="text-[13px] text-ink tabular-nums">
                      {{ formatDate(latestRecord(group)?.visit_date) }}
                    </p>
                    <p class="text-[11px] text-ink-muted mt-0.5">
                      {{ latestRecord(group)?.service.nama }}
                    </p>
                  </template>
                  <span v-else class="text-xs text-ink-muted">Belum ada riwayat</span>
                </td>
                <td class="px-3 py-2 text-[13px] text-ink tabular-nums">
                  {{ formatDate(latestRecord(group)?.next_control_date) }}
                </td>
                <td class="px-3 py-2 text-right">
                  <button
                    type="button"
                    class="text-[11px] font-semibold text-brand px-2.5 py-1 rounded-md border border-line hover:bg-brand/5 transition-colors"
                    @click.stop="openPatient(group)"
                  >
                    Lihat Riwayat
                  </button>
                </td>
              </tr>
              <tr v-if="!filteredGroups.length">
                <td colspan="5" class="px-3 py-6 text-center text-xs text-ink-muted">
                  {{
                    search.trim()
                      ? 'Tidak ada pasien yang cocok pada halaman ini.'
                      : 'Belum ada pasien dengan rekam medis.'
                  }}
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>

      <div
        class="flex flex-wrap items-center justify-between gap-2 pt-3 mt-1 text-xs text-ink-muted"
      >
        <div v-if="total">
          Menampilkan
          <span class="font-bold text-ink tabular-nums">{{ rangeStart }}–{{ rangeEnd }}</span> dari
          <span class="font-bold text-ink tabular-nums">{{ total }}</span> pasien
        </div>
        <div v-else>Tidak ada pasien.</div>

        <div v-if="pageCount > 1" class="flex items-center gap-1.5 text-[11px]">
          <button
            type="button"
            class="px-2.5 py-1 rounded-md font-medium transition-colors"
            :class="
              page === 1
                ? 'bg-page text-ink-muted/50 cursor-not-allowed'
                : 'bg-surface border border-line text-ink hover:bg-page'
            "
            :disabled="page === 1"
            @click="page--"
          >
            Sebelumnya
          </button>
          <button
            v-for="p in pageNumbers"
            :key="p"
            type="button"
            class="w-6 h-6 rounded-md flex items-center justify-center transition-colors"
            :class="
              page === p
                ? 'bg-brand text-white font-bold'
                : 'bg-surface border border-line text-ink-muted hover:bg-page font-medium'
            "
            @click="page = p"
          >
            {{ p }}
          </button>
          <button
            type="button"
            class="px-2.5 py-1 rounded-md font-semibold transition-colors"
            :class="
              page === pageCount
                ? 'bg-page text-ink-muted/50 cursor-not-allowed'
                : 'bg-surface border border-line text-ink hover:bg-page'
            "
            :disabled="page === pageCount"
            @click="page++"
          >
            Selanjutnya
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Search } from 'lucide-vue-next'
import { visitService } from '@/services/visitService'
import type { MedicalRecordEntry, PatientMedicalRecordGroup } from '@/types/medicalRecord'
import { formatDate } from '@/utils/date'
import { rememberMedicalRecordGroup } from '@/utils/medicalRecordCache'

const PAGE_SIZE = 20

const router = useRouter()
const page = ref(1)
const search = ref('')
const groups = ref<PatientMedicalRecordGroup[]>([])
const total = ref(0)
const isLoading = ref(false)
const loadError = ref('')

// shortcut: pencarian hanya menyaring pasien di halaman aktif; belum ada endpoint search rekam medis
const filteredGroups = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return groups.value
  return groups.value.filter(
    (group) =>
      group.patient.nama_lengkap.toLowerCase().includes(q) ||
      group.patient.no_rm.toLowerCase().includes(q),
  )
})

const pageCount = computed(() => Math.max(1, Math.ceil(total.value / PAGE_SIZE)))
const rangeStart = computed(() => (total.value ? (page.value - 1) * PAGE_SIZE + 1 : 0))
const rangeEnd = computed(() => Math.min(page.value * PAGE_SIZE, total.value))
const pageNumbers = computed(() => {
  const count = pageCount.value
  const start = Math.min(Math.max(page.value - 2, 1), Math.max(count - 4, 1))
  return Array.from({ length: Math.min(5, count) }, (_, i) => start + i)
})

function latestRecord(group: PatientMedicalRecordGroup): MedicalRecordEntry | undefined {
  return group.records[0]
}

let requestSeq = 0

async function load() {
  const seq = ++requestSeq
  isLoading.value = true
  loadError.value = ''
  try {
    const res = await visitService.getMedicalRecords({
      limit: PAGE_SIZE,
      offset: (page.value - 1) * PAGE_SIZE,
    })
    if (seq !== requestSeq) return
    groups.value = res.items
    res.items.forEach(rememberMedicalRecordGroup)
    total.value = res.total
  } catch {
    if (seq !== requestSeq) return
    groups.value = []
    total.value = 0
    loadError.value = 'Gagal memuat daftar rekam medis.'
  } finally {
    if (seq === requestSeq) isLoading.value = false
  }
}

function openPatient(group: PatientMedicalRecordGroup) {
  rememberMedicalRecordGroup(group)
  router.push({
    name: 'bidan-rekam-medis-detail',
    params: { patientId: group.patient.id },
  })
}

watch(page, load, { immediate: true })
watch(pageCount, (count) => {
  if (page.value > count) page.value = count
})
</script>
