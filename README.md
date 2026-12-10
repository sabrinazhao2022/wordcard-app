# WORDCARD

**A little card. A lasting word.**

一款以数字单词卡片为核心的个人英语词汇管理与记忆工具。像整理真实书桌上的纸质卡片一样：查看、翻转、阅读、判断、归类、复习。

> 学习不是不断增加背诵任务，而是逐渐减少尚未掌握的单词。

**🔗 在线试用**：<https://sabrinazhao2022.github.io/wordcard-app/>

---

## 界面预览

<p align="center">
  <img src="screenshots/reality-hero.png" width="49%" alt="现实模式：牌堆与抽牌" />
  <img src="screenshots/desk-biggerfont.png" width="49%" alt="桌面卡片墙" />
</p>
<p align="center">
  <img src="screenshots/reality-spread.png" width="49%" alt="现实模式：摊开" />
  <img src="screenshots/reality-cnsearch-filter.png" width="49%" alt="中文找词" />
</p>

更多截图见 [`screenshots/`](./screenshots)。

---

## 当前状态

**Phase 1 完成：前端高保真原型 + 本地持久化。**

按你的要求，本轮**没有接入 Supabase**，数据保存在本机浏览器的 `localStorage` 中，刷新页面不会丢失。数据层与 UI 已分离，字段命名与 Supabase 表结构一致，未来可平滑迁移到数据库版本。

**最新一轮更新**：补齐 Phase 3 的**间隔重复（SRS）机制**——Got it/Again 驱动 0/1/3/7/14/30 天阶段推进，独立于归档日期；卡片显示阶段与下次复习日期、Statistics 新增「Due Today」。同时修复了 3D 翻面后背面按钮被正面拦截点击的可用性 bug。此前已完成单文件版 `WORDCARD.html`（全部内联、双击即用、复制到任意设备可运行）、「完成今日学习」按钮、卡片字号与黑色释义调整。

---

## 技术栈

| 层 | 技术 |
|---|---|
| 框架 | React 18 + TypeScript |
| 构建 | Vite 5 |
| 样式 | Tailwind CSS 3（自定义 Design Tokens） |
| 动画 | Framer Motion |
| 图标 | Lucide React |
| 存储 | localStorage（本地模式） |

---

## 快速开始

### 方式一：在线版（零安装）

直接打开 **<https://sabrinazhao2022.github.io/wordcard-app/>**，不用下载任何文件。

数据同样保存在你自己浏览器的 localStorage 里，不同设备之间不互通（要不要同步取决于你，目前不做云端）。

### 方式二：单文件版（离线 · 复制到任何设备都能用）

直接双击项目根目录的 **`WORDCARD.html`**。

这是一个**完全自包含的单文件**（HTML + CSS + JS 全部内联，约 390 KB）：
- ✅ 不需要安装 Node.js、不需要 `npm install`
- ✅ 不需要启动服务器、不需要联网
- ✅ **把 `WORDCARD.html` 复制到 U 盘 / 另一台电脑 / 任意位置，双击即用**
- ✅ 数据自动保存在浏览器本地，刷新、关闭都不丢

> 也可以双击 **`start-wordcard.bat`**，它会自动帮你打开 `WORDCARD.html`（效果相同，适合习惯双击脚本的用户）。
>
> **注意**：请打开 `WORDCARD.html`，不要直接双击 `index.html`——它是开发源码入口，用了绝对路径和 ES Module，双击会白屏。

### 方式三：开发模式（仅当你想修改源码时用）

双击 **`start-wordcard-dev.bat`**，它会检查 Node.js → 首次自动装依赖 → 启动开发服务器 → 打开浏览器（http://127.0.0.1:5173）。

或命令行：

```bash
cd wordcard
npm install
npm run dev
```

改完源码后运行 `npm run build`，把新生成的 `dist/index.html` 复制覆盖到根目录的 `WORDCARD.html`，单机版即更新。

> 若 `localhost` 打不开（本机 IPv6 端口被占用），一律用 **127.0.0.1**。
>
> `ERR_CONNECTION_REFUSED` 表示服务器没运行——但这只影响开发模式；**单文件版 `WORDCARD.html` 不需要服务器，永远不会遇到这个问题**。

其他命令：

```bash
npm run build      # TypeScript 检查 + 生产构建，输出到 dist/
npm run preview    # 预览生产构建
npm run typecheck  # 仅类型检查
```

要求 Node.js 18+（推荐 20/22）。

---

## 已实现功能

### 页面

- **Desk**：卡片墙、Active 数量、搜索、添加入口、错落旋转与悬停上浮；标题右侧可切换到「现实模式」
- **Review Archive**：按首次进入 Review 的日期归档；日期详情可复习、重新分类、重新激活、移入 Mastered；同一单词多次进入 Review 会生成新归档周期，历史不覆盖
- **Mastered**：搜索、随机抽查、重新激活、最近掌握列表
- **My Decks**：创建/重命名/删除词汇集、单词归类、词数统计；删除 Deck 不删除单词
- **Statistics**：Total / Active / Review / Mastered、每日新增与复习趋势、掌握比例、状态分布，全部来自真实数据

