<template>
  <div class="max-w-4xl">
    <header class="mb-4">
      <h1 class="text-xl font-bold text-ink">Profil Akun</h1>
      <p class="text-xs text-ink-muted mt-0.5">
        Kelola informasi identitas akun dan keamanan kata sandi bidan.
      </p>
    </header>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-3 items-start">
      <section class="bg-surface rounded-2xl border border-line p-4">
        <h2 class="text-sm font-bold text-ink">Informasi Profil</h2>
        <p class="text-xs text-ink-muted mt-0.5">
          Perbarui identitas akun yang tampil pada panel bidan.
        </p>

        <div v-if="isLoading" class="text-xs text-ink-muted mt-3">Memuat profil...</div>

        <div v-else-if="loadError" class="mt-3">
          <p class="text-xs text-status-batal-text">{{ loadError }}</p>
          <button
            type="button"
            class="mt-2 text-xs font-semibold text-brand px-2.5 py-1 rounded-md border border-line hover:bg-brand/5 transition-colors"
            @click="loadProfile"
          >
            Coba lagi
          </button>
        </div>

        <form v-else class="mt-3 space-y-3" @submit.prevent="submitProfile">
          <div>
            <label for="nama_lengkap" class="field-label">Nama Lengkap</label>
            <input
              id="nama_lengkap"
              v-model="profileForm.nama_lengkap"
              type="text"
              required
              class="field-control mt-1"
            />
          </div>

          <div>
            <label for="nomor_wa" class="field-label">Nomor WhatsApp</label>
            <input
              id="nomor_wa"
              v-model="profileForm.nomor_wa"
              type="tel"
              required
              placeholder="081234567890"
              class="field-control mt-1"
            />
          </div>

          <div>
            <label for="username" class="field-label">Username</label>
            <input
              id="username"
              :value="username"
              type="text"
              disabled
              class="field-control mt-1 disabled:cursor-not-allowed disabled:text-ink-muted"
            />
            <p class="text-[11px] text-ink-muted mt-1">Username tidak dapat diubah.</p>
          </div>

          <div>
            <p class="field-label">Peran</p>
            <span
              class="inline-flex mt-1 text-[11px] font-semibold text-brand bg-brand/5 border border-brand/20 px-2 py-1 rounded-md"
            >
              {{ roleLabel }}
            </span>
          </div>

          <p
            v-if="profileError"
            class="text-xs text-status-batal-text bg-status-batal-soft border border-status-batal-line rounded-lg p-2.5"
          >
            {{ profileError }}
          </p>
          <p
            v-if="profileSuccess"
            class="text-xs text-status-selesai-text bg-status-selesai-soft border border-status-selesai-line rounded-lg p-2.5"
          >
            {{ profileSuccess }}
          </p>

          <button
            type="submit"
            :disabled="isSavingProfile"
            class="bg-brand hover:bg-brand-strong text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {{ isSavingProfile ? 'Menyimpan...' : 'Simpan Perubahan' }}
          </button>
        </form>
      </section>

      <section class="bg-surface rounded-2xl border border-line p-4">
        <h2 class="text-sm font-bold text-ink">Keamanan & Ganti Password</h2>
        <p class="text-xs text-ink-muted mt-0.5">
          Gunakan kata sandi baru yang tidak dipakai di layanan lain.
        </p>

        <form class="mt-3 space-y-3" @submit.prevent="submitPassword">
          <div>
            <label for="password_lama" class="field-label">Password Lama</label>
            <div class="relative mt-1">
              <input
                id="password_lama"
                v-model="passwordForm.password_lama"
                :type="showPasswordLama ? 'text' : 'password'"
                required
                autocomplete="current-password"
                class="field-control pr-10"
              />
              <button
                type="button"
                class="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink transition-colors"
                :aria-label="
                  showPasswordLama ? 'Sembunyikan password lama' : 'Tampilkan password lama'
                "
                @click="showPasswordLama = !showPasswordLama"
              >
                <EyeOff v-if="showPasswordLama" class="w-3.5 h-3.5" />
                <Eye v-else class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div>
            <label for="password_baru" class="field-label">Password Baru</label>
            <div class="relative mt-1">
              <input
                id="password_baru"
                v-model="passwordForm.password_baru"
                :type="showPasswordBaru ? 'text' : 'password'"
                required
                minlength="8"
                autocomplete="new-password"
                class="field-control pr-10"
              />
              <button
                type="button"
                class="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink transition-colors"
                :aria-label="
                  showPasswordBaru ? 'Sembunyikan password baru' : 'Tampilkan password baru'
                "
                @click="showPasswordBaru = !showPasswordBaru"
              >
                <EyeOff v-if="showPasswordBaru" class="w-3.5 h-3.5" />
                <Eye v-else class="w-3.5 h-3.5" />
              </button>
            </div>
            <p class="text-[11px] text-ink-muted mt-1">Minimal 8 karakter.</p>
          </div>

          <div>
            <label for="konfirmasi_password" class="field-label">
              Konfirmasi Password Baru
            </label>
            <input
              id="konfirmasi_password"
              v-model="passwordForm.konfirmasi"
              :type="showPasswordBaru ? 'text' : 'password'"
              required
              autocomplete="new-password"
              class="field-control mt-1"
            />
          </div>

          <p
            v-if="passwordError"
            class="text-xs text-status-batal-text bg-status-batal-soft border border-status-batal-line rounded-lg p-2.5"
          >
            {{ passwordError }}
          </p>
          <p
            v-if="passwordSuccess"
            class="text-xs text-status-selesai-text bg-status-selesai-soft border border-status-selesai-line rounded-lg p-2.5"
          >
            {{ passwordSuccess }}
          </p>

          <button
            type="submit"
            :disabled="isSavingPassword"
            class="bg-brand hover:bg-brand-strong text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {{ isSavingPassword ? 'Memproses...' : 'Perbarui Password' }}
          </button>
        </form>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { Eye, EyeOff } from 'lucide-vue-next'
