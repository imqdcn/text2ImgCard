# CodeCard Studio

可通过 JSON 配置生成社交媒体分享卡片的前端应用。基于 Vue 3 + Vite + Tailwind CSS 构建，支持代码高亮与 PNG 导出。

## 技术栈

- Vue 3 + TypeScript
- Tailwind CSS
- Pinia (状态管理)
- Prism.js (语法高亮)
- html-to-image (PNG 导出)
- Zod (JSON 校验)

## 快速开始

```bash
npm install
npm run dev
```

- 默认端口：`http://localhost:5173`
- 修改左侧 JSON 表单，右侧预览即时更新
- 默认模板尺寸：1242 × 1660（适合移动端竖版分享）
- 点击“导出 PNG”下载当前卡片

## JSON 结构示例

```json
{
  "templateId": "dark-code-card",
  "title": "解锁 CSS Grid 最佳实践",
  "subtitle": "让布局更自由",
  "tags": ["CSS", "Layout"],
  "author": {
    "name": "Alex",
    "avatar": "https://example.com/avatar.png",
    "link": "https://blog.example.com"
  },
  "dimensions": {
    "width": 1242,
    "height": 1660
  },
  "codeBlocks": [
    {
      "language": "css",
      "content": ".container { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2rem; }",
      "showLineNumbers": true
    }
  ],
  "summary": "Grid 能够简化复杂的响应式布局...",
  "footer": "生成于 CodeCard Studio",
  "background": { "type": "gradient", "colors": ["#0f172a", "#1e40af"] }
}
```

## 后续扩展建议

1. 新增模板系统与主题市场，允许导入/导出模板 JSON。
2. 支持批量 payload 导入并批量导出 ZIP。
3. 接入 Monaco Editor 或表单式配置更友好的编辑体验。
4. 集成云端渲染（如 Puppeteer）以生成高清图。
