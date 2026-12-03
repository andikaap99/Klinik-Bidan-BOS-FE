<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
    class="inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    :class="[variantClass, sizeClass, block ? 'w-full' : '']"
  >
    <slot />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'
type ButtonSize = 'md' | 'sm'

const props = withDefaults(
  defineProps<{
    variant?: ButtonVariant
    size?: ButtonSize
    block?: boolean
    disabled?: boolean
    loading?: boolean
    type?: 'button' | 'submit'
  }>(),
  {
    variant: 'primary',
    size: 'md',
    type: 'button',
  },
)

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-[#AD1457] text-white shadow-sm hover:bg-[#B01268]',
  secondary: 'bg-white border border-[#AD1457] text-[#AD1457] hover:bg-pink-50',
  danger: 'bg-white border border-rose-200 text-rose-600 hover:bg-rose-50',
  ghost: 'text-slate-600 hover:bg-slate-100',
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: 'h-11 px-5 text-sm',
  sm: 'h-9 px-3.5 text-xs',
}

const variantClass = computed(() => VARIANT_CLASSES[props.variant])
const sizeClass = computed(() => SIZE_CLASSES[props.size])
</script>
