# 奇思妙想实验室

实验室主站是一张连续滚动的静态网页。六个章节共用固定顶栏，读者可以顺着画板往下看，也可以从侧栏的「花园漫游」跳到指定章节。页面使用 HTML、CSS、原生 JavaScript 和本地 SVG，可直接由静态服务器提供。

## 本地预览

从项目根目录 `web.www.shalr` 运行以下命令，只对本机开放预览。

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory web_code
```

打开[本地首页](http://127.0.0.1:8000/)。编辑后刷新页面即可看到修改，按 `Ctrl+C` 停止服务。托管时以 `web_code/` 为站点根目录，入口为 `index.html`，无需构建。

## 画板与章节

页面顺序取自 Illustrator 画板名称括号里的页次。第 9 号画板是固定顶栏的应用示例。原稿和导出的对照图都在项目根目录下。[Illustrator 原稿](../奇思妙想实验室beta.ai) · [画板对照图](../设计稿/ciallo/)

| 页次 | 章节 | 锚点 | 页面内容 |
| --- | --- | --- | --- |
| 第一页 | 朝露花庭 | `#home` | 首页介绍、动态玻璃插画、前往实验记录与实验室介绍的入口 |
| 第二页 | 月影双径 | `#doors` | 两条倾斜流动的色带，分别通往 opus 作品站和 error 事故站 |
| 第三页 | 雾隐苔径 | `#about` | 实验室的来历 |
| 第四页 | 萤火苗圃 | `#experiments` | shalrOS-MicroARM、shalr’s Code Videos、Agents Auto、硬件奇想，四项均为静态展示 |
| 第五页 | 无篱花野 | `#open` | 开放理念、创作署名说明与 GitHub 入口 |
| 尾页 | The End | `#end` | 返回首页、前往 opus 或 error |

## 内容与交互维护

| 要修改的内容 | 对应文件 |
| --- | --- |
| 章节文案、实验条目、链接 | [index.html](index.html)。每个章节的 `data-garden` 和 `data-caption` 提供顶栏地名和注释。 |
| 固定顶栏、当前章节、侧栏开合 | [site.css](site.css) 和 [site.js](site.js)。侧栏使用原生 `dialog`，分层进场参考 Staggered Menu。 |
| 侧栏刻度线的指针反馈 | [line-sidebar.css](line-sidebar.css) 和 [line-sidebar.js](line-sidebar.js)，改编自 Line Sidebar。 |
| 中间四页排版、第二页流动色带 | [middle.css](middle.css) 和 [flowing-menu.js](flowing-menu.js)。色带改编自 Flowing Menu，在视口内持续移动，悬停或键盘聚焦时出现底色。 |
| 首尾页与插画 | [bookends.css](bookends.css) 控制布局，[assets](assets/) 存放 SVG。[首屏插画](assets/hero-art.svg) 内含玻璃和便签动画，右上加号的随机转动由 [site.js](site.js) 调度。 |

站内链接使用章节锚点。`opus.shalr.asia` 和 `error.shalr.asia` 各有三个入口，分别在侧栏、第二页和页尾。第五页的 GitHub 指向 `github.com/yyshalr`。更换站点地址时同步修改对应入口，外链沿用 `target="_blank" rel="noopener"`，让读者回到原标签时能接着浏览。

首屏通过 `<picture>` 响应系统的「减少动态效果」偏好。常规模式使用 `hero-art.svg#motion`，减少动态时使用同一 SVG 的静态图。修改动画时请同时检查这两种状态。React Bits 组件的许可随源码保留，见[许可原文](licenses/react-bits.txt)。

## 回归测试

测试需要 Node.js、Playwright 和本机 Google Chrome。如果使用本机 Codex 自带的 Playwright，先在当前终端设置模块路径。Node 已能加载 Playwright 的环境可跳过这一步。

```sh
export NODE_PATH="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules"
```

从项目根目录运行两项测试。脚本会自行打开本地 HTML，无需先启动预览服务。

```sh
cd web_code
node tests/navigation.cjs
node tests/hero-motion.cjs
```

[导航测试](tests/navigation.cjs)覆盖往返滚动、顶栏地名与注释、侧栏开合、键盘焦点、外链新标签和返回首页。[首屏测试](tests/hero-motion.cjs)检查实际嵌入的插画能随系统偏好切换动静状态，并检查加号两次转动之间有停顿。

本轮交付范围、测试记录和待验收项见根目录的[当前进度](../当前进度.md)。
