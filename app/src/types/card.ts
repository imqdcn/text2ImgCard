export type BackgroundType = 'solid' | 'gradient' | 'image';

export interface BackgroundConfig {
  type: BackgroundType;
  colors?: string[];
  image?: string;
}

export interface AuthorInfo {
  name: string;
  avatar?: string;
  link?: string;
}

export interface CodeBlock {
  id?: string;
  language: string;
  content: string;
  showLineNumbers?: boolean;
  highlightedLines?: number[];
}

export interface CardPayload {
  templateId: string;
  title: string;
  subtitle?: string;
  tags?: string[];
  author?: AuthorInfo;
  codeBlocks: CodeBlock[];
  summary?: string;
  footer?: string;
  background?: BackgroundConfig;
  accentColor?: string;
  dimensions?: {
    width: number;
    height: number;
  };
}

export interface TemplateConfig {
  id: string;
  name: string;
  width: number;
  height: number;
  defaultBackground: BackgroundConfig;
  defaultAccent: string;
  description?: string;
}

export const DEFAULT_TEMPLATE: TemplateConfig = {
  id: 'dark-code-card',
  name: '深色代码卡',
  width: 1242,
  height: 1660,
  defaultBackground: {
    type: 'gradient',
    colors: ['#0f172a', '#1e3a8a']
  },
  defaultAccent: '#38bdf8',
  description: '暗色渐变背景，突出代码区块与标题信息。'
};

export const SAMPLE_PAYLOAD: CardPayload = {
  templateId: DEFAULT_TEMPLATE.id,
  title: '解锁 CSS Grid 最佳实践',
  subtitle: '让布局更自由',
  tags: ['CSS', 'Layout'],
  author: {
    name: 'Alex',
    avatar: 'https://avatars.githubusercontent.com/u/000000?v=4',
    link: 'https://blog.example.com'
  },
  dimensions: {
    width: 1242,
    height: 1660
  },
  codeBlocks: [
    {
      language: 'css',
      content:
        '.container {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 2rem;\n}\n\n.card {\n  background: rgba(15, 23, 42, 0.86);\n  border-radius: 1.25rem;\n  padding: 1.5rem;\n}',
      showLineNumbers: true,
      highlightedLines: [3, 4]
    }
  ],
  summary: 'Grid 能够简化复杂的响应式布局...更多技巧等你探索。',
  footer: '生成于 CodeCard Studio',
  background: {
    type: 'gradient',
    colors: ['#0f172a', '#1e40af']
  },
  accentColor: '#38bdf8'
};
