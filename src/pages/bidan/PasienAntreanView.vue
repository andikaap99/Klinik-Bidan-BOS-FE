<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center gap-3">
        <div
          class="w-9 h-9 rounded-xl bg-rose-100/80 text-rose-800 flex items-center justify-center"
        >
          <Calendar class="w-4 h-4" />
        </div>
        <h1 class="text-lg font-bold text-[#14234B]">Daftar Kunjungan Pasien Hari Ini</h1>
      </div>
      <button
        class="bg-[#14234B] hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5 rounded-xl inline-flex items-center gap-2 transition-colors"
      >
        <UserPlus class="w-4 h-4" /> Pasien Darurat
      </button>
    </div>

    <div class="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-none">
      <div class="flex flex-wrap items-center gap-3 mb-6">
        <div class="flex-1 min-w-[220px] max-w-xs relative">
          <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            v-model="search"
            placeholder="Cari antrean hari ini..."
            class="w-full bg-slate-100/80 border-0 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-700 placeholder-slate-400"
          />
        </div>
        <div class="flex items-center gap-2">
          <button
            v-for="f in filters"
            :key="f"
            @click="activeFilter = f"
            class="text-xs px-4 py-2 rounded-full"
            :class="
              activeFilter === f
                ? 'bg-[#14234B] text-white font-semibold'
                : 'bg-slate-100 hover:bg-slate-200/70 text-slate-600 font-medium'
            "
          >
            {{ f }}
          </button>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left">
          <thead
            class="bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500"
          >
            <tr>
              <th class="px-3 py-3 rounded-l-xl">NO. REKAM MEDIS</th>
              <th class="px-3 py-3">TANGGAL & WAKTU KUNJUNGAN</th>
              <th class="px-3 py-3">PILIHAN LAYANAN</th>
              <th class="px-3 py-3">STATUS KUNJUNGAN</th>
              <th class="px-3 py-3 rounded-r-xl text-right">AKSI</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in items"
              :key="row.no_rm"
              :class="
                row.status === 'sedang_diperiksa'
                  ? 'bg-rose-50/40'
                  : 'bg-white border-b border-slate-100 hover:bg-slate-50/50'
              "
            >
              <td class="px-3 py-3">
                <span
                  class="bg-blue-50 text-blue-600 font-bold text-xs px-3 py-1 rounded-lg inline-block"
                  >{{ row.no_rm }}</span
                >
              </td>
              <td class="px-3 py-3">
                <div class="flex items-center gap-1">
                  <Clock class="w-3.5 h-3.5 text-slate-400" /><span
                    class="text-xs font-bold text-slate-700"
                    >{{ row.visit_date }}, {{ row.visit_time }} WIB</span
                  >
                </div>
              </td>
              <td class="px-3 py-3">
                <div class="flex items-center gap-2">
                  <span class="w-1.5 h-1.5 rounded-full bg-rose-700"></span
                  ><span class="text-xs font-semibold text-slate-700">{{ row.service_name }}</span>
                </div>
              </td>
              <td class="px-3 py-3">
                <span
                  class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold"
                  :class="statusClass(row.status)"
                >
                  <span class="w-1.5 h-1.5 rounded-full" :class="statusDot(row.status)"></span
                  >{{ statusText(row.status) }}
                </span>
              </td>
              <td class="px-3 py-3 text-right">
                <button
                  @click="router.push(`/bidan/antrean/${row.no_rm}`)"
                  class="bg-blue-50 hover:bg-blue-100 text-[#14234B] font-semibold text-xs px-3.5 py-1.5 rounded-lg transition-colors"
                >
                  Detail
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="flex flex-wrap items-center justify-between pt-4 mt-2 text-xs text-slate-500">
        <div>
          Menampilkan <span class="font-bold text-slate-800">1-6</span> dari
          <span class="font-bold text-slate-800">8</span> antrean hari ini
        </div>
        <div class="flex items-center gap-2">
          <button
            class="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-400 font-medium cursor-not-allowed"
          >
            Sebelumnya
          </button>
          <span
            class="w-7 h-7 rounded-lg bg-[#14234B] text-white font-bold flex items-center justify-center"
            >1</span
          >
          <span
            class="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium flex items-center justify-center"
            >2</span
          >
          <button
            class="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold"
          >
            Selanjutnya
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Calendar, UserPlus, Search, Clock } from 'lucide-vue-next'
import { visitService } from '../../services/visitService'
import type { VisitSummary } from '../../types/visit'

const router = useRouter()
const search = ref('')
const activeFilter = ref('Semua')
const page = ref(1)
const pageSize = ref(6)
const items = ref<VisitSummary[]>([])
const total = ref(0)
const counts = ref({ all: 0, sedang: 0, antrean: 0, selesai: 0 })

const statusMap: Record<string, string> = {
  Semua: '',
  'Sedang Diperiksa': 'sedang_diperiksa',
  'Dalam Antrean': 'dalam_antrean',
  Selesai: 'selesai',
}

const filters = computed(() => [
  `Semua (${counts.value.all})`,
  `Sedang Diperiksa (${counts.value.sedang})`,
  `Dalam Antrean (${counts.value.antrean})`,
  `Selesai (${counts.value.selesai})`,
])

const activeLabel = computed(() => activeFilter.value.split(' (')[0])

function statusText(s: string) {
  if (s === 'sedang_diperiksa') return 'Sedang Diperiksa'
  if (s === 'dalam_antrean') return 'Dalam Antrean'
  return 'Selesai'
}

async function loadCounts() {
  const all = await visitService.getVisits({ limit: 1000 })
  counts.value.all = all.total
  counts.value.sedang = all.items.filter((v) => v.status === 'sedang_diperiksa').length
  counts.value.antrean = all.items.filter((v) => v.status === 'dalam_antrean').length
  counts.value.selesai = all.items.filter((v) => v.status === 'selesai').length
}

async function load() {
  const st = statusMap[activeLabel.value as string] ?? ''
  const res = await visitService.getVisits({
    patient_id: search.value || undefined,
    status: (st || undefined) as 'sedang_diperiksa' | 'dalam_antrean' | 'selesai' | undefined,
    limit: pageSize.value,
    offset: (page.value - 1) * pageSize.value,
  })
  items.value = res.items
  total.value = res.total
}

onMounted(async () => {
  await loadCounts()
  await load()
})
watch([activeLabel, search, page], () => load())

function statusClass(s: string) {
  const t = statusText(s)
  if (t === 'Sedang Diperiksa') return 'bg-[#6B1D2F] text-white'
  if (t === 'Dalam Antrean') return 'bg-rose-100 text-rose-800'
  return 'bg-indigo-100/80 text-indigo-600'
}
function statusDot(s: string) {
  const t = statusText(s)
  if (t === 'Sedang Diperiksa') return 'bg-white'
  if (t === 'Dalam Antrean') return 'bg-[#6B1D2F]'
  return 'bg-indigo-600'
}
</script>
