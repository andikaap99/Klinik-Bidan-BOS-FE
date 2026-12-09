<template>
  <div>
    <header class="mb-6">
      <h1 class="text-lg font-bold text-ink">Riwayat Kunjungan</h1>
      <p class="text-xs text-ink-muted mt-1">
        Arsip riwayat kunjungan pasien yang telah selesai diperiksa maupun dibatalkan.
      </p>
    </header>

    <div class="bg-surface rounded-2xl p-6 border border-line">
      <div class="flex flex-wrap items-center gap-3 mb-4">
        <div class="flex flex-wrap items-center gap-1.5">
          <button
            v-for="tab in statusTabs"
            :key="tab.value"
            type="button"
            class="text-xs px-4 py-2 rounded-full transition-colors"
            :class="
              status === tab.value
                ? 'bg-brand text-white font-semibold'
                : 'bg-page text-ink-muted hover:bg-line/60 font-medium'
            "
            @click="status = tab.value"
          >
            {{ tab.label }}
          </button>
        </div>

        <div class="flex flex-wrap items-center gap-2 ml-auto">
          <label class="flex items-center gap-1.5 text-xs text-ink-muted">
            Dari
            <input
              v-model="dateFrom"
              type="date"
              class="bg-page border border-line rounded-xl px-3 py-2 text-xs text-ink tabular-nums outline-none focus:border-brand/40"
            />
          </label>
          <span class="text-xs text-ink-muted">–</span>
          <label class="flex items-center gap-1.5 text-xs text-ink-muted">
            Sampai
            <input
              v-model="dateTo"
              type="date"
              class="bg-page border border-line rounded-xl px-3 py-2 text-xs text-ink tabular-nums outline-none focus:border-brand/40"
            />
          </label>
          <button
            v-if="dateFrom || dateTo"
            type="button"
            class="text-xs font-semibold text-brand px-3 py-2 rounded-xl border border-line hover:bg-brand/5 transition-colors"
            @click="resetDates"
          >
            Reset
          </button>
        </div>
      </div>

      <div class="relative max-w-xs mb-4">
        <Search class="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          v-model="search"
          aria-label="Cari riwayat kunjungan"
          placeholder="Cari nama pasien, No. RM, atau layanan..."
          class="w-full bg-page border border-line rounded-xl pl-9 pr-4 py-2 text-xs text-ink placeholder:text-ink-muted/70 outline-none focus:border-brand/40"
        />
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left">
          <thead class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            <tr class="border-b border-line">
              <th class="px-4 py-3">PASIEN & NO. REKAM MEDIS</th>
              <th class="px-4 py-3">TANGGAL & SESI</th>
              <th class="px-4 py-3">LAYANAN</th>
              <th class="px-4 py-3">STATUS</th>
              <th class="px-4 py-3 text-right">AKSI</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="isLoading">
              <td colspan="5" class="px-4 py-8 text-center text-xs text-ink-muted">
                Memuat riwayat kunjungan...
              </td>
            </tr>
            <template v-else>
              <tr
                v-for="item in filteredItems"
                :key="item.id"
                class="border-b border-line/70 last:border-b-0 hover:bg-page transition-colors"
              >
                <td class="px-4 py-3.5">
                  <div class="flex items-baseline gap-3">
                    <span class="text-xs font-semibold text-ink-muted tabular-nums"
                      >#{{ item.queue_number }}</span
                    >
                    <div class="min-w-0">
                      <p class="text-sm font-semibold text-ink truncate">
                        {{ item.patient.nama_lengkap }}
                      </p>
                      <p class="text-xs text-ink-muted tabular-nums mt-0.5">
                        {{ item.patient.no_rm }}
                      </p>
                    </div>
                  </div>
                </td>
                <td class="px-4 py-3.5">
                  <p class="text-sm text-ink tabular-nums">{{ formatVisitDate(item.visit_date) }}</p>
                  <p class="text-xs text-ink-muted mt-0.5">{{ visitSessionLabel(item.sesi) }}</p>
                </td>
                <td class="px-4 py-3.5 text-sm text-ink">{{ item.service.nama }}</td>
                <td class="px-4 py-3.5">
                  <span
                    class="inline-flex items-center rounded-md border px-2.5 py-1 text-[11px] font-semibold"
                    :class="visitStatusStyle(item.status).badge"
                  >
                    {{ visitStatusStyle(item.status).label }}
                  </span>
                </td>
                <td class="px-4 py-3.5 text-right">
                  <router-link
                    :to="`/bidan/riwayat/${item.id}`"
                    class="inline-block text-xs font-semibold text-brand px-3 py-1.5 rounded-lg border border-line hover:bg-brand/5 transition-colors"
                  >
                    Detail
                  </router-link>
                </td>
              </tr>
              <tr v-if="!filteredItems.length">
                <td colspan="5" class="px-4 py-8 text-center text-xs text-ink-muted">
                  {{ loadError || 'Tidak ada kunjungan pada filter ini.' }}
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>

      <div
        class="flex flex-wrap items-center justify-between gap-3 pt-4 mt-2 text-xs text-ink-muted"
      >
        <div v-if="total">
          Menampilkan
          <span class="font-bold text-ink tabular-nums">{{ rangeStart }}–{{ rangeEnd }}</span> dari
          <span class="font-bold text-ink tabular-nums">{{ total }}</span> kunjungan
        </div>
        <div v-else>Tidak ada kunjungan pada filter ini.</div>

        <div v-if="pageCount > 1" class="flex items-center gap-2">
          <button
            type="button"
            class="px-3 py-1.5 rounded-lg font-medium transition-colors"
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
            class="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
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
            class="px-3 py-1.5 rounded-lg font-semibold transition-colors"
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
import { ref, computed, watch } from 'vue'
import { Search } from 'lucide-vue-next'
import { visitService } from '@/services/visitService'
import type { VisitApiSummary, VisitSession, VisitStatus } from '@/types/visit'
import { visitSessionLabel } from '@/utils/visitSession'
import { visitStatusStyle } from '@/constants/visitStatus'

