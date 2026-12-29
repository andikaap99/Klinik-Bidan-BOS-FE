<template>
  <div class="-m-4 min-h-screen bg-[#F3F6F9] p-3 md:-m-3 md:p-3">
    <header class="mb-2 flex flex-col gap-0.5">
      <h1 class="text-lg font-bold leading-tight text-ink">
        Dashboard Prediksi &amp; Operasional Klinik
      </h1>
      <p class="text-xs text-slate-500 leading-snug">
        Prediksi kunjungan, sebaran pasien, dan profil usia pasien
      </p>
    </header>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-3 items-start">
      <!-- Kolom kiri lebar: prediksi, distribusi, ringkasan -->
      <div class="lg:col-span-2 space-y-3">
        <!-- Baris atas: prediksi 7 hari -->
        <div v-if="predictionLoading && !prediction" class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div class="bg-surface rounded-xl border border-line shadow-sm p-3.5 animate-pulse">
            <div class="h-3 w-28 bg-line rounded"></div>
            <div class="h-8 w-24 bg-line rounded mt-3"></div>
            <div class="h-3 w-44 bg-line rounded mt-2"></div>
            <div class="h-6 w-56 bg-line rounded-full mt-3"></div>
          </div>
          <div class="bg-surface rounded-xl border border-line shadow-sm p-3.5 animate-pulse">
            <div class="h-3 w-40 bg-line rounded"></div>
            <div class="grid grid-cols-4 gap-1.5 mt-3">
              <div v-for="n in 8" :key="n" class="h-12 bg-line rounded-lg"></div>
            </div>
          </div>
        </div>

        <div
          v-else-if="predictionError"
          class="flex items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700"
        >
          <span>{{ predictionError }}</span>
          <button type="button" class="font-semibold underline shrink-0" @click="loadPrediction">
            Coba lagi
          </button>
        </div>

        <div
          v-else
          class="grid grid-cols-1 md:grid-cols-2 gap-3 transition-opacity"
          :class="predictionLoading ? 'opacity-60 pointer-events-none' : ''"
        >
          <!-- Card kiri: total prediksi -->
          <section
            class="bg-surface rounded-xl border border-line shadow-sm p-3.5 flex flex-col justify-between h-full"
          >
            <div>
              <div class="flex items-center justify-between gap-2">
                <p class="text-xs font-semibold text-ink-muted">Total Prediksi 7 Hari</p>
                <span
                  v-if="!predictionEmpty"
                  class="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-slate-50 text-slate-600 border border-slate-200 text-[10px] font-bold shrink-0"
                  aria-hidden="true"
                >
                  7H
                </span>
              </div>
              <div class="flex items-baseline gap-1.5 mt-1">
                <span class="text-3xl font-bold text-ink leading-none tabular-nums">
                  {{ predictionEmpty ? '—' : formatCountRounded(predictionTotal) }}
                </span>
                <span v-if="!predictionEmpty" class="text-sm text-slate-500">pasien</span>
              </div>
              <div
                v-if="!predictionEmpty"
                class="mt-1.5 space-y-0.5 text-xs text-ink-muted leading-snug"
              >
                <p v-if="predictionRange" class="whitespace-nowrap">
                  Estimasi {{ predictionRange }}
                </p>
                <p v-if="prediction?.generated_at" class="whitespace-nowrap">
                  Diperbarui {{ formatDateTime(prediction.generated_at) }}
                </p>
              </div>
              <p v-else class="text-xs text-ink-muted mt-1.5">Data prediksi belum tersedia</p>
            </div>

            <div
              v-if="!predictionEmpty && topService"
              class="mt-3 inline-flex max-w-full items-center gap-1.5 self-start rounded-full border px-2.5 py-0.5 text-[10px] font-semibold"
              :class="serviceTone(topService)"
            >
              <span class="h-1.5 w-1.5 rounded-full bg-current shrink-0"></span>
              <span class="min-w-0">
                Layanan Terbanyak: {{ shortServiceLabel(topService) }} ({{
                  formatCountRounded(topService.total)
                }}
                Pasien)
              </span>
            </div>
          </section>

          <!-- Card tengah: prediksi per layanan -->
          <section class="bg-surface rounded-xl border border-line shadow-sm p-3.5 flex flex-col">
            <div class="flex items-start justify-between gap-2 mb-1.5">
              <div>
                <h2 class="text-xs font-semibold text-ink">Prediksi Pasien per Layanan - 7 Hari</h2>
                <p class="text-[10px] text-ink-muted mt-0.5">
                  Klik layanan untuk memfilter prediksi
                </p>
              </div>
              <button
                v-if="selectedServiceId !== ''"
                type="button"
                class="inline-flex items-center gap-1 rounded-full bg-slate-50 border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600 shrink-0"
                @click="clearServiceFilter"
              >
                {{ activeServiceLabel || 'Layanan' }} &times;
              </button>
            </div>

            <div
              v-if="predictionEmpty"
              class="rounded-lg bg-page border border-dashed border-line px-3 py-5 text-center text-xs text-ink-muted"
            >
              Data prediksi belum tersedia
            </div>
            <div
              v-else-if="displayedServices.length === 0"
              class="rounded-lg bg-page border border-dashed border-line px-3 py-5 text-center text-xs text-ink-muted"
            >
              Tidak ada rincian layanan pada prediksi ini.
            </div>
            <div v-else class="grid grid-cols-2 sm:grid-cols-4 gap-1">
              <button
                v-for="service in displayedServices"
                :key="service.service_id"
                type="button"
                class="rounded-lg border p-1.5 text-left transition-all duration-200 ease-out min-h-[44px] flex flex-col justify-between active:scale-[0.98]"
                :class="[
                  serviceTone(service),
                  selectedServiceId === service.service_id
                    ? 'ring-2 ring-slate-500/40 border-slate-400'
                    : 'hover:-translate-y-0.5 hover:shadow-sm',
                ]"
                :title="`${service.nama} — ${formatCountRounded(service.total)} pasien (7 hari). Klik untuk memfilter.`"
                @click="toggleServiceFilter(service.service_id, service.nama)"
              >
                <span class="text-[11px] font-semibold leading-tight">
                  {{ shortServiceLabel(service) }}
                </span>
                <span class="text-base font-bold tabular-nums leading-none mt-0.5">
                  {{ formatCountRounded(service.total) }}
                </span>
              </button>
            </div>
          </section>
        </div>

        <!-- Baris tengah: distribusi kunjungan -->
        <section class="bg-surface rounded-xl border border-line shadow-sm p-3.5">
          <div class="flex flex-nowrap items-center justify-between gap-2 mb-2">
            <div class="min-w-0">
              <h2 class="text-sm font-bold text-ink">Distribusi Kunjungan Pasien</h2>
              <p class="text-[10px] text-ink-muted truncate">
                {{
                  distribution
                    ? `Tahun ${distribution.year}`
                    : 'Kunjungan bulanan dan sebaran harian'
                }}
              </p>
            </div>
            <div class="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
              <label class="flex items-center gap-1 text-[10px] text-ink-muted">
                Tahun
                <select
                  v-model="year"
                  class="border border-line bg-page rounded-md px-1.5 py-0.5 text-[10px] text-ink outline-none focus:border-brand/40"
                >
                  <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
                </select>
              </label>
              <label class="flex items-center gap-1 text-[10px] text-ink-muted">
                Rentang normal
                <select
                  v-model="normalBandMethod"
                  :title="normalBandMethodTitle"
                  class="border border-line bg-page rounded-md px-1.5 py-0.5 text-[10px] text-ink outline-none focus:border-brand/40"
                >
                  <option
                    v-for="method in NORMAL_BAND_METHODS"
                    :key="method.value"
                    :value="method.value"
                    :title="method.title"
                  >
                    {{ method.label }}
                  </option>
                </select>
              </label>
            </div>
          </div>

          <div v-if="distributionLoading && !distribution" class="animate-pulse">
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div>
                <div class="h-3 w-32 bg-line rounded mb-2"></div>
                <div class="h-40 bg-page rounded-lg"></div>
              </div>
              <div>
                <div class="h-3 w-36 bg-line rounded mb-2"></div>
                <div class="h-40 bg-page rounded-lg"></div>
              </div>
            </div>
          </div>
          <div
            v-else-if="distributionError"
            class="flex items-center justify-between gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700"
          >
            <span>{{ distributionError }}</span>
            <button
              type="button"
              class="font-semibold underline shrink-0"
              @click="loadDistribution"
            >
              Coba lagi
            </button>
          </div>
          <div
            v-else-if="!distribution || isDistributionEmpty"
            class="rounded-xl bg-page border border-dashed border-line px-3 py-8 text-center text-xs text-ink-muted"
          >
            Data sebaran kunjungan belum tersedia
          </div>
          <div
            v-else
            class="grid grid-cols-1 lg:grid-cols-2 gap-3 transition-opacity"
            :class="distributionLoading ? 'opacity-60 pointer-events-none' : ''"
          >
            <!-- Grafik bulanan -->
            <div>
              <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <h3 class="text-xs font-semibold text-ink">Kunjungan Bulanan</h3>
                <div class="flex items-center gap-2.5 text-[10px] text-ink-muted">
                  <span
                    class="inline-flex cursor-help items-center gap-1"
                    title="Jumlah pasien yang datang tiap bulan"
                  >
                    <span class="inline-block h-0.5 w-3 rounded bg-brand"></span>
                    Kunjungan Bulanan
                  </span>
                  <span
                    class="inline-flex cursor-help items-center gap-1"
                    title="Batas wajar kunjungan. Jika garis melewati area hijau, artinya bulan tersebut lebih ramai dari biasanya."
                  >
                    <span
                      class="inline-block h-2 w-3 rounded-sm bg-emerald-100 border border-emerald-300"
                    ></span>
                    Rentang Normal
                  </span>
                </div>
              </div>

              <div
                v-if="monthly.length === 0"
                class="rounded-lg bg-page border border-dashed border-line px-3 py-12 text-center text-xs text-ink-muted"
              >
                Data bulanan belum tersedia
              </div>
              <template v-else>
                <svg
                  viewBox="0 0 360 150"
                  class="w-full h-40"
                  role="img"
                  aria-label="Grafik kunjungan bulanan dengan rentang normal"
                >
                  <line
                    v-for="grid in monthlyGeometry.gridLines"
                    :key="grid.value"
                    x1="30"
                    x2="348"
                    :y1="grid.y"
                    :y2="grid.y"
                    stroke="#e5e8f0"
                    stroke-width="1"
                  />
                  <text
                    v-for="grid in monthlyGeometry.gridLines"
                    :key="`tick-${grid.value}`"
                    x="25"
                    :y="grid.y + 3"
                    text-anchor="end"
                    font-size="8"
                    fill="#64748b"
                  >
                    {{ formatCount(grid.value) }}
                  </text>
                  <polygon :points="monthlyGeometry.bandPoints" fill="#a7f3d0" fill-opacity="0.5" />
                  <polyline
                    :points="monthlyGeometry.linePoints"
                    fill="none"
                    stroke="#14234b"
                    stroke-width="2"
                    stroke-linejoin="round"
                    stroke-linecap="round"
                  />
                  <circle
                    v-for="point in monthlyGeometry.points"
                    :key="point.month"
                    :cx="point.x"
                    :cy="point.y"
                    r="2"
                    fill="#14234b"
                  >
                    <title>
                      {{ monthLabel(point.month) }}: {{ formatCount(monthVisits(point.month)) }}
                      kunjungan
                    </title>
                  </circle>
                  <text
                    v-for="point in monthlyGeometry.points"
                    :key="`label-${point.month}`"
                    :x="point.x"
                    y="144"
                    text-anchor="middle"
                    font-size="8"
                    fill="#64748b"
                  >
                    {{ monthLabel(point.month) }}
                  </text>
                </svg>
                <p v-if="!monthlyHasVisits" class="text-[10px] text-ink-muted mt-0.5 text-center">
                  Belum ada kunjungan tercatat pada tahun ini.
                </p>
              </template>
            </div>

            <!-- Grafik harian / Poisson -->
            <div>
              <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <span
                  class="inline-flex cursor-help items-center rounded-full bg-slate-50 border border-slate-200 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600 tabular-nums"
                  :title="dailyAverageTitle"
                >
                  Rata-rata setahun: {{ formatAverage(dailyAverage) }}
                  {{ dailyUnit || 'pasien/hari' }}
                </span>
                <div class="inline-flex rounded-lg bg-page border border-line p-0.5">
                  <button
                    type="button"
                    class="rounded-md px-2 py-0.5 text-[10px] font-semibold transition-colors"
                    :class="
                      dailyChartMode === 'weekday'
                        ? 'bg-surface text-ink shadow-sm'
                        : 'text-ink-muted hover:text-ink'
                    "
                    @click="dailyChartMode = 'weekday'"
                  >
                    Per Hari
                  </button>
                  <button
                    type="button"
                    class="rounded-md px-2 py-0.5 text-[10px] font-semibold transition-colors"
                    :class="
                      dailyChartMode === 'poisson'
                        ? 'bg-surface text-ink shadow-sm'
                        : 'text-ink-muted hover:text-ink'
                    "
                    @click="dailyChartMode = 'poisson'"
                  >
                    Peluang Harian
                  </button>
                </div>
              </div>

              <template v-if="dailyChartMode === 'weekday'">
                <div
                  v-if="weekdayAverages.length === 0"
                  class="rounded-lg bg-page border border-dashed border-line px-3 py-12 text-center text-xs text-ink-muted"
                >
                  Data harian belum tersedia
                </div>
                <template v-else>
                  <div
                    class="grid grid-cols-7 gap-1.5 border-b border-line pt-1"
                    role="img"
                    aria-label="Grafik rata-rata kunjungan per hari"
                  >
                    <div
                      v-for="day in weekdayAverages"
                      :key="day.weekday"
                      class="flex flex-col items-center"
                      :title="`${day.label} (${day.label_en}): ${formatAverage(day.average_visits)}`"
                    >
                      <span class="text-[10px] text-ink-muted tabular-nums mb-1">
                        {{ formatAverage(day.average_visits) }}
                      </span>
                      <div class="h-24 w-full flex items-end">
                        <div
                          class="w-full rounded-t-sm bg-emerald-500"
                          :style="{ height: barHeight(day.average_visits, weekdayMax) }"
                        ></div>
                      </div>
                      <span class="text-[10px] text-ink-muted mt-1">
                        {{ weekdayLabel(day) }}
                      </span>
                    </div>
                  </div>
                  <p v-if="highestWeekday" class="text-[10px] text-ink-muted mt-1">
                    Hari paling ramai:
                    <span class="font-semibold text-ink">{{ highestWeekday.label }}</span>
                    (rata-rata {{ formatAverage(highestWeekday.average_visits) }} pasien)
                  </p>
                  <p v-if="dailyAverage < 0.5" class="text-[10px] text-amber-700 mt-0.5">
                    Data masih terbatas, grafik akan makin akurat seiring bertambahnya kunjungan.
                  </p>
                </template>
              </template>

              <template v-else>
                <div
                  v-if="poissonPmf.length === 0"
                  class="rounded-lg bg-page border border-dashed border-line px-3 py-12 text-center text-xs text-ink-muted"
                >
                  Data peluang harian belum tersedia
                </div>
                <div v-else>
                  <svg
                    viewBox="0 0 300 100"
                    preserveAspectRatio="none"
                    class="w-full h-32 overflow-visible"
                    role="img"
                    aria-label="Grafik peluang jumlah pasien dalam satu hari"
                  >
                    <line x1="0" y1="25" x2="300" y2="25" stroke="#e5e8f0" stroke-width="1" />
                    <line x1="0" y1="50" x2="300" y2="50" stroke="#e5e8f0" stroke-width="1" />
                    <line x1="0" y1="75" x2="300" y2="75" stroke="#e5e8f0" stroke-width="1" />
                    <polyline
                      :points="poissonPoints"
                      fill="none"
                      stroke="#10b981"
                      stroke-width="2"
                      stroke-linejoin="round"
                      stroke-linecap="round"
                      vector-effect="non-scaling-stroke"
                    />
                  </svg>
                  <p class="text-[10px] text-ink-muted mt-1 text-center">
                    Perkiraan jumlah pasien dalam 1 hari
                  </p>
                  <div
                    class="flex flex-wrap justify-between gap-x-2 text-[10px] text-ink-muted mt-0.5 tabular-nums"
                  >
                    <span>{{ poissonPmf[0]?.k }} pasien</span>
                    <span v-if="poissonPeak" class="font-semibold text-ink">
                      Peluang tertinggi: {{ poissonPeak.k }} pasien ({{
                        formatProbability(poissonMaxProbability)
                      }})
                    </span>
                    <span>{{ poissonPmf[poissonPmf.length - 1]?.k }} pasien</span>
                  </div>
                </div>
              </template>
            </div>
          </div>
        </section>

        <!-- Baris bawah: ringkasan LLM (batch mingguan) -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <section class="bg-surface rounded-xl border border-line shadow-sm p-3">
            <h3 class="text-xs font-bold text-ink mb-1.5">Ringkasan Prediksi</h3>
            <div
              v-if="insightLoading && !insight"
              class="space-y-1.5 animate-pulse"
              aria-label="Memuat ringkasan prediksi"
            >
              <div class="h-3 w-full bg-line rounded"></div>
              <div class="h-3 w-4/5 bg-line rounded"></div>
              <div class="h-3 w-3/5 bg-line rounded"></div>
            </div>
            <ul
              v-else-if="predictionInsight.length"
              class="space-y-1 text-[10px] text-ink-muted leading-snug"
            >
              <li v-for="line in predictionInsight" :key="line" class="flex items-start gap-1.5">
                <span class="mt-1 h-1.5 w-1.5 rounded-full bg-slate-400 shrink-0"></span>
                <span>{{ line }}</span>
              </li>
            </ul>
            <p v-else class="text-[10px] text-ink-muted">Insight belum tersedia.</p>
          </section>

          <section class="bg-surface rounded-xl border border-line shadow-sm p-3">
            <h3 class="text-xs font-bold text-ink mb-1.5">Ringkasan Distribusi &amp; Statistik</h3>
            <div
              v-if="insightLoading && !insight"
              class="space-y-1.5 animate-pulse"
              aria-label="Memuat ringkasan distribusi"
            >
              <div class="h-3 w-full bg-line rounded"></div>
              <div class="h-3 w-4/5 bg-line rounded"></div>
              <div class="h-3 w-3/5 bg-line rounded"></div>
            </div>
            <ul
              v-else-if="distributionInsight.length"
              class="space-y-1 text-[10px] text-ink-muted leading-snug"
            >
              <li v-for="line in distributionInsight" :key="line" class="flex items-start gap-1.5">
                <span class="mt-1 h-1.5 w-1.5 rounded-full bg-slate-400 shrink-0"></span>
                <span>{{ line }}</span>
              </li>
            </ul>
            <p v-else class="text-[10px] text-ink-muted">Insight belum tersedia.</p>
          </section>
        </div>
        <div
          v-if="insight"
          class="flex flex-wrap items-center justify-between gap-2 px-1 text-[10px] text-ink-muted"
        >
          <div class="flex flex-wrap items-center gap-2">
            <span
              v-if="insight.sumber"
              class="rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase"
              :class="insight.sumber === 'llm' ? TONE_SAFE : TONE_WARNING"
              >{{ insight.sumber === 'llm' ? 'LLM' : 'Fallback' }}</span
            >
            <span v-if="insight.generated_at"
              >Diperbarui {{ formatDateTime(insight.generated_at) }}</span
            >
          </div>
          <button type="button" class="font-semibold underline" @click="loadInsight">
            Muat ulang
          </button>
        </div>
        <p v-else-if="insightError" class="px-1 text-[10px] text-status-batal-text">
          {{ insightError }}
        </p>
      </div>

      <!-- Kolom kanan: profil usia pasien -->
      <aside class="lg:col-span-1">
        <section class="bg-surface rounded-xl border border-line shadow-sm p-3.5">
          <div class="flex items-start justify-between gap-2">
            <div>
              <h2 class="text-sm font-bold text-ink">Profil Usia Pasien</h2>
              <p class="text-[10px] text-ink-muted mt-0.5">
                Distribusi kunjungan per kelompok usia
              </p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-1.5 mt-2">
            <label class="block">
              <span class="field-label text-[10px]">Dari</span>
              <input
                v-model="clusterFrom"
                type="date"
                class="field-control mt-0.5 px-1.5 py-1 text-[10px] tabular-nums"
              />
            </label>
            <label class="block">
              <span class="field-label text-[10px]">Sampai</span>
              <input
                v-model="clusterTo"
                type="date"
                class="field-control mt-0.5 px-1.5 py-1 text-[10px] tabular-nums"
              />
            </label>
          </div>
          <div class="flex items-center justify-between mt-1">
            <span class="text-[10px] text-ink-muted">Periode: {{ clusterPeriodLabel }}</span>
            <button
              v-if="clusterFrom || clusterTo"
              type="button"
              class="text-[10px] font-semibold text-brand hover:underline"
              @click="resetClusterDates"
            >
              Reset
            </button>
          </div>

          <div
            v-if="clusterLoading && !cluster"
            class="mt-2 space-y-2 animate-pulse"
            aria-label="Memuat profil usia pasien"
          >
            <div class="h-10 bg-line rounded-lg"></div>
            <div class="h-16 bg-line rounded-lg"></div>
            <div class="h-16 bg-line rounded-lg"></div>
            <div class="h-16 bg-line rounded-lg"></div>
          </div>

          <div
            v-else-if="clusterError"
            class="mt-2 flex items-center justify-between gap-2 rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700"
          >
            <span>{{ clusterError }}</span>
            <button type="button" class="font-semibold underline shrink-0" @click="loadCluster">
              Coba lagi
            </button>
          </div>

          <div
            v-else-if="clusterEmpty"
            class="mt-2 rounded-lg bg-page border border-dashed border-line px-3 py-6 text-center text-xs text-ink-muted"
          >
            Belum ada data kunjungan pada periode ini
          </div>

          <div
            v-else-if="cluster"
            class="mt-2 space-y-2"
            :class="clusterLoading ? 'opacity-60 pointer-events-none' : ''"
          >
            <div class="rounded-lg bg-page/70 border border-line p-2.5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-baseline gap-2">
                  <div class="text-xl font-extrabold text-ink leading-none tabular-nums">
                    {{ formatCount(cluster.total_kunjungan) }}
                  </div>
                  <div class="text-[10px] text-ink-muted">Total Kunjungan</div>
                </div>
                <div v-if="cluster.terbanyak" class="flex items-center gap-1.5">
                  <span class="text-[9px] font-semibold uppercase tracking-wide text-ink-muted">
                    Dominan
                  </span>
                  <span
                    class="inline-flex items-center rounded-full bg-slate-50 border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600"
                  >
                    {{ cluster.terbanyak.segmen }}:
                    {{ formatPercent(cluster.terbanyak.persentase) }}
                  </span>
                </div>
              </div>
            </div>

            <div
              v-for="segment in orderedSegments"
              :key="segment.segmen"
              class="rounded-lg border border-line bg-surface p-2.5"
            >
              <div class="flex items-start justify-between gap-2">
                <div>
                  <div class="text-xs font-bold text-ink">{{ segment.segmen }}</div>
                  <div class="text-[10px] text-ink-muted">{{ segmentHint(segment.segmen) }}</div>
                </div>
                <div class="text-right">
                  <div class="text-xs font-extrabold text-ink tabular-nums leading-tight">
                    {{ formatCount(segment.jumlah_kunjungan) }} kunjungan
                  </div>
                  <div class="text-[10px] text-ink-muted tabular-nums">
                    {{ formatPercent(segment.persentase) }}
                  </div>
                </div>
              </div>
              <div class="h-1.5 bg-line/60 rounded-full mt-1.5 overflow-hidden">
                <div
                  class="h-full rounded-full bg-emerald-500"
                  :style="{ width: scalePercent(segment.persentase, 100) + '%' }"
                ></div>
              </div>
              <div v-if="segment.layanan_top3.length > 0" class="mt-1.5 flex flex-wrap gap-1">
                <span
                  v-for="service in segment.layanan_top3"
                  :key="service.kode"
                  class="inline-flex items-center gap-1 rounded-md bg-page border border-line px-1.5 py-0.5 text-[10px] text-ink"
                >
                  {{ service.nama }}
                  <span class="font-semibold text-ink-muted tabular-nums">
                    {{ formatCount(service.jumlah) }}
                  </span>
                </span>
              </div>
              <p v-else class="text-[10px] text-ink-muted mt-1.5">Belum ada layanan tercatat.</p>
            </div>
          </div>
        </section>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'BidanDashboardView' })
