/* ==========================================================================
   News, Honors & Slide-Over Telemetry Drawer Controller (V2)
   ========================================================================== */

(function () {
  const esc = window.escapeHtml || ((s) => String(s ?? ""));

  function initNews() {
    const cfg = window.SITE_CONFIG || {};
    const data = window.NEWS_DATA || {};
    document.title = `动态与战绩 · ${cfg.shortName || cfg.siteName || ""}`;

    // Drawer Logic
    const drawer = document.getElementById("news-drawer");
    const drawerContent = document.getElementById("drawer-content");
    const drawerCta = document.getElementById("drawer-cta-slot");
    const closeBtn = document.getElementById("drawer-close-btn");

    function openDrawer({ tag, date, title, paragraphs, link, linkLabel }) {
      if (!drawer || !drawerContent) return;
      drawerContent.innerHTML = `
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px;">
          <span class="spec-tag spec-tag--orange">${esc(tag || "BRIEFING")}</span>
          <span class="mono" style="font-size:11.5px;color:var(--mute-soft);">${esc(date || "")}</span>
        </div>
        <h2 style="margin:0 0 16px;font-size:21px;line-height:1.35;">${esc(title)}</h2>
        <div style="display:grid;gap:12px;font-size:14.5px;color:var(--ink-dim);line-height:1.75;">
          ${(paragraphs || []).map((p) => `<p style="margin:0;">${esc(p)}</p>`).join("")}
        </div>
      `;
      if (drawerCta) {
        drawerCta.innerHTML = link
          ? `<a class="btn btn--sm btn--primary" href="${esc(link)}">${esc(linkLabel || "前往关联模块 →")}</a>`
          : "";
      }
      drawer.classList.add("is-open");
    }

    function closeDrawer() {
      drawer?.classList.remove("is-open");
    }

    closeBtn?.addEventListener("click", closeDrawer);
    drawer?.addEventListener("click", (e) => {
      if (e.target === drawer) closeDrawer();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer?.classList.contains("is-open")) closeDrawer();
    });

    // News Feed
    const items = data.items || [];
    const categories = ["全部", ...Array.from(new Set(items.map((i) => i.category)))];
    let activeCategory = "全部";

    const pillsMount = document.getElementById("news-category-pills");
    const countLabel = document.getElementById("news-count-label");
    const feedMount = document.getElementById("news-feed-grid");

    function renderNewsFeed() {
      const filtered = activeCategory === "全部" ? items : items.filter((i) => i.category === activeCategory);
      if (countLabel) countLabel.textContent = `${filtered.length} DISPATCHES`;

      if (pillsMount) {
        pillsMount.innerHTML = categories
          .map(
            (cat) =>
              `<button type="button" class="filter-pill${cat === activeCategory ? " is-active" : ""}" data-cat="${esc(cat)}">${esc(cat)}</button>`
          )
          .join("");
        pillsMount.querySelectorAll("[data-cat]").forEach((btn) => {
          btn.addEventListener("click", () => {
            activeCategory = btn.getAttribute("data-cat");
            renderNewsFeed();
          });
        });
      }

      if (feedMount) {
        feedMount.innerHTML = filtered
          .map(
            (n, idx) => `
            <article class="reticle-card reticle-card--interactive card-pad news-card" style="cursor:pointer;" data-news-idx="${items.indexOf(n)}" tabindex="0" role="button">
              <div>
                <div class="news-meta">
                  <span>${esc(n.date)}</span>
                  <span class="spec-tag spec-tag--orange">${esc(n.category)}</span>
                </div>
                <h3 class="card-title" style="margin-top:12px;">${esc(n.title)}</h3>
                <p class="card-desc">${esc(n.summary)}</p>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;padding-top:10px;border-top:1px solid var(--border);">
                <span class=" card-arrow" style="margin-top:0;">展开详情 →</span>
                <span class="mono" style="font-size:11px;color:var(--mute-soft);">${esc(n.tag || "")}</span>
              </div>
            </article>
          `
          )
          .join("");

        feedMount.querySelectorAll("[data-news-idx]").forEach((card) => {
          const trigger = () => {
            const item = items[Number(card.getAttribute("data-news-idx"))];
            if (!item) return;
            openDrawer({
              tag: item.category,
              date: item.date,
              title: item.title,
              paragraphs: item.drawerBody || [item.summary],
              link: item.link,
              linkLabel: item.linkLabel
            });
          };
          card.addEventListener("click", trigger);
          card.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              trigger();
            }
          });
        });
      }
    }

    renderNewsFeed();

    // Medal Distribution Bars
    const medalMount = document.getElementById("medal-bars-mount");
    const ms = data.medalSummary;
    if (medalMount && ms) {
      medalMount.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:4px;">
          <span class="mono" style="font-size:12px;color:var(--ink);font-weight:700;">${esc(ms.season)}</span>
          <span class="spec-tag spec-tag--orange">TOTAL ${esc(ms.total)} AWARDS</span>
        </div>
        ${(ms.bars || [])
          .map(
            (b) => `
            <div class="medal-bar-row">
              <span style="color:var(--ink-dim);font-weight:600;">${esc(b.label)}</span>
              <div class="medal-bar-track">
                <div class="medal-bar-fill" style="width:${Number(b.pct)}%;background:${b.color};"></div>
              </div>
              <span class="mono" style="text-align:right;color:var(--ink);font-weight:700;">× ${esc(b.count)} 项</span>
            </div>
          `
          )
          .join("")}
      `;
    }

    // Honors Seasons Table
    const seasons = data.honorsSeasons || [];
    let activeSeasonIdx = 0;
    const seasonPills = document.getElementById("honors-season-pills");
    const tbody = document.getElementById("honors-tbody");

    function renderHonors() {
      if (seasonPills) {
        seasonPills.innerHTML = seasons
          .map(
            (s, idx) =>
              `<button type="button" class="filter-pill${idx === activeSeasonIdx ? " is-active" : ""}" data-sidx="${idx}">${esc(s.season)}</button>`
          )
          .join("");
        seasonPills.querySelectorAll("[data-sidx]").forEach((btn) => {
          btn.addEventListener("click", () => {
            activeSeasonIdx = Number(btn.getAttribute("data-sidx"));
            renderHonors();
          });
        });
      }

      const current = seasons[activeSeasonIdx];
      if (tbody && current) {
        tbody.innerHTML = current.records
          .map((r) => {
            const isFirst = r.award.includes("一等奖");
            const tagClass = isFirst ? "spec-tag--orange" : "spec-tag--green";
            return `
              <tr>
                <td class="mono">${esc(r.code)}</td>
                <td style="font-weight:600;color:var(--ink);">${esc(r.team)}</td>
                <td>${esc(r.group)}</td>
                <td>${esc(r.level)}</td>
                <td><span class="spec-tag ${tagClass}">${esc(r.award)}</span></td>
                <td class="tabular-sans">${esc(r.note)}</td>
              </tr>
            `;
          })
          .join("");
      }
    }

    renderHonors();

    // Beginner 3 steps
    const stepsMount = document.getElementById("beginner-steps-grid");
    if (stepsMount && Array.isArray(data.beginnerSteps)) {
      stepsMount.innerHTML = data.beginnerSteps
        .map(
          (st) => `
          <div class="reticle-card card-pad reveal">
            <div class="card-index">
              <span style="color:var(--signal-orange);">${esc(st.step)}</span>
              <span class="spec-tag">ROADMAP</span>
            </div>
            <h3 class="card-title">${esc(st.title)}</h3>
            <p class="card-desc">${esc(st.desc)}</p>
          </div>
        `
        )
        .join("");
    }

    // Directions
    const dirMount = document.getElementById("directions-grid");
    if (dirMount && Array.isArray(data.directions)) {
      dirMount.innerHTML = data.directions
        .map(
          (d) => `
          <div class="reticle-card card-pad reveal">
            <div class="card-index">
              <span>${esc(d.code)}</span>
              <span class="led-dot led-dot--orange"></span>
            </div>
            <h3 class="card-title">${esc(d.title)}</h3>
            <p class="card-desc">${esc(d.desc)}</p>
          </div>
        `
        )
        .join("");
    }

    // Technical Reports / Pending Slots
    const repMount = document.getElementById("reports-grid");
    if (repMount && Array.isArray(data.reports)) {
      repMount.innerHTML = data.reports
        .map((rep, idx) => {
          const btnHtml = rep.url
            ? `<a class="btn btn--sm btn--primary" href="${esc(rep.url)}">打开在线检查单 →</a>`
            : `<button type="button" class="btn btn--sm" data-rep-idx="${idx}">查看归档槽位说明 →</button>`;
          return `
            <div class="reticle-card reticle-card--interactive card-pad reveal" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
              <div>
                <div class="card-index">
                  <span>${esc(rep.code)}</span>
                  <span class="spec-tag">${rep.url ? "ONLINE DOC" : "SLOT READY"}</span>
                </div>
                <h3 class="card-title">${esc(rep.title)}</h3>
                <p class="mono" style="margin:0;font-size:12px;color:var(--mute);">${esc(rep.meta)}</p>
              </div>
              <div>${btnHtml}</div>
            </div>
          `;
        })
        .join("");

      repMount.querySelectorAll("[data-rep-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const rep = data.reports[Number(btn.getAttribute("data-rep-idx"))];
          if (!rep) return;
          openDrawer({
            tag: "ARCHIVE SLOT",
            date: "待统一收集上传",
            title: rep.title,
            paragraphs: rep.drawerBody || [rep.meta]
          });
        });
      });
    }

    // Videos / Media
    const vidMount = document.getElementById("videos-grid");
    if (vidMount && Array.isArray(data.videos)) {
      vidMount.innerHTML = data.videos
        .map((v) => {
          const isExt = /^https?:/.test(v.url);
          const attrs = isExt ? ' target="_blank" rel="noopener noreferrer"' : "";
          return `
            <a class="reticle-card reticle-card--interactive snap-card reveal" href="${esc(v.url)}"${attrs}>
              <div class="snap-thumb">
                <img src="${esc(v.thumb)}" alt="${esc(v.title)}" loading="lazy" />
                <span class="spec-tag spec-tag--orange" style="position:absolute;right:10px;bottom:10px;">${esc(v.duration)}</span>
              </div>
              <div class="snap-body">
                <div class="snap-code">${esc(v.code)} · ${esc(v.platform)}</div>
                <h3 class="snap-title">${esc(v.title)}</h3>
              </div>
            </a>
          `;
        })
        .join("");
    }

    if (window.LabFX) {
      window.LabFX.initReveal();
    }
  }

  document.addEventListener("DOMContentLoaded", initNews);
})();