type StatusFilter = 'semua' | 'selesai' | 'batal'

const statusTabs: { label: string; value: StatusFilter }[] = [
  { label: 'Semua', value: 'semua' },
  { label: 'Selesai', value: 'selesai' },
  { label: 'Dibatalkan', value: 'batal' },
]

const pageSize = 10
const status = ref<StatusFilter>('semua')
const dateFrom = ref('')
const dateTo = ref('')
const search = ref('')
const page = ref(1)
const allItems = ref<VisitApiSummary[]>([])
const pageItems = ref<VisitApiSummary[]>([])
const serverTotal = ref(0)
const isLoading = ref(false)
const loadError = ref('')

// Urutan arsip: tanggal terbaru, sesi terbaru (sore_malam), lalu nomor antrean.
const SESSION_RECENCY: Record<VisitSession, number> = { sore_malam: 0, pagi_siang: 1 }

function compareHistory(a: VisitApiSummary, b: VisitApiSummary): number {
  return (
    b.visit_date.localeCompare(a.visit_date) ||
    SESSION_RECENCY[a.sesi] - SESSION_RECENCY[b.sesi] ||
    a.queue_number - b.queue_number
  )
}

const sourceItems = computed(() =>
  status.value === 'semua'
    ? allItems.value.slice((page.value - 1) * pageSize, page.value * pageSize)
    : pageItems.value,
)
const total = computed(() =>
  status.value === 'semua' ? allItems.value.length : serverTotal.value,
)

// shortcut: pencarian hanya menyaring baris di halaman aktif; /visits belum punya parameter cari
const filteredItems = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return sourceItems.value
  return sourceItems.value.filter(
    (item) =>
      item.patient.nama_lengkap.toLowerCase().includes(q) ||
      item.patient.no_rm.toLowerCase().includes(q) ||
      item.service.nama.toLowerCase().includes(q),
  )
})

const pageCount = computed(() => Math.max(1, Math.ceil(total.value / pageSize)))
const rangeStart = computed(() => (total.value ? (page.value - 1) * pageSize + 1 : 0))
const rangeEnd = computed(() => Math.min(page.value * pageSize, total.value))
const pageNumbers = computed(() => {
  const count = pageCount.value
  const start = Math.min(Math.max(page.value - 2, 1), Math.max(count - 4, 1))
  return Array.from({ length: Math.min(5, count) }, (_, i) => start + i)
})

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

function formatVisitDate(value: string): string {
  const [year, month, day] = value.split('-')
  const monthName = month ? MONTHS[Number(month) - 1] : undefined
  if (!year || !day || !monthName) return value
  return `${Number(day)} ${monthName} ${year}`
}

function resetDates() {
  dateFrom.value = ''
  dateTo.value = ''
}

let requestSeq = 0

function dateParams() {
  return {
    date_from: dateFrom.value || undefined,
    date_to: dateTo.value || undefined,
  }
}

async function fetchAllByStatus(status: VisitStatus): Promise<VisitApiSummary[]> {
  const limit = 100
  const first = await visitService.getVisits({ ...dateParams(), status, limit, offset: 0 })
  const all = [...first.items]
  while (all.length < first.total) {
    const next = await visitService.getVisits({
      ...dateParams(),
      status,
      limit,
      offset: all.length,
    })
    if (!next.items.length) break
    all.push(...next.items)
  }
  return all
}

async function load() {
  const seq = ++requestSeq
  isLoading.value = true
  loadError.value = ''
  try {
    // Endpoint hanya menerima satu status, jadi tab Semua mengambil selesai + batal lalu
    // digabung, diurutkan, dan dipotong di client agar total serta pagination tetap akurat.
    if (status.value === 'semua') {
      const [selesai, batal] = await Promise.all([
        fetchAllByStatus('selesai'),
        fetchAllByStatus('batal'),
      ])
      if (seq !== requestSeq) return
      allItems.value = [...selesai, ...batal].sort(compareHistory)
      return
    }

    const res = await visitService.getVisits({
      ...dateParams(),
      status: status.value,
      limit: pageSize,
      offset: (page.value - 1) * pageSize,
    })
    if (seq !== requestSeq) return
    pageItems.value = res.items
    serverTotal.value = res.total
  } catch {
    if (seq !== requestSeq) return
    allItems.value = []
    pageItems.value = []
    serverTotal.value = 0
    loadError.value = 'Gagal memuat riwayat kunjungan.'
  } finally {
    if (seq === requestSeq) isLoading.value = false
  }
}

const loadKey = computed(() =>
  [status.value, dateFrom.value, dateTo.value, status.value === 'semua' ? '' : page.value].join(
    '|',
  ),
)

watch([status, dateFrom, dateTo], () => {
  page.value = 1
})
watch(loadKey, load, { immediate: true })
watch(pageCount, (count) => {
  if (page.value > count) page.value = count
})
</script>
