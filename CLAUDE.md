# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目简介

《医院计划 (Project Hospital)》游戏中文百科 (Wiki) 站点,由玩家社区维护。纯前端单页应用,无后端 API。

## 常用命令

- `npm run dev` — 启动开发服务器 (端口 3000, Vite)
- `npm run build` — 生产构建 (`tsc -b` 类型检查 + `vite build`,类型错误会阻断构建)
- `npm run lint` — ESLint 检查
- `npm run preview` — 预览生产构建产物

未配置测试框架;package.json 中无 `test` 脚本。

## 技术栈

Vite 7 + React 19 + TypeScript + Tailwind CSS v3 + shadcn/ui (new-york 风格)。路径别名 `@/` → `src/`。Node.js 20。

## 架构

### 路由 (`src/App.tsx` + `src/main.tsx`)

使用 `react-router-dom` v7 的 **`HashRouter`** (非 `BrowserRouter`)。`App.tsx` 中是扁平路由表,每个页面组件**自行包裹 `<Layout>`**(Navbar + Sidebar + Footer)。`ScrollToTop` 组件监听路由变化重置滚动。

新增页面:在 `src/pages/` 创建组件(默认导出,内部用 `<Layout>` 包裹内容),在 `App.tsx` 路由表登记,并按需在 `src/components/Sidebar.tsx` 的 `sections` 数组中加入导航项。

### 样式约定 (重要)

此项目**大量使用内联 `style` 对象 + CSS 自定义属性变量**,而非 Tailwind 工具类:

```tsx
<div style={{ color: 'var(--clinical-blue)', backgroundColor: 'var(--bg-panel)' }} />
```

设计令牌定义在 `src/index.css` 的 `:root` 中,分两组:
- 品牌色 (项目专属):`--clinical-blue`, `--deep-blue`, `--ekg-crimson`, `--amber-warning`, `--bg-primary`, `--bg-panel`, `--bg-sidebar`, `--text-primary`, `--text-secondary`, `--border-subtle`
- shadcn HSL 变量:供 `src/components/ui/*` 组件使用

新增 UI 时**优先复用这些令牌**,不要硬编码十六进制色值。`src/index.css` 还定义了可复用的工具类:`depth-card`, `fluid-card`, `fluid-link`, `fluid-btn`, `tag-nowrap`。

字体:标题用 Rubik (500),正文用 Lato,已在 `index.html` 从 Google Fonts 加载。

### shadcn/ui 组件

位于 `src/components/ui/`(50+ 组件)。通过 `cn()` (`src/lib/utils.ts`,clsx + tailwind-merge) 合并类名。`components.json` 配置 style 为 `new-york`,图标库 lucide-react。新增 shadcn 组件需符合此配置。

### 动画 (GSAP)

使用 `gsap` + `gsap/ScrollTrigger` + `@gsap/react` 的 `useGSAP`。**约定用 `gsap.context()` 包裹动画并在 cleanup 中 `ctx.revert()`** 防止泄漏。ScrollTrigger 入场动画普遍设 `once: true`。见 `src/pages/Home.tsx` 的入场动画模式与 `Departments.tsx`。

### 数据模式

实体数据 (科室、疾病、员工等) 以 **TypeScript `interface` + 模块级常量数组**形式内联在各页面文件顶部 (如 `Departments.tsx` 的 `baseDepartments` / `dlcDepartments`)。目前无独立 data 层或 mock API。

## TypeScript 约定 (注意)

`tsconfig.app.json` 启用了会阻断构建的严格选项:
- `verbatimModuleSyntax: true` — 类型导入必须用 `import type { X }`(或内联 `import { type X }`),否则 `npm run build` 失败
- `noUnusedLocals` / `noUnusedParameters` — 未使用的变量/参数会报错
- `strict: true`

## 配置说明

- `vite.config.ts`: `base: './'`(相对路径,适合静态托管部署);启用了 `plugin-inspect-react-code` 的 `inspectAttr`
- `Sidebar.tsx`: 折叠状态持久化在 `localStorage` (`sidebar_sections` key)
