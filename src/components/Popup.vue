<template>
  <div class="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
    <div class="bg-white rounded-3xl p-6 max-w-sm mx-4 shadow-xl text-center">
      <div class="text-[#B81D75] font-bold text-lg mb-2">{{ title }}</div>
      <p class="text-gray-600 text-sm">{{ message }}</p>
      <BaseButton class="mt-4" @click="$emit('close')">OK</BaseButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import BaseButton from '@/components/BaseButton.vue'
defineOptions({ name: 'PopupDialog' })
defineProps<{ title?: string; message: string }>()
defineEmits(['close'])
</script>