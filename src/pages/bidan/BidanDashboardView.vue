<template>
  <div class="min-h-screen">
    <main class="bg-slate-50/70">
      <div class="flex items-center justify-between gap-3 mb-4">
        <div>
          <h1 class="text-xl font-bold text-slate-900">Dashboard & Prediksi Analitik Klinik</h1>
          <p class="text-xs text-slate-500 mt-0.5">Operasional klinik</p>
        </div>
        <div class="flex gap-2">
          <input
            type="date"
            v-model="dateFrom"
            class="border border-line bg-surface rounded-lg px-2.5 py-1.5 text-xs text-ink outline-none focus:border-brand/40"
          />
          <input
            type="date"
            v-model="dateTo"
            class="border border-line bg-surface rounded-lg px-2.5 py-1.5 text-xs text-ink outline-none focus:border-brand/40"
          />
        </div>
      </div>

      <div v-if="insight" class="bg-blue-50/60 border border-blue-100 rounded-xl p-3 mb-4">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold text-blue-700">Insight Analitik</span>
          <span
            v-if="(insight as { dari_cache?: boolean })?.dari_cache"
            class="text-[11px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full"
            >Dari Cache</span
          >
        </div>
        <p class="text-xs text-slate-700 mt-1.5 leading-relaxed">
          {{ (insight as { narasi?: string })?.narasi }}
        </p>
        <div class="flex items-center justify-between mt-1.5">
          <span class="text-[11px] text-slate-400">{{
            (insight as { generated_at?: string })?.generated_at
          }}</span>
          <button @click="refreshInsight" class="text-[11px] text-blue-600 font-semibold">
            Perbarui Analisis
          </button>
        </div>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-4">
        <div class="bg-white rounded-2xl p-3 shadow-sm border border-slate-100">
          <div class="text-[11px] text-slate-500">Total Kunjungan</div>
          <div class="text-xl font-extrabold text-slate-900 leading-tight mt-0.5">
            {{ summary?.total_kunjungan ?? 0 }}
          </div>
          <div class="text-[11px] text-slate-400">{{ summary?.rata_kunjungan_per_hari ?? 0 }}/hari</div>
        </div>
        <div class="bg-white rounded-2xl p-3 shadow-sm border border-slate-100">
          <div class="text-[11px] text-slate-500">Kunjungan Selesai</div>
          <div class="text-xl font-extrabold text-emerald-600 leading-tight mt-0.5">
            {{ summary?.selesai ?? 0 }}
          </div>
        </div>
        <div class="bg-white rounded-2xl p-3 shadow-sm border border-slate-100">
          <div class="text-[11px] text-slate-500">Kunjungan Batal</div>
          <div class="text-xl font-extrabold text-rose-600 leading-tight mt-0.5">
            {{ summary?.batal ?? 0 }}
          </div>
        </div>
        <div class="bg-white rounded-2xl p-3 shadow-sm border border-slate-100">
          <div class="text-[11px] text-slate-500">Pasien Unik</div>
          <div class="text-xl font-extrabold text-slate-900 leading-tight mt-0.5">
            {{ summary?.pasien_unik ?? 0 }}
          </div>
        </div>
        <div class="bg-white rounded-2xl p-3 shadow-sm border border-slate-100">
          <div class="text-[11px] text-slate-500">Pasien Baru</div>
          <div class="text-xl font-extrabold text-blue-600 leading-tight mt-0.5">
            {{ summary?.pasien_baru ?? 0 }}
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <div class="lg:col-span-2 bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <h2 class="text-sm font-bold text-slate-900 mb-3">Prediksi Tren Kedatangan 7 Hari</h2>
          <div v-if="!prediction || !prediction.data?.length" class="text-xs text-slate-500">
            Model prediksi belum dijalankan. Prediksi akan diperbarui otomatis oleh sistem
            terjadwal.
          </div>
          <div v-else class="grid grid-cols-7 gap-2">
            <button
              v-for="d in prediction.data"
              :key="d.target_date"
              @click="selectedDate = d.target_date"
              class="border rounded-lg p-1.5 text-center text-[11px]"
              :class="
                isPeak(d) ? 'border-rose-300 bg-rose-50/40 text-rose-700' : ''
              "
            >
              <div>{{ dayName(d.target_date) }}</div>
              <div class="font-bold">{{ Number(d.total).toFixed(1) }}</div>
              <div v-if="isPeak(d)" class="text-[10px]">PUNCAK</div>
            </button>
          </div>
        </div>
        <div class="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <h2 class="text-sm font-bold text-slate-900 mb-3">Prediksi Pasien Per Layanan</h2>
          <div class="text-[11px] text-slate-500 mb-2">{{ selectedDate }}</div>
          <div
            v-for="l in selectedLayanan as any[]"
            :key="(l as any).nama"
            class="bg-slate-50 rounded-lg px-3 py-2 flex justify-between items-center mb-1.5"
          >
            <span class="text-xs">{{ l.nama }}</span>
            <span class="bg-rose-100 text-rose-700 text-[11px] px-2 py-0.5 rounded-full">
              {{ l.predicted_count }} Orang
            </span>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div class="lg:col-span-7 bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <div class="flex items-center gap-2 mb-3">
            <select
              v-model="trendInterval"
              class="border border-line bg-page rounded-lg px-2 py-1 text-xs text-ink outline-none"
            >
              <option value="day">day</option>
              <option value="week">week</option>
              <option value="month">month</option>
            </select>
            <select
              v-model="trendSesi"
              class="border border-line bg-page rounded-lg px-2 py-1 text-xs text-ink outline-none"
            >
              <option value="all">all</option>
              <option value="pagi_siang">pagi_siang</option>
              <option value="sore_malam">sore_malam</option>
            </select>
          </div>
          <div
            v-for="p in trend?.points"
            :key="p.tanggal"
            class="flex justify-between text-[11px] border-b border-line/60 py-1"
          >
            <span>{{ p.tanggal }}</span><span>{{ p.total }}</span>
          </div>
        </div>
        <div class="lg:col-span-5 bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <h2 class="text-sm font-bold text-slate-900 mb-3">Sebaran Kunjungan</h2>
          <div v-for="s in breakdown?.per_sesi" :key="s.sesi" class="mb-2">
            <div class="flex justify-between text-[11px]">
              <span>{{ s.sesi }}</span><span>{{ s.total }}</span>
            </div>
            <div class="h-1.5 bg-slate-100 rounded-full">
              <div
                class="h-1.5 bg-blue-600 rounded-full"
                :style="{ width: pct(s.total, breakdown?.per_sesi) + '%' }"
              ></div>
            </div>
          </div>
          <div class="mt-3 space-y-1">
            <div
              v-for="l in breakdown?.per_layanan"
              :key="l.nama"
              class="flex justify-between text-[11px]"
            >
              <span>{{ l.nama }}</span><span>{{ l.total }}</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'BidanDashboardView' })