import { computed, ref, watch } from 'vue'
import { analyticsService } from '@/services/analyticsService'
import { ApiError } from '@/services/visitService'
import type {
  AgeClusteringResponse,
  AgeSegment,
  AgeSegmentName,
  InsightPrediksiResponse,
  MonthlyVisit,
  NormalBandMethod,
  PredictionDay,
  PredictionResponse,
  VisitDistributionResponse,
  WeekdayAverage,
} from '@/types/analytics'
import { formatDate, formatDateTime } from '@/utils/date'
import { buildMonthlyChart, poissonCurvePoints, positiveMax, scalePercent } from '@/utils/analytics'

interface AggregatedService {
  service_id: number
  kode: string
  nama: string
  total: number
}

const SEGMENT_HINTS: Record<AgeSegmentName, string> = {
  Bayi: '< 12 bulan',
  Anak: '12 bulan – < 14 tahun',
  Dewasa: '≥ 14 tahun',
}

const SEGMENT_ORDER: AgeSegmentName[] = ['Bayi', 'Anak', 'Dewasa']

const TONE_NEUTRAL = 'bg-slate-50 border-slate-200 text-slate-600'
const TONE_SAFE = 'bg-emerald-50 border-emerald-200 text-emerald-700'
const TONE_WARNING = 'bg-amber-50 border-amber-200 text-amber-700'
const TONE_DANGER = 'bg-rose-50 border-rose-200 text-rose-700'

