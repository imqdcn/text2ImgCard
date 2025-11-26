<template>
  <section class="flex h-full flex-col rounded-xl border border-slate-800 bg-slate-900/60 p-4">
    <header class="mb-3 flex items-center justify-between">
      <div>
        <h2 class="text-sm font-semibold uppercase tracking-wide text-slate-300">Payload JSON</h2>
        <p class="text-xs text-slate-500">修改配置以控制卡片内容和样式</p>
      </div>
      <div class="flex items-center gap-2 text-xs text-slate-500">
        <span>{{ lineCount }} 行</span>
        <span>·</span>
        <span>{{ charCount }} 字符</span>
      </div>
    </header>

    <textarea
      class="h-72 flex-1 resize-none rounded-lg border border-slate-800 bg-slate-950/60 p-3 font-mono text-xs text-slate-100 shadow-inner outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/40"
      spellcheck="false"
      :value="localValue"
      @input="onInput"
    ></textarea>

    <footer class="mt-3 flex items-center justify-between">
      <p
        v-if="error"
        class="max-w-[65%] text-xs font-medium text-amber-300"
      >
        {{ error }}
      </p>
      <span v-else class="text-xs text-slate-500">JSON 变更自动预览</span>

      <div class="flex items-center gap-2">
        <button
          class="rounded-lg border border-slate-700 px-3 py-1 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
          type="button"
          @click="emit('reset')"
        >
          重置示例
        </button>
        <button
          class="rounded-lg bg-sky-500/90 px-3 py-1 text-xs font-semibold text-sky-950 transition hover:bg-sky-400"
          type="button"
          @click="emit('format')"
        >
          格式化
        </button>
      </div>
    </footer>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';

const props = defineProps<{
  modelValue: string;
  error: string | null;
}>();

const emit = defineEmits<{
  (event: 'update:modelValue', value: string): void;
  (event: 'reset'): void;
  (event: 'format'): void;
}>();

const localValue = ref(props.modelValue);

watch(
  () => props.modelValue,
  (value) => {
    if (value !== localValue.value) {
      localValue.value = value;
    }
  }
);

const onInput = (event: Event) => {
  const target = event.target as HTMLTextAreaElement;
  const value = target.value;
  localValue.value = value;
  emit('update:modelValue', value);
};

const lineCount = computed(() => localValue.value.split('\n').length);
const charCount = computed(() => localValue.value.length);
</script>
