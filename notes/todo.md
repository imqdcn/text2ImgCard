**Product Brief**
- **目标愿景** 打造“代码片段分享卡片”生成器：输入 JSON 配置即可输出精美社交媒体分享图，兼顾文字/代码美观排版与快速导出。
- **用户场景** 开发者将精选代码、心得或教程片段排版成卡片，用于朋友圈、微博、X、公众号等图文渠道的高质量传播。
- **核心能力**
  - 模板化排版：主题背景、标题、副标题、标签、作者信息、二维码等模块可配置。
  - 代码高亮：支持多语言语法着色、可选行号、可控配色。
  - 实时预览与导出：所见即所得预览，单击导出 PNG（可扩展为批量/一键复制到剪贴板）。
  - JSON 驱动：后续可支持表单/MDX/在线配置，但底层以统一 JSON schema 表达。
- **目标用户** 开发者、技术写作者、团队运营、教育培训从业者。

**技术栈规划**
- **前端框架** Vue 3 + Vite；建议组件化管理模板。
- **样式系统** Tailwind CSS + CSS 自定义属性（便于主题切换），或 CSS-in-JS（如 styled-components）。
- **代码高亮** `shiki`（SSR/静态高亮输出 HTML+CSS）或 `Prism.js`（轻量、浏览器端渲染）。
- **图片导出**
  - 首选：`html-to-image`（基于 DOM → Canvas，配合内联字体/图片）。
  - 备选：`dom-to-image-more` 或 `html2canvas`。
  - 高质量路径：模板渲染成 SVG（React 组件 + `satori`），再用 `canvg` / `<canvas>` 转 PNG。
- **字体 & 资源** 本地打包思源黑体、Fira Code 等字体，通过 `@font-face` + `FontFace.load()` 预加载。
- **状态管理** Pinia/Recoil（轻量即可）；或直接用组件局部状态。
- **构建部署** Vite + Netlify/Vercel 静态部署；配 Dockerfile 便于容器化。

**架构与模块**
- **数据层**
  - `TemplateConfig`：定义模板元数据（名称、尺寸、默认配色）。
  - `CardPayload`（符合 JSON schema）：包含标题、副标题、正文块、代码块数组（每个含语言、内容、展示样式）、作者信息、社交摘要。
- **渲染层**
  - `TemplateRenderer`：根据选择的模板和 payload 输出 DOM/SVG。
  - `CodeBlock` 组件：负责高亮、行号、背景遮罩、折角等细节。
  - `SharePreview`：封装预览窗口，支持缩放、主题切换。
- **导出层**
  - `exportImage(payload)`：触发截图；处理字体加载、滚动到顶部、调用 `html-to-image`。
  - 下载逻辑：触发浏览器下载或复制到剪贴板。
- **扩展点**
  - 主题市场：允许 JSON 模板自定义（保存/导入）。
  - 批量生成：读取数组 payload，依次渲染并导出 ZIP。
  - 后端协作：未来接 Puppeteer 或 Cloud函数，生成高清图或批量任务。

**用户流程**
- 选择模板 → 输入/粘贴 JSON（或通过可视化表单填写） → 预览更新 → 调整样式、字体、配色 → 点击“导出 PNG” → 分享。
- 可增加“代码贴上智能解析”功能：粘贴原始代码 + 选择语言，自动填充 JSON 的 `codeBlock`。

**数据结构示例**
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