### 卡片

- 2:3 纸质比例、纸张噪点纹理、细边框与柔和阴影
- 3D 翻转约 420ms，移出动画约 300ms，悬停约 150ms
- 正面只显示单词 / 可选音标 / `No. 001` 编号
- 背面显示词性、中英释义、搭配、例句与翻译；内容多时可滚动
- 浏览器语音朗读（可关闭）

### 核心交互

- **Remove 不是 Delete**：弹出 Mastered / Review Later / Cancel，原始资料与学习历史永久保留
- 添加 / 编辑单词，重复词自动拦截并提示
- 词典导入：纯文本 / CSV / JSON，自动去重，支持自动创建 Deck
- 导出 CSV 与 JSON 备份
- 设置：音标显示、发音开关、恢复演示数据、清空数据（二次确认）
- 桌面侧边栏 + 移动端底部导航，所有弹窗在手机上改为底部抽屉
- **卡片字号**：正面英文单词加大，背面中文释义为黑色加粗，便于阅读
- **间隔重复（SRS）**：复习会话中「Got it」推进阶段、「Again」回到起点，间隔依次为 **当天 → 1 → 3 → 7 → 14 → 30 天**；每张卡显示当前阶段与下次复习日期，Statistics 页有「Due Today」实时指标
  - 关键：**归档日期（过去，永久保留）与下次复习日期（未来，随表现变化）是两个独立概念**，互不覆盖

### 现实模式（Reality Mode）

在 Desk 页点「现实模式」进入一个像真实桌面的画布：

- **自由拖动**：鼠标/触摸按住卡片随意摆放，抓起时自动置顶并加深阴影；移动超过 5px 才算拖动，否则视为点击翻面，两者互不干扰
- **一键整理**：所有卡片平滑收拢成一叠（扇形错落，露出下层边缘），状态计数实时显示「牌堆 N 张」
- **扑克抽牌**：点击牌堆最上面一张或顶部「抽一张」，最上面那张飞到桌面，露出下一张，附 toast 提示
- **摊开**：把整叠卡片重新按网格铺满桌面
- **中文找词**：输入中文释义（也兼容英文），实时匹配整个词库（含 Review / Mastered），结果卡片可直接「放到桌面」；已在桌面的会标记并移动到中央
- **收起**：翻到背面点右上角箭头，把卡片从桌面拿走，不会在重新进入时自动放回
- **持久化**：坐标、角度、牌堆状态存在 `desk_layout` 中，与学习状态完全独立；刷新、关闭再打开都保持原样
- **响应式**：桌面高度随卡片行数增长，避免多排重叠；窄屏工具栏收为图标，触控同样可拖动

### 本地进度与「完成今日学习」

- **所有改动自动保存在本机**：添加、编辑、分类、导入等每一次操作都会立即写入浏览器 `localStorage`（键名 `wordcard:database:v1`），**刷新或关闭再打开都不丢失**。这就是"保留上一次改动"的机制，无需手动保存。
- **完成今日学习**：右上角（或侧边栏底部）的对勾按钮。点击后会把当天词库状态保存为一条学习记录（含日期、完成时间、词库快照），并弹出今日小结。同一天重复点击更新当天记录，不重复堆积；只保留最近 90 天。
- **退出**：完成弹窗里的「退出」会尝试关闭页面。浏览器通常不允许脚本关闭手动打开的标签页，若被阻止，直接关掉标签页即可——进度已保存。
- **保险起见**：清理浏览器数据会清空词库，请定期用 Settings → 备份 JSON 导出一份到你的电脑。

---

## 词典导入格式

详见 [DICTIONARY_FORMAT.md](./DICTIONARY_FORMAT.md)。

最简形式：**一行一个单词**即可。

```text
ephemeral
ubiquitous
meticulous
```

完整形式使用 CSV 或 JSON，可带音标、释义、搭配、例句和词汇集。`examples/` 目录里有三种可直接试用的样例文件。

---

## 数据存储

- 键名：`wordcard:database:v1`（localStorage）
- 首次打开自动写入 18 个学术词汇的演示数据，覆盖 Active / Review / Mastered 和多次归档
- 所有写操作集中在 `src/lib/store.ts`，业务方法在 `src/services/`
- **清理浏览器数据会清空词库**，请定期使用 Settings → 备份 JSON

---

## 目录结构

