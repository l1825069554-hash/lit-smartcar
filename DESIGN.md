# DESIGN.md — 流派一 V4：静谧仪器 · 标本优先（Stringers Craft-Floor Edition）

> **"The floor guards craft; DESIGN.md owns taste."**
> 锁定 **流派一（硬件仪器 / F1 遥测面板：深炭黑 + 信号橙 `#ff5a1f` + 示波器绿 `#34d399`）**，深度吸收 `komako-workshop/stringers`（`craft-floor.md` & `NO. 02 Onyx Chapters`）与 **Linear / Teenage Engineering / Porsche** 的工业克制美学。

---

## 1. 工艺底线（Craft-Floor Anti-Slop Rules）

1. **安静的画框，响亮的标本（Quiet Frame, Loud Specimen）**
   - **严禁全站泛滥角标**：普通卡片一律采用干净的 `1px` 哑光细框（`#23272f`）与 `12px` 精密倒角，**取消每张小卡片四角的加粗准星**（准星仅允许出现在独立硬件/光学检视舞台 `.specimen-stage` 中）。
   - **严禁卡片套卡片（No Nested Box-in-Box）**：利用明度阶梯（`--bg #0c0d0f` 画布 → `--stage #111317` 标本槽 → `--panel #15181d` 卡片面）区分区域，而非层层描边。
   - **严禁使用 Emoji 充当图标**（禁用 `⚡`、`▶`、`▤` 等廉价表情符），统一使用极简几何矢量或等宽字符。
2. **文案与标签极简（Tag & Copy Restraint）**
   - 每张卡片顶部仅保留 **单行等宽索引**（如 `NO. 01 · 电磁门场地`），严禁同时堆叠 3 个以上全大写胶囊。
   - 标题下方坚持 **「一句话讲透核心机制」**，把空间让给左侧/上方的**可交互活体标本（Live HTML/CSS/SVG Specimen）**。
3. **诚实建设者语调（Builder-Native Honesty）**
   - 杜绝虚构“满级成熟实验室”假参数；以 **洛理电信科协第 21 届已验证实绩（1 国一 · 5 国二 · 15 省奖）** 为底蕴，以 **2026 新建战队从 0 到 1 真实备赛日志** 为主线。

---

## 2. 色彩与表面阶梯（60 / 30 / 10）

| Token | 色值 | 角色 |
| :--- | :--- | :--- |
| `--bg` | `#0c0d0f` | 静谧深炭黑主画布（配 `1.6%` 极微弱工程暗格） |
| `--stage` | `#111317` | 活体标本内嵌展示槽（左图右文大卡的标本底台） |
| `--panel` / `--panel-hi` | `#15181d` / `#1b1f26` | 仪器卡片面与悬浮高亮面 |
| `--ink` / `--mute` / `--mute-soft` | `#f2f3f5` / `#9aa0a8` / `#68707a` | 钛白标题、冷灰正文、安静编号索引 |
| `--signal-orange` | `#ff5a1f` | 主行动焦点、转速指针、分章刻槽线、选中对比态 |
| `--scope-green` | `#34d399` | 严格限定：发车 GO、在线同步、「已学」完成、AI 复制成功、Diff 新增 |
| `--alert-red` | `#ef4444` | 严格限定：F1 发车红灯、Diff 删除、高压安全警示 |

---

## 3. 人机协同交互组件（Stringers-Inspired UX）

- **多帧活体标本卡（Featured Specimen Deck）**：左侧 `54%` 交互舞台支持 `01 / 03` 多图层原位点击切换（如第 22 届嘉立创黑金沉金板覆铜层 / 二维码丝印层 / 保护电路层），右侧 `46%` 极简规格与色板条。
- **选组并排对比看板（`?pick=a,b,c`）与全键盘详情弹窗（`?s=slug`）**：支持 `← →` 切换小组、`Space` 加入/移出选组对比、`Esc` 关闭，勾选后生成可分享 URL 的并排对比矩阵。
- **`Copy for AI` 一键助学指令 + `/llms.txt`**：每门培训课与工程手册均支持一键复制结构化 AI 辅导指令，根目录提供机器可读 `/llms.txt`。
