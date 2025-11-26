<template>
  <section class="flex h-full flex-col gap-3">
    <header class="flex items-center justify-between">
      <div>
        <h2 class="text-sm font-semibold uppercase tracking-wide text-slate-300">实时预览</h2>
        <p class="text-xs text-slate-500">根据 JSON 动态生成的分享卡片</p>
      </div>
      <div class="flex items-center gap-2 text-xs text-slate-400">
        <span>{{ canvasWidth }} × {{ canvasHeight }} px</span>
        <span>·</span>
        <span>模板：{{ template.name }}</span>
      </div>
    </header>

    <div
      ref="containerEl"
      class="relative flex flex-1 items-center justify-center overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50 p-6"
    >
      <div class="pointer-events-none select-none">
        <div
          ref="cardEl"
          class="rounded-[32px] shadow-2xl"
          :style="[cardStyle, previewTransformStyle]"
        >
          <div class="flex h-full flex-col gap-6 p-12 text-slate-100">
            <header class="flex items-start justify-between gap-6">
              <div class="space-y-2">
                <span v-if="payload.tags?.length" class="text-xs uppercase tracking-[0.25em] text-slate-300">
                  {{ payload.tags.join(' · ') }}
                </span>
                <h1 class="text-4xl font-bold leading-tight" :style="accentTextStyle">
                  {{ payload.title }}
                </h1>
                <p v-if="payload.subtitle" class="max-w-xl text-base text-slate-300">
                  {{ payload.subtitle }}
                </p>
              </div>
              <div v-if="payload.author" class="flex items-center gap-3 rounded-full bg-slate-950/60 px-4 py-2">
                <img
                  v-if="payload.author.avatar"
                  :src="payload.author.avatar"
                  alt="avatar"
                  class="h-10 w-10 rounded-full border border-slate-700 object-cover"
                />
                <div class="text-right">
                  <p class="text-sm font-semibold text-slate-100">{{ payload.author.name }}</p>
                  <p v-if="payload.author.link" class="text-xs text-slate-400">{{ payload.author.link }}</p>
                </div>
              </div>
            </header>

            <section
              v-for="(block, index) in processedBlocks"
              :key="index"
              class="rounded-2xl border border-slate-800/60 bg-slate-950/70 p-5 shadow-inner"
            >
              <header class="mb-3 flex items-center justify-between gap-4 text-xs text-slate-400">
                <span class="font-semibold uppercase tracking-wide text-slate-300">代码片段</span>
                <span>{{ block.metadata.language }}</span>
              </header>
              <div class="overflow-hidden rounded-xl border border-slate-800/60 bg-slate-950/80">
                <div
                  class="grid"
                  :class="block.metadata.showLineNumbers ? 'grid-cols-[auto_1fr]' : 'grid-cols-1'"
                >
                  <ol
                    v-if="block.metadata.showLineNumbers"
                    class="flex select-none flex-col gap-[2px] bg-slate-950/80 px-4 py-4 text-right text-[11px] leading-5 text-slate-500"
                  >
                    <li v-for="line in block.lines" :key="line.index" :class="line.numberClass">{{ line.index + 1 }}</li>
                  </ol>
                  <pre class="overflow-x-auto px-4 py-4 text-sm"><code>
                    <span
                      v-for="line in block.lines"
                      :key="line.index"
                      class="block whitespace-pre break-words"
                      :class="line.codeClass"
                      v-html="line.html"
                    ></span>
                  </code></pre>
                </div>
              </div>
            </section>

            <div
              v-if="processedBlocks.length === 0"
              class="rounded-2xl border border-dashed border-slate-700 bg-slate-950/60 p-6 text-center text-sm text-slate-400"
            >
              在 JSON 中添加 <code>codeBlocks</code> 以展示代码片段
            </div>

            <section v-if="payload.summary" class="rounded-2xl border border-slate-800/60 bg-slate-950/60 p-6">
              <p class="leading-relaxed text-slate-200">
                {{ payload.summary }}
              </p>
            </section>

            <footer class="mt-auto flex items-center justify-between text-xs text-slate-400">
              <span>{{ payload.footer ?? '生成于 CodeCard Studio' }}</span>
              <span v-if="payload.templateId" class="text-slate-500">#{{ payload.templateId }}</span>
            </footer>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import Prism from 'prismjs';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-shell-session';
import 'prismjs/components/prism-typescript';

import type { CardPayload, TemplateConfig } from '@/types/card';

type ProcessedLine = {
  index: number;
  html: string;
  codeClass: string;
  numberClass: string;
};

interface ProcessedBlock {
  metadata: CardPayload['codeBlocks'][number];
  lines: ProcessedLine[];
}

const props = defineProps<{
  payload: CardPayload;
  template: TemplateConfig;
}>();

const cardEl = ref<HTMLDivElement | null>(null);
const containerEl = ref<HTMLDivElement | null>(null);
const previewScale = ref(1);

