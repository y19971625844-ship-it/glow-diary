# 微光日记 · Glow Diary
## 女生治愈成长空间

一个有呼吸感、随时间流转的私人数字空间。每天照顾自己一点点，生活就会慢慢变成喜欢的样子。

### 技术栈
React + Next.js 14 + Tailwind CSS + Framer Motion + PostgreSQL

### 本地运行

```bash
npm install
npm run dev
# → http://localhost:3000
```

### 部署到公网（Vercel 免费）

```bash
npm install -g vercel
vercel
# 首次部署会弹浏览器登录GitHub，一路回车即可
# 之后每次更新：vercel --prod
```

**AI伙伴配置**（可选）：在Vercel后台 Settings → Environment Variables 添加：
- `LUMI_API_KEY` — OpenAI/DeepSeek API Key
- `LUMI_API_BASE` — API地址（默认OpenAI）
- `LUMI_MODEL` — 模型名（默认 `gpt-4o-mini`，推荐 `deepseek-chat`）

不配置也能用，Lumi会使用内置温柔回复。

### 数据库（可选）

```bash
# 启动PostgreSQL后
npm run db:migrate
# 自动建表+导入demo数据
```

不配置数据库也能用，自动切换内存存储。

### 页面

- 🏠 `/` 我的房间 — 时间自适应光影
- 🌱 `/garden` 花园成长 — 三阶段进化
- ☁️ `/diary` 云朵日记 — 信纸输入+图片上传
- ✨ `/wishes` 愿望屋 — 星空卡片
- 🪙 `/wallet` 梦想钱包 — 储蓄罐+存款
- 📖 `/report` 月度报告 — 翻页杂志
- 👤 `/profile` 成长档案

### 项目结构

```
GlowDiary/
├── app/              # Next.js App Router 页面
│   ├── api/          # 后端API路由（6个）
│   ├── auth/         # 注册登录
│   ├── diary/        # 日记
│   ├── garden/       # 花园
│   ├── profile/      # 档案
│   ├── report/       # 月度报告
│   ├── wallet/       # 梦想钱包
│   └── wishes/       # 愿望屋
├── components/       # UI组件
│   ├── ai/           # AI伙伴 Lumi
│   ├── AppShell.tsx  # 应用壳（用户认证）
│   ├── BottomNav.tsx # 底部导航
│   └── ShareCard.tsx # 分享卡片导出
├── lib/              # 工具库
│   ├── context/      # 用户上下文
│   └── data/         # 数据层（内存+PG双模式）
├── database/         # SQL Schema
├── scripts/          # 数据库迁移脚本
└── public/           # PWA manifest + 图标
```