import { AccountApiError, authService } from '@/services/authService'
import type { AccountRole, MeResponse } from '@/types/auth'
import { useProfileStore } from '@/stores/profile'

const WA_PATTERN = /^(?:\+62|62|0)8\d{7,12}$/

const profileStore = useProfileStore()

const isLoading = ref(true)
const loadError = ref('')
const profileForm = reactive({ nama_lengkap: '', nomor_wa: '' })
const username = ref('')
const role = ref<AccountRole>('bidan')
const isSavingProfile = ref(false)
const profileError = ref('')
const profileSuccess = ref('')

const passwordForm = reactive({ password_lama: '', password_baru: '', konfirmasi: '' })
const showPasswordLama = ref(false)
const showPasswordBaru = ref(false)
const isSavingPassword = ref(false)
const passwordError = ref('')
const passwordSuccess = ref('')

const roleLabel = computed(() => (role.value === 'bidan' ? 'Bidan Praktik' : role.value))

function applyProfile(me: MeResponse) {
  profileStore.setProfile(me)
  profileForm.nama_lengkap = me.nama_lengkap
  profileForm.nomor_wa = me.nomor_wa ?? ''
  username.value = me.username
  role.value = me.role
}

async function loadProfile() {
  isLoading.value = true
  loadError.value = ''
  try {
    applyProfile(await authService.getMe())
  } catch {
    loadError.value = 'Gagal memuat profil akun. Periksa koneksi lalu coba lagi.'
  } finally {
    isLoading.value = false
  }
}

async function submitProfile() {
  profileError.value = ''
  profileSuccess.value = ''

  const nama = profileForm.nama_lengkap.trim()
  if (!nama) {
    profileError.value = 'Nama lengkap wajib diisi.'
    return
  }

  const nomor = profileForm.nomor_wa.replace(/[\s-]/g, '')
  if (!WA_PATTERN.test(nomor)) {
    profileError.value =
      'Format nomor WhatsApp tidak valid. Gunakan format 08..., 62..., atau +62...'
    return
  }

  isSavingProfile.value = true
  try {
    applyProfile(await authService.updateMe({ nama_lengkap: nama, nomor_wa: nomor }))
    profileSuccess.value = 'Informasi profil berhasil diperbarui.'
  } catch (error) {
    profileError.value =
      error instanceof AccountApiError &&
      error.message !== error.code &&
      error.message !== 'REQUEST_FAILED'
        ? error.message
        : 'Gagal menyimpan perubahan profil.'
  } finally {
    isSavingProfile.value = false
  }
}

async function submitPassword() {
  passwordError.value = ''
  passwordSuccess.value = ''

  if (!passwordForm.password_lama) {
    passwordError.value = 'Password lama wajib diisi.'
    return
  }
  if (passwordForm.password_baru.length < 8) {
    passwordError.value = 'Password baru minimal 8 karakter.'
    return
  }
  if (passwordForm.password_baru !== passwordForm.konfirmasi) {
    passwordError.value = 'Konfirmasi password baru tidak cocok.'
    return
  }

  isSavingPassword.value = true
  try {
    await authService.changePassword({
      password_lama: passwordForm.password_lama,
      password_baru: passwordForm.password_baru,
    })
    passwordForm.password_lama = ''
    passwordForm.password_baru = ''
    passwordForm.konfirmasi = ''
    showPasswordLama.value = false
    showPasswordBaru.value = false
    passwordSuccess.value = 'Password berhasil diubah.'
  } catch (error) {
    if (
      error instanceof AccountApiError &&
      [400, 401, 403, 422].includes(error.status)
    ) {
      passwordError.value =
        error.message !== error.code ? error.message : 'Password lama salah atau tidak valid.'
    } else {
      passwordError.value = 'Gagal mengubah password. Silakan coba lagi.'
    }
  } finally {
    isSavingPassword.value = false
  }
}

onMounted(loadProfile)
</script>
