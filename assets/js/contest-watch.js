/* ==========================================================================
   Contest & Open-Source Telemetry Watch Controller + LCS Line Diff Engine
   ========================================================================== */

(function () {
  const esc = window.escapeHtml || ((s) => String(s ?? ""));

  // Lightweight Longest Common Subsequence (LCS) line-by-line diff
  function computeLineDiff(oldText, newText) {
    const a = String(oldText || "").replace(/\r\n/g, "\n").split("\n");
    const b = String(newText || "").replace(/\r\n/g, "\n").split("\n");
    const n = a.length;
    const m = b.length;

    const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        if (a[i] === b[j]) {
          dp[i][j] = dp[i + 1][j + 1] + 1;
        } else {
          dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
        }
      }
    }

    const rows = [];
    let i = 0;
    let j = 0;
    let oldLine = 1;
    let newLine = 1;
    let added = 0;
    let removed = 0;

    while (i < n && j < m) {
      if (a[i] === b[j]) {
        rows.push({ type: "ctx", oldLn: oldLine++, newLn: newLine++, text: a[i] });
        i++;
        j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        rows.push({ type: "del", oldLn: oldLine++, newLn: "", text: a[i] });
        removed++;
        i++;
      } else {
        rows.push({ type: "add", oldLn: "", newLn: newLine++, text: b[j] });
        added++;
        j++;
      }
    }
    while (i < n) {
      rows.push({ type: "del", oldLn: oldLine++, newLn: "", text: a[i++] });
      removed++;
    }
    while (j < m) {
      rows.push({ type: "add", oldLn: "", newLn: newLine++, text: b[j++] });
      added++;
    }

    return { rows, added, removed };
  }

  function renderCleanMarkdownLite(text) {
    const lines = String(text || "").replace(/\r\n/g, "\n").split("\n");
    return lines
      .map((raw) => {
        const line = raw.trim();
        if (!line) return "";
        if (line.startsWith("## ")) {
          return `<h3 class="clean-h">${esc(line.slice(3))}</h3>`;
        }
        if (line.startsWith("# ")) {
          return `<h2 class="clean-h">${esc(line.slice(2))}</h2>`;
        }
        if (line.startsWith("- ") || line.startsWith("* ")) {
          return `<p class="clean-bullet">${esc(line.slice(2))}</p>`;
        }
        return `<p class="clean-line">${esc(line)}</p>`;
      })
      .join("");
  }

  async function initWatch() {
    const cfg = window.SITE_CONFIG || {};
    const watchCfg = cfg.contestWatch || { mode: "static" };
    document.title = `赛题与开源追踪 · ${cfg.shortName || cfg.siteName || ""}`;

    const syncBadge = document.getElementById("watch-sync-badge");
    const countInfo = document.getElementById("watch-count-info");
    const listMount = document.getElementById("watch-list");
    const readerMount = document.getElementById("watch-reader");
    const searchInput = document.getElementById("watch-search");
    const refreshBtn = document.getElementById("watch-refresh-btn");

    const initParams = new URLSearchParams(window.location.search);
    let catalog = [];
    const docCache = new Map();
    let activeChannel = initParams.get("channel") || "all";
    let searchQuery = "";
    let selectedId = initParams.get("id") || "";
    let viewMode = "diff";
    let selectedRevIdx = 0;

    document.querySelectorAll("[data-channel]").forEach((b) => {
      b.classList.toggle("is-active", b.getAttribute("data-channel") === activeChannel);
    });

    async function fetchIndex() {
      const url =
        watchCfg.mode === "api"
          ? `${watchCfg.apiBase}/watches`
          : `data/watches/index.json?t=${Date.now()}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    }

    async function fetchWatchDetail(id, force = false) {
      if (!force && docCache.has(id)) return docCache.get(id);
      const url =
        watchCfg.mode === "api"
          ? `${watchCfg.apiBase}/watches/${encodeURIComponent(id)}`
          : `data/watches/${encodeURIComponent(id)}.json?t=${Date.now()}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      docCache.set(id, json);
      return json;
    }

    function getFilteredCatalog() {
      const q = searchQuery.trim().toLowerCase();
      return catalog.filter((item) => {
        if (activeChannel !== "all" && item.channel !== activeChannel) return false;
        if (q) {
          const hay = `${item.title} ${item.group} ${item.adapter} ${item.latestVersion || ""}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }

    function renderSidebar() {
      const filtered = getFilteredCatalog();
      if (countInfo) {
        countInfo.textContent = `MONITORING ${filtered.length} / ${catalog.length} TARGETS`;
      }

      if (!listMount) return;
      if (!filtered.length) {
        listMount.innerHTML = `<div class="empty-state" style="padding:20px 12px;">NO TARGETS MATCHED</div>`;
        return;
      }

      if (!filtered.some((x) => x.id === selectedId)) {
        selectedId = filtered[0].id;
        selectedRevIdx = 0;
      }

      listMount.innerHTML = filtered
        .map((item) => {
          const active = item.id === selectedId ? " is-active" : "";
          const chTag =
            item.channel === "opensource"
              ? `<span class="spec-tag spec-tag--green" style="padding:1px 6px;font-size:10px;">OSS</span>`
              : `<span class="spec-tag spec-tag--orange" style="padding:1px 6px;font-size:10px;">RULE</span>`;
          return `
            <button type="button" class="watch-item${active}" data-watch-id="${esc(item.id)}">
              <div class="watch-item-top">
                <span>${esc(item.group)}</span>
                ${chTag}
              </div>
              <div class="watch-item-title">${esc(item.title)}</div>
              <div class="watch-item-foot">
                <span>${esc(item.updatedAt)}</span>
                <span>${esc(item.latestVersion || `REV ${item.revisionsCount || 1}`)}</span>
              </div>
            </button>
          `;
        })
        .join("");

      listMount.querySelectorAll("[data-watch-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          selectedId = btn.getAttribute("data-watch-id");
          selectedRevIdx = 0;
          const nextUrl = new URL(window.location.href);
          nextUrl.searchParams.set("id", selectedId);
          window.history.replaceState({}, "", nextUrl);
          renderSidebar();
          renderDetail();
        });
      });
    }

    async function renderDetail() {
      if (!selectedId || !readerMount) return;
      try {
        const detail = await fetchWatchDetail(selectedId);
        const revisions = Array.isArray(detail.revisions) ? detail.revisions : [];
        const rev = revisions[selectedRevIdx] || revisions[0];
        const prevRev = revisions[selectedRevIdx + 1] || null;

        const effectiveMode = !prevRev && viewMode === "diff" ? "clean" : viewMode;
        const diffData = prevRev ? computeLineDiff(prevRev.content, rev.content) : null;

        const revOptions = revisions
          .map(
            (r, idx) =>
              `<option value="${idx}"${idx === selectedRevIdx ? " selected" : ""}>${esc(r.version)} · ${esc(r.timestamp)}${idx === 0 ? " (最新)" : ""}</option>`
          )
          .join("");

        let bodyHtml = "";
        let summaryBarHtml = "";

        if (effectiveMode === "diff" && diffData) {
          summaryBarHtml = `
            <div class="diff-summary-bar">
              <span>COMPARING <strong>${esc(rev.version)}</strong> AGAINST <strong>${esc(prevRev.version)}</strong> (${esc(rev.note || "自动抓取快照对比")})</span>
              <div>
                <span class="diff-stat-add">+${diffData.added} ADDED</span>
                <span style="margin-inline:8px;color:var(--mute-soft);">/</span>
                <span class="diff-stat-del">-${diffData.removed} REMOVED</span>
              </div>
            </div>
          `;

          const trs = diffData.rows
            .map((row) => {
              const cls = row.type === "add" ? " diff-row--add" : row.type === "del" ? " diff-row--del" : "";
              const sign = row.type === "add" ? "+" : row.type === "del" ? "-" : " ";
              return `
                <tr class="diff-row${cls}">
                  <td class="diff-ln">${row.oldLn}</td>
                  <td class="diff-ln">${row.newLn}</td>
                  <td class="diff-sign">${sign}</td>
                  <td class="diff-code">${esc(row.text)}</td>
                </tr>
              `;
            })
            .join("");

          bodyHtml = `
            <div class="diff-view">
              <table class="diff-table" aria-label="增删对比视图">
                <tbody>${trs}</tbody>
              </table>
            </div>
          `;
        } else {
          summaryBarHtml = `
            <div class="diff-summary-bar">
              <span>CLEAN DOCUMENT VIEW · <strong>${esc(rev.version)}</strong> (${esc(rev.note || "当前快照")})</span>
              <span style="color:var(--mute-soft);">${prevRev ? "可切换至「增删对比」查看修改明细" : "首个基线版本（暂无更早对比版本）"}</span>
            </div>
          `;
          bodyHtml = `<div class="clean-view">${renderCleanMarkdownLite(rev.content)}</div>`;
        }

        const channelBadge =
          detail.channel === "opensource"
            ? `<span class="spec-tag spec-tag--green">OPENSOURCE // ${esc(detail.adapter || "GITHUB")}</span>`
            : `<span class="spec-tag spec-tag--orange">CONTEST // ${esc(detail.adapter || "RULE")}</span>`;

        readerMount.innerHTML = `
          <div class="reader-head">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:8px;">
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                ${channelBadge}
                <span class="spec-tag">${esc(detail.group)}</span>
              </div>
              <div class="pill-group">
                <a class="section-link" href="${esc(detail.sourceUrl)}" target="_blank" rel="noopener noreferrer">打开来源原文 ↗</a>
                ${detail.relatedUrl ? `<a class="section-link" href="${esc(detail.relatedUrl)}" target="_blank" rel="noopener noreferrer">原文所附制作入口 ↗</a>` : ""}
              </div>
            </div>

            <h2 style="margin:6px 0 0;font-size:clamp(19px,2.2vw,24px);">${esc(detail.title)}</h2>

            ${detail.publishedAt ? `<p class="watch-source-meta">发布 ${esc(detail.publishedAt)} · 原文修订 ${esc(detail.sourceUpdatedAt)} · 人工核验 ${esc(detail.verifiedAt)}</p>` : ""}
            <div class="reader-toolbar">
              <div class="mode-tabs" role="tablist" aria-label="阅读模式">
                <button type="button" class="mode-tab${effectiveMode === "clean" ? " is-active" : ""}" data-view-mode="clean">阅读快照</button>
                <button type="button" class="mode-tab${effectiveMode === "diff" ? " is-active" : ""}" data-view-mode="diff" ${!prevRev ? "disabled title='仅单个版本'" : ""}>增删对比 DIFF</button>
              </div>

              <div style="display:flex;align-items:center;gap:8px;">
                <label for="rev-select" class="mono" style="font-size:11px;color:var(--mute-soft);">更新记录:</label>
                <select id="rev-select" class="rev-select">${revOptions}</select>
              </div>
            </div>
          </div>

          ${summaryBarHtml}
          ${bodyHtml}

          <div class="reader-foot">
            <span>SOURCE ADAPTER: ${esc((detail.adapter || "static").toUpperCase())}</span>
            <span>${esc(detail.licenseNote || "快照仅供竞赛备赛与开源协作参考，著作权归原作者所有，详见来源页的许可说明。")}</span>
          </div>
        `;

        readerMount.querySelectorAll("[data-view-mode]").forEach((btn) => {
          btn.addEventListener("click", () => {
            if (btn.disabled) return;
            viewMode = btn.getAttribute("data-view-mode");
            renderDetail();
          });
        });

        const revSel = readerMount.querySelector("#rev-select");
        if (revSel) {
          revSel.addEventListener("change", () => {
            selectedRevIdx = Number(revSel.value) || 0;
            renderDetail();
          });
        }
      } catch (err) {
        readerMount.innerHTML = `<div class="clean-view mono" style="color:var(--alert-red);">ERROR LOADING SNAPSHOT: ${esc(err.message)}</div>`;
      }
    }

    async function loadAll(force = false) {
      try {
        if (force) docCache.clear();
        const idxData = await fetchIndex();
        catalog = idxData.items || [];
        if (syncBadge) {
          syncBadge.textContent =
            watchCfg.mode === "api"
              ? `LIVE API // ${idxData.syncedAt || "ONLINE"}`
              : `STATIC SNAPSHOT // ${idxData.syncedAt || "READY"}`;
        }
        renderSidebar();
        await renderDetail();
      } catch (err) {
        if (readerMount) {
          readerMount.innerHTML = `<div class="clean-view mono" style="color:var(--alert-red);">无法加载监控索引（请通过 node scripts/dev-server.mjs 启动本地 HTTP 服务预览）：${esc(err.message)}</div>`;
        }
      }
    }

    // Channel filter pills
    document.querySelectorAll("[data-channel]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeChannel = btn.getAttribute("data-channel");
        document.querySelectorAll("[data-channel]").forEach((b) => b.classList.toggle("is-active", b === btn));
        renderSidebar();
        renderDetail();
      });
    });

    // Search + "/" shortcut
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        searchQuery = searchInput.value || "";
        renderSidebar();
        renderDetail();
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && document.activeElement !== searchInput && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        searchInput?.focus();
      }
    });

    if (refreshBtn) {
      refreshBtn.addEventListener("click", () => loadAll(true));
    }

    await loadAll(false);

    if (watchCfg.mode === "api" && watchCfg.pollIntervalMs > 5000) {
      setInterval(() => loadAll(true), watchCfg.pollIntervalMs);
    }
  }

  document.addEventListener("DOMContentLoaded", initWatch);
})();
