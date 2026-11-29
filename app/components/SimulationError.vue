<script setup lang="ts">
interface Props {
  message?: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  retry: []
  reset: []
}>()
</script>

<template>
  <div class="max-w-xl mx-auto bg-white border border-neutral-900 rounded-md p-6 md:p-8 shadow-brutal-sm space-y-5">
    <div class="flex items-center justify-between border-b border-neutral-900 pb-3">
      <span class="inline-flex items-center gap-1.5 px-2 py-0.5 bg-rose-100 text-rose-900 border border-neutral-900 rounded-sm font-mono text-xs font-medium uppercase">
        <Icon name="lucide:alert-triangle" class="w-3.5 h-3.5" />
        GAGAL MEMUAT EVALUASI
      </span>
      <span class="font-mono text-xs text-neutral-500">SISTEM AI</span>
    </div>

    <div class="space-y-2">
      <h3 class="text-lg font-medium text-neutral-900">
        Hasil Evaluasi Belum Dapat Ditampilkan
      </h3>
      <p class="text-sm font-light text-neutral-600 leading-relaxed">
        {{ props.message || 'Terjadi gangguan saat memproses hasil evaluasi wawancara. Kamu dapat mencoba ulang tanpa kehilangan jawaban.' }}
      </p>
    </div>

    <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
      <button
        id="simulation-retry-btn"
        type="button"
        class="inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2.5 bg-sky-600 text-white text-sm font-medium border border-neutral-900 rounded-md shadow-brutal hover:bg-sky-700 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-100"
        @click="emit('retry')"
      >
        <Icon name="lucide:refresh-cw" class="w-4 h-4" />
        <span>Coba Evaluasi Lagi</span>
      </button>

      <button
        id="simulation-reset-btn"
        type="button"
        class="inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2.5 bg-white text-neutral-900 text-sm font-normal border border-neutral-900 rounded-md hover:bg-neutral-100 transition-colors"
        @click="emit('reset')"
      >
        <Icon name="lucide:rotate-ccw" class="w-4 h-4" />
        <span>Mulai Ulang Sesi</span>
      </button>
    </div>
  </div>
</template>