```
wordcard/
├── WORDCARD.html               # ★ 单机版：双击即用，可复制到任意设备（唯一必需文件）
├── start-wordcard.bat          # Windows 双击打开单机版
├── start-wordcard-dev.bat      # 开发模式启动脚本（改源码时用）
├── 使用说明.txt                # 给最终用户的中文极简说明
├── index.html                  # 开发源码入口（勿双击）
├── package.json
├── vite.config.ts              # 含 singlefile 配置，构建单文件
├── tailwind.config.js
├── tsconfig.json
├── README.md
├── DICTIONARY_FORMAT.md
├── examples/                   # 三种格式的词典样例
│   ├── dictionary-sample.txt
│   ├── dictionary-sample.csv
│   └── dictionary-sample.json
├── screenshots/                # 界面与功能实测截图
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── types/index.ts              # 集中数据模型（对齐 Supabase 表）
    ├── styles/index.css            # Design Tokens / 纸张纹理 / 全局样式
    ├── lib/
    │   ├── store.ts                # localStorage 持久化与订阅
    │   ├── seed.ts                 # 演示数据
    │   └── utils.ts                # 日期、CSV 解析、ID 等工具
    ├── hooks/
    │   ├── useDatabase.ts          # 订阅数据快照
    │   └── useUI.ts                # 全局 UI 状态
    ├── services/
    │   ├── selectors.ts            # 只读查询与统计
    │   ├── wordService.ts          # 单词 CRUD、设置
    │   ├── cardService.ts          # 状态流转（Mastered / Review / Reactivate）
    │   ├── deckService.ts          # 词汇集管理
    │   ├── importService.ts        # 导入导出
    │   ├── sessionService.ts       # 「完成今日学习」进度快照
    │   ├── srsService.ts           # 间隔重复算法
    │   ├── deskLayoutService.ts    # 现实模式：拖动坐标 / 整理 / 抽牌 / 加入桌面
    │   └── (archiveService 逻辑在 cardService / selectors 中)
    └── components/
        ├── cards/                  # WordCard / CardWall / RealityCard / RealityDesk
        ├── charts/                 # 轻量 SVG 图表
        ├── dialogs/                # Add/Remove/Import/Settings/FinishSession/CnSearch
        ├── layout/                 # Sidebar / TopBar / MobileNav / AppLayout
        └── ui/                     # Button / Field / Modal / Toast / EmptyState
    └── pages/                      # Desk / Review / Mastered / Decks / Statistics
```

---

## 测试说明

已执行的验证：

1. `npm run build` — TypeScript 严格模式检查 + Vite 生产构建通过
2. 开发服务器 `http://127.0.0.1:5173` 与单文件 `file:///.../WORDCARD.html` 均正常打开
3. 浏览器实测（Chromium）：卡片翻转、Remove 分类、归档、导入、响应式布局
4. 现实模式实测：拖动后 localStorage 坐标更新（338,346 → 549,78）、刷新后位置保持、一键整理 11 张成叠、抽牌 11→10、中文「短暂」筛选出 ephemeral、「减轻」把 alleviate 放到桌面（12 张）、背面收起按钮可点击

手动验收建议：

- 点击 Desk 上的卡片，确认 3D 翻转与背面内容
- 在背面点 Remove，分别选择 Mastered / Review Later / Cancel，观察卡片移动
- 进入 Review，选择今天日期，确认归档卡片与操作按钮
- 把窗口缩到手机宽度，确认底部导航与两列卡片
- 在 Settings 导出 JSON，刷新页面，确认数据仍在
- 点「现实模式」→ 拖动一张卡片 → 刷新页面 → 确认位置没变；点「一键整理」→「抽一张」；点「中文找词」输入中文并放到桌面

---

## 部署说明

### GitHub Pages（已配置）

仓库自带 [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml)：推送到 `main` 即自动 `npm ci` → `npm run build` → 把 `dist` 发布到 Pages。

线上地址：<https://sabrinazhao2022.github.io/wordcard-app/>

首次使用需在仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**（已设置过则不用管）。

### Vercel（可选）

1. Import Project，选择本仓库
2. Framework Preset 选 **Vite**
3. Build Command：`npm run build`
4. Output Directory：`dist`
5. 无需环境变量

> 注意：本地模式的数据存在用户自己的浏览器里，不会跨设备同步，也**不会上传到任何服务器**。若将来需要多设备同步，按 Phase 2 接入 Supabase 即可。

---

## 尚未完成 / 后续阶段

- **Phase 2（按你的要求暂缓）**：Supabase 认证、数据库、RLS、云端持久化
- **Phase 3 已全部完成（本地范围内）**：搜索 ✅、CSV 导入 ✅、卡片详情 ✅、发音 ✅、复习记录 ✅、统计 ✅、随机抽查 ✅、间隔重复算法 ✅（当天/1/3/7/14/30 天）
- 仍需外部 API 或属锦上添花：词典自动补全（需词典/AI API 密钥）、批量编辑、键盘快捷键、深色模式、PWA 离线安装

---

## 设计原则

- Paper / Desk / Minimal / Warm / Editorial / Academic
- 不用鲜艳渐变、不用玻璃拟态、不做成儿童背单词软件
- 重要操作需要确认；Remove 永不等于 Delete
- 移动端重新设计布局，而非简单缩放
