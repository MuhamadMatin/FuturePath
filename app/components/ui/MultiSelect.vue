<script setup lang="ts">
export interface MultiSelectOption {
  id: string
  name: string
  category?: string
}

interface Props {
  modelValue: MultiSelectOption[]
  options: MultiSelectOption[]
  label?: string
  placeholder?: string
  grouped?: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [value: MultiSelectOption[]]
}>()

const search = ref('')
const isOpen = ref(false)
const inputRef = ref<HTMLInputElement>()
const containerRef = ref<HTMLElement>()

const filteredOptions = computed(() => {
  const selectedIds = new Set(props.modelValue.map((item) => item.id))
  return props.options
    .filter((opt) => !selectedIds.has(opt.id))
    .filter((opt) => opt.name.toLowerCase().includes(search.value.toLowerCase()))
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
  emit('update:modelValue', props.modelValue.filter((entry) => entry.id !== item.id))
}

function handleBackspace() {
  if (search.value === '' && props.modelValue.length > 0) {
    emit('update:modelValue', props.modelValue.slice(0, -1))
  }
}

function focusInput() {
  inputRef.value?.focus()
}

function handleClickOutside(e: MouseEvent) {
  if (containerRef.value && !containerRef.value.contains(e.target as Node)) {
    isOpen.value = false
  }
}

onMounted(() => document.addEventListener('click', handleClickOutside))
onUnmounted(() => document.removeEventListener('click', handleClickOutside))
</script>

<template>
  <div ref="containerRef" class="relative space-y-2">
    <div v-if="props.label" class="flex items-center justify-between gap-2">
      <label class="font-mono text-xs font-medium uppercase tracking-wider text-neutral-900">
        {{ props.label }}
      </label>
      <span class="font-mono text-xs text-neutral-500">
        {{ props.modelValue.length }} AKTIF
      </span>
    </div>

    <!-- Selected Chips + Input -->
    <div
      :class="[
        'flex flex-wrap items-center gap-1.5 min-h-11 px-3 py-2 bg-white border border-neutral-900 rounded-md cursor-text transition-colors',
        isOpen ? 'ring-2 ring-sky-600 ring-offset-1' : '',
      ]"
      @click="focusInput"
    >
      <span
        v-for="item in props.modelValue"
        :key="item.id"
        class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-subtle text-neutral-900 border border-neutral-900 rounded-sm font-mono text-xs"
      >
        <span>{{ item.name }}</span>
        <button
          type="button"
          class="inline-flex items-center justify-center w-5 h-5 rounded-sm text-neutral-600 hover:bg-rose-100 hover:text-rose-900 transition-colors"
          :aria-label="`Hapus ${item.name}`"
          @click.stop="removeItem(item)"
        >
          <Icon name="lucide:x" class="w-3.5 h-3.5" />
        </button>
      </span>

      <input
        ref="inputRef"
        v-model="search"
        :placeholder="props.modelValue.length === 0 ? props.placeholder : 'Tambah lainnya...'"
        class="flex-1 min-w-24 py-1 bg-transparent text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
        @focus="isOpen = true"
        @keydown.backspace="handleBackspace"
        @keydown.escape="isOpen = false"
      />
    </div>

    <!-- Dropdown Options -->
    <div
      v-if="isOpen && filteredOptions.length > 0"
      class="absolute z-40 mt-1 w-full max-h-56 overflow-y-auto bg-white border border-neutral-900 rounded-md shadow-brutal-sm p-1 divide-y divide-neutral-200"
    >
      <template v-if="props.grouped">
        <div v-for="group in groupedOptions" :key="group.category" class="py-1">
          <p class="px-3 py-1 font-mono text-xs font-medium uppercase tracking-wider text-neutral-500">
            {{ group.category }}
          </p>
          <button
            v-for="option in group.items"
            :key="option.id"
            type="button"
            class="w-full min-h-11 text-left px-3 py-2 rounded-sm text-sm text-neutral-900 hover:bg-sky-50 transition-colors"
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
          class="w-full min-h-11 text-left px-3 py-2 text-sm text-neutral-900 hover:bg-sky-50 transition-colors flex items-center justify-between"
          @click="selectItem(option)"
        >
          <span>{{ option.name }}</span>
          <Icon name="lucide:plus" class="w-4 h-4 text-neutral-500 shrink-0" />
        </button>
      </template>
    </div>

    <!-- Empty Search -->
    <div
      v-if="isOpen && search && filteredOptions.length === 0"
      class="absolute z-40 mt-1 w-full bg-white border border-neutral-900 rounded-md shadow-brutal-sm p-4 text-center"
    >
      <p class="font-mono text-xs text-neutral-500">
        Tidak ditemukan keahlian untuk "{{ search }}"
      </p>
    </div>
  </div>
</template>
