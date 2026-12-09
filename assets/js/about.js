/* ==========================================================================
   About Page Controller V3:
   - Sub-Group Dynamics Lab (links 6 competition sub-groups to 60FPS simulator)
   - Interactive 5-Node Hardware X-Ray Blueprint
   - Heritage Timeline, Gallery & Campus Contact
   ========================================================================== */

(function () {
  const esc = window.escapeHtml || ((s) => String(s ?? ""));

  const SUB_GROUPS = [
    {
      id: "chuanzhen",
      arenaId: "em-gate",
      name: "穿针引线组",
      arena: "电磁门场地（本/专分别排名）",
      mcu: "STC32G 电磁前端 + TC264 / RT1064 主控",
      summary: "第 22 届全新离散电磁门竞速组。车模需依次精准穿过赛道上的发射电磁门框，极其考验门间航位推算与入弯预瞄刚度。",
      roles: ["硬件：多路正交 LC 谐振放大板", "控制：电磁门靶心插值 + 陀螺仪航向锁定"],
      simProfile: { groupTag: "穿针引线组 // EM-GATE LOCK", kp: 1.55, kd: 1.05, targetSpd: 3.5, edfOn: false }
    },
    {
      id: "qujing",
      arenaId: "pvc-track",
      name: "曲径通幽组",
      arena: "PVC 竞速赛道（本/专分别排名）",
      mcu: "TC377 / RT1064 + 无刷涵道负压电调",
      summary: "第 22 届开放涵道式负压装置与跨平台无刷驱动！开启涵道负压后等效法向载荷倍增，可在连续发卡弯实现 4.8m/s+ 贴地飞行（试试在右侧关闭负压对比甩尾失控）。",
      roles: ["硬件：4S–6S 大电流无刷驱动 + 保护板", "算法：180FPS 逆透视曲率前馈 + 负压随速调功"],
      simProfile: { groupTag: "曲径通幽组 // EDF DOWNFORCE", kp: 2.05, kd: 1.38, targetSpd: 4.9, edfOn: true }
    },
    {
      id: "jinji",
      arenaId: "em-gate",
      name: "金鸡独立组",
      arena: "电磁门场地（全国统一竞速）",
      mcu: "高性能浮点 MCU + 高扭矩无刷动量轮",
      summary: "单轮/点接触欠驱动非线性自平衡车模叠加电磁门导引，微分阻尼（Kd）稍有不足就会引发剧烈横滚振荡。",
      roles: ["机械：低重心碳纤动量轮车架", "算法：串级 LQR / 卡尔曼姿态融合 + 抗饱和"],
      simProfile: { groupTag: "金鸡独立组 // LQR BALANCE", kp: 2.35, kd: 1.65, targetSpd: 2.9, edfOn: false }
    },
    {
      id: "liyue",
      arenaId: "em-gate",
      name: "鲤跃龙门组",
      arena: "电磁门立体场地（本/专分别排名）",
      mcu: "双核主控 + 高响应关节/无刷驱动",
      summary: "融合立体坡道腾空与电磁门导引，落地瞬间存在强侧向冲击扰动（切换本组自动注入一次跨障冲击，观察闭环收敛速度）。",
      roles: ["硬件：抗冲击浪涌缓冲电源板", "控制：腾空检测状态机 + 落地快速纠偏"],
      simProfile: { groupTag: "鲤跃龙门组 // JUMP RECOVERY", kp: 1.8, kd: 1.25, targetSpd: 3.8, edfOn: true, impulse: 20 }
    },
    {
      id: "chuhe",
      arenaId: "spray-maze",
      name: "楚河寻宝 / 黄金矿工组",
      arena: "喷涂平面迷宫视觉场",
      mcu: "边缘 NPU 视觉核心 + 编码器里程计",
      summary: "承接往届「走马观碑 / 人工智能视觉」，在复杂喷涂背景上完成高速目标检测、A* 全局路径搜索与零误判机动。",
      roles: ["视觉：INT8 量化目标检测部署", "控制：路径平滑重规划与精准驻车交互"],
      simProfile: { groupTag: "楚河寻宝组 // EDGE AI NAV", kp: 1.4, kd: 0.95, targetSpd: 3.1, edfOn: false }
    },
    {
      id: "zhuzou",
      arenaId: "beacon-air",
      name: "珠走玉盘 / 凌空飞渡组",
      arena: "光电信标与特种机动场",
      mcu: "高速远红外阵列 + 全向底盘 / 高功重比无刷",
      summary: "无固定边界约束，信标亮灭瞬间需要高增益急转切向新目标，依靠涵道吸附或全向矢量合成压榨瞬态敏捷度。",
      roles: ["硬件：360° 光电信标定位板 / 轻量化碳纤", "算法：最短时间轨迹规划与防打滑牵引分配"],
      simProfile: { groupTag: "珠走玉盘组 // AGILE VECTOR", kp: 2.2, kd: 1.3, targetSpd: 4.5, edfOn: true }
    }
  ];

  function initAbout() {
    const cfg = window.SITE_CONFIG || {};
    const data = window.ABOUT_DATA || {};

    document.title = `关于战队与细分小组 · ${cfg.shortName || cfg.siteName || ""}`;

    const titleEl = document.getElementById("about-title");
    const tagEl = document.getElementById("about-org-tag");
    const leadEl = document.getElementById("about-lead");
    if (titleEl) titleEl.textContent = `${cfg.school || ""} · 战队与细分小组`;
    if (tagEl) tagEl.textContent = cfg.callsign || "LIT · SMART MOBILITY";
    if (leadEl) leadEl.textContent = data.lead || "";

    // 01 Sub-Group Dynamics Lab
    const requestedArena = new URLSearchParams(window.location.search).get("arena");
    let activeGroupIdx = requestedArena
      ? Math.max(0, SUB_GROUPS.findIndex((g) => g.arenaId === requestedArena))
      : 0;

    const chipsMount = document.getElementById("subgroup-chips");
    const dossierMount = document.getElementById("subgroup-dossier");

    function renderSubGroupLab(triggerSim = true) {
      const grp = SUB_GROUPS[activeGroupIdx] || SUB_GROUPS[0];

      if (chipsMount) {
        chipsMount.innerHTML = SUB_GROUPS.map(
          (g, idx) => `
            <button type="button" class="group-chip${idx === activeGroupIdx ? " is-active" : ""}" data-gidx="${idx}">
              <span>${esc(g.name)}</span>
              <small>0${idx + 1}</small>
            </button>
          `
        ).join("");

        chipsMount.querySelectorAll("[data-gidx]").forEach((btn) => {
          btn.addEventListener("click", () => {
            activeGroupIdx = Number(btn.getAttribute("data-gidx"));
            renderSubGroupLab(true);
          });
        });
      }

      if (dossierMount && grp) {
        dossierMount.innerHTML = `
          <div style="display:flex;flex-direction:column;justify-content:space-between;height:100%;gap:18px;">
            <div>
              <div class="card-index">
                <span style="color:var(--signal-orange);">UNIT 0${activeGroupIdx + 1} // SUB-GROUP DOSSIER</span>
                <span class="spec-tag spec-tag--green">${esc(grp.arena.includes("分别排名") ? "本/专分排" : "S22 主力")}</span>
              </div>
              <h3 class="card-title" style="font-size:22px;margin-bottom:6px;">${esc(grp.name)}</h3>
              <p class="mono" style="margin:0 0 12px;font-size:12px;color:var(--signal-orange-hi);">赛场：${esc(grp.arena)}</p>
              <p class="card-desc" style="margin-bottom:16px;">${esc(grp.summary)}</p>

              <div style="padding:12px 14px;background:var(--panel-inset);border:1px solid var(--border);border-radius:var(--radius-xs);margin-bottom:12px;">
                <div class="mono" style="font-size:10.5px;color:var(--mute-soft);margin-bottom:4px;">HARDWARE &amp; MCU STACK</div>
                <div style="font-size:13px;color:var(--ink);font-weight:600;">${esc(grp.mcu)}</div>
              </div>

              <div style="display:grid;gap:6px;">
                ${grp.roles
                  .map(
                    (r) => `<div style="font-size:13px;color:var(--ink-dim);padding:7px 10px;border-left:2px solid var(--signal-orange);background:rgba(255,255,255,0.02);">${esc(r)}</div>`
                  )
                  .join("")}
              </div>
            </div>

            <div style="padding-top:14px;border-top:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
              <span class="mono" style="font-size:11px;color:var(--scope-green);">→ 右侧画布已加载本组专属动力学预设</span>
              <a class="section-link" href="training.html">前往对应培训课 →</a>
            </div>
          </div>
        `;
      }

      if (triggerSim && window.SubGroupSim) {
        window.SubGroupSim.applyProfile(grp.simProfile);
      }
    }

    renderSubGroupLab(false);
    setTimeout(() => {
      if (window.SubGroupSim) {
        window.SubGroupSim.applyProfile((SUB_GROUPS[activeGroupIdx] || SUB_GROUPS[0]).simProfile);
      }
    }, 60);

    // 02 Interactive 5-Node X-Ray Blueprint
    const subs = data.subsystems || [];
    let activeSubIdx = 0;
    const nodesLayer = document.getElementById("xray-nodes-layer");
    const pillsMount = document.getElementById("xray-pills");
    const detailMount = document.getElementById("xray-detail-panel");

    function renderXRay() {
      if (!subs.length) return;
      const cur = subs[activeSubIdx] || subs[0];

      if (nodesLayer) {
        nodesLayer.innerHTML = subs
          .map((s, idx) => {
            const active = idx === activeSubIdx;
            const ringColor = active ? "#ff5a1f" : "#34d399";
            const rOuter = active ? 22 : 15;
            return `
              <g class="xray-node" data-sub-idx="${idx}" style="cursor:pointer;">
                <circle cx="${s.coords.x}" cy="${s.coords.y}" r="${rOuter}" fill="rgba(255,90,31,${active ? "0.22" : "0.05"})" stroke="${ringColor}" stroke-width="${active ? "2.2" : "1.2"}"/>
                <circle cx="${s.coords.x}" cy="${s.coords.y}" r="9" fill="${active ? "#ff5a1f" : "#131518"}" stroke="${ringColor}" stroke-width="2"/>
                <text x="${s.coords.x}" y="${s.coords.y + 4}" text-anchor="middle" fill="${active ? "#0c0d0f" : "#f2f3f5"}" font-family="monospace" font-size="10" font-weight="bold">0${idx + 1}</text>
              </g>
            `;
          })
          .join("");

        nodesLayer.querySelectorAll("[data-sub-idx]").forEach((g) => {
          g.addEventListener("click", () => {
            activeSubIdx = Number(g.getAttribute("data-sub-idx"));
            renderXRay();
          });
        });
      }

      if (pillsMount) {
        pillsMount.innerHTML = subs
          .map(
            (s, idx) =>
              `<button type="button" class="filter-pill${idx === activeSubIdx ? " is-active" : ""}" data-sub-btn="${idx}">0${idx + 1} · ${esc(s.name.split("（")[0])}</button>`
          )
          .join("");
        pillsMount.querySelectorAll("[data-sub-btn]").forEach((btn) => {
          btn.addEventListener("click", () => {
            activeSubIdx = Number(btn.getAttribute("data-sub-btn"));
            renderXRay();
          });
        });
      }

      if (detailMount && cur) {
        const metricsHtml = (cur.metrics || []).map((m) => `<span class="spec-tag">${esc(m)}</span>`).join("");
        detailMount.innerHTML = `
          <div style="display:flex;flex-direction:column;justify-content:space-between;height:100%;gap:18px;">
            <div>
              <div class="card-index">
                <span style="color:var(--signal-orange);">${esc(cur.code)}</span>
                <span class="spec-tag spec-tag--green">ACTIVE SUBSYSTEM</span>
              </div>
              <h3 class="card-title" style="font-size:20px;margin-bottom:10px;">${esc(cur.name)}</h3>
              <p class="mono" style="margin:0 0 14px;font-size:12px;color:var(--signal-orange-hi);">${esc(cur.chips)}</p>

              <div style="padding:14px;background:var(--panel-inset);border:1px solid var(--border-hi);border-left:3px solid var(--scope-green);border-radius:var(--radius-xs);margin-bottom:16px;">
                <div class="mono" style="font-size:11px;color:var(--scope-green);margin-bottom:4px;">SEASON 22 RULE BREAKTHROUGH</div>
                <p style="margin:0;font-size:13.5px;color:var(--ink-dim);">${esc(cur.rule22)}</p>
              </div>

              <div style="display:flex;gap:8px;flex-wrap:wrap;">${metricsHtml}</div>
            </div>

            <div style="padding-top:14px;border-top:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
              <a class="btn btn--sm btn--primary" href="training.html?track=${esc(cur.courseTrack)}">学习对应实训课 →</a>
              <a class="section-link" href="wiki/page.html?doc=pcb-checklist">嘉立创检录军规 →</a>
            </div>
          </div>
        `;
      }
    }

    renderXRay();

    // 03 Timeline
    const tlMount = document.getElementById("about-timeline");
    if (tlMount && Array.isArray(data.history)) {
      tlMount.innerHTML = data.history
        .map(
          (item) => `
          <div class="reticle-card timeline-item reveal">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:6px;">
              <span class="timeline-year">${esc(item.year)}</span>
              <span class="spec-tag">${esc(item.code)}</span>
            </div>
            <h3 class="card-title">${esc(item.title)}</h3>
            <p class="card-desc">${esc(item.desc)}</p>
          </div>
        `
        )
        .join("");
    }

    // 04 Gallery & Contact
    const galMount = document.getElementById("about-gallery-grid");
    if (galMount && Array.isArray(data.gallery)) {
      galMount.innerHTML = data.gallery
        .map(
          (g) => `
          <div class="reticle-card reticle-card--interactive snap-card reveal"
               tabindex="0"
               role="button"
               data-lightbox-src="${esc(g.src)}"
               data-lightbox-title="${esc(g.title)}"
               data-lightbox-code="${esc(g.code)}">
            <div class="snap-thumb">
              <img src="${esc(g.src)}" alt="${esc(g.title)}" loading="lazy" />
            </div>
            <div class="snap-body">
              <div class="snap-code">${esc(g.code)}</div>
              <h3 class="snap-title">${esc(g.title)}</h3>
            </div>
          </div>
        `
        )
        .join("");
    }

    const contactMount = document.getElementById("about-contact-grid");
    const c = data.contact || {};
    if (contactMount) {
      contactMount.innerHTML = `
        <div class="reticle-card card-pad reveal">
          <div class="card-index">
            <span>${esc(c.locationCode || "LOC // LIT")}</span>
            <span class="spec-tag spec-tag--orange">CAMPUS BASE</span>
          </div>
          <h3 class="card-title">所属学院与实验室工坊</h3>
          <p class="card-desc" style="margin-bottom:10px;"><strong>院系归属：</strong>${esc(cfg.school || "洛阳理工学院 · 电子信息学院")}</p>
          <p class="card-desc" style="margin-bottom:10px;"><strong>基地位置：</strong>${esc(c.address)}</p>
          <p class="card-desc"><strong>开放时间：</strong><span class="tabular-sans">${esc(c.openHours)}</span></p>
        </div>

        <div class="reticle-card card-pad reveal">
          <div class="card-index">
            <span>OFFICIAL // MEDIA</span>
            <span class="spec-tag spec-tag--green">洛理电子信息科协</span>
          </div>
          <h3 class="card-title">招新接入与官方互动平台</h3>
          <p class="card-desc" style="margin-bottom:14px;">${esc(c.visitGuide)}</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <a class="btn btn--sm btn--primary" href="https://search.bilibili.com/all?keyword=%E6%B4%9B%E7%90%86%E7%94%B5%E5%AD%90%E4%BF%A1%E6%81%AF%E7%A7%91%E5%8D%8F" target="_blank" rel="noopener noreferrer">B站：洛理电子信息科协 ↗</a>
            <a class="btn btn--sm" href="https://www.douyin.com/search/%E6%B4%9B%E7%90%86%E7%94%B5%E5%AD%90%E4%BF%A1%E6%81%AF%E7%A7%91%E5%8D%8F" target="_blank" rel="noopener noreferrer">抖音：洛理电子信息科协 ↗</a>
          </div>
        </div>
      `;
    }

    if (window.LabFX) {
      window.LabFX.initReveal();
      window.LabFX.bindLightboxes();
      window.LabFX.bindTiltAndSpotlight();
    }
  }

  document.addEventListener("DOMContentLoaded", initAbout);
})();
