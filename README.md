# EQ Response - 高情商回复助手 🧠💬

一个基于 AI 的智能社交辅助工具，能够通过分析聊天记录（支持文本和截图），深度解读对方的潜意识意图，并生成高情商的回复建议。

---

## 🚀 快速开始（非开发者用户）

如果您只是想使用本工具，无需下载代码，直接访问我们的在线应用即可：

👉 **[点击这里立即使用 (Live Demo)](https://traetraexsyl.vercel.app)**

### ✨ 主要功能
1.  **截图识别**：直接上传微信/以文字方式粘贴聊天记录，系统会自动识别对话内容。
2.  **深度分析**：AI 会从“情境背景”和“心理意图”两个维度深度剖析对话。
3.  **定制回复**：根据您选择的语气（如友好、高冷、幽默）生成 3 条不同的回复建议。
4.  **历史记录**：登录后可保存并随时查看过往的分析记录。

---

## 💻 开发者指南

如果您是开发者，想要在本地运行或二次开发本项目，请参考以下步骤。

### 🛠️ 技术栈
- **前端**: React + TypeScript + Vite + Tailwind CSS
- **后端**: Express.js (适配 Vercel Serverless)
- **数据库**: Supabase (PostgreSQL)
- **AI 模型**: 
  - **对话分析**: DeepSeek / OpenAI / Claude
  - **视觉识别 (OCR)**: Kimi (Moonshot AI) / GPT-4o

### 📋 环境准备
- Node.js (v18+)
- npm 或 yarn
- 一个 Supabase 项目
- AI 服务商的 API Key (OpenAI, DeepSeek, 或 Kimi)

### ⚙️ 安装与配置

1. **克隆仓库**
   ```bash
   git clone https://github.com/fWang-0406/high-eq-response-assistant.git
   cd high-eq-response-assistant
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **配置环境变量**
   在项目根目录创建一个 `.env` 文件，参照以下格式填写：

   ```env
   # Supabase 配置 (必填)
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

   # LLM 配置 (必填其一)
   # 默认使用 OpenAI 协议
   OPENAI_API_KEY=sk-xxxx
   
   # 如果使用 DeepSeek (可选)
   LLM_BASE_URL=https://api.deepseek.com
   LLM_API_KEY=sk-xxxx
   LLM_MODEL_NAME=deepseek-chat

   # Kimi 视觉模型配置 (推荐用于中文截图识别)
   KIMI_API_KEY=sk-xxxx
   ```

4. **数据库迁移**
   在 Supabase 的 SQL 编辑器中运行 `supabase/migrations` 目录下的 SQL 脚本，以创建必要的表结构。

### ▶️ 运行项目

**开发模式 (前后端连载)**
```bash
npm run dev
```
此时前端运行在 `http://localhost:5173`，后端 API 代理在 `http://localhost:3001`。

**构建生产版本**
```bash
npm run build
```

### ☁️ 部署

本项目已针对 **Vercel** 进行了优化配置。
1. 将代码推送到 GitHub。
2. 在 Vercel 中导入项目。
3. 在 Vercel 项目设置中填入上述环境变量。
4. 部署即可。

---

## 📄 许可证
MIT License
