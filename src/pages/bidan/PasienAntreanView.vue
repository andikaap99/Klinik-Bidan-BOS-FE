<template>
  <div>
    <div class="flex items-start justify-between gap-4 mb-6">
      <div>
        <h1 class="text-lg font-bold text-ink">Pasien & Antrean</h1>
        <p class="text-xs text-ink-muted mt-1">
          Kelola antrean pemeriksaan pasien berdasarkan tanggal dan sesi praktik.
        </p>
      </div>
      <button
        @click="router.push({ name: 'pasien-reg-step1', query: { mode: 'new' } })"
        class="bg-brand hover:bg-brand-strong text-white text-xs font-semibold px-4 py-2.5 rounded-xl inline-flex items-center gap-2 transition-colors shrink-0"
      >
        <UserPlus class="w-4 h-4" /> Pasien Darurat
      </button>
    </div>

    <div class="bg-surface rounded-2xl p-6 border border-line">
      <div class="flex flex-wrap items-center gap-3 mb-6">
        <div class="flex-1 min-w-[220px] max-w-xs relative">
          <Search class="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            v-model="search"
            aria-label="Cari pasien"
            placeholder="Cari nama atau No. RM..."
            class="w-full bg-page border border-line rounded-xl pl-9 pr-4 py-2 text-xs text-ink placeholder:text-ink-muted/70 outline-none focus:border-brand/40"
          />
        </div>

        <div class="flex items-center gap-2">
          <input
            v-model="visitDate"
            type="date"
            aria-label="Pilih tanggal kunjungan"
            class="bg-page border border-line rounded-xl px-3 py-2 text-xs text-ink tabular-nums outline-none focus:border-brand/40"
          />
          <button
            v-if="visitDate !== today"
            type="button"
            class="text-xs font-semibold text-brand px-3 py-2 rounded-xl border border-line hover:bg-brand/5 transition-colors"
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
            class="text-xs px-4 py-2 rounded-full transition-colors"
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

      <div v-if="isLoading" class="py-10 text-center text-xs text-ink-muted">
        Memuat antrean...
      </div>

      <template v-else>
        <div
          v-if="queue?.sedang_diperiksa"
          class="mb-5 rounded-2xl border border-status-diperiksa-line bg-status-diperiksa-soft px-4 py-3.5 flex flex-wrap items-center justify-between gap-3"
        >
          <div class="flex items-center gap-4 min-w-0">
            <span class="text-2xl font-bold text-status-diperiksa-text tabular-nums">
              #{{ queue.sedang_diperiksa.queue_number }}
            </span>
            <div class="min-w-0 border-l border-status-diperiksa-line pl-4">
              <p
                class="text-[11px] font-semibold uppercase tracking-wider text-status-diperiksa-text"
              >
                Sedang diperiksa
              </p>
              <p class="text-sm font-semibold text-ink truncate">
                {{ queue.sedang_diperiksa.patient.nama_lengkap }}
              </p>
              <p class="text-xs text-ink-muted mt-0.5">
                {{ queue.sedang_diperiksa.patient.no_rm }} ·
                {{ queue.sedang_diperiksa.service.nama }}
              </p>
            </div>
          </div>
          <button
            type="button"
            class="bg-surface border border-status-diperiksa-line text-status-diperiksa-text text-xs font-semibold px-3.5 py-2 rounded-xl hover:bg-surface/60 transition-colors"
            @click="router.push(`/bidan/antrean/${queue.sedang_diperiksa.visit_id}`)"
          >
            Detail / Rekam Medis
          </button>
        </div>
        <p v-else class="text-xs text-ink-muted mb-5">
          Belum ada pasien yang sedang diperiksa pada sesi ini.
        </p>

        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              <tr class="border-b border-line">
                <th class="px-4 py-3">PASIEN & NO. REKAM MEDIS</th>
                <th class="px-4 py-3">LAYANAN & KELUHAN</th>
                <th class="px-4 py-3">ESTIMASI TUNGGU</th>
                <th class="px-4 py-3">STATUS</th>
                <th class="px-4 py-3 text-right">AKSI</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="item in filteredItems"
                :key="item.visit_id"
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
                  <p class="text-sm text-ink">{{ item.service.nama }}</p>
                  <p v-if="item.keluhan" class="text-xs text-ink-muted mt-0.5">
                    {{ item.keluhan }}
                  </p>
                </td>
                <td class="px-4 py-3.5 text-sm text-ink tabular-nums">
                  ± {{ item.estimasi_menit }} menit
                </td>
                <td class="px-4 py-3.5">
                  <span
                    class="inline-flex items-center rounded-md border px-2.5 py-1 text-[11px] font-semibold"
                    :class="visitStatusStyle(item.status).badge"
                  >
                    {{ visitStatusStyle(item.status).label }}
                  </span>
                </td>
                <td class="px-4 py-3.5 text-right">
                  <button
                    type="button"
                    class="text-xs font-semibold text-brand px-3 py-1.5 rounded-lg border border-line hover:bg-brand/5 transition-colors"
                    @click="router.push(`/bidan/antrean/${item.visit_id}`)"
                  >
                    Detail
                  </button>
                </td>
              </tr>
              <tr v-if="!filteredItems.length">
                <td colspan="5" class="px-4 py-8 text-center text-xs text-ink-muted">
                  {{ loadError || 'Tidak ada pasien menunggu pada sesi ini.' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="pt-4 mt-2 text-xs text-ink-muted">
          Total <span class="font-bold text-ink tabular-nums">{{ queue?.items.length ?? 0 }}</span>
          pasien menunggu pada sesi ini
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { UserPlus, Search } from 'lucide-vue-next'
import { visitService } from '../../services/visitService'
import type { ActiveQueueResponse, QueueSession } from '../../types/visit'
import { VISIT_SESSIONS } from '../../utils/visitSession'
import { todayJakartaISO } from '../../utils/date'
import { visitStatusStyle } from '../../constants/visitStatus'

const router = useRouter()
const today = todayJakartaISO()
const search = ref('')
const visitDate = ref(today)
const sesi = ref<QueueSession>('pagi_siang')
const queue = ref<ActiveQueueResponse | null>(null)
const isLoading = ref(false)
const loadError = ref('')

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
</script>
