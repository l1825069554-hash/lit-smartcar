/* ==========================================================================
   流派一 V4 Shared Shell:
   - Quiet Bezel Nav, Global Ctrl+K Search, Copy-for-AI Toast Helper & Footer
   ========================================================================== */

(function () {
  const cfg = window.SITE_CONFIG || {};
  const isSubdir = window.location.pathname.replace(/\\/g, "/").includes("/wiki/");
  const prefix = isSubdir ? "../" : "";

  function resolveHref(href) {
    if (!href) return "#";
    if (/^(https?:|mailto:|#)/.test(href)) return href;
    return prefix + href;
  }

  function detectActiveKey() {
    const bodyKey = document.body.getAttribute("data-page");
    if (bodyKey) return bodyKey;
    const p = window.location.pathname.replace(/\\/g, "/");
    if (p.includes("/wiki/")) return "wiki";
    if (p.endsWith("/about.html")) return "about";
    if (p.endsWith("/news.html")) return "news";
    if (p.endsWith("/training.html")) return "training";
    if (p.endsWith("/contest-watch.html")) return "watch";
    return "home";
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  window.escapeHtml = escapeHtml;
  window.resolveSiteHref = resolveHref;

  // Global Copy-for-AI Helper with non-intrusive pill feedback & bottom toast
  let toastEl = null;
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "ai-toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = `<span class="led-dot"></span><span>${escapeHtml(msg)}</span>`;
    toastEl.classList.add("is-shown");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-shown"), 2400);
  }

  async function copyText(text, btnEl, toastMsg = "已复制 AI 助学指令，可直接粘贴给豆包 / DeepSeek / Claude") {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      if (btnEl) {
        const prev = btnEl.dataset.origLabel || btnEl.textContent;
        btnEl.dataset.origLabel = prev;
        btnEl.textContent = "已复制 ✓";
        btnEl.classList.add("is-copied");
        setTimeout(() => {
          btnEl.textContent = prev;
          btnEl.classList.remove("is-copied");
        }, 1800);
      }
      showToast(toastMsg);
    } catch {
      showToast("复制失败，请检查浏览器剪贴板权限");
    }
  }

  window.copyForAI = copyText;
  window.showLabToast = showToast;

  const logoPath = resolveHref(cfg.logoSrc || "assets/img/kexie-logo.jpg");

  function injectAmbientBackground() {
    if (document.querySelector(".jh-bg")) return;
    const bg = document.createElement("div");
    bg.className = "jh-bg";
    bg.setAttribute("aria-hidden", "true");
    document.body.prepend(bg);
  }

  function renderHeader() {
    const mount = document.getElementById("site-header");
    if (!mount) return;
    const activeKey = detectActiveKey();
    const navItems = (cfg.nav || [])
      .map((item) => {
        const active = item.key === activeKey ? " is-active" : "";
        const aria = item.key === activeKey ? ' aria-current="page"' : "";
        return `<a class="jh-link${active}" href="${resolveHref(item.href)}"${aria}>${escapeHtml(item.label)}</a>`;
      })
      .join("");

    mount.innerHTML = `
      <a class="skip-link" href="#main-content">跳至正文</a>
      <header class="jh-nav" id="jh-nav" role="banner">
        <a class="jh-brand" href="${resolveHref("index.html")}" title="${escapeHtml(cfg.siteName)}">
          <img class="jh-brand-logo" src="${logoPath}" alt="洛理电信科协徽标" width="30" height="30" />
          <span class="jh-brand-text">
            <span class="jh-brand-name">${escapeHtml(cfg.shortName || "洛理电信科协")}</span>
            <em class="jh-brand-sub">EST.2026</em>
          </span>
        </a>

        <nav class="jh-links" aria-label="主导航">
          ${navItems}
        </nav>

        <div class="jh-right">
          <span class="status-pill" title="2026 新队备赛进行中">
            <span class="led-dot led-dot--pulse"></span>
            <span>S22 备赛中</span>
          </span>
          ${cfg.githubRepo ? `<a class="jh-cmd-trigger" href="${escapeHtml(cfg.githubRepo)}" target="_blank" rel="noopener noreferrer"><span>GitHub</span><span aria-hidden="true">↗</span></a>` : ""}
          <button class="jh-cmd-trigger" id="open-cmd-btn" type="button" aria-label="打开全站速达面板">
            <span>速达</span>
            <span class="cmd-kbd">Ctrl K</span>
          </button>
          <button class="menu-toggle" id="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-drawer" aria-label="打开导航菜单">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6">
              <path d="M2.5 5h13M2.5 9h13M2.5 13h13"/>
            </svg>
          </button>
        </div>
      </header>
      <div class="mobile-drawer" id="mobile-drawer" aria-label="移动端菜单">
        <nav class="mobile-nav-list">
          ${navItems}
        </nav>
      </div>
    `;

    const toggle = document.getElementById("menu-toggle");
    const drawer = document.getElementById("mobile-drawer");
    if (toggle && drawer) {
      toggle.addEventListener("click", () => {
        const open = drawer.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(open));
      });
    }

    document.getElementById("open-cmd-btn")?.addEventListener("click", openCommandPalette);
  }

  let cmdBackdrop = null;
  const COMMAND_INDEX = [
    { tag: "PICK", title: "打开「第 22 届新生选组并排对比看板」（对比穿针引线 vs 曲径通幽）", href: "index.html?pick=chuanzhen,qujing#s22-arenas" },
    { tag: "PCB", title: "检视第 22 届嘉立创黑金沉金板三图层活体标本", href: "index.html#specimens" },
    { tag: "LAB", title: "进入「细分竞赛小组实验舱」运行 60FPS 闭环物理仿真", href: "about.html#group-lab" },
    { tag: "DIFF", title: "对比第 22 届 vs 第 21 届规则变动（电磁门 / 电池不限压 / 涵道负压）", href: "contest-watch.html?id=rule-general" },
    { tag: "AI", title: "前往实训闯关台（支持一键 Copy for AI 复制每课助学指令）", href: "training.html" },
    { tag: "SOP", title: "阅读第 22 届嘉立创正面覆铜与二维码丝印 18 条军规", href: "wiki/page.html?doc=pcb-checklist" },
    { tag: "HONOR", title: "查阅洛理电信科协第 21 届实绩（国一×1 · 国二×5 · 省奖×15）", href: "news.html#honors" },
    { tag: "LLM", title: "查看机器可读站点知识索引 /llms.txt（供 AI 编程助手直接读取）", href: "llms.txt" }
  ];

  function ensureCommandPalette() {
    if (cmdBackdrop) return cmdBackdrop;
    cmdBackdrop = document.createElement("div");
    cmdBackdrop.className = "cmd-backdrop";
    cmdBackdrop.setAttribute("role", "dialog");
    cmdBackdrop.setAttribute("aria-modal", "true");
    cmdBackdrop.setAttribute("aria-label", "全站速达搜索");
    cmdBackdrop.innerHTML = `
      <div class="cmd-modal">
        <div class="cmd-input-row">
          <span class="mono" style="color:var(--signal-orange);font-size:12px;">GO &gt;</span>
          <input type="text" class="cmd-input" id="cmd-input" placeholder="输入关键词：选组对比 / 嘉立创 / 仿真 / 电磁门 / llms.txt..." />
          <span class="cmd-kbd" style="cursor:pointer;" id="cmd-esc">ESC</span>
        </div>
        <div class="cmd-results" id="cmd-results"></div>
      </div>
    `;
    document.body.appendChild(cmdBackdrop);

    const input = cmdBackdrop.querySelector("#cmd-input");
    const results = cmdBackdrop.querySelector("#cmd-results");

    function renderList(q = "") {
      const kw = q.trim().toLowerCase();
      const matched = COMMAND_INDEX.filter((c) => !kw || `${c.tag} ${c.title}`.toLowerCase().includes(kw));
      results.innerHTML = matched.length
        ? matched
            .map(
              (c, idx) => `
              <button type="button" class="cmd-item" data-cmd-idx="${COMMAND_INDEX.indexOf(c)}">
                <span>${escapeHtml(c.title)}</span>
                <span class="spec-tag ${idx === 0 ? "spec-tag--orange" : ""}">${escapeHtml(c.tag)}</span>
              </button>
            `
            )
            .join("")
        : `<div class="mono" style="padding:18px;text-align:center;font-size:12px;color:var(--mute-soft);">无匹配项</div>`;

      results.querySelectorAll("[data-cmd-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = COMMAND_INDEX[Number(btn.getAttribute("data-cmd-idx"))];
          if (!item) return;
          closeCommandPalette();
          if (item.href) window.location.href = resolveHref(item.href);
        });
      });
    }

    input.addEventListener("input", () => renderList(input.value));
    cmdBackdrop.querySelector("#cmd-esc").addEventListener("click", closeCommandPalette);
    cmdBackdrop.addEventListener("click", (e) => {
      if (e.target === cmdBackdrop) closeCommandPalette();
    });
    cmdBackdrop._renderList = renderList;
    return cmdBackdrop;
  }

  function openCommandPalette() {
    const el = ensureCommandPalette();
    el.classList.add("is-open");
    const input = el.querySelector("#cmd-input");
    input.value = "";
    el._renderList("");
    setTimeout(() => input.focus(), 20);
  }

  function closeCommandPalette() {
    if (cmdBackdrop) cmdBackdrop.classList.remove("is-open");
  }

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdBackdrop?.classList.contains("is-open")) closeCommandPalette();
      else openCommandPalette();
    } else if (e.key === "Escape" && cmdBackdrop?.classList.contains("is-open")) {
      closeCommandPalette();
    }
  });

  function renderFooter() {
    const mount = document.getElementById("site-footer");
    if (!mount) return;
    const navLinks = (cfg.nav || [])
      .map((item) => `<li><a href="${resolveHref(item.href)}">${escapeHtml(item.label)}</a></li>`)
      .join("");

    const channelLinks = (cfg.channels || [])
      .map((ch) => {
        const isExt = /^https?:/.test(ch.url);
        const href = isExt ? escapeHtml(ch.url) : resolveHref(ch.url);
        const target = isExt ? ' target="_blank" rel="noopener noreferrer"' : "";
        return `<li><a href="${href}"${target}>${escapeHtml(ch.name)} ${isExt ? "↗" : "→"}</a></li>`;
      })
      .join("");

    mount.innerHTML = `
      <footer class="site-footer" role="contentinfo">
        <div class="container footer-inner">
          <div class="footer-grid">
            <div>
              <div style="display:flex;align-items:center;gap:10px;">
                <img class="jh-brand-logo" src="${logoPath}" alt="洛理电信科协徽标" width="30" height="30" />
                <span class="spec-tag">${escapeHtml(cfg.school || "洛阳理工学院 · 电子信息学院")}</span>
                <span class="spec-tag spec-tag--orange">2026 新建战队</span>
              </div>
              <p class="footer-org-name">${escapeHtml(cfg.siteName)}</p>
              <p class="footer-motto">${escapeHtml(cfg.mottoZh || "")} · B站 / 抖音：洛理电子信息科协</p>
              <p style="margin:0;font-size:12px;color:var(--mute-soft);max-width:52ch;">
                原创培训笔记与手册基于 CC BY-SA 4.0 共享；AI 编程助手可直接读取本站 <a href="${resolveHref("llms.txt")}" class="mono" style="color:var(--ink-dim);text-decoration:underline;">/llms.txt</a> 与 <a href="${resolveHref("DESIGN.md")}" class="mono" style="color:var(--ink-dim);text-decoration:underline;">/DESIGN.md</a>。
              </p>
            </div>

            <div>
              <h2 class="footer-col-title">MODULES</h2>
              <ul class="footer-links">${navLinks}</ul>
            </div>

            <div>
              <h2 class="footer-col-title">CHANNELS &amp; AGENT</h2>
              <ul class="footer-links">
                ${channelLinks}
                <li><a href="${resolveHref("llms.txt")}" target="_blank">llms.txt 机器可读索引 ↗</a></li>
              </ul>
            </div>
          </div>

          <div class="footer-bottom">
            <span>© ${escapeHtml(cfg.foundedYear || 2026)} ${escapeHtml(cfg.school || "")} · ${escapeHtml(cfg.shortName || "")}</span>
            <span>UPDATED ${escapeHtml(cfg.lastUpdated || "2026-12-09")}</span>
          </div>
        </div>
      </footer>
      <button class="back-to-top" id="back-to-top" type="button" aria-label="回到顶部">TOP ↑</button>
    `;

    document.getElementById("back-to-top")?.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  function bindScrollTelemetry() {
    const nav = document.getElementById("jh-nav");
    const topBtn = document.getElementById("back-to-top");

    function onScroll() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      if (nav) nav.style.setProperty("--scroll-w", pct.toFixed(2) + "%");
      if (topBtn) topBtn.classList.toggle("is-shown", scrollTop > 320);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  document.addEventListener("DOMContentLoaded", () => {
    injectAmbientBackground();
    renderHeader();
    renderFooter();
    bindScrollTelemetry();
  });
})();