const SHORT_SERVICE_LABELS: Record<string, string> = {
  IBU_HAMIL: 'Ibu Hamil',
  IBU_BERSALIN: 'Ibu Bersalin',
  IMUNISASI: 'Imunisasi',
  KB: 'KB',
  BEROBAT: 'Berobat',
  PIJAT_BAYI: 'Pijat Bayi',
  USG: 'USG',
  PROGRAM_KEHAMILAN: 'Prog. Hamil',
}

const NORMAL_BAND_METHODS: Array<{ value: NormalBandMethod; label: string; title: string }> = [
  {
    value: 'stddev',
    label: 'Rata-rata Umum',
    title: 'Mengukur batas wajar berdasarkan sebaran rata-rata kunjungan bulanan',
  },
  {
    value: 'iqr',
    label: 'Tahan Lonjakan',
    title: 'Lebih stabil jika ada bulan yang tiba-tiba sangat ramai atau sangat sepi',
  },
  {
    value: 'poisson',
    label: 'Pola Acak Harian',
    title: 'Cocok untuk memperkirakan rentang kunjungan yang datang tidak menentu',
  },
]

const normalBandMethodLabel = computed(
  () => NORMAL_BAND_METHODS.find((method) => method.value === normalBandMethod.value)?.label ?? '',
)

