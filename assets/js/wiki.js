/* ==========================================================================
   Wiki Handbook Controller V4 (with Copy-for-AI SOP Directive Button)
   ========================================================================== */

(function () {
  const esc = window.escapeHtml || ((s) => String(s ?? ""));

  function initWikiHome() {
    const cfg = window.SITE_CONFIG || {};
    const data = window.WIKI_DATA || {};
    const docs = data.docs || {};
    document.title = `工程手册 Wiki · ${cfg.shortName || cfg.siteName || ""}`;

    const banner = data.banner || {};
    const codeEl = document.getElementById("wiki-banner-code");
    const sumEl = document.getElementById("wiki-banner-summary");
    const statusEl = document.getElementById("wiki-status-text");
    if (codeEl && banner.code) codeEl.textContent = banner.code;
    if (sumEl && banner.summary) sumEl.textContent = banner.summary;
    if (statusEl && banner.status) statusEl.textContent = banner.status;

    const groupsMount = document.getElementById("wiki-groups-grid");
    if (groupsMount && Array.isArray(data.groups)) {
      groupsMount.innerHTML = data.groups
        .map((g) => {
          const links = (g.docs || [])
            .map((slug) => {
              const d = docs[slug];
              if (!d) return "";
              return `
                <li>
                  <a class="wiki-doc-link" href="page.html?doc=${encodeURIComponent(slug)}">
                    <span><strong class="mono" style="font-size:11px;color:var(--signal-orange);margin-right:6px;">${esc(d.code.split(" ")[0])}</strong>${esc(d.title)}</span>
                    <span class="mono" style="color:var(--mute-soft);">→</span>
                  </a>
                </li>
              `;
            })
            .join("");

          return `
            <div class="reticle-card card-pad">
              <div class="card-index">
                <span>${esc(g.code)}</span>
                <span class="spec-tag">${(g.docs || []).length} 篇</span>
              </div>
              <h3 class="card-title">${esc(g.title)}</h3>
              <p class="card-desc">${esc(g.desc)}</p>
              <ul class="wiki-doc-links">${links}</ul>
            </div>
          `;
        })
        .join("");
    }

    const updatesBody = document.getElementById("wiki-updates-tbody");
    if (updatesBody && Array.isArray(data.recentUpdates)) {
      updatesBody.innerHTML = data.recentUpdates
        .map((u) => {
          const d = docs[u.doc] || { code: "DOC", title: u.doc };
          return `
            <tr>
              <td class="mono">${esc(u.date)}</td>
              <td>
                <a href="page.html?doc=${encodeURIComponent(u.doc)}" style="color:var(--ink);font-weight:600;">
                  <span class="mono" style="font-size:11px;color:var(--signal-orange);margin-right:6px;">${esc(d.code)}</span>${esc(d.title)}
                </a>
              </td>
              <td>${esc(u.note)}</td>
            </tr>
          `;
        })
        .join("");
    }
  }

  function serializeDocForAI(doc) {
    const lines = [`# ${doc.title} (${doc.code})`, doc.summary, ""];
    (doc.sections || []).forEach((s) => {
      lines.push(`## ${s.heading}`);
      if (s.callout) lines.push(`[${s.callout.title}] ${s.callout.body}`);
      if (Array.isArray(s.paragraphs)) lines.push(...s.paragraphs);
      if (Array.isArray(s.list)) s.list.forEach((li) => lines.push(`- ${li}`));
      lines.push("");
    });
    lines.push("请基于以上洛理电信科协智能车战队规范，帮我审查当前的设计/操作是否合规，并指出潜在风险。");
    return lines.join("\n");
  }

  function initWikiDoc() {
    const data = window.WIKI_DATA || {};
    const docs = data.docs || {};
    const orderedSlugs = (data.groups || []).flatMap((g) => g.docs || []);

    const params = new URLSearchParams(window.location.search);
    const requested = params.get("doc") || orderedSlugs[0] || "recruitment-status";
    const slug = docs[requested] ? requested : orderedSlugs[0];
    const doc = docs[slug];

    const sidebar = document.getElementById("manual-sidebar");
    const article = document.getElementById("manual-article");

    if (sidebar && Array.isArray(data.groups)) {
      sidebar.innerHTML = `
        <a href="index.html" class="section-link" style="width:100%;justify-content:center;margin-bottom:14px;">← 返回手册总览</a>
        ${data.groups
          .map(
            (g) => `
            <div class="manual-nav-group">
              <div class="manual-nav-heading">${esc(g.code)} · ${esc(g.title)}</div>
              ${(g.docs || [])
                .map((s) => {
                  const d = docs[s];
                  if (!d) return "";
                  const active = s === slug ? " is-active" : "";
                  return `<a class="manual-nav-item${active}" href="page.html?doc=${encodeURIComponent(s)}">${esc(d.title)}</a>`;
                })
                .join("")}
            </div>
          `
          )
          .join("")}
      `;
    }

    if (!doc || !article) return;
    document.title = `${doc.title} · 工程手册`;

    const sectionsHtml = (doc.sections || [])
      .map((sec) => {
        let html = `<section class="manual-sec"><h2>${esc(sec.heading)}</h2>`;
        if (sec.callout) {
          const cType = sec.callout.type || "info";
          html += `
            <div class="sop-callout sop-callout--${esc(cType)}">
              <div class="sop-callout-title">${esc(sec.callout.title)}</div>
              <p class="sop-callout-body">${esc(sec.callout.body)}</p>
            </div>
          `;
        }
        if (Array.isArray(sec.paragraphs)) {
          html += sec.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");
        }
        if (Array.isArray(sec.list)) {
          html += `<ul class="manual-list">${sec.list.map((li) => `<li>${esc(li)}</li>`).join("")}</ul>`;
        }
        if (sec.table) {
          const ths = (sec.table.headers || []).map((h) => `<th>${esc(h)}</th>`).join("");
          const trs = (sec.table.rows || [])
            .map((r) => `<tr>${r.map((cell, ci) => `<td${ci === 0 ? ' class="mono"' : ""}>${esc(cell)}</td>`).join("")}</tr>`)
            .join("");
          html += `
            <div class="table-wrap" style="margin-bottom:14px;">
              <table class="data-table">
                <thead><tr>${ths}</tr></thead>
                <tbody>${trs}</tbody>
              </table>
            </div>
          `;
        }
        html += `</section>`;
        return html;
      })
      .join("");

    const curIdx = orderedSlugs.indexOf(slug);
    const prevSlug = curIdx > 0 ? orderedSlugs[curIdx - 1] : null;
    const nextSlug = curIdx !== -1 && curIdx < orderedSlugs.length - 1 ? orderedSlugs[curIdx + 1] : null;

    const prevCard = prevSlug
      ? `<a class="pager-card" href="page.html?doc=${encodeURIComponent(prevSlug)}">
           <div class="mono" style="font-size:11px;color:var(--mute-soft);">← 上一篇</div>
           <div style="font-weight:600;margin-top:4px;">${esc(docs[prevSlug].title)}</div>
         </a>`
      : `<div></div>`;

    const nextCard = nextSlug
      ? `<a class="pager-card" style="text-align:right;" href="page.html?doc=${encodeURIComponent(nextSlug)}">
           <div class="mono" style="font-size:11px;color:var(--mute-soft);">下一篇 →</div>
           <div style="font-weight:600;margin-top:4px;">${esc(docs[nextSlug].title)}</div>
         </a>`
      : `<div></div>`;

    article.innerHTML = `
      <nav class="manual-breadcrumb" aria-label="面包屑">
        <a href="../index.html">首页</a>
        <span>/</span>
        <a href="index.html">工程手册 Wiki</a>
        <span>/</span>
        <span style="color:var(--signal-orange);">${esc(doc.code)}</span>
      </nav>

      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="spec-tag spec-tag--orange">${esc(doc.code)}</span>
          <span class="spec-tag">修订：${esc(doc.updated)}</span>
        </div>
        <button type="button" class="copy-ai-btn" id="copy-wiki-ai">Copy for AI · 复制本篇规范给 AI</button>
      </div>

      <h1 class="manual-title">${esc(doc.title)}</h1>
      <p class="manual-summary">${esc(doc.summary)}</p>

      ${sectionsHtml}

      <div class="manual-pager">
        ${prevCard}
        ${nextCard}
      </div>
    `;

    document.getElementById("copy-wiki-ai")?.addEventListener("click", function () {
      window.copyForAI?.(serializeDocForAI(doc), this);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const view = document.body.getAttribute("data-wiki-view");
    if (view === "doc") initWikiDoc();
    else initWikiHome();
  });
})();