let resizeObserver: ResizeObserver | null = null;
let windowResizeHandler: (() => void) | null = null;

const accentColor = computed(() => props.payload.accentColor ?? props.template.defaultAccent);

const canvasWidth = computed(() => {
  const dimensions = props.payload.dimensions;
  if (dimensions && Number.isFinite(dimensions.width) && dimensions.width > 0) {
    return Math.round(dimensions.width);
  }
  return props.template.width;
});

const canvasHeight = computed(() => {
  const dimensions = props.payload.dimensions;
  if (dimensions && Number.isFinite(dimensions.height) && dimensions.height > 0) {
    return Math.round(dimensions.height);
  }
  return props.template.height;
});

const accentTextStyle = computed(() => ({
  backgroundImage: `linear-gradient(120deg, ${accentColor.value}, rgba(56, 189, 248, 0.65))`,
  WebkitBackgroundClip: 'text',
  color: 'transparent'
}));

const cardStyle = computed(() => {
  const background = props.payload.background ?? props.template.defaultBackground;
  const width = canvasWidth.value;
  const height = canvasHeight.value;

  if (background.type === 'gradient' && background.colors?.length) {
    return {
      width: `${width}px`,
      height: `${height}px`,
      background: `linear-gradient(135deg, ${background.colors.join(', ')})`
    };
  }

  if (background.type === 'image' && background.image) {
    return {
      width: `${width}px`,
      height: `${height}px`,
      backgroundImage: `url(${background.image})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center'
    };
  }

  return {
    width: `${width}px`,
    height: `${height}px`,
    background: background.colors?.[0] ?? '#0f172a'
  };
});

const previewTransformStyle = computed(() => ({
  transform: `scale(${previewScale.value})`,
  transformOrigin: 'top left'
}));

const calculateAvailableSpace = () => {
  const container = containerEl.value;
  if (!container) {
    return { width: 0, height: 0 };
  }

  const styles = window.getComputedStyle(container);
  const paddingX = parseFloat(styles.paddingLeft) + parseFloat(styles.paddingRight);
  const paddingY = parseFloat(styles.paddingTop) + parseFloat(styles.paddingBottom);

  const width = Math.max(0, container.clientWidth - paddingX);
  const height = Math.max(0, container.clientHeight - paddingY);

  return { width, height };
};

const updatePreviewScale = () => {
  const { width, height } = calculateAvailableSpace();
  const templateWidth = canvasWidth.value;
  const templateHeight = canvasHeight.value;

  if (templateWidth <= 0) {
    previewScale.value = 1;
    return;
  }

  const widthRatio = width > 0 ? width / templateWidth : 1;
  const heightRatio = templateHeight > 0 && height > 0 ? height / templateHeight : widthRatio;
  const nextScale = Math.max(0.2, Math.min(1, widthRatio, heightRatio));

  previewScale.value = Number(nextScale.toFixed(3));
};

const setupResizeObserver = () => {
  if (typeof ResizeObserver === 'undefined') {
    windowResizeHandler = () => updatePreviewScale();
    window.addEventListener('resize', windowResizeHandler);
    return;
  }

  resizeObserver = new ResizeObserver(() => {
    updatePreviewScale();
  });

  if (containerEl.value) {
    resizeObserver.observe(containerEl.value);
  }
};

watch(
  () => containerEl.value,
  (element, previous) => {
    if (resizeObserver && previous) {
      resizeObserver.unobserve(previous);
    }
    if (resizeObserver && element) {
      resizeObserver.observe(element);
    }
    updatePreviewScale();
  }
);

watch(
  () => [canvasWidth.value, canvasHeight.value],
  () => {
    updatePreviewScale();
  }
);

onMounted(() => {
  updatePreviewScale();
  setupResizeObserver();
});

onUnmounted(() => {
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }
  if (windowResizeHandler) {
    window.removeEventListener('resize', windowResizeHandler);
    windowResizeHandler = null;
  }
});

const processedBlocks = computed<ProcessedBlock[]>(() =>
  props.payload.codeBlocks.map((block) => {
    const language = block.language?.toLowerCase() ?? 'plaintext';
    const grammar = Prism.languages[language] ?? Prism.languages.javascript;
    const highlighted = Prism.highlight(block.content, grammar, language);
    const htmlLines = highlighted.split(/\r?\n/);
    const maxLength = htmlLines.length;
    const lines: ProcessedLine[] = [];
    for (let index = 0; index < maxLength; index += 1) {
      const html = htmlLines[index] ?? '';
      const highlightedLines = block.highlightedLines ?? [];
      const isHighlighted = highlightedLines.indexOf(index + 1) !== -1;
      lines.push({
        index,
        html: html.length > 0 ? html : '&#8203;',
        codeClass: isHighlighted ? 'bg-sky-500/10' : '',
        numberClass: isHighlighted ? 'text-sky-300' : ''
      });
    }

    return {
      metadata: block,
      lines
    };
  })
);

defineExpose({
  cardEl
});
</script>
