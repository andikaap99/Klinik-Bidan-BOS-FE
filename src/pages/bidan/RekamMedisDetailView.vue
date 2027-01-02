<template>
  <div>
    <router-link
      :to="backTarget"
      class="text-[11px] font-medium text-ink-muted hover:text-ink inline-flex items-center gap-1"
    >
      <ArrowLeft class="w-3 h-3" /> {{ backLabel }}
    </router-link>

    <div v-if="isLoading" class="text-center py-8 text-xs text-ink-muted">
      Memuat riwayat pasien...
    </div>

    <div
      v-else-if="loadError"
      class="mt-2 bg-surface rounded-2xl border border-line p-4 text-center"
    >
      <p class="text-[13px] font-semibold text-ink">{{ loadError }}</p>
      <router-link
        :to="backTarget"
        class="inline-block mt-3 text-[11px] font-semibold text-brand px-2.5 py-1 rounded-md border border-line hover:bg-brand/5 transition-colors"
      >
        {{ backLabel }}
      </router-link>
    </div>

    <template v-else-if="group">
      <div class="flex flex-wrap items-start justify-between gap-2 mt-2 mb-3">
        <div>
          <h1 class="text-xl font-bold text-ink leading-tight">{{ group.patient.nama_lengkap }}</h1>
          <p class="text-xs text-ink-muted mt-0.5">
            Riwayat rekam medis · <span class="tabular-nums">{{ group.patient.no_rm }}</span>
          </p>
        </div>
        <span class="text-[11px] font-semibold text-ink-muted px-2 py-0.5 rounded-md border border-line">
          {{ group.records.length }} riwayat
        </span>
      </div>

      <div class="bg-surface rounded-2xl p-4 border border-line">
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              <tr class="border-b border-line">
                <th class="px-3 py-2">TANGGAL KUNJUNGAN</th>
                <th class="px-3 py-2">LAYANAN</th>
                <th class="px-3 py-2">KELUHAN</th>
                <th class="px-3 py-2">CATATAN PASIEN</th>
                <th class="px-3 py-2">KONTROL BERIKUTNYA</th>
                <th class="px-3 py-2 text-right">AKSI</th>
              </tr>
            </thead>
            <tbody>
              <template v-if="group.records.length">
                <tr
                  v-for="record in group.records"
                  :key="record.visit_id"
                  class="border-b border-line/70 last:border-b-0 hover:bg-page transition-colors cursor-pointer"
                  @click="openRecord(record)"
                >
                  <td class="px-3 py-2 text-[13px] text-ink tabular-nums whitespace-nowrap">
                    {{ formatDate(record.visit_date) }}
                  </td>
                  <td class="px-3 py-2 text-[13px] text-ink">{{ record.service.nama }}</td>
                  <td class="px-3 py-2 text-xs text-ink">
                    <p class="line-clamp-2">{{ record.keluhan || '-' }}</p>
                  </td>
                  <td class="px-3 py-2 text-xs text-ink-muted">
                    <p class="line-clamp-2">{{ record.patient_note || '-' }}</p>
                  </td>
                  <td class="px-3 py-2 text-[13px] text-ink tabular-nums whitespace-nowrap">
                    {{ formatDate(record.next_control_date) }}
                  </td>
                  <td class="px-3 py-2 text-right">
                    <button
                      type="button"
                      class="text-[11px] font-semibold text-brand px-2.5 py-1 rounded-md border border-line hover:bg-brand/5 transition-colors whitespace-nowrap"
                      @click.stop="openRecord(record)"
                    >
                      Detail SOAP
                    </button>
                  </td>
                </tr>
              </template>
              <tr v-else>
                <td colspan="6" class="px-3 py-6 text-center text-xs text-ink-muted">
                  Belum ada riwayat rekam medis untuk pasien ini.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
import { visitService } from '@/services/visitService'
import type { MedicalRecordEntry, PatientMedicalRecordGroup } from '@/types/medicalRecord'
import { formatDate } from '@/utils/date'
import {
  recalledMedicalRecordGroup,
  rememberMedicalRecordGroup,
} from '@/utils/medicalRecordCache'

const route = useRoute()
const router = useRouter()
const patientId = computed(() => String(route.params.patientId ?? ''))
const fromPath = computed(() => {
  const from = route.query.from
  return typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') ? from : null
})
const backTarget = computed(() => fromPath.value ?? '/bidan/rekam-medis')
const backLabel = computed(() =>
  fromPath.value ? 'Kembali ke Detail Kunjungan' : 'Kembali ke Rekam Medis',
)

const group = ref<PatientMedicalRecordGroup | null>(null)
const isLoading = ref(true)
const loadError = ref('')

let loadSeq = 0

async function load() {
  const seq = ++loadSeq
  const id = patientId.value
  isLoading.value = true
  loadError.value = ''
  group.value = null

  if (!id) {
    loadError.value = 'Data pasien tidak ditemukan.'
    isLoading.value = false
    return
  }

  const cached = recalledMedicalRecordGroup(id)
  if (cached) {
    group.value = cached
    isLoading.value = false
    return
  }

  try {
    const res = await visitService.getPatientMedicalHistory(id)
    if (seq !== loadSeq) return
    const found = res.items.find((item) => item.patient.id === id) ?? res.items[0] ?? null
    if (!found) {
      loadError.value = 'Riwayat rekam medis pasien tidak ditemukan.'
    } else {
      group.value = found
      rememberMedicalRecordGroup(found)
    }
  } catch {
    if (seq !== loadSeq) return
    loadError.value = 'Gagal memuat riwayat rekam medis pasien.'
  } finally {
    if (seq === loadSeq) isLoading.value = false
  }
}

function openRecord(record: MedicalRecordEntry) {
  router.push({
    name: 'bidan-rekam-medis-soap',
    params: { patientId: patientId.value, visitId: record.visit_id },
    query: { from: route.path },
  })
}

watch(patientId, load, { immediate: true })
</script>
