<template>
  <div class="relative" ref="containerRef">
    <label v-if="label" class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">{{ label }}</label>

    <!-- Selected tags + input -->
    <div
      :class="[
        'flex flex-wrap items-center gap-1.5 min-h-[48px] px-3 py-2 rounded-xl border-2 transition-all duration-200 cursor-text',
        isOpen
          ? 'border-sky-400 dark:border-sky-500 ring-4 ring-sky-100 dark:ring-sky-900/40'
          : 'border-slate-200 dark:border-dark-border hover:border-slate-300 dark:hover:border-slate-500',
        'bg-white dark:bg-dark-card'
      ]"
      @click="focusInput"
    >
      <!-- Selected items as tags -->
      <span
        v-for="item in modelValue"
        :key="item.id"
        class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 text-xs font-medium border border-sky-100 dark:border-sky-900/60"
      >
        {{ item.name }}
        <button
          type="button"
          class="ml-0.5 p-0.5 rounded hover:bg-sky-200 dark:hover:bg-sky-800 transition-colors"
          @click.stop="removeItem(item)"
          aria-label="Hapus"
        >
          <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </span>

      <!-- Search input -->
      <input
        ref="inputRef"
        v-model="search"
        :placeholder="modelValue.length === 0 ? placeholder : ''"
        class="flex-1 min-w-[80px] bg-transparent text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none"
        @focus="isOpen = true"
        @keydown.backspace="handleBackspace"
        @keydown.escape="isOpen = false"
      />
    </div>

    <!-- Dropdown -->
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 -translate-y-1"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-1"
    >
      <div
        v-if="isOpen && filteredOptions.length > 0"
        class="absolute z-50 mt-1 w-full max-h-[200px] overflow-y-auto bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-xl shadow-xl p-1"
      >
        <template v-if="grouped">
          <div v-for="group in groupedOptions" :key="group.category">
            <p class="px-3 py-1.5 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{{ group.category }}</p>
            <button
              v-for="option in group.items"
              :key="option.id"
              type="button"
              class="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-700 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/30 hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
              @click="selectItem(option)"
            >
              {{ option.name }}
            </button>
          </div>
        </template>
        <template v-else>
          <button
            v-for="option in filteredOptions"
            :key="option.id"
            type="button"
            class="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-700 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/30 hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
            @click="selectItem(option)"
          >
            {{ option.name }}
          </button>
        </template>
      </div>
    </Transition>

    <!-- No results -->
    <div
      v-if="isOpen && search && filteredOptions.length === 0"
      class="absolute z-50 mt-1 w-full bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-xl shadow-xl p-4 text-center"
    >
      <p class="text-sm text-slate-400 dark:text-slate-500">Tidak ada hasil untuk "{{ search }}"</p>
    </div>
  </div>
</template>

<script setup lang="ts">
export interface MultiSelectOption {
  id: string
  name: string
  category?: string
}

const props = defineProps<{
  modelValue: MultiSelectOption[]
  options: MultiSelectOption[]
  label?: string
  placeholder?: string
  grouped?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: MultiSelectOption[]]
}>()

const search = ref('')
const isOpen = ref(false)
const inputRef = ref<HTMLInputElement>()
const containerRef = ref<HTMLElement>()

const filteredOptions = computed(() => {
  const selectedIds = new Set(props.modelValue.map((i) => i.id))
  return props.options
    .filter((o) => !selectedIds.has(o.id))
    .filter((o) => o.name.toLowerCase().includes(search.value.toLowerCase()))
})

const groupedOptions = computed(() => {
  const groups: Record<string, MultiSelectOption[]> = {}
  for (const opt of filteredOptions.value) {
    const cat = opt.category || 'Lainnya'
    if (!groups[cat]) groups[cat] = []
    groups[cat].push(opt)
  }
  return Object.entries(groups).map(([category, items]) => ({ category, items }))
})

function selectItem(item: MultiSelectOption) {
  emit('update:modelValue', [...props.modelValue, item])
  search.value = ''
  inputRef.value?.focus()
}

function removeItem(item: MultiSelectOption) {
  emit('update:modelValue', props.modelValue.filter((i) => i.id !== item.id))
}

function handleBackspace() {
  if (search.value === '' && props.modelValue.length > 0) {
    emit('update:modelValue', props.modelValue.slice(0, -1))
  }
}

function focusInput() {
  inputRef.value?.focus()
}

// Close dropdown on click outside
function handleClickOutside(e: MouseEvent) {
  if (containerRef.value && !containerRef.value.contains(e.target as Node)) {
    isOpen.value = false
  }
}

onMounted(() => document.addEventListener('click', handleClickOutside))
onUnmounted(() => document.removeEventListener('click', handleClickOutside))
</script>
