# 奇思妙想实验室 · shalr-Laboratory-web

[![HTML5](https://img.shields.io/badge/HTML5-Static-E34F26?style=flat-square&logo=html5&logoColor=white)](https://developer.mozilla.org/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-Modern_CSS-1572B6?style=flat-square&logo=css3&logoColor=white)](https://developer.mozilla.org/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla_ES-F7DF1E?style=flat-square&logo=javascript&logoColor=111111)](https://developer.mozilla.org/docs/Web/JavaScript)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](./LICENSE)

**奇思妙想实验室（shalr's little laboratory）官方主站**——一张六章节连续滚动的纯静态单页网站，无需构建工具与外部 CDN，直接由原生 HTML、现代 CSS、原生 JavaScript 与本地 SVG 驱动。仓库同时完整保留了原始设计稿与 Adobe Illustrator 源文件，供查阅与学习参考。

🌐 **在线地址**：[https://www.shalr.asia/](https://www.shalr.asia/)

关联站点与入口：
- 开源仓库：[https://github.com/yyshalr/shalr-Laboratory-web](https://github.com/yyshalr/shalr-Laboratory-web)
- 作品站（opus）：[https://opus.shalr.asia/](https://opus.shalr.asia/)
- 事故站（error）：[https://error.shalr.asia/](https://error.shalr.asia/)
- GitHub 主页：[https://github.com/yyshalr](https://github.com/yyshalr)

---

## 技术栈

- **页面与样式**：语义化 HTML5、原生现代 CSS（Container Queries `cqw`、原生 `<dialog>` + `@starting-style` 进出场过渡、`color-mix()`、`linear()` 阻尼缓动、`prefers-reduced-motion` 媒体查询）
- **交互逻辑**：原生 JavaScript（零前端框架、零运行时依赖，基于 `IntersectionObserver`、`ResizeObserver`、`requestAnimationFrame` 与弹簧物理插值）
- **视觉与动效资产**：本地 SVG 矢量插画（首屏支持通过 `<picture>` 与 SVG 片段标识 `#motion` 自动切换动/静状态）
- **字体策略**：全站使用系统本地字体栈（Source Han Sans SC / PingFang SC / Songti SC / Noto CJK 等），无外部字体 CDN 请求
- **交互组件参考**：部分导航与动效交互改编自 [React Bits](https://reactbits.dev/)（Pill Nav、Staggered Menu、Line Sidebar、Flowing Menu），位置切换缓动曲线参考 Morphicons `smooth` 预设
- **自动化测试（可选）**：Node.js + Playwright + Google Chrome 端到端回归测试

---

## 功能特性

- **六章节画板式叙事与连续滚动**
  - 按 Illustrator 画板顺序完整还原六个章节，桌面端以 `1440 / 810` 比例容器配合 `cqw` 响应缩放，移动端自动切换流式排版。
  - 固定顶栏底缘渐变至透明，滚动时实时感应当前阅读章节并带边界防抖缓冲，避免在章节交界处往返滚动时标签闪跳。

| 页次 | 章节名 | 锚点 | 页面内容 |
| --- | --- | --- | --- |
| 第一页 | 朝露花庭 | `#home` | 实验室简介、动态玻璃插画、实验记录与实验室介绍入口 |
| 第二页 | 月影双径 | `#doors` | 两条倾斜流动的循环色带，分别通往 `opus` 作品站与 `error` 事故站 |
| 第三页 | 雾隐苔径 | `#about` | 实验室的起源与自述 |
| 第四页 | 萤火苗圃 | `#experiments` | `shalrOS-MicroARM`、`shalr’s Code Videos`、`Agents Auto`、硬件奇想四项静态实验记录 |
| 第五页 | 无篱花野 | `#open` | 开放理念、创作署名约定与 GitHub 入口 |
| 尾页 | The End | `#end` | 尾页插画、返回实验室门口及关联站点导航 |

- **多层次导航与微交互**
  - **顶栏导航**：悬停或键盘聚焦时触发胶囊底色填充与双层文字滚动（改编自 React Bits Pill Nav）。
  - **花园漫游侧栏**：基于原生 `<dialog>` 实现，支持多层色块与目录项错拍进场（改编自 Staggered Menu）、左侧刻度线指针邻近缩放与变色反馈（改编自 Line Sidebar），支持点击遮罩、`Esc` 键与章节点选关闭。
  - **流动色带出口**：「月影双径」两条倾斜色带在视口内持续循环滚动，悬停或键盘聚焦时通过弹簧动画显现跟随底色（改编自 Flowing Menu）。
  - **首屏动态插画**：两张便签错拍摆动、玻璃主体转向与四片面板错开张合、左上小球轻幅漂浮，右上加号按随机间隔停顿后旋转。
- **渐进增强与无障碍支持**
  - 全面响应系统「减少动态效果」（`prefers-reduced-motion`）：首屏通过 `<picture>` 自动回退至静态原稿 `hero-art.svg`，侧栏与色带同步关闭位移动效。
  - 提供「跳到正文」快捷链接、语义化 `aria-current` 状态与焦点回归；所有站外链接统一使用 `target="_blank" rel="noopener"`，返回原标签页时保留阅读位置与侧栏状态。
- **随仓公开的原创设计资产**
  - 保留全部 Illustrator 源文件（`奇思妙想实验室beta.ai`）与各画板导出的 PNG / SVG 对照稿，便于对照视觉规范或进行二次学习。

---

## 目录结构

```text
shalr-Laboratory-web/
├── index.html                      # 主站唯一页面入口（六章节结构、顶栏、侧栏 dialog）
├── site.css                        # 全局变量、固定顶栏（含 Pill Nav）、侧栏分层动效与响应式规则
├── site.js                         # 侧栏开关、滚动章节追踪与防抖、首屏右上加号随机转动调度
├── bookends.css                    # 首页（朝露花庭）与尾页（The End）专属排版与样式
├── middle.css                      # 中间四章（月影双径、雾隐苔径、萤火苗圃、无篱花野）样式
├── flowing-menu.js                 # 第二页倾斜流动色带与弹簧底色跟随（改编自 React Bits Flowing Menu）
├── line-sidebar.css                # 侧栏刻度线视觉样式（改编自 React Bits Line Sidebar）
├── line-sidebar.js                 # 侧栏刻度线指针邻近距离计算
├── assets/                         # 页面引用的本地 SVG 插画（11 个文件，含动/静双态 hero-art.svg）
├── licenses/
│   └── react-bits.txt              # React Bits 原始许可证（MIT + Commons Clause v1.0）
├── tests/
│   ├── navigation.cjs              # 桌面/移动端章节滚动、顶栏同步、侧栏动效与外链回归测试
│   └── hero-motion.cjs             # 首屏插画动/静偏好切换与加号间歇转动回归测试
├── 奇思妙想实验室beta.ai           # Adobe Illustrator 原创设计源文件
├── 设计稿/                         # 原始导出画板与视觉对照图（PNG / SVG / 压缩备份）
│   └── ciallo/                     # 按页次与组件拆分的画板对照 PNG
├── 当前进度.md                     # 开发记录、回归验证结果与验收清单
├── .gitignore                      # 忽略系统缓存文件（如 .DS_Store）
├── LICENSE                         # MIT 开源许可证
└── README.md                       # 项目说明文档
```

### 代码职责速览

- `index.html`：六章节文案、实验条目与站内外链接；每个 `<section>` 通过 `data-garden` 与 `data-caption` 向顶栏提供当前地名与注释。
- `site.css` / `site.js`：固定顶栏、胶囊滚字悬停、原生 `dialog` 侧栏开合、阅读位置同步及首屏加号间歇旋转。
- `line-sidebar.css` / `line-sidebar.js`：侧栏「花园漫游」刻度线的指针邻近反馈。
- `middle.css` / `flowing-menu.js`：中间四章版式，以及「月影双径」倾斜色带的视口内循环移动与弹簧高亮带。
- `bookends.css` / `assets/`：首尾两章布局与全部本地 SVG 插画。

> [!NOTE]
> `opus.shalr.asia` 与 `error.shalr.asia` 在页面中各有三处入口（侧栏、第二页、页尾），GitHub 入口位于第五页。如需替换域名或外链，在 `index.html` 中同步更新对应链接即可。

---

## 部署方法

本项目为**零构建纯静态站点**，无需安装构建依赖或执行编译步骤。

### 1. 本地预览

在仓库根目录 `shalr-Laboratory-web/` 下启动任意本地静态服务器即可预览（以 Python 3 为例，仅绑定本机回环地址）：

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

随后在浏览器打开 `http://127.0.0.1:8000/`。修改文件后直接刷新页面即可生效，按 `Ctrl+C` 停止服务。

也可以使用 Node.js 生态的任意静态服务器，例如：

```bash
npx serve .
```

### 2. 线上静态部署

直接以仓库根目录 `/` 作为静态站点根目录、入口文件为 `index.html` 即可部署到任意静态托管平台：

- **Cloudflare Pages（正式站采用）**：
  - GitHub 仓库：`yyshalr/shalr-Laboratory-web`
  - 生产分支：`main`
  - 构建命令（Build command）：`exit 0`（纯静态站点无需编译）
  - 构建输出目录（Build output directory）：`.`
  - 根目录（Root directory）：留空
  - 正式域名：`www.shalr.asia`
- **Vercel / Netlify / GitHub Pages**：
  - 关联本仓库，生产分支选 `main`，发布根目录选 `/`（或 `.`），无需构建命令即可直接静态发布
- **自托管服务器（Nginx / Caddy 等）**：
  - 将仓库根目录中的静态文件（`index.html`、`*.css`、`*.js`、`assets/`、`licenses/`）复制到站点根目录，由 Web 服务器直接提供静态文件服务即可

### 3. 回归测试（可选）

仓库内置两项基于 Playwright + Chrome 的端到端回归测试，脚本会直接加载本地 `index.html`，无需提前启动 HTTP 服务。在已安装 Node.js、Playwright 与 Google Chrome 的环境中运行：

```bash
node tests/navigation.cjs
node tests/hero-motion.cjs
```

- `tests/navigation.cjs`：校验 1440 / 390 / 320px 视口下的六章往返滚动、顶栏地名与注释固定槽位、侧栏分层进出场、键盘焦点、外链新标签及尾页返回。
- `tests/hero-motion.cjs`：校验嵌入式首屏 SVG 随 `prefers-reduced-motion` 偏好切换动/静状态，以及右上加号转动间的停顿行为。

---

## 许可证

本项目原创源码及设计资源（含 HTML/CSS/JavaScript 原创代码、本地 SVG 插画、页面视觉设计稿及 Adobe Illustrator `.ai` 源文件）统一采用 [MIT License](./LICENSE) 授权。仓库的 MIT 标识仅覆盖上述原创部分，不覆盖具有独立许可条件的第三方资源。

项目中引用或改编的第三方组件库、字体及其他素材遵循其各自的原始许可证：

- **React Bits 组件改编**（顶栏 `Pill Nav`、侧栏 `Staggered Menu` 与 `Line Sidebar`、第二页 `Flowing Menu`，Copyright © 2026 David Haz）：遵循 **MIT + Commons Clause License Condition v1.0**，完整许可原文见 [`licenses/react-bits.txt`](./licenses/react-bits.txt)。根据 Commons Clause 条款，可将相关代码作为网站、应用或产品的一部分自由使用与分发，但不得将组件本身单独或打包出售、再许可或转售。
- **字体与其他第三方素材**：站点样式仅声明系统本地字体栈，不随仓分发第三方字体文件；其他第三方素材及依赖（如有）均遵循其各自原始许可证。