const normalBandMethodTitle = computed(
  () => NORMAL_BAND_METHODS.find((method) => method.value === normalBandMethod.value)?.title ?? '',
)

const FALLBACK_MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
]

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError && error.message ? error.message : fallback
}

const countFormatter = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 })
const percentFormatter = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 })

function formatCount(value: number): string {
  return Number.isFinite(value) ? countFormatter.format(value) : '-'
}

function formatCountRounded(value: number): string {
  return Number.isFinite(value) ? countFormatter.format(Math.round(value)) : '-'
}

function formatPercent(value: number): string {
  return Number.isFinite(value) ? `${percentFormatter.format(value)}%` : '-'
}

function formatProbability(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '0%'
  const percent = value * 100
  if (percent >= 0.1) return `${countFormatter.format(percent)}%`
  return `${percent.toFixed(3)}%`
}

function formatAverage(value: number): string {
  if (!Number.isFinite(value)) return '-'
  if (value === 0) return '0'
  if (value < 0.1) return '< 0,1'
  return countFormatter.format(value)
}

function formatShortDate(value?: string | null): string {
  if (!value) return '-'
  const parts = value.split('-')
  if (parts.length !== 3) return value
  return `${parts[2]}/${parts[1]}`
}

function shortServiceLabel(service: Pick<AggregatedService, 'kode' | 'nama'>): string {
  const byCode = SHORT_SERVICE_LABELS[service.kode?.toUpperCase() ?? '']
  if (byCode) return byCode
  const name = service.nama.toLowerCase()
  if (name.includes('program') || name.includes('promil')) return 'Prog. Hamil'
  if (name.includes('bersalin')) return 'Ibu Bersalin'
  if (name.includes('hamil')) return 'Ibu Hamil'
  if (name.includes('imunisasi')) return 'Imunisasi'
  if (name.includes('pijat')) return 'Pijat Bayi'
  if (name.includes('usg')) return 'USG'
  if (name.includes('kb')) return 'KB'
  if (name.includes('berobat')) return 'Berobat'
  return service.nama
}

