/* ==========================================================================
   流派一 V4 Homepage Controller (Stringers Craft-Floor Edition):
   1. Live 3-Frame Black-Gold JLC-PCB Specimen & 3-Frame S22 Track Specimen
   2. URL-driven ?pick=a,b,c Freshman Group Comparison Board (+ localStorage Last Picks)
   3. Keyboard-First Split-Pane Modal (?s=slug: Left/Right arrows, Space, Esc)
   4. Candid 2026 Build-in-Public Pulse Journal + Copy-for-AI Handshakes
   ========================================================================== */

(function () {
  const esc = window.escapeHtml || ((s) => String(s ?? ""));
  const PICK_STORAGE_KEY = "lit_s22_last_picks";

  // 6 Authentic Season-22 Candidate Groups for Freshman Selection & Comparison
  const S22_GROUPS = [
    {
      id: "chuanzhen",
      no: "NO. 01",
      name: "穿针引线组",
      arena: "电磁门场地",
      arenaId: "em-gate",
      rankPolicy: "本科 / 专科分别排名",
      tagline: "离散发射电磁门空间定位，第 22 届最适合大一新生上手的首推新组别。",
      hwLevel: "中等（LC 谐振放大 + 双路驱动板）",
      algoFocus: "STC 电磁门差比和解算 + 转向 PD 闭环",
      bestFor: "想系统吃透模拟放大电路与单片机闭环的大一/大二同学",
      mcu: "STC32G（电磁前端） + TC264 / RT1064",
      status2026: "立项预研中 · 正在设计首版多轴电感测试小板",
      svgType: "em"
    },
    {
      id: "qujing",
      no: "NO. 02",
      name: "曲径通幽组",
      arena: "PVC 竞速赛道",
      arenaId: "pvc-track",
      rankPolicy: "本科 / 专科分别排名",
      tagline: "涵道负压风扇主动吸附过弯，挑战第 22 届平面赛道极限抓地力。",
      hwLevel: "中高（宽压大电流保护 + 无刷涵道电调接口）",
      algoFocus: "全局快门高速边线逆透视 + 负压随速调功",
      bestFor: "痴迷极限车速、气动下压力与高速图像控制的同学",
      mcu: "Infineon TC264 / TC377 或 NXP RT1064",
      status2026: "方案选型中 · 评估涵道风扇推重比与过流保护拓扑",
      svgType: "edf"
    },
    {
      id: "jinji",
      no: "NO. 03",
      name: "金鸡独立组",
      arena: "电磁门场地",
      arenaId: "em-gate",
      rankPolicy: "全国统一竞速",
      tagline: "单轮/点接触动量轮欠驱动自平衡，叠加电磁门穿过约束的控制硬骨头。",
      hwLevel: "较高（三相无刷 FOC 驱动 + 低重心碳纤结构）",
      algoFocus: "IMU 姿态融合 + 串级 LQR / 抗积分饱和",
      bestFor: "喜欢现代控制理论、姿态解算与机械结构协同的同学",
      mcu: "TC264 / RT1064 + 高响应无刷驱动芯片",
      status2026: "控制建模中 · 复用往届单车定向姿态滤波代码积淀",
      svgType: "balance"
    },
    {
      id: "liyue",
      no: "NO. 04",
      name: "鲤跃龙门组",
      arena: "电磁门立体场地",
      arenaId: "em-gate",
      rankPolicy: "本科 / 专科分别排名",
      tagline: "融合立体坡道跨障与电磁门导引，考验腾空落地瞬间的姿态收敛。",
      hwLevel: "较高（抗冲击减震底盘 + 大倍率瞬态供电）",
      algoFocus: "坡道/腾空状态机识别 + 落地快速纠偏控制",
      bestFor: "对往届轮腿/立体越障感兴趣、动手改车能力强的同学",
      mcu: "双核实时主控 + 编码器/IMU 紧耦合",
      status2026: "结构预研中 · 承接电信科协往届立体赛题机械经验",
      svgType: "jump"
    },
    {
      id: "chuhe",
      no: "NO. 05",
      name: "楚河寻宝 / 黄金矿工",
      arena: "喷涂平面迷宫场",
      arenaId: "spray-maze",
      rankPolicy: "全国统一竞速",
      tagline: "复杂喷涂地面高速识图与全局迷宫搜路，软件与边缘 AI 含量最高。",
      hwLevel: "中等（稳定稳压载板 + 视觉模组支架）",
      algoFocus: "边缘端轻量目标检测 + A* / Dijkstra 动态路径规划",
      bestFor: "擅长 C++/Python 算法、机器视觉与神经网络部署的同学",
      mcu: "高性能视觉平台 / RT1064 + 边缘推理核心",
      status2026: "算法验证中 · 承接往届走马观碑与人工智能视觉底蕴",
      svgType: "vision"
    },
    {
      id: "zhuzou",
      no: "NO. 06",
      name: "珠走玉盘 / 牵云逐光",
      arena: "光电信标场地",
      arenaId: "beacon-air",
      rankPolicy: "全国统一竞速",
      tagline: "无边界开放场地追逐随机点亮的信标灯，极致敏捷的全向/漂移切弯。",
      hwLevel: "中等（全方位红外/可见光定位阵列 + 驱动板）",
      algoFocus: "实时目标方位锁定 + 变曲率防打滑急停转向",
      bestFor: "喜欢无固定轨迹自由博弈、响应速度调校的同学",
      mcu: "TC264 / RT1064 / 龙芯跨平台选型",
      status2026: "传感器测试中 · 筹备实验室信标灯模拟测试盘",
      svgType: "beacon"
    }
  ];

  // Clean vector mini-specimens for each group card (zero emojis, pure geometric craft)
  function renderGroupMiniSvg(type) {
    if (type === "em") {
      return `<svg viewBox="0 0 240 68" width="100%" height="64" fill="none">
        <path d="M12 52 C70 52, 95 16, 155 16 L228 16" stroke="#343a46" stroke-width="10" stroke-linecap="round"/>
        <path d="M12 52 C70 52, 95 16, 155 16 L228 16" stroke="#ff5a1f" stroke-width="1.8" stroke-dasharray="5 4"/>
        <line x1="88" y1="8" x2="108" y2="48" stroke="#34d399" stroke-width="2.5"/>
        <circle cx="88" cy="8" r="3" fill="#34d399"/><circle cx="108" cy="48" r="3" fill="#34d399"/>
        <line x1="176" y1="4" x2="176" y2="30" stroke="#34d399" stroke-width="2.5"/>
        <text x="116" y="58" fill="#666d77" font-family="monospace" font-size="9">20kHz EM-GATE</text>
      </svg>`;
    }
    if (type === "edf") {
      return `<svg viewBox="0 0 240 68" width="100%" height="64" fill="none">
        <path d="M18 56 Q120 -12 222 56" stroke="#343a46" stroke-width="12" stroke-linecap="round"/>
        <path d="M18 56 Q120 -12 222 56" stroke="#ff5a1f" stroke-width="2"/>
        <circle cx="120" cy="23" r="14" stroke="#34d399" stroke-width="1.5" stroke-dasharray="3 3"/>
        <rect x="111" y="18" width="18" height="10" rx="2" fill="#f3f4f6"/>
        <text x="82" y="60" fill="#666d77" font-family="monospace" font-size="9">EDF +DOWNFORCE</text>
      </svg>`;
    }
    if (type === "balance") {
      return `<svg viewBox="0 0 240 68" width="100%" height="64" fill="none">
        <line x1="40" y1="58" x2="200" y2="58" stroke="#343a46" stroke-width="1.5"/>
        <circle cx="120" cy="48" r="9" stroke="#f3f4f6" stroke-width="2"/>
        <line x1="120" y1="48" x2="120" y2="14" stroke="#ff5a1f" stroke-width="2.5"/>
        <circle cx="120" cy="24" r="11" stroke="#34d399" stroke-width="1.6" stroke-dasharray="4 3"/>
        <path d="M92 16 A32 32 0 0 1 148 16" stroke="#666d77" stroke-width="1.2"/>
      </svg>`;
    }
    if (type === "jump") {
      return `<svg viewBox="0 0 240 68" width="100%" height="64" fill="none">
        <path d="M16 54 L76 54 L104 34 L104 54 L224 54" stroke="#343a46" stroke-width="2"/>
        <path d="M72 48 Q126 4 176 48" stroke="#ff5a1f" stroke-width="2" stroke-dasharray="4 4"/>
        <rect x="116" y="16" width="18" height="10" rx="2" transform="rotate(12 116 16)" fill="#f3f4f6"/>
        <line x1="186" y1="24" x2="186" y2="54" stroke="#34d399" stroke-width="2.2"/>
      </svg>`;
    }
    if (type === "vision") {
      return `<svg viewBox="0 0 240 68" width="100%" height="64" fill="none">
        <g stroke="#23272f" stroke-width="1"><rect x="44" y="8" width="152" height="50"/></g>
        <path d="M52 50 L96 50 L96 22 L148 22 L148 38 L188 38" stroke="#ff5a1f" stroke-width="2"/>
        <rect x="138" y="13" width="20" height="18" stroke="#34d399" stroke-width="1.6"/>
        <circle cx="52" cy="50" r="3.5" fill="#f3f4f6"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 240 68" width="100%" height="64" fill="none">
      <circle cx="64" cy="44" r="5" fill="#23272f"/><circle cx="176" cy="20" r="6" fill="#34d399"/>
      <circle cx="176" cy="20" r="13" stroke="#34d399" stroke-opacity="0.4"/>
      <path d="M64 44 Q112 46 170 22" stroke="#ff5a1f" stroke-width="2"/>
      <circle cx="138" cy="50" r="5" fill="#23272f"/>
    </svg>`;
  }

  // Live Interactive Black-Gold ENIG JLC-PCB Specimen (3 switchable layers)
  function renderPcbSpecimenSvg(layerIdx) {
    const hiCopper = layerIdx === 0;
    const hiQr = layerIdx === 1;
    const hiPower = layerIdx === 2;

    return `
      <svg viewBox="0 0 460 250" width="100%" height="100%" fill="none" aria-label="第22届嘉立创黑金沉金板活体标本">
        <!-- Matte Black Solder-Mask Board Outline -->
        <rect x="16" y="14" width="428" height="222" rx="14" fill="#101215" stroke="#2d323c" stroke-width="2"/>
        <!-- 4 Gold ENIG Mounting Holes -->
        <circle cx="38" cy="36" r="8" fill="#0a0c0f" stroke="#d4a84f" stroke-width="3.5"/>
        <circle cx="422" cy="36" r="8" fill="#0a0c0f" stroke="#d4a84f" stroke-width="3.5"/>
        <circle cx="38" cy="214" r="8" fill="#0a0c0f" stroke="#d4a84f" stroke-width="3.5"/>
        <circle cx="422" cy="214" r="8" fill="#0a0c0f" stroke="#d4a84f" stroke-width="3.5"/>

        <!-- MCU Center Footprint -->
        <rect x="178" y="84" width="96" height="96" rx="4" fill="#171a20" stroke="${hiCopper ? "#444b57" : "#343a46"}" stroke-width="1.5"/>
        <text x="226" y="130" text-anchor="middle" fill="#cfd4dc" font-family="monospace" font-size="11" font-weight="700">MAIN MCU</text>
        <text x="226" y="146" text-anchor="middle" fill="#666d77" font-family="monospace" font-size="9">4-LAYER ENIG</text>

        <!-- Layer 01: Mandatory S22 Top-Copper Etched Nameplate -->
        <g opacity="${hiCopper ? "1" : "0.42"}">
          <rect x="64" y="26" width="246" height="38" rx="4" fill="rgba(212,168,79,0.08)" stroke="${hiCopper ? "#ff5a1f" : "#d4a84f"}" stroke-width="${hiCopper ? "2" : "1"}"/>
          <text x="76" y="43" fill="#e5be6b" font-family="sans-serif" font-size="11.5" font-weight="700">洛阳理工学院 · 电信科协战队</text>
          <text x="76" y="57" fill="#d4a84f" font-family="monospace" font-size="9.5">TOP COPPER // DATE: 2026-12 · JLC-S22</text>
        </g>

        <!-- Layer 02: Mandatory S22 Silkscreen Fabrication QR Matrix -->
        <g opacity="${hiQr ? "1" : "0.42"}">
          <rect x="336" y="26" width="66" height="66" rx="4" fill="#f3f4f6" stroke="${hiQr ? "#ff5a1f" : "none"}" stroke-width="2.5"/>
          <rect x="342" y="32" width="16" height="16" fill="#0c0d0f"/>
          <rect x="345" y="35" width="10" height="10" fill="#f3f4f6"/>
          <rect x="347" y="37" width="6" height="6" fill="#0c0d0f"/>
          <rect x="380" y="32" width="16" height="16" fill="#0c0d0f"/>
          <rect x="383" y="35" width="10" height="10" fill="#f3f4f6"/>
          <rect x="385" y="37" width="6" height="6" fill="#0c0d0f"/>
          <rect x="342" y="70" width="16" height="16" fill="#0c0d0f"/>
          <rect x="345" y="73" width="10" height="10" fill="#f3f4f6"/>
          <rect x="347" y="75" width="6" height="6" fill="#0c0d0f"/>
          <rect x="363" y="36" width="5" height="5" fill="#0c0d0f"/>
          <rect x="368" y="46" width="6" height="6" fill="#0c0d0f"/>
          <rect x="362" y="58" width="10" height="5" fill="#0c0d0f"/>
          <rect x="378" y="56" width="6" height="12" fill="#0c0d0f"/>
          <rect x="366" y="72" width="6" height="6" fill="#0c0d0f"/>
          <rect x="386" y="74" width="10" height="10" fill="#0c0d0f"/>
          <text x="369" y="106" text-anchor="middle" fill="${hiQr ? "#ff7644" : "#949ba4"}" font-family="monospace" font-size="8.5">SILK QR LINK</text>
        </g>

        <!-- Layer 03: Unlimited-Voltage LiPo Input + UVLO/OCP Protection Stage -->
        <g opacity="${hiPower ? "1" : "0.42"}">
          <rect x="56" y="96" width="96" height="102" rx="5" fill="rgba(52,211,153,0.06)" stroke="${hiPower ? "#34d399" : "#2d323c"}" stroke-width="${hiPower ? "2" : "1"}"/>
          <rect x="66" y="108" width="34" height="24" rx="3" fill="#d4a84f"/>
          <text x="83" y="124" text-anchor="middle" fill="#0c0d0f" font-family="monospace" font-size="9" font-weight="700">XT60</text>
          <text x="66" y="152" fill="#34d399" font-family="monospace" font-size="9.5" font-weight="700">3S-6S PROTECT</text>
          <text x="66" y="167" fill="#949ba4" font-family="monospace" font-size="8.5">PMOS + OCP + UVLO</text>
          <circle cx="72" cy="184" r="3.5" fill="#34d399"/>
          <text x="81" y="187" fill="#cfd4dc" font-family="monospace" font-size="8">SAFE GATE</text>
        </g>

        <!-- Gold Test Points & Traces -->
        <g stroke="#d4a84f" stroke-width="1.3" opacity="0.65">
          <path d="M152 146 H178 M274 134 H324 V168 H392"/>
        </g>
        <circle cx="348" cy="196" r="5" stroke="#d4a84f" stroke-width="2"/>
        <circle cx="368" cy="196" r="5" stroke="#d4a84f" stroke-width="2"/>
        <circle cx="388" cy="196" r="5" stroke="#d4a84f" stroke-width="2"/>
        <text x="368" y="213" text-anchor="middle" fill="#666d77" font-family="monospace" font-size="8">3V3  5V  GND</text>
      </svg>
    `;
  }

  // Live Interactive Training & S22 Physics Specimen (3 switchable frames)
  function renderWorkflowSpecimenSvg(frameIdx) {
    if (frameIdx === 0) {
      return `
        <svg viewBox="0 0 460 250" width="100%" height="100%" fill="none">
          <path d="M40 190 C120 190, 150 64, 250 64 L420 64" stroke="#1f232b" stroke-width="34" stroke-linecap="round"/>
          <path d="M40 190 C120 190, 150 64, 250 64 L420 64" stroke="#ff5a1f" stroke-width="2" stroke-dasharray="8 6"/>
          <line x1="168" y1="34" x2="206" y2="126" stroke="#34d399" stroke-width="3.5"/>
          <circle cx="168" cy="34" r="5" fill="#34d399"/><circle cx="206" cy="126" r="5" fill="#34d399"/>
          <line x1="330" y1="26" x2="330" y2="102" stroke="#34d399" stroke-width="3.5"/>
          <circle cx="330" cy="26" r="5" fill="#34d399"/><circle cx="330" cy="102" r="5" fill="#34d399"/>
          <rect x="114" y="138" width="24" height="14" rx="3" transform="rotate(-42 114 138)" fill="#f3f4f6" stroke="#ff5a1f" stroke-width="1.5"/>
          <text x="36" y="38" fill="#34d399" font-family="monospace" font-size="11">FRAME 01 // 第22届离散电磁门空间磁场导引</text>
          <text x="36" y="56" fill="#666d77" font-family="monospace" font-size="10">STC 独立前端采样 -> 串口输出靶心偏差 -> 主控闭环</text>
        </svg>
      `;
    }
    if (frameIdx === 1) {
      return `
        <svg viewBox="0 0 460 250" width="100%" height="100%" fill="none">
          <path d="M56 206 Q230 -24 404 206" stroke="#1f232b" stroke-width="36" stroke-linecap="round"/>
          <path d="M56 206 Q230 -24 404 206" stroke="#ff5a1f" stroke-width="2.2"/>
          <circle cx="230" cy="92" r="30" stroke="#34d399" stroke-width="1.8" stroke-dasharray="5 4"/>
          <circle cx="230" cy="92" r="18" fill="rgba(52,211,153,0.12)" stroke="#34d399" stroke-width="1.5"/>
          <rect x="218" y="85" width="24" height="14" rx="3" fill="#f3f4f6"/>
          <text x="36" y="38" fill="#ff7644" font-family="monospace" font-size="11">FRAME 02 // 涵道式负压风扇主动吸附（22届解禁）</text>
          <text x="36" y="228" fill="#666d77" font-family="monospace" font-size="10">可在「细分小组实验舱」实时开关负压对比弯道极限抓地力</text>
        </svg>
      `;
    }
    return `
      <svg viewBox="0 0 460 250" width="100%" height="100%" fill="none">
        <line x1="56" y1="128" x2="404" y2="128" stroke="#2d323c" stroke-width="2"/>
        ${[
          [70, "01 焊稳压板"],
          [150, "02 外设驱动"],
          [230, "03 双环 PID"],
          [310, "04 电磁/视觉"],
          [390, "05 赛场完赛"]
        ]
          .map(
            ([x, label], i) => `
          <circle cx="${x}" cy="128" r="16" fill="${i < 3 ? "rgba(52,211,153,0.15)" : "#15181d"}" stroke="${i < 3 ? "#34d399" : "#ff5a1f"}" stroke-width="2"/>
          <text x="${x}" y="132" text-anchor="middle" fill="#f3f4f6" font-family="monospace" font-size="10" font-weight="700">0${i + 1}</text>
          <text x="${x}" y="166" text-anchor="middle" fill="#cfd4dc" font-family="sans-serif" font-size="10.5">${label.slice(3)}</text>
        `
          )
          .join("")}
        <text x="36" y="42" fill="#f3f4f6" font-family="monospace" font-size="11">FRAME 03 // 24 节双通道闯关课 + Copy for AI 助学</text>
        <text x="36" y="60" fill="#666d77" font-family="monospace" font-size="10">浏览器本地自动记忆已完成进度，每课配 AI 辅导提示词</text>
      </svg>
    `;
  }

  function initHome() {
    const cfg = window.SITE_CONFIG || {};
    document.title = `${cfg.shortName || "洛理电信科协"} · 智能汽车科创战队`;

    const eyeEl = document.getElementById("hero-eyebrow");
    const aliasEl = document.getElementById("hero-full-alias");
    const introEl = document.getElementById("hero-intro");

    if (eyeEl) {
      eyeEl.innerHTML = `<b>${esc(cfg.school || "洛阳理工学院 · 电子信息学院")}</b> · ${esc(cfg.foundedYear || 2026)} 新建战队`;
    }
    if (aliasEl) aliasEl.textContent = cfg.siteName || "";
    if (introEl) introEl.textContent = cfg.heroIntro || "";

    // Benchmark Strip
    const statsMount = document.getElementById("hero-stats");
    if (statsMount && Array.isArray(cfg.stats)) {
      statsMount.innerHTML = cfg.stats
        .map(
          (st) => `
          <div class="h-stat">
            <code>${esc(st.code)}</code>
            <b><span data-count-to="${Number(st.value) || 0}">${esc(st.value)}</span><small>${esc(st.suffix)}</small></b>
            <span>${esc(st.label)}</span>
          </div>
        `
        )
        .join("");
    }

    // ==================== 01 FEATURED LIVE SPECIMEN DECKS ====================
    const decksMount = document.getElementById("specimen-decks-mount");
    let pcbLayer = 0;
    let wfFrame = 0;

    const pcbFrames = [
      { code: "01 / 03", name: "正面覆铜铭牌", note: "第 22 届强规：正面覆铜层须蚀刻学校、队名与制作日期" },
      { code: "02 / 03", name: "丝网二维码", note: "第 22 届强规：丝印层须印有指向工程制作文件的链接二维码" },
      { code: "03 / 03", name: "宽压保护级", note: "电池电压限制取消后，自备防反接、过流与欠压保护电路" }
    ];

    const wfFrames = [
      { code: "01 / 03", name: "电磁门导引", note: "穿针引线 / 金鸡独立 / 鲤跃龙门 / 曲径通幽核心新机制" },
      { code: "02 / 03", name: "涵道负压解禁", note: "允许使用涵道负压与跨平台无刷驱动芯片，弯道抓地力跃升" },
      { code: "03 / 03", name: "五阶闯关链", note: "24 门软硬件基础课，支持本地打卡与一键复制 AI 辅导指令" }
    ];

    function renderDecks() {
      if (!decksMount) return;
      decksMount.innerHTML = `
        <!-- DECK 01: JLC-PCB Specimen -->
        <article class="specimen-deck">
          <div class="specimen-stage">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
              <span class="no-idx">${esc(pcbFrames[pcbLayer].code)} · ${esc(pcbFrames[pcbLayer].name)}</span>
              <span class="spec-tag">JLC-PCB S22</span>
            </div>
            <div class="specimen-viewport">${renderPcbSpecimenSvg(pcbLayer)}</div>
            <div class="mono" style="font-size:11.5px;color:var(--mute);margin-top:12px;">${esc(pcbFrames[pcbLayer].note)}</div>
          </div>

          <div class="specimen-meta">
            <div>
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <span class="no-idx">NO. 01</span>
                <span class="spec-tag spec-tag--orange">检录必查</span>
              </div>
              <h3 style="margin:10px 0 6px;font-size:22px;font-weight:800;letter-spacing:-0.02em;">第 22 届嘉立创黑金载板标本</h3>
              <p class="specimen-tagline">一块板看清今年打样检录的三条硬门槛：正面覆铜身份铭牌、丝网工程链接二维码与宽压过流保护。</p>

              <div class="thumb-switcher" role="tablist" aria-label="PCB 图层切换">
                ${pcbFrames
                  .map(
                    (f, i) => `
                  <button type="button" class="thumb-btn${i === pcbLayer ? " is-active" : ""}" data-pcb-frame="${i}">
                    <code>${esc(f.code)}</code>
                    <span>${esc(f.name)}</span>
                  </button>
                `
                  )
                  .join("")}
              </div>
            </div>

            <div style="display:grid;gap:14px;">
              <div class="swatch-bar" title="板材视觉色阶：黑油阻焊 / 沉金焊盘 / 丝印白 / 信号橙 / 安全绿">
                <span class="swatch-seg" style="width:38%;background:#101215;"></span>
                <span class="swatch-seg" style="width:22%;background:#d4a84f;"></span>
                <span class="swatch-seg" style="width:16%;background:#f3f4f6;"></span>
                <span class="swatch-seg" style="width:14%;background:#ff5a1f;"></span>
                <span class="swatch-seg" style="width:10%;background:#34d399;"></span>
              </div>
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                <button type="button" class="copy-ai-btn" id="copy-pcb-ai">Copy for AI · 复制投板自检指令</button>
                <a class="section-link" href="wiki/page.html?doc=pcb-checklist">阅读 18 条军规 →</a>
              </div>
            </div>
          </div>
        </article>

        <!-- DECK 02: Physics & Training Specimen -->
        <article class="specimen-deck">
          <div class="specimen-stage">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
              <span class="no-idx">${esc(wfFrames[wfFrame].code)} · ${esc(wfFrames[wfFrame].name)}</span>
              <span class="spec-tag spec-tag--green">INTERACTIVE</span>
            </div>
            <div class="specimen-viewport">${renderWorkflowSpecimenSvg(wfFrame)}</div>
            <div class="mono" style="font-size:11.5px;color:var(--mute);margin-top:12px;">${esc(wfFrames[wfFrame].note)}</div>
          </div>

          <div class="specimen-meta">
            <div>
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <span class="no-idx">NO. 02</span>
                <span class="spec-tag">零基础友好</span>
              </div>
              <h3 style="margin:10px 0 6px;font-size:22px;font-weight:800;letter-spacing:-0.02em;">新机制演进与五阶造车路线</h3>
              <p class="specimen-tagline">首页保持静谧克制，完整的 60FPS 闭环 PID 与涵道负压调参沙盘安放在细分小组实验舱内按需唤醒。</p>

              <div class="thumb-switcher" role="tablist" aria-label="造车机制切换">
                ${wfFrames
                  .map(
                    (f, i) => `
                  <button type="button" class="thumb-btn${i === wfFrame ? " is-active" : ""}" data-wf-frame="${i}">
                    <code>${esc(f.code)}</code>
                    <span>${esc(f.name)}</span>
                  </button>
                `
                  )
                  .join("")}
              </div>
            </div>

            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <a class="btn btn--sm btn--primary" href="about.html#group-lab">打开细分小组 60FPS 仿真舱 →</a>
              <a class="section-link" href="training.html">进入 24 课实训闯关 →</a>
            </div>
          </div>
        </article>
      `;

      decksMount.querySelectorAll("[data-pcb-frame]").forEach((b) => {
        b.addEventListener("click", () => {
          pcbLayer = Number(b.getAttribute("data-pcb-frame"));
          renderDecks();
        });
      });

      decksMount.querySelectorAll("[data-wf-frame]").forEach((b) => {
        b.addEventListener("click", () => {
          wfFrame = Number(b.getAttribute("data-wf-frame"));
          renderDecks();
        });
      });

      document.getElementById("copy-pcb-ai")?.addEventListener("click", function () {
        const prompt =
          "我正在参加第22届全国大学生智能汽车竞赛（洛阳理工学院电子信息学院战队），准备在嘉立创大赛专区下单打样四层主控/驱动板。请按第22届规则（1.正面覆铜层须标学校名、队名、日期；2.丝网层须印制作文件链接二维码；3.取消电池电压限制但须自备充放电/过流防反接保护）帮我逐项核对原理图与Layout投板清单，指出最容易导致检录不过或上电炸管的隐患。";
        window.copyForAI?.(prompt, this);
      });
    }

    renderDecks();

    // ==================== 02 ?pick= FRESHMAN GROUP PICKER & ?s= MODAL ====================
    const urlParams = new URLSearchParams(window.location.search);
    const initialPickParam = urlParams.get("pick");
    let pickedIds = initialPickParam
      ? initialPickParam.split(",").filter((id) => S22_GROUPS.some((g) => g.id === id))
      : [];

    function saveLastPicks(ids) {
      try {
        if (ids.length) localStorage.setItem(PICK_STORAGE_KEY, JSON.stringify(ids));
      } catch {}
    }

    function loadLastPicks() {
      try {
        const raw = localStorage.getItem(PICK_STORAGE_KEY);
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr.filter((id) => S22_GROUPS.some((g) => g.id === id)) : [];
      } catch {
        return [];
      }
    }

    function syncPickUrl() {
      const next = new URL(window.location.href);
      if (pickedIds.length) {
        next.searchParams.set("pick", pickedIds.join(","));
        saveLastPicks(pickedIds);
      } else {
        next.searchParams.delete("pick");
      }
      window.history.replaceState({}, "", next);
    }

    function togglePick(id) {
      if (pickedIds.includes(id)) {
        pickedIds = pickedIds.filter((x) => x !== id);
      } else {
        if (pickedIds.length >= 4) pickedIds.shift();
        pickedIds.push(id);
      }
      syncPickUrl();
      renderGroupCatalogAndBoard();
    }

    const pickStatusArea = document.getElementById("pick-status-area");
    const compareMount = document.getElementById("compare-board-mount");
    const catalogMount = document.getElementById("group-catalog-grid");

    function renderGroupCatalogAndBoard() {
      const lastPicks = loadLastPicks();

      if (pickStatusArea) {
        if (pickedIds.length > 0) {
          pickStatusArea.innerHTML = `
            <span class="spec-tag spec-tag--orange">已选对比 ${pickedIds.length} 组</span>
            <button type="button" class="copy-ai-btn" id="share-pick-url-btn">复制对比看板链接</button>
            <button type="button" class="copy-ai-btn" id="ask-ai-pick-btn">Copy for AI · 让 AI 帮我选组</button>
            <button type="button" class="filter-pill" id="clear-picks-btn">清空</button>
          `;
        } else {
          const restoreBtn =
            lastPicks.length >= 2
              ? `<button type="button" class="filter-pill" id="restore-last-picks"><span class="led-dot" style="display:inline-block;margin-right:6px;"></span>恢复上次对比 (${lastPicks.length})</button>`
              : "";
          pickStatusArea.innerHTML = `
            <span class="no-idx">点击卡片右上角「+ 对比」勾选 2–4 个赛题组生成并排选组建议</span>
            ${restoreBtn}
          `;
        }

        document.getElementById("clear-picks-btn")?.addEventListener("click", () => {
          pickedIds = [];
          syncPickUrl();
          renderGroupCatalogAndBoard();
        });

        document.getElementById("restore-last-picks")?.addEventListener("click", () => {
          pickedIds = lastPicks.slice(0, 4);
          syncPickUrl();
          renderGroupCatalogAndBoard();
        });

        document.getElementById("share-pick-url-btn")?.addEventListener("click", function () {
          window.copyForAI?.(window.location.href, this, "已复制并排选组对比链接，可直接发给队友或室友");
        });

        document.getElementById("ask-ai-pick-btn")?.addEventListener("click", function () {
          const names = pickedIds.map((id) => S22_GROUPS.find((g) => g.id === id)?.name).filter(Boolean);
          const prompt = `我是洛阳理工学院电子信息学院的新队员，正在纠结第22届全国大学生智能汽车竞赛选组，我目前筛选出的候选组别是：【${names.join(" vs ")}】。请结合我的专业背景、C语言与电路焊接基础，对比这几个组别的硬件成本风险、算法难点、本专分排获奖概率，给我一份客观的选组与分工建议。`;
          window.copyForAI?.(prompt, this);
        });
      }

      // Side-by-side ?pick= board
      if (compareMount) {
        if (pickedIds.length === 0) {
          compareMount.innerHTML = "";
        } else {
          const pickedGroups = pickedIds.map((id) => S22_GROUPS.find((g) => g.id === id)).filter(Boolean);
          const splitCount = pickedGroups.filter((g) => g.rankPolicy.includes("分别排名")).length;
          const biasHint =
            splitCount >= 2
              ? "你倾向于「本/专科独立排名」的新规则赛道 —— 竞争赛道更纯粹，非常适合新组建战队冲奖。"
              : "你同时关注了高频控制与视觉决策赛道 —— 建议队内按「1 硬件 + 2 软件算法」互补搭档。";

          compareMount.innerHTML = `
            <div class="compare-board">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
                <div>
                  <span class="no-idx" style="color:var(--signal-orange);">SHORTLIST BOARD // 并排选组对比 (${pickedGroups.length})</span>
                  <div style="font-size:14px;color:var(--ink-dim);margin-top:4px;">${esc(biasHint)}</div>
                </div>
              </div>
              <div class="compare-grid">
                ${pickedGroups
                  .map(
                    (g) => `
                  <div class="compare-col">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                      <strong style="font-size:16px;color:var(--ink);">${esc(g.name)}</strong>
                      <button type="button" class="pick-check-btn is-picked" data-unpick="${esc(g.id)}">已选 ✓</button>
                    </div>
                    <div class="compare-kv"><small>ARENA // 共用场地</small>${esc(g.arena)}</div>
                    <div class="compare-kv"><small>RANKING // 排名规则</small><span style="color:${g.rankPolicy.includes("分别") ? "var(--scope-green)" : "var(--ink-dim)"};">${esc(g.rankPolicy)}</span></div>
                    <div class="compare-kv"><small>HARDWARE // 硬件门槛</small>${esc(g.hwLevel)}</div>
                    <div class="compare-kv"><small>ALGORITHM // 算法核心</small>${esc(g.algoFocus)}</div>
                    <div class="compare-kv"><small>FIT FOR // 适合队员</small>${esc(g.bestFor)}</div>
                    <a class="card-arrow" style="margin-top:4px;" href="about.html?arena=${encodeURIComponent(g.arenaId)}#group-lab">进入本组 60FPS 仿真 →</a>
                  </div>
                `
                  )
                  .join("")}
              </div>
            </div>
          `;

          compareMount.querySelectorAll("[data-unpick]").forEach((btn) => {
            btn.addEventListener("click", () => togglePick(btn.getAttribute("data-unpick")));
          });
        }
      }

      // 6 Group Cards
      if (catalogMount) {
        catalogMount.innerHTML = S22_GROUPS.map((g) => {
          const isPicked = pickedIds.includes(g.id);
          return `
            <article class="group-spec-card${isPicked ? " is-picked" : ""}">
              <div class="group-mini-stage" data-open-modal="${esc(g.id)}" title="点击打开详情（支持键盘 ← → 切换）">
                <div style="display:flex;align-items:center;justify-content:space-between;">
                  <span class="no-idx">${esc(g.no)} · ${esc(g.arena)}</span>
                  <span class="no-idx">${g.rankPolicy.includes("分别") ? "本/专分排" : "统排"}</span>
                </div>
                ${renderGroupMiniSvg(g.svgType)}
              </div>

              <div class="group-card-body">
                <div>
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
                    <h3 class="card-title" style="margin:0;cursor:pointer;" data-open-modal="${esc(g.id)}">${esc(g.name)}</h3>
                    <button type="button" class="pick-check-btn${isPicked ? " is-picked" : ""}" data-pick-id="${esc(g.id)}">
                      ${isPicked ? "已对比 ✓" : "+ 对比"}
                    </button>
                  </div>
                  <p class="card-desc">${esc(g.tagline)}</p>
                </div>

                <div style="display:flex;align-items:center;justify-content:space-between;padding-top:10px;border-top:1px solid var(--border);">
                  <span class="no-idx">${esc(g.status2026.split(" · ")[0])}</span>
                  <button type="button" class="copy-ai-btn" style="padding:3px 10px;" data-open-modal="${esc(g.id)}">规格速览 →</button>
                </div>
              </div>
            </article>
          `;
        }).join("");

        catalogMount.querySelectorAll("[data-pick-id]").forEach((btn) => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            togglePick(btn.getAttribute("data-pick-id"));
          });
        });

        catalogMount.querySelectorAll("[data-open-modal]").forEach((el) => {
          el.addEventListener("click", () => openGroupModal(el.getAttribute("data-open-modal")));
        });
      }
    }

    document.getElementById("demo-pick-btn")?.addEventListener("click", () => {
      pickedIds = ["chuanzhen", "qujing", "chuhe"];
      syncPickUrl();
      renderGroupCatalogAndBoard();
    });

    // Keyboard-First Split-Pane Modal (?s=slug)
    const modalBackdrop = document.getElementById("group-modal");
    const modalStage = document.getElementById("modal-stage");
    const modalInfo = document.getElementById("modal-info");
    let modalGroupId = urlParams.get("s") || null;

    function renderModalContent() {
      const g = S22_GROUPS.find((x) => x.id === modalGroupId);
      if (!g || !modalStage || !modalInfo) return;
      const isPicked = pickedIds.includes(g.id);

      modalStage.innerHTML = `
        <div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
            <span class="no-idx">${esc(g.no)} / 06 · ${esc(g.arena)}</span>
            <span class="spec-tag ${g.rankPolicy.includes("分别") ? "spec-tag--green" : ""}">${esc(g.rankPolicy)}</span>
          </div>
          <div class="specimen-viewport" style="min-height:190px;">${renderGroupMiniSvg(g.svgType)}</div>
        </div>
        <div style="display:grid;gap:8px;">
          <div class="no-idx">2026 新队当前真实进度</div>
          <div style="font-size:13px;color:var(--ink-dim);padding:10px 12px;border-radius:8px;background:var(--panel);border:1px solid var(--border);">${esc(g.status2026)}</div>
          <a class="btn btn--sm btn--primary" href="about.html?arena=${encodeURIComponent(g.arenaId)}#group-lab">在实验舱打开本组 60FPS 物理仿真 →</a>
        </div>
      `;

      modalInfo.innerHTML = `
        <div style="display:grid;gap:14px;">
          <div>
            <h2 style="margin:0 0 6px;font-size:24px;font-weight:800;">${esc(g.name)}</h2>
            <p class="card-desc">${esc(g.tagline)}</p>
          </div>
          <div class="compare-kv"><small>RECOMMENDED MCU // 芯片平台</small>${esc(g.mcu)}</div>
          <div class="compare-kv"><small>HARDWARE // 硬件工作量</small>${esc(g.hwLevel)}</div>
          <div class="compare-kv"><small>ALGORITHM // 算法重心</small>${esc(g.algoFocus)}</div>
          <div class="compare-kv"><small>BEST FOR // 适合谁报</small>${esc(g.bestFor)}</div>
        </div>

        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding-top:14px;border-top:1px solid var(--border);">
          <button type="button" class="pick-check-btn${isPicked ? " is-picked" : ""}" id="modal-pick-toggle">
            ${isPicked ? "已在对比看板 ✓ (Space)" : "+ 加入选组对比 (Space)"}
          </button>
          <button type="button" class="copy-ai-btn" id="modal-copy-ai">Copy for AI · 复制本组学习规划指令</button>
        </div>
      `;

      document.getElementById("modal-pick-toggle")?.addEventListener("click", () => {
        togglePick(g.id);
        renderModalContent();
      });

      document.getElementById("modal-copy-ai")?.addEventListener("click", function () {
        const prompt = `我准备报名第22届全国大学生智能汽车竞赛的【${g.name}】（${g.arena}，${g.rankPolicy}），推荐硬件架构为 ${g.mcu}，核心难点是 ${g.algoFocus}。请为我制定一份从零基础开始的 6 周硬件与嵌入式代码备赛学习清单。`;
        window.copyForAI?.(prompt, this);
      });
    }

    function openGroupModal(id) {
      if (!S22_GROUPS.some((g) => g.id === id)) return;
      modalGroupId = id;
      const next = new URL(window.location.href);
      next.searchParams.set("s", id);
      window.history.replaceState({}, "", next);
      renderModalContent();
      modalBackdrop?.classList.add("is-open");
    }

    function closeGroupModal() {
      modalGroupId = null;
      const next = new URL(window.location.href);
      next.searchParams.delete("s");
      window.history.replaceState({}, "", next);
      modalBackdrop?.classList.remove("is-open");
    }

    document.getElementById("modal-close-btn")?.addEventListener("click", closeGroupModal);
    modalBackdrop?.addEventListener("click", (e) => {
      if (e.target === modalBackdrop) closeGroupModal();
    });

    document.addEventListener("keydown", (e) => {
      if (!modalBackdrop?.classList.contains("is-open") || !modalGroupId) return;
      const idx = S22_GROUPS.findIndex((g) => g.id === modalGroupId);
      if (e.key === "Escape") {
        closeGroupModal();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        openGroupModal(S22_GROUPS[(idx + 1) % S22_GROUPS.length].id);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        openGroupModal(S22_GROUPS[(idx - 1 + S22_GROUPS.length) % S22_GROUPS.length].id);
      } else if (e.key === " ") {
        e.preventDefault();
        togglePick(modalGroupId);
        renderModalContent();
      }
    });

    renderGroupCatalogAndBoard();
    if (modalGroupId && S22_GROUPS.some((g) => g.id === modalGroupId)) {
      openGroupModal(modalGroupId);
    }

    // ==================== 03 VERIFIED S21 PODIUM ====================
    const banner = cfg.seasonBanner || {};
    const sTitle = document.getElementById("season-title");
    const sNote = document.getElementById("season-note");
    if (sTitle && banner.seasonTitle) sTitle.textContent = banner.seasonTitle;
    if (sNote && banner.seasonNote) sNote.textContent = banner.seasonNote;

    const podiumMount = document.getElementById("home-podium");
    const m = banner.metrics || [];
    if (podiumMount && m.length >= 3) {
      const steps = [
        { cls: "podium-step--p2", pos: "P2", data: m[1], tagCls: "spec-tag--green" },
        { cls: "podium-step--p1", pos: "P1", data: m[0], tagCls: "spec-tag--orange" },
        { cls: "podium-step--p3", pos: "P3", data: m[2], tagCls: "" }
      ];
      podiumMount.innerHTML = steps
        .map(
          (s) => `
          <div class="podium-step ${s.cls} reveal">
            <div class="reticle-card podium-card">
              <div class="card-index">
                <span>${esc(s.data.code)}</span>
                <span class="spec-tag ${s.tagCls}">${s.pos}</span>
              </div>
              <div class="podium-num">${esc(s.data.value)}<small>${esc(s.data.unit)}</small></div>
              <h3 class="card-title" style="font-size:16px;">${esc(s.data.title)}</h3>
              <p class="card-desc">${esc(s.data.desc)}</p>
            </div>
            <div class="podium-block" aria-hidden="true">${s.pos}</div>
          </div>
        `
        )
        .join("");
    }

    // ==================== 04 HONEST 2026 BUILD-IN-PUBLIC JOURNAL ====================
    const journalMount = document.getElementById("build-journal-mount");
    const buildLogs = [
      {
        date: "2026-12-09",
        delta: "S22 立项",
        title: "完成第 22 届五大场地新规则拆解与选组对比系统上线",
        note: "实况：电磁门前端与宽压保护板正在原理图评审阶段，首版测试 PCB 待投嘉立创专区",
        href: "contest-watch.html?id=rule-general"
      },
      {
        date: "2026-11-22",
        delta: "0 → 1 建队",
        title: "洛阳理工学院电子信息学院 2026 新智能车战队正式集结",
        note: "实况：双通道 24 节基础实训课已开放；正式队名、开源 GitHub 仓与往届 PDF 报告正在统一筹备收集中",
        href: "training.html"
      },
      {
        date: "2026-08-28",
        delta: "×21 奖项",
        title: "电信科协第 21 届智能车竞赛实绩归档（国一×1 · 国二×5 · 省奖×15）",
        note: "已验证历史底蕴：往届 9 大组别实战经验转化为今年新战队迎战第 22 届新规的底层支撑",
        href: "news.html#honors"
      }
    ];

    if (journalMount) {
      journalMount.innerHTML = buildLogs
        .map(
          (row) => `
          <a class="pulse-row" href="${esc(row.href)}">
            <span class="no-idx">${esc(row.date)}</span>
            <span><span class="spec-tag ${row.delta.includes("21") ? "spec-tag--green" : "spec-tag--orange"}">${esc(row.delta)}</span></span>
            <div>
              <strong style="font-size:15px;color:var(--ink);display:block;margin-bottom:2px;">${esc(row.title)}</strong>
              <span style="font-size:13px;color:var(--mute);">${esc(row.note)}</span>
            </div>
            <span class="no-idx" style="color:var(--signal-orange);">查看 →</span>
          </a>
        `
        )
        .join("");
    }

    // ==================== 05 OFFICIAL CHANNELS ====================
    const chMount = document.getElementById("home-channels-grid");
    if (chMount && Array.isArray(cfg.channels)) {
      chMount.innerHTML = cfg.channels
        .map((ch) => {
          const isExternal = /^https?:/.test(ch.url);
          const attrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : "";
          return `
            <a class="reticle-card reticle-card--interactive card-pad reveal" href="${esc(ch.url)}"${attrs}>
              <div class="card-index">
                <span>${esc(ch.code)}</span>
                <span class="spec-tag">${esc(ch.badge)}</span>
              </div>
              <h3 class="card-title">${esc(ch.name)}</h3>
              <p class="mono" style="margin:0 0 8px;font-size:12px;color:var(--signal-orange-hi);">${esc(ch.handle)}</p>
              <p class="card-desc">${esc(ch.desc)}</p>
            </a>
          `;
        })
        .join("");
    }

    if (window.LabFX) {
      window.LabFX.initReveal();
    }
  }

  document.addEventListener("DOMContentLoaded", initHome);
})();
