# 夜航生灵 · 城市夜归发光发声生物地图

单城市夜归记录地图原型：不提供路线规划，每晚由系统发布一种发光或发声生物，用户靠近预设观测点后，用「位置 + 一句话」点亮公开的匿名记录。

**在线体验**：https://night-atlas.traesite.cn
**源码仓库**：[GitHub](https://github.com/changxuelee-gif/night-atlas) · [Gitee](https://gitee.com/yrCode/night-atlas)

> 关键词：夜归地图、城市发光生物地图、夜间昆虫声音记录、杭州夜归好去处、城市夜行观察、匿名夜行记录。地图点位与物种为虚构演示数据，不构成生态观测结论。

## 快速开始

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # 类型检查 + 生产构建，产物在 dist/
npm run preview    # 本地预览构建产物
npm run typecheck  # 仅 TypeScript 检查
npm run icons      # 重新生成图标与 OG 封面（纯 Node 绘制）
```

- 无环境变量，`npm install` 后即可运行；`.env.example` 仅作说明。
- 真实定位需要 `localhost` 或 HTTPS；评审时可直接使用「模拟到达此处」。
- 没有引入 ESLint 依赖（依赖范围按需求限定为 Vite + TypeScript），代码风格约定见下文。

## 功能范围

**已实现（P0 + P1 + 部分 P2）**

- 夜间地图：五城切换（杭州 / 北京 / 上海 / 广州 / 深圳）、缩放、定位、光点观测点；无路线规划、导航或路线搜索。
- 今日物种卡：名称、学名、发光/发声标签、活动时段、示例音效播放与暂停（Web Audio 实时合成，默认静音）。
- 点位详情：名称、区域、示意距离、物种说明、已有匿名记录数、300 米半径圈、「获取位置并点亮」。
- 位置校验：Haversine 球面距离，超过 300 米禁止提交并显示实际距离与差距，支持「模拟到达此处」。
- 点亮表单：2–60 字即时校验、自动生成匿名昵称（如「夜行萤火·0427」）、草稿本地保留。
- 匿名记录：提交后同步出现在点位详情、城市动态与地图微光层；公开内容只含昵称、一句话、城市片区与相对时间。
- 重复限制：同一设备对同一物种每晚仅可点亮一次；刷新后保留记录、点亮状态、城市、草稿与声音偏好。
- 筛选与回顾：观测点「今日可点亮 / 全部观测点」、记录情绪标签（微光 / 虫鸣 / 夜色）、昨夜物种入口。
- 演示工具（顶部「原型演示」）：演示日期切换、把位置设到当前观测点、重置本机数据（二次确认）、微光动画开关。
- 页面：`/`、`/#/species`、`/#/species/{id}`、`/#/about`。
- 兜底与无障碍：瓦片失败自动切换 CSS 示意地图（点位仍可交互）、Esc 关闭面板、焦点可见、44px 触控目标、`prefers-reduced-motion` 支持、语义标签与 `aria-label`。

**未实现（按需求为可选或非本版范围）**

- 分享卡图片生成（P2 可选）。
- 真实后端、登录、跨设备同步；已预留 `RecordRepository` 接口（`src/utils/repository.ts`）。

## 演示路径（约 1 分钟）

1. 打开首页 → 查看「今日物种」卡，点「播放示例音效」（会同时开启声音偏好）。
2. 在左侧/底部列表点任一点位 → 进入详情，看到 300 米示意圈与已有记录。
3. 点「模拟到达此处」→ 输入一句话 → 「确认匿名公开」→ 出现点亮成功状态，记录进入详情与城市动态。
4. 刷新页面：记录、点亮状态与城市保留，草稿也会恢复到原点位。
5. 顶部「原型演示」→ 切换演示日期查看物种/点位变化，或重置本机数据重新演示。
6. 想验证真实距离：点「获取位置并点亮」，超出 300 米会显示实际距离与「模拟到达」入口。

## 数据与隐私

- 本地存储键：`night-atlas:v1`，保存 `records`、`litSpecies`、`soundEnabled`、`selectedCity`、`draft`、`demoDate`。
- 公开内容仅到「城市 + 片区」；精确坐标只参与距离计算，不写入记录、不持久化轨迹。
- 匿名昵称由随机词 + 四位数字生成，不含设备标识。
- 定位失败（拒绝 / 超时 / 不可用 / 不支持）均有明确文案、重试与模拟入口。

## 演示数据声明

- 五城、每城 3 个示意观测点的坐标与片区为虚构演示数据，不代表真实物种分布。
- 物种说明为产品示例编辑整理，音效为合成示意，示例匿名记录随演示日期生成。
- 「300 米」为原型演示阈值；每日一物种由本地日期决定，「演示日期」仅作用于本机。

## SEO / GEO 资源

- `index.html`：title、description、关键词、Open Graph、Twitter Card、`WebSite` / `SoftwareApplication` / `FAQPage` 结构化数据。
- `public/sitemap.xml`、`public/robots.txt`、`public/llms.txt`、`public/manifest.webmanifest`。
- 图标：`icon-1024.png`、`icon-512.png`、`icon-192.png`、`apple-touch-icon.png`、`favicon-32.png`、`favicon-16.png`、`favicon.ico`、`icon.svg`；`og-cover.png` 为 1200×630 分享封面。
- 站点域名：`https://night-atlas.traesite.cn`（已同步至 `index.html`、`sitemap.xml`、`robots.txt`）；如需换域名，请同步修改这三处。
- 已内置 Google Search Console 站点验证 meta 标签。

## 目录结构

```
src/
  components/   # 地图、物种卡、点位详情、点亮流程、记录、抽屉、演示面板等
  data/         # 五城、物种库、点位生成、示例匿名记录
  hooks/        # 状态与持久化、定位、hash 路由、合成音效
  pages/        # 地图、物种图鉴、物种详情、夜行手册
  styles/       # 单一全局 CSS 变量体系
  types/        # 领域类型集中定义
  utils/        # 日期、距离、昵称、存储、音效、错误、仓储接口
scripts/        # 图标与 OG 封面生成脚本
public/         # 静态资源与 SEO 文件
```

## 约定

- 组件函数式 + Hooks；状态用 `useReducer` + Context（`src/hooks/useAppStore.tsx`）。
- 日期、距离、昵称、存储均为纯函数，便于测试。
- 注释只解释演示规则、坐标与隐私处理。
- 构建与类型检查命令：`npm run build`、`npm run typecheck`。

## 构建结果

- `npm run build` 通过（`tsc --noEmit` + `vite build`）。
- 产物：`dist/`，首屏 JS 约 360 KB（gzip 约 115 KB），CSS 约 42 KB（gzip 约 12 KB）。

## 已知限制

- 深浅色底图依赖 Esri 公开深色栅格服务，离线或受网络限制时自动降级为 CSS 示意地图。
- 记录只保存在当前浏览器，换设备或清理站点数据后会丢失。
- 演示日期会改变当日物种与示例记录，但不会写入后端。
