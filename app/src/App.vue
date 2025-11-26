<template>
  <div class="h-screen w-screen bg-slate-950">
    <div class="flex h-full flex-col gap-6 px-6 py-8 lg:px-10">
      <header
        class="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 backdrop-blur lg:flex-row lg:items-center lg:justify-between"
      >
        <div class="space-y-2">
          <h1 class="text-2xl font-bold text-white lg:text-3xl">CodeCard Studio</h1>
          <p class="text-sm text-slate-400">
            通过统一 JSON 配置，快速生成适合社交媒体分享的代码片段卡片。
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-3 text-sm">
          <button
            class="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white disabled:cursor-not-allowed disabled:border-slate-800 disabled:text-slate-500"
            type="button"
            :disabled="copyStatus === 'success'"
            @click="handleCopyJson"
          >
            <span v-if="copyStatus === 'success'">已复制</span>
            <span v-else-if="copyStatus === 'error'">复制失败</span>
            <span v-else>复制 JSON</span>
          </button>
          <button
            class="flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 font-semibold text-sky-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-sky-800 disabled:text-slate-400"
            type="button"
            :disabled="isExporting || hasError"
            @click="handleExport"
          >
            <span v-if="isExporting">导出中...</span>
            <span v-else>导出 PNG</span>
          </button>
        </div>
      </header>

      <main class="grid flex-1 gap-6 lg:grid-cols-2">
        <JsonEditor
          :model-value="rawJson"
          :error="validationMessage"
          @update:model-value="handleJsonChange"
          @reset="cardStore.resetToSample"
          @format="handleFormat"
        />
        <CardPreview ref="previewRef" :payload="payload" :template="activeTemplate" />
      </main>

      <footer class="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 text-xs text-slate-500">
        <p class="mb-2 font-semibold text-slate-300">使用建议</p>
        <p>
          支持根据 JSON 切换模板、主题与内容。后续可扩展模板市场、批量导出、云端生成等能力。
          当前版本适合快速试验信息结构，确保导出前 JSON 校验无误即可。
        </p>
        <p v-if="exportError" class="mt-3 text-amber-300">{{ exportError }}</p>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref } from 'vue';
import { storeToRefs } from 'pinia';

import CardPreview from '@/components/CardPreview.vue';
import JsonEditor from '@/components/JsonEditor.vue';
import { useCardStore } from '@/stores/cardStore';
import { exportCardAsPng } from '@/utils/exportCard';

const cardStore = useCardStore();
const { payload, rawJson, validationMessage, activeTemplate } = storeToRefs(cardStore);

const previewRef = ref<{ cardEl: HTMLDivElement | null } | null>(null);
const isExporting = ref(false);
const exportError = ref<string | null>(null);
const copyStatus = ref<'idle' | 'success' | 'error'>('idle');
let copyTimer: ReturnType<typeof setTimeout> | null = null;

const hasError = computed(() => Boolean(validationMessage.value));

const handleJsonChange = (value: string) => {
  cardStore.updateFromJson(value);
};

const handleFormat = () => {
  try {
    const parsed = JSON.parse(rawJson.value);
    const pretty = JSON.stringify(parsed, null, 2);
    cardStore.updateFromJson(pretty);
  } catch (error) {
    cardStore.updateFromJson(rawJson.value);
  }
};

const handleCopyJson = async () => {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(rawJson.value);
    } else {
      const helper = document.createElement('textarea');
      helper.value = rawJson.value;
      helper.setAttribute('readonly', '');
      helper.style.position = 'absolute';
      helper.style.left = '-9999px';
      document.body.appendChild(helper);
      helper.select();
      document.execCommand('copy');
      document.body.removeChild(helper);
    }
    copyStatus.value = 'success';
  } catch (error) {
    console.error(error);
    copyStatus.value = 'error';
  }

  if (copyTimer) {
    clearTimeout(copyTimer);
  }
  copyTimer = window.setTimeout(() => {
    copyStatus.value = 'idle';
  }, 2400);
};

const sanitizeFilename = (title: string) => {
  const normalized = title
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-zA-Z0-9-_]/g, '')
    .toLowerCase();

  return normalized.length > 0 ? normalized : 'code-card';
};

const handleExport = async () => {
  const cardElement = previewRef.value?.cardEl;
  if (!cardElement) {
    exportError.value = '预览未准备好，请稍后再试。';
    return;
  }

  const originalTransform = cardElement.style.transform;
  const originalTransformOrigin = cardElement.style.transformOrigin;
  cardElement.style.transform = 'scale(1)';
  cardElement.style.transformOrigin = 'top left';

  await nextTick();

  isExporting.value = true;
  exportError.value = null;

  try {
    const filename = sanitizeFilename(payload.value.title ?? 'code-card');
    await exportCardAsPng(cardElement, filename);
  } catch (error) {
    console.error(error);
    exportError.value = error instanceof Error ? error.message : '导出失败，请重试。';
  } finally {
    cardElement.style.transform = originalTransform;
    cardElement.style.transformOrigin = originalTransformOrigin;
    isExporting.value = false;
  }
};

onUnmounted(() => {
  if (copyTimer) {
    clearTimeout(copyTimer);
  }
});
</script>
