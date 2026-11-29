<script setup lang="ts">
interface ConsultationMetadata {
  title: string;
  status?: string;
  created_at: string;
}

definePageMeta({ layout: "dashboard", middleware: ["auth"] });

useSeoMeta({
  title: "Lanjutkan Konsultasi Karir - FuturePath",
  description:
    "Lanjutkan obrolan konsultasi karir kamu dari sesi sebelumnya. Dapatkan saran lanjutan dari AI Konsultan Karir FuturePath.",
  ogTitle: "Lanjutkan Konsultasi Karir - FuturePath",
  ogDescription: "Lanjutkan diskusi karirmu dengan AI Konsultan FuturePath.",
  robots: "noindex, nofollow",
});

const route = useRoute();
const consultationIdParam = route.params.id as string;

const {
  messages,
  userInput,
  loading,
  resumeLoading,
  textareaRef,
  consultationId,
  sendMessage,
  autoResize,
  loadExistingSession,
} = useAIConsultation("/api/career/consultations");

const { userName } = useGetUsername();

const sessionTitle = ref("");
const sessionDate = ref("");
const sessionStatus = ref("active");
const chatContainerRef = ref<HTMLElement>();

const statusLabel = computed(() => {
  if (sessionStatus.value === "pending_bk") return "MENUNGGU BK";
  if (sessionStatus.value === "verified_bk") return "DIVERIFIKASI BK";
  if (sessionStatus.value === "bk_takeover") return "DIAMBIL ALIH BK";
  if (sessionStatus.value === "completed") return "SELESAI";
  return "DRAF AI";
});