import { ref, computed, onMounted, watch } from 'vue'

const base = import.meta.env.VITE_API_BASE_URL || '/api/v1'
const token = localStorage.getItem('token') || ''

const dateFrom = ref('')
const dateTo = ref('')
/* eslint-disable @typescript-eslint/no-explicit-any */
const summary = ref<any>(null)
const insight = ref<any>(null)
const prediction = ref<any>(null)
const trend = ref<any>(null)
const breakdown = ref<any>(null)
const selectedDate = ref('')
const trendInterval = ref('day')
const trendSesi = ref('all')

const selectedLayanan = computed(() => {
  const data = (prediction.value as { data?: { target_date: string; layanan?: unknown[] }[] })?.data
  const d = data?.find((x) => x.target_date === selectedDate.value)
  return d?.layanan || []
})

function isPeak(d: unknown) {
  const data = (prediction.value as { data?: { total: number }[] })?.data || []
  const max = Math.max(...data.map((x) => x.total))
  return (d as { total: number }).total === max
}
function dayName(d: string) { return new Date(d).toLocaleDateString('id-ID', { weekday: 'short' }) }
function pct(val: number, arr: unknown[]) {
  const total = (arr as { total: number }[])?.reduce((a, b) => a + b.total, 0) || 1
  return (val / total) * 100
}

async function fetchAll(refresh = false) {
  const qs = `date_from=${dateFrom.value}&date_to=${dateTo.value}`
  const [s, i, p, t, b] = await Promise.all([
    fetch(`${base}/analytics/summary?${qs}`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
    fetch(`${base}/analytics/insight?${qs}${refresh ? '&refresh=true' : ''}`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
    fetch(`${base}/predict?${qs}`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
    fetch(`${base}/analytics/trend?${qs}&interval=${trendInterval.value}&sesi=${trendSesi.value}`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
    fetch(`${base}/analytics/breakdown?${qs}`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
  ])
  summary.value = s; insight.value = i; prediction.value = p; trend.value = t; breakdown.value = b
  if (p?.data?.length) selectedDate.value = p.data[0].target_date
}

function refreshInsight() { fetchAll(true) }

onMounted(() => {
  const now = new Date()
  const from = new Date(now.getTime() - 30 * 86400000)
  dateTo.value = now.toISOString().slice(0, 10)
  dateFrom.value = from.toISOString().slice(0, 10)
  fetchAll()
})

watch([trendInterval, trendSesi], () => fetchAll())
</script>