/* --- Prediksi kedatangan 7 hari --- */
const selectedServiceId = ref<number | ''>('')
const selectedServiceLabel = ref('')
const prediction = ref<PredictionResponse | null>(null)
const predictionLoading = ref(false)
const predictionError = ref('')

const predictionEmpty = computed(
  () =>
    !prediction.value ||
    prediction.value.generated_at === null ||
    prediction.value.data.length === 0,
)

const predictionTotal = computed(() =>
  (prediction.value?.data ?? []).reduce(
    (total, day) => total + (Number.isFinite(day.total) ? day.total : 0),
    0,
  ),
)

const predictionRange = computed(() => {
  const days = prediction.value?.data ?? []
  const first = days[0]?.target_date
  const last = days[days.length - 1]?.target_date
  if (!first || !last) return ''
  return first === last ? formatDate(first) : `${formatShortDate(first)} – ${formatShortDate(last)}`
})

const aggregatedServices = computed<AggregatedService[]>(() => {
  const grouped = new Map<number, AggregatedService>()
  for (const day of prediction.value?.data ?? []) {
    for (const item of day.layanan) {
      const count = Number.isFinite(item.predicted_count) ? item.predicted_count : 0
      const existing = grouped.get(item.service_id)
      if (existing) {
        existing.total += count
      } else {
        grouped.set(item.service_id, {
          service_id: item.service_id,
          kode: item.kode,
          nama: item.nama,
          total: count,
        })
      }
    }
  }
  return [...grouped.values()].sort((a, b) => b.total - a.total)
})

