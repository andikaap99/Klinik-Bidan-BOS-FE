<template>
  <div class="min-h-screen bg-white">
    <TopHeader back="/pasien/home" />

    <div class="max-w-md mx-auto px-4">
      <img src="@/assets/logo.jpeg" alt="logo" class="w-20 h-20 mx-auto rounded-full object-cover" />
      <h1 class="text-2xl font-bold text-center text-slate-800 mt-4">Daftar Akun Baru</h1>
      <p class="text-center text-gray-500 mt-1 text-sm">Lengkapi data di bawah ini untuk membuat akun.</p>

      <div class="bg-white rounded-3xl p-6 shadow-sm mt-6">
        <form @submit.prevent="handleSubmit">
          <div class="mb-4">
            <label class="block text-sm font-semibold mb-1">Username <span class="text-red-500">*</span></label>
            <input v-model="form.username" type="text" placeholder="Pilih username" class="w-full bg-blue-50/50 rounded-xl px-3 py-3 outline-none" />
            <p v-if="form.username && (form.username.length < 3 || form.username.length > 50)" class="text-xs text-red-500 mt-1">Username minimal 3 dan maksimal 50 karakter.</p>
          </div>
          <div class="mb-4">
            <label class="block text-sm font-semibold mb-1">Nama Lengkap <span class="text-red-500">*</span></label>
            <input v-model="form.nama" type="text" placeholder="Nama lengkap" class="w-full bg-blue-50/50 rounded-xl px-3 py-3 outline-none" />
          </div>
          <div class="mb-4">
            <label class="block text-sm font-semibold mb-1">Nomor WhatsApp <span class="text-red-500">*</span></label>
            <input v-model="form.whatsapp" type="tel" placeholder="0812-xxxx-xxxx" class="w-full bg-blue-50/50 rounded-xl px-3 py-3 outline-none" @keydown="onWhatsappKeydown" />
          </div>
          <div class="mb-4">
            <label class="block text-sm font-semibold mb-1">Password <span class="text-red-500">*</span></label>
            <div class="flex items-center bg-blue-50/50 rounded-xl px-3">
              <input v-model="form.password" :type="showPass ? 'text' : 'password'" placeholder="Buat kata sandi" class="w-full bg-transparent py-3 outline-none" />
              <BaseButton variant="ghost" size="sm" class="shrink-0" @click="showPass = !showPass">{{ showPass ? 'Sembunyi' : 'Lihat' }}</BaseButton>
            </div>
          <p v-if="form.password && (form.password.length < 8 || form.password.length > 200)" class="text-xs text-red-500 mt-1">Password minimal 8 dan maksimal 200 karakter.</p>
          </div>
          <BaseButton type="submit" block :loading="loading">
            {{ loading ? 'Memproses...' : 'Daftar Akun' }}
          </BaseButton>
        </form>
      </div>
      <div v-if="popupVisible" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
        <div class="bg-white rounded-3xl p-6 max-w-sm mx-4 shadow-xl text-center">
          <div class="text-[#B81D75] font-bold text-lg mb-2">{{ popupTitle }}</div>
          <p class="text-gray-600 text-sm">{{ popupMessage }}</p>
          <BaseButton class="mt-4" @click="handlePopupOk">OK</BaseButton>
        </div>
      </div>

      <p class="text-center text-sm mt-4">
        Sudah punya akun?
        <router-link to="/pasien/login" class="text-[#B81D75] font-bold">Masuk di Sini</router-link>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'RegisterView' })
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import BaseButton from '@/components/BaseButton.vue'
import TopHeader from '@/components/TopHeader.vue'
import { authService } from '@/services/authService'
import type { RegisterPayload } from '@/types/auth'

const router = useRouter()
const showPass = ref(false)
const loading = ref(false)
const form = reactive({ username: '', nama: '', whatsapp: '', password: '' })
const popupVisible = ref(false)
const popupTitle = ref('')
const popupMessage = ref('')
const redirectOnOk = ref(false)
function showPopup(title: string, message: string) { popupTitle.value = title; popupMessage.value = message; popupVisible.value = true }
function handlePopupOk() {
  popupVisible.value = false
  if (redirectOnOk.value) router.push('/pasien/login')
}
function onWhatsappKeydown(e: KeyboardEvent) { if (!/[0-9]/.test(e.key) && !['Backspace','Delete','ArrowLeft','ArrowRight','Tab'].includes(e.key)) e.preventDefault() }

async function handleSubmit() {
  if (!/^[a-z]+$/.test(form.username)) { showPopup('Gagal', 'Username hanya boleh huruf kecil tanpa spasi.'); return }
  if (form.username.length < 3 || form.username.length > 50) { showPopup('Gagal', 'Username minimal 3 dan maksimal 50 karakter.'); return }
  if (form.password.length < 8 || form.password.length > 200) { showPopup('Gagal', 'Password minimal 8 dan maksimal 200 karakter.'); return }
  if (!/^\d+$/.test(form.whatsapp)) { showPopup('Gagal', 'Nomor WhatsApp hanya boleh angka.'); return }
  loading.value = true
  redirectOnOk.value = false
  try {
    const payload: RegisterPayload = { ...form }
    await authService.register(payload)
    redirectOnOk.value = true
    showPopup('Berhasil', 'Silahkan login dengan akun yang sudah anda buat')
    form.username = ''
    form.nama = ''
    form.whatsapp = ''
    form.password = ''
  } catch {
    showPopup('Gagal', 'Registrasi gagal. Username mungkin sudah digunakan atau data tidak valid.')
  } finally {
    loading.value = false
  }
}
</script>
