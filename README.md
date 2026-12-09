# 超级无敌暴龙战士联合假面骑士暴打奥特曼科技协会 · 官网源码

> 一套**零构建依赖、纯原生 HTML + CSS + Vanilla JS**、硬件仪器 / F1 遥测面板风格的高校智能车 / 机器人 / 硬件工程社团官网与资料中心。

---

## 1. 本地预览与测试

确保已安装 **Node.js 20+**（当前环境已装 `v24`），无需 `npm install`，直接在根目录运行：

```bash
node scripts/dev-server.mjs
```

然后在浏览器访问 `http://localhost:4173` 即可预览全站。

校验赛题与开源同步脚本配置：

```bash
node scripts/sync-watches.mjs --dry-run
```

---

## 2. 后续你需要准备与替换的真实资料清单

全站采用了**数据与页面彻底分离**的设计，你敲定正式名称或攒齐真实素材后，只需修改 `data/` 下的文件即可：

| 想修改的内容 | 对应修改的文件 | 说明 |
| :--- | :--- | :--- |
| **协会正式名称、简称、学校、统计数字、GitHub/B站链接** | `data/site-config.js` | 全站唯一主配置，改一处全站 6 个页面自动同步（顶栏用 `shortName` 防超长溢出，Hero 用 `siteName` 展示全称） |
| **实验室与车模 Logo / 实拍照片** | `assets/img/` + `data/about-data.js` | 将实拍 `.jpg`/`.webp`/`.svg` 放入 `assets/img/`，更新 `gallery` 数组路径即可自动接入灯箱大图 |
| **发展时间线、组别介绍、实验室地址** | `data/about-data.js` | 按年份和组别对象增删即可 |
| **协会新闻、历届获奖表、技术报告 PDF、B站视频** | `data/news-data.js` | 技术报告 PDF 可放入新建的 `assets/docs/` 目录并修改 `reports[].url` |
| **软/硬件双通道培训课程** | `data/training-data.js` | 注意保持每门课 `id` 唯一（浏览器按 `id` 记录本地「已学」状态） |
| **招新进度、考核标准、实验室守则 Wiki** | `data/wiki-data.js` | 支持段落、列表、参数表格与三级警示框（`info` / `warn` / `danger`） |
| **赛题规则与开源项目监控源** | `data/watches/sources.json` | 将 `url` 填为真实 CSDN 规则帖网址，或将 `repo` 填为真实 `owner/repo`（如 `seekfree/...`），运行 `node scripts/sync-watches.mjs` 即可抓取并自动生成行号 Diff |

---

## 3. 视觉设计契约

全站严格遵循 [DESIGN.md](./DESIGN.md) 中的 **60 / 30 / 10 硬件仪器 / F1 遥测面板设计规范**：
- **60% 哑光底面**：`#0c0d0f` 深炭黑画布 + `#131518` 仪器面板层
- **30% 工程结构**：`#f2f3f5` 钛白标题 + `#262a31` 1px 工程细框线 + 刻度标尺与准星角标
- **10% 信号点缀**：`#ff5a1f` 信号橙（主交互焦点）+ `#34d399` 示波器绿（仅限在线/同步/已学/Diff 新增）

---

## 4. 免费开源托管与自动同步

1. 将本目录推送到公开 GitHub 仓库（`main` 分支）。
2. 在 GitHub 仓库 `Settings -> Pages -> Build and deployment` 中将 Source 设为 **GitHub Actions**，`.github/workflows/deploy.yml` 会自动完成构建并上线 HTTPS 站点（也可直接导入 **Cloudflare Pages** 或 **Vercel**，Build Command 留空，Output Directory 填 `.`）。
3. `.github/workflows/sync-watches.yml` 默认每 6 小时自动运行一次 `scripts/sync-watches.mjs`，发现有变化时提交快照，并在同一次运行中用新提交部署 GitHub Pages。静态页面的「刷新已发布快照」按钮读取当前已部署的数据。