const topService = computed<AggregatedService | null>(() => aggregatedServices.value[0] ?? null)

const lowestService = computed<AggregatedService | null>(() => {
  const services = aggregatedServices.value
  if (services.length < 2) return null
  return services[services.length - 1] ?? null
})

const displayedServices = computed(() => aggregatedServices.value.slice(0, 8))

const serviceAverage = computed(() => {
  const active = displayedServices.value.filter((service) => service.total > 0)
  if (active.length === 0) return 0
  return active.reduce((sum, service) => sum + service.total, 0) / active.length
})

// Status ditentukan dari beban relatif terhadap rata-rata layanan aktif.
function serviceTone(service: AggregatedService): string {
  if (service.total <= 0) return TONE_NEUTRAL
  const average = serviceAverage.value || service.total
  if (service.total >= average * 1.5) return TONE_DANGER
  if (service.total > average * 1.05) return TONE_WARNING
  return TONE_SAFE
}

const activeServiceLabel = computed(() => {
  if (selectedServiceId.value === '') return ''
  const fromResponse = aggregatedServices.value.find(
    (service) => service.service_id === selectedServiceId.value,
  )
  return fromResponse?.nama ?? selectedServiceLabel.value
})

function toggleServiceFilter(serviceId: number, nama: string): void {
  if (selectedServiceId.value === serviceId) {
    selectedServiceId.value = ''
    selectedServiceLabel.value = ''
    return
  }
  selectedServiceId.value = serviceId
  selectedServiceLabel.value = nama
}