function isGuruBkMessage(role: string): boolean {
  return role === "guru_bk";
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

watch(
  () => messages.value.length,
  () => {
    nextTick(() => {
      if (chatContainerRef.value) {
        chatContainerRef.value.scrollTop = chatContainerRef.value.scrollHeight;
      }
    });
  },
);

onMounted(async () => {
  await loadExistingSession(consultationIdParam);

  if (consultationId.value) {
    try {
      const { authFetch } = useAuthFetch();
      const data = await authFetch<ConsultationMetadata>(
        `/api/history/consultations/${consultationIdParam}`,
      );
      if (data) {
        sessionTitle.value = data.title;
        sessionDate.value = formatDate(data.created_at);
        if (data.status) sessionStatus.value = data.status;
      }
    } catch {
      sessionTitle.value = "Konsultasi Karir";
    }
  }
});
</script>

<template>
  <div class="max-w-4xl mx-auto space-y-4">
    <!-- Top Header -->
    <header class="flex items-center gap-3 border-b border-neutral-900 pb-3">
      <NuxtLink
        to="/career/consultant/history"
        aria-label="Kembali ke riwayat konsultasi karir"
        class="inline-flex items-center justify-center min-h-11 min-w-11 bg-white border border-neutral-900 rounded-md text-neutral-900 hover:bg-subtle transition-colors shrink-0"
      >
        <Icon name="lucide:arrow-left" class="w-4 h-4" />
      </NuxtLink>

      <div class="flex-1 min-w-0">
        <h1 class="text-lg md:text-xl font-medium text-neutral-900 truncate">
          {{ sessionTitle || "Lanjutkan Konsultasi Karir" }}
        </h1>
        <p v-if="sessionDate" class="font-mono text-xs text-neutral-500">
          {{ sessionDate }}
        </p>
      </div>

      <span
        class="shrink-0 px-2.5 py-1 bg-amber-50 text-amber-900 border border-neutral-900 rounded-sm font-mono text-xs font-medium uppercase"
      >
        {{ statusLabel }}
      </span>
    </header>

    <!-- Chat Container -->
    <section
      class="bg-white border border-neutral-900 rounded-md flex flex-col overflow-hidden"
    >
      <div
        ref="chatContainerRef"
        class="min-h-96 max-h-[60vh] overflow-y-auto p-4 md:p-5 space-y-4 bg-canvas"
      >
        <!-- Skeleton -->
        <div v-if="resumeLoading" class="space-y-4">
          <div
            v-for="i in 4"
            :key="i"
            :class="[
              'p-4 rounded-md border border-neutral-300 animate-pulse space-y-2',
              i % 2 === 1
                ? 'ml-auto w-3/4 bg-sky-50'
                : 'mr-auto w-4/5 bg-subtle',
            ]"
          >
            <div class="h-3.5 bg-neutral-200 rounded-sm w-full" />
            <div class="h-3.5 bg-neutral-200 rounded-sm w-2/3" />
          </div>
        </div>

        <!-- Messages -->
        <template v-else>
          <article
            v-for="(msg, index) in messages"
            :key="index"
            :class="[
              'flex flex-col gap-1',
              msg.role === 'user' ? 'items-end' : 'items-start',
            ]"
          >
            <!-- Student Bubble -->
            <div
              v-if="msg.role === 'user'"
              class="max-w-[88%] md:max-w-[80%] bg-sky-50 border border-neutral-900 rounded-md p-3.5 shadow-brutal-sm space-y-1.5"
            >
              <span
                class="block font-mono text-xs font-medium text-sky-700 uppercase border-b border-neutral-300 pb-1"
              >
                [{{ userName }} • SISWA]
              </span>
              <p
                class="text-sm md:text-base font-normal text-neutral-900 leading-relaxed whitespace-pre-wrap"
              >
                {{ msg.content }}
              </p>
            </div>

            <!-- Official Guru BK Bubble -->
            <div
              v-else-if="isGuruBkMessage(msg.role)"
              class="max-w-[92%] md:max-w-[88%] bg-emerald-50 border-2 border-neutral-900 rounded-md p-4 shadow-brutal-sm space-y-2"
            >
              <div
                class="flex items-center gap-2 border-b border-neutral-900 pb-1.5"
              >
                <Icon
                  name="lucide:badge-check"
                  class="w-4 h-4 text-emerald-900 shrink-0"
                />
                <span
                  class="font-mono text-xs font-medium text-emerald-900 uppercase"
                >
                  [GURU BK • TERVERIFIKASI]
                </span>
              </div>
              <p
                class="text-sm md:text-base font-normal text-neutral-900 leading-relaxed whitespace-pre-wrap"
              >
                {{ msg.content }}
              </p>
            </div>

            <!-- Provisional AI Bubble -->
            <div
              v-else
              class="max-w-[92%] md:max-w-[88%] bg-subtle border border-neutral-400 rounded-md p-3.5 md:p-4 space-y-2"
            >
              <div class="border-b border-neutral-300 pb-1.5">
                <span
                  class="px-1.5 py-0.5 bg-amber-100 text-amber-900 border border-neutral-900 rounded-sm font-mono text-xs font-medium uppercase"
                >
                  [ASISTEN AI • SARAN SEMENTARA]
                </span>
              </div>
              <div
                class="text-sm md:text-base font-light text-neutral-900 leading-relaxed whitespace-pre-wrap"
              >
                {{ msg.content }}
              </div>
            </div>
          </article>

          <!-- Loading Indicator -->
          <div v-if="loading" class="flex items-start">
            <div
              class="bg-subtle border border-neutral-400 rounded-md px-4 py-3 flex items-center gap-2.5"
            >
              <Icon
                name="lucide:loader-2"
                class="w-4 h-4 text-sky-700 animate-spin shrink-0"
              />
              <span class="font-mono text-xs text-neutral-700 uppercase">
                Menyusun saran sementara AI...
              </span>
            </div>
          </div>
        </template>
      </div>

      <!-- Chat Input -->
      <div class="p-3 md:p-4 bg-white border-t border-neutral-900">
        <form class="flex items-end gap-2.5" @submit.prevent="sendMessage">
          <textarea
            ref="textareaRef"
            v-model="userInput"
            rows="1"
            :disabled="loading || resumeLoading"
            placeholder="Lanjutkan pertanyaan karirmu..."
            class="flex-1 min-h-11 max-h-32 px-3.5 py-2.5 bg-white text-sm font-normal text-neutral-900 placeholder:text-neutral-400 border border-neutral-900 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600 focus:ring-offset-1 resize-none disabled:bg-subtle"
            @keydown.enter.exact.prevent="sendMessage"
            @input="autoResize"
          />
          <button
            type="submit"
            :disabled="!userInput.trim() || loading || resumeLoading"
            class="inline-flex items-center justify-center gap-1.5 min-h-11 px-4 py-2.5 bg-sky-600 text-white text-sm font-medium border border-neutral-900 rounded-md shadow-brutal hover:bg-sky-700 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-100 disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
          >
            <span class="hidden sm:inline">Kirim</span>
            <Icon name="lucide:send" class="w-4 h-4" />
          </button>
        </form>
      </div>
    </section>
  </div>
</template>
