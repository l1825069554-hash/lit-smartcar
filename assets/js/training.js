/* ==========================================================================
   Training Center Controller V4:
   - 5-Stage Skill Topology + 20-Segment Level Meter + Copy-for-AI Tutor Pills
   ========================================================================== */

(function () {
  const STORAGE_KEY = "dino_kr_training_done_v1";
  const esc = window.escapeHtml || ((s) => String(s ?? ""));

  const SKILL_STAGES = [
    { id: "st-1", code: "STAGE 01", title: "工具与焊板供电", ids: ["sw-01", "sw-02", "hw-01", "hw-02", "hw-10", "hw-11"] },
    { id: "st-2", code: "STAGE 02", title: "外设与信号采样", ids: ["sw-03", "sw-04", "hw-06", "hw-07"] },
    { id: "st-3", code: "STAGE 03", title: "功率驱动与闭环 PID", ids: ["sw-05", "sw-07", "sw-08", "hw-04", "hw-12"] },
    { id: "st-4", code: "STAGE 04", title: "四层板与视觉/IMU", ids: ["sw-06", "sw-10", "hw-08", "hw-09"] },
    { id: "st-5", code: "STAGE 05", title: "第22届高阶冲刺", ids: ["sw-09", "sw-11", "sw-12", "hw-03", "hw-05"] }
  ];

  function loadDoneSet() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(arr) ? arr : []);
    } catch {
      return new Set();
    }
  }

  function saveDoneSet(set) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(set)));
    } catch {}
  }

  function buildTutorPrompt(item) {
    return `我是洛阳理工学院电子信息学院智能车战队的新队员，正在学习实训单元【${item.id.toUpperCase()} · ${item.title}】（所属方向：${item.trackLabel} / ${item.category}，核心要求：${item.desc}）。请结合第22届全国大学生智能汽车竞赛背景，用通俗清晰的工程语言帮我拆解：1. 核心原理与关键寄存器/电路参数计算；2. 新手最容易踩的 3 个坑（如死等阻塞、炸管或检录违规）；3. 一个可动手验证的最小实验步骤。`;
  }

  function initTraining() {
    const cfg = window.SITE_CONFIG || {};
    const data = window.TRAINING_DATA || {};
    const allItems = data.items || [];
    document.title = `实训闯关 · ${cfg.shortName || cfg.siteName || ""}`;

    const banner = data.banner || {};
    const bCode = document.getElementById("train-banner-code");
    const bStatus = document.getElementById("train-banner-status");
    const bNote = document.getElementById("train-banner-note");
    if (bCode && banner.code) bCode.textContent = banner.code;
    if (bStatus && banner.status) bStatus.textContent = banner.status;
    if (bNote) {
      bNote.textContent =
        "点击右上角「打卡」在本地浏览器记录个人进度；遇到难点可点卡片下方「Copy for AI」一键复制助学提示词发给 AI 导师一对一辅导。";
    }

    const urlTrack = new URLSearchParams(window.location.search).get("track");
    const doneSet = loadDoneSet();
    let activeTrack = urlTrack === "software" || urlTrack === "hardware" ? urlTrack : "all";
    let activeStageId = null;
    let activeCategory = "全部";
    let unreadOnly = false;
    let query = "";

    const topologyMount = document.getElementById("skill-topology");
    const meterMount = document.getElementById("level-meter");
    const meterStats = document.getElementById("meter-stats");
    const catMount = document.getElementById("train-cat-pills");
    const gridMount = document.getElementById("train-cards-grid");
    const resultMeta = document.getElementById("train-result-meta");
    const searchInput = document.getElementById("train-search");
    const unreadBtn = document.getElementById("unread-only-btn");
    const resetBtn = document.getElementById("reset-progress-btn");

    document.querySelectorAll("[data-track]").forEach((b) => {
      b.classList.toggle("is-active", b.getAttribute("data-track") === activeTrack);
    });

    function renderSkillTopology() {
      if (!topologyMount) return;
      topologyMount.innerHTML = SKILL_STAGES.map((st) => {
        const doneCount = st.ids.filter((id) => doneSet.has(id)).length;
        const total = st.ids.length;
        const cleared = doneCount === total && total > 0;
        const active = activeStageId === st.id;
        return `
          <button type="button" class="skill-stage-btn${active ? " is-active" : ""}${cleared ? " is-cleared" : ""}" data-stage-id="${esc(st.id)}">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
              <span class="no-idx" style="color:${active ? "var(--signal-orange-hi)" : "var(--mute-soft)"};">${esc(st.code)}</span>
              <span class="mono" style="font-size:11px;color:${cleared ? "var(--scope-green)" : "var(--ink-dim)"};">${doneCount}/${total}</span>
            </div>
            <div style="font-size:13.5px;font-weight:700;color:var(--ink);">${esc(st.title)}</div>
          </button>
        `;
      }).join("");

      topologyMount.querySelectorAll("[data-stage-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const sid = btn.getAttribute("data-stage-id");
          activeStageId = activeStageId === sid ? null : sid;
          renderAll();
        });
      });
    }

    function updateMeter() {
      const scoped = activeTrack === "all" ? allItems : allItems.filter((i) => i.track === activeTrack);
      const total = scoped.length || 1;
      const doneCount = scoped.filter((i) => doneSet.has(i.id)).length;
      const pct = Math.round((doneCount / total) * 100);
      const litSegments = Math.round((doneCount / total) * 20);

      if (meterStats) meterStats.textContent = `${doneCount} / ${scoped.length} (${pct}%)`;
      if (meterMount) {
        meterMount.innerHTML = Array.from({ length: 20 }, (_, idx) => {
          const lit = idx < litSegments ? " is-lit" : "";
          return `<span class="meter-seg${lit}"></span>`;
        }).join("");
      }
    }

    function getCategoriesForTrack() {
      const scoped = activeTrack === "all" ? allItems : allItems.filter((i) => i.track === activeTrack);
      return ["全部", ...Array.from(new Set(scoped.map((i) => i.category)))];
    }

    function renderCategories() {
      const cats = getCategoriesForTrack();
      if (!cats.includes(activeCategory)) activeCategory = "全部";
      if (!catMount) return;
      catMount.innerHTML = cats
        .map(
          (c) =>
            `<button type="button" class="filter-pill${c === activeCategory ? " is-active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`
        )
        .join("");

      catMount.querySelectorAll("[data-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeCategory = btn.getAttribute("data-cat");
          renderAll();
        });
      });
    }

    function renderCards() {
      const q = query.trim().toLowerCase();
      const stageObj = activeStageId ? SKILL_STAGES.find((s) => s.id === activeStageId) : null;

      const filtered = allItems.filter((item) => {
        if (activeTrack !== "all" && item.track !== activeTrack) return false;
        if (stageObj && !stageObj.ids.includes(item.id)) return false;
        if (activeCategory !== "全部" && item.category !== activeCategory) return false;
        if (unreadOnly && doneSet.has(item.id)) return false;
        if (q) {
          const hay = `${item.id} ${item.title} ${item.desc} ${item.category} ${item.level} ${item.tag}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      if (resultMeta) {
        const stageHint = stageObj ? ` · 当前聚焦 ${stageObj.code} ${stageObj.title}` : "";
        resultMeta.textContent = `${filtered.length} / ${allItems.length} MODULES${stageHint}`;
      }

      if (!gridMount) return;
      if (!filtered.length) {
        gridMount.innerHTML = `<div class="empty-state" style="grid-column:1 / -1;">未找到匹配课程，请清空搜索词或切换分类。</div>`;
        return;
      }

      gridMount.innerHTML = filtered
        .map((item) => {
          const isDone = doneSet.has(item.id);
          return `
            <article class="reticle-card train-card${isDone ? " is-done" : ""}" data-card-id="${esc(item.id)}">
              <div>
                <div class="train-card-top">
                  <span class="no-idx">${esc(item.id.toUpperCase())} · ${esc(item.category)}</span>
                  <button type="button" class="done-toggle${isDone ? " is-checked" : ""}" data-toggle-id="${esc(item.id)}" aria-pressed="${isDone}">
                    <span class="done-led"></span>
                    <span>${isDone ? "已学" : "打卡"}</span>
                  </button>
                </div>

                <h3 class="card-title" style="font-size:16px;margin-top:10px;">${esc(item.title)}</h3>
                <p class="card-desc">${esc(item.desc)}</p>
              </div>

              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:10px;border-top:1px solid var(--border);">
                <button type="button" class="copy-ai-btn" data-ai-id="${esc(item.id)}">Copy for AI</button>
                <a class="card-arrow" href="${esc(item.url)}">验收标准 →</a>
              </div>
            </article>
          `;
        })
        .join("");

      gridMount.querySelectorAll("[data-toggle-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-toggle-id");
          if (doneSet.has(id)) doneSet.delete(id);
          else doneSet.add(id);
          saveDoneSet(doneSet);
          renderAll();
        });
      });

      gridMount.querySelectorAll("[data-ai-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = allItems.find((x) => x.id === btn.getAttribute("data-ai-id"));
          if (item) window.copyForAI?.(buildTutorPrompt(item), btn);
        });
      });
    }

    function renderAll() {
      renderSkillTopology();
      updateMeter();
      renderCategories();
      renderCards();
    }

    document.querySelectorAll("[data-track]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTrack = btn.getAttribute("data-track");
        document.querySelectorAll("[data-track]").forEach((b) => b.classList.toggle("is-active", b === btn));
        activeCategory = "全部";
        renderAll();
      });
    });

    unreadBtn?.addEventListener("click", () => {
      unreadOnly = !unreadOnly;
      unreadBtn.classList.toggle("is-active", unreadOnly);
      renderCards();
    });

    resetBtn?.addEventListener("click", () => {
      if (!doneSet.size) return;
      doneSet.clear();
      saveDoneSet(doneSet);
      renderAll();
    });

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        query = searchInput.value || "";
        renderCards();
      });
      searchInput.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          searchInput.value = "";
          query = "";
          searchInput.blur();
          renderCards();
        }
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && document.activeElement !== searchInput && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        searchInput?.focus();
      }
    });

    renderAll();
  }

  document.addEventListener("DOMContentLoaded", initTraining);
})();