function clearServiceFilter(): void {
  selectedServiceId.value = ''
  selectedServiceLabel.value = ''
}

let predictionSeq = 0

async function loadPrediction(): Promise<void> {
  const seq = ++predictionSeq
  predictionLoading.value = true
  predictionError.value = ''
  try {
    const serviceId = selectedServiceId.value === '' ? undefined : selectedServiceId.value
    const res = await analyticsService.getPrediction(serviceId)
    if (seq !== predictionSeq) return
    prediction.value = res
  } catch (error) {
    if (seq !== predictionSeq) return
    prediction.value = null
    predictionError.value = errorMessage(error, 'Gagal memuat prediksi kedatangan.')
  } finally {
    if (seq === predictionSeq) predictionLoading.value = false
  }
}

watch(selectedServiceId, () => void loadPrediction(), { immediate: true })

/* --- Distribusi kunjungan bulanan & harian --- */
const currentYear = new Date().getFullYear()
const year = ref(currentYear)
const normalBandMethod = ref<NormalBandMethod>('stddev')
const years = Array.from({ length: 6 }, (_, index) => currentYear - index)
const dailyChartMode = ref<'weekday' | 'poisson'>('weekday')
const distribution = ref<VisitDistributionResponse | null>(null)
const distributionLoading = ref(false)
const distributionError = ref('')

const monthly = computed<MonthlyVisit[]>(() => distribution.value?.monthly ?? [])
const weekdayAverages = computed<WeekdayAverage[]>(
  () => distribution.value?.daily_poisson.by_weekday ?? [],
)
const poissonPmf = computed(() => distribution.value?.daily_poisson.poisson_pmf ?? [])
const dailyAverage = computed(() => distribution.value?.daily_poisson.average_per_day ?? 0)
const dailyUnit = computed(() => distribution.value?.daily_poisson.unit ?? '')

const isDistributionEmpty = computed(() => {
  const data = distribution.value
  if (!data) return true
  return (
    data.monthly.length === 0 &&
    data.daily_poisson.by_weekday.length === 0 &&
    data.daily_poisson.poisson_pmf.length === 0
  )
})

const monthlyGeometry = computed(() =>
  buildMonthlyChart(monthly.value, 360, 150, { top: 12, right: 12, bottom: 24, left: 30 }),
)

const monthlyHasVisits = computed(() => monthly.value.some((month) => month.visits > 0))

const weekdayMax = computed(() =>
  positiveMax(weekdayAverages.value.map((day) => day.average_visits)),
)

