import { computed, reactive, toRefs } from 'vue';
import { defineStore } from 'pinia';
import { z } from 'zod';

import type { CardPayload, TemplateConfig } from '@/types/card';
import { SAMPLE_PAYLOAD, DEFAULT_TEMPLATE } from '@/types/card';

const codeBlockSchema = z.object({
  language: z.string(),
  content: z.string(),
  showLineNumbers: z.boolean().optional(),
  highlightedLines: z.array(z.number().positive()).optional()
});

const payloadSchema: z.ZodType<CardPayload> = z.object({
  templateId: z.string(),
  title: z.string(),
  subtitle: z.string().optional(),
  tags: z.array(z.string()).optional(),
  author: z
    .object({
      name: z.string(),
      avatar: z.string().url().optional(),
      link: z.string().url().optional()
    })
    .optional(),
  codeBlocks: z.array(codeBlockSchema),
  summary: z.string().optional(),
  footer: z.string().optional(),
  background: z
    .object({
      type: z.enum(['solid', 'gradient', 'image']),
      colors: z.array(z.string()).optional(),
      image: z.string().url().optional()
    })
    .optional(),
  accentColor: z.string().optional(),
  dimensions: z
    .object({
      width: z.number().positive(),
      height: z.number().positive()
    })
    .optional()
});

const templateRegistry: TemplateConfig[] = [DEFAULT_TEMPLATE];

const clonePayload = (value: CardPayload): CardPayload => JSON.parse(JSON.stringify(value));

const resolveTemplate = (templateId: string): TemplateConfig => {
  for (const template of templateRegistry) {
    if (template.id === templateId) {
      return template;
    }
  }
  return DEFAULT_TEMPLATE;
};

export const useCardStore = defineStore('card', () => {
  const state = reactive({
    payload: clonePayload(SAMPLE_PAYLOAD),
    rawJson: JSON.stringify(SAMPLE_PAYLOAD, null, 2),
    validationMessage: '' as string | null
  });

  const activeTemplate = computed(() => resolveTemplate(state.payload.templateId));

  const setPayload = (next: CardPayload) => {
    state.payload = clonePayload(next);
    state.rawJson = JSON.stringify(state.payload, null, 2);
    state.validationMessage = null;
  };

  const updateFromJson = (raw: string) => {
    state.rawJson = raw;
    try {
      const parsed = JSON.parse(raw);
      const result = payloadSchema.safeParse(parsed);
      if (!result.success) {
        state.validationMessage = result.error.issues.map((issue) => issue.message).join('\n');
        return false;
      }
      state.payload = clonePayload(result.data);
      state.validationMessage = null;
      return true;
    } catch (error) {
      state.validationMessage = error instanceof Error ? error.message : 'JSON parse error';
      return false;
    }
  };

  const resetToSample = () => {
    setPayload(SAMPLE_PAYLOAD);
  };

  return {
    ...toRefs(state),
    templates: templateRegistry,
    activeTemplate,
    setPayload,
    updateFromJson,
    resetToSample
  };
});