const poissonPoints = computed(() => poissonCurvePoints(poissonPmf.value))
const poissonMaxProbability = computed(() =>
  Math.max(0, ...poissonPmf.value.map((point) => point.probability)),
)

const poissonPeak = computed(() => {
  let peak = poissonPmf.value[0]
  for (const point of poissonPmf.value) {
    if (point && (!peak || point.probability > peak.probability)) peak = point
  }
  return peak
})

const highestWeekday = computed(() => {
  let top: WeekdayAverage | undefined
  for (const day of weekdayAverages.value) {
    if (!top || day.average_visits > top.average_visits) top = day
  }
  return top && top.average_visits > 0 ? top : null
})

const dailyAverageTitle = computed(
  () =>
    `Dihitung dari total kunjungan tahun ${distribution.value?.year ?? year.value} dibagi jumlah hari klinik buka`,
)

function monthLabel(month: number): string {
  const fromApi = monthly.value.find((item) => item.month === month)?.label
  return fromApi ?? FALLBACK_MONTH_LABELS[month - 1] ?? String(month)
}

function monthVisits(month: number): number {
  return monthly.value.find((item) => item.month === month)?.visits ?? 0
}

function weekdayLabel(day: WeekdayAverage): string {
  return day.label.slice(0, 3)
}

function barHeight(value: number, max: number): string {
  if (!Number.isFinite(value) || value <= 0) return '0%'
  return `${Math.max(scalePercent(value, max), 1.5)}%`
}

let distributionSeq = 0

async function loadDistribution(): Promise<void> {
  const seq = ++distributionSeq
  distributionLoading.value = true
  distributionError.value = ''
  try {
    const res = await analyticsService.getVisitDistribution(year.value, normalBandMethod.value)
    if (seq !== distributionSeq) return
    distribution.value = res
  } catch (error) {
    if (seq !== distributionSeq) return
    distribution.value = null
    distributionError.value = errorMessage(error, 'Gagal memuat sebaran kunjungan.')
  } finally {
    if (seq === distributionSeq) distributionLoading.value = false
  }
}

watch([year, normalBandMethod], () => void loadDistribution(), { immediate: true })

/* --- Profil usia pasien --- */
const clusterFrom = ref('')
const clusterTo = ref('')
const cluster = ref<AgeClusteringResponse | null>(null)
const clusterLoading = ref(false)
const clusterError = ref('')

const clusterEmpty = computed(
  () => !cluster.value || cluster.value.total_kunjungan === 0 || cluster.value.terbanyak === null,
)

const clusterPeriodLabel = computed(() => {
  const period = cluster.value?.periode
  if (period?.dari || period?.sampai) {
    const from = period.dari ? formatDate(period.dari) : '…'
    const to = period.sampai ? formatDate(period.sampai) : '…'
    return `${from} – ${to}`
  }
  return 'Seluruh riwayat'
})

const orderedSegments = computed<AgeSegment[]>(() => {
  const segments = cluster.value?.segmen ?? []
  return SEGMENT_ORDER.map((name) => {
    const found = segments.find((segment) => segment.segmen === name)
    return (
      found ?? {
        segmen: name,
        jumlah_kunjungan: 0,
        persentase: 0,
        layanan_top3: [],
      }
    )
  })
})

function segmentHint(segment: AgeSegmentName): string {
  return SEGMENT_HINTS[segment]
}

let clusterSeq = 0

async function loadCluster(): Promise<void> {
  const seq = ++clusterSeq
  clusterLoading.value = true
  clusterError.value = ''
  try {
    const res = await analyticsService.getAgeClustering(
      clusterFrom.value || undefined,
      clusterTo.value || undefined,
    )
    if (seq !== clusterSeq) return
    cluster.value = res
  } catch (error) {
    if (seq !== clusterSeq) return
    cluster.value = null
    clusterError.value = errorMessage(error, 'Gagal memuat profil usia pasien.')
  } finally {
    if (seq === clusterSeq) clusterLoading.value = false
  }
}

function resetClusterDates(): void {
  clusterFrom.value = ''
  clusterTo.value = ''
}

watch([clusterFrom, clusterTo], () => void loadCluster(), { immediate: true })

/* --- Ringkasan LLM (batch mingguan, bukan hitungan client-side) --- */
const insight = ref<InsightPrediksiResponse | null>(null)
const insightLoading = ref(false)
const insightError = ref('')

const predictionInsight = computed<string[]>(
  () => insight.value?.ringkasan_prediksi_jatuh_tempo ?? [],
)
const distributionInsight = computed<string[]>(
  () => insight.value?.ringkasan_distribusi_statistik ?? [],
)

let insightSeq = 0

async function loadInsight(): Promise<void> {
  const seq = ++insightSeq
  insightLoading.value = true
  insightError.value = ''
  try {
    const res = await analyticsService.getInsightPrediksi()
    if (seq !== insightSeq) return
    insight.value = res
  } catch (error) {
    if (seq !== insightSeq) return
    insight.value = null
    insightError.value = errorMessage(error, 'Gagal memuat insight.')
  } finally {
    if (seq === insightSeq) insightLoading.value = false
  }
}

void loadInsight()
</script>
