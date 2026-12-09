/* ==========================================================================
   流派一 V3 FX Engine:
   1. F1 5-Pod Start Lights ("LIGHTS OUT & AWAY WE GO") staged Hero ignition
   2. Interactive 270° F1 Tachometer Crest + Shift-LED Bar (click/hold or R key)
   3. Signal-Orange + Scope-Green Telemetry Spline Comet Canvas
   4. 3D Tilt + Signal-Orange Spotlight + Odometer + Optical Lightbox
   ========================================================================== */

(function () {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initReveal(root = document) {
    const nodes = root.querySelectorAll(".reveal:not(.is-visible)");
    if (!nodes.length) return;
    if (prefersReduced || !("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("is-visible"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: "0px 0px -16px 0px" }
    );
    nodes.forEach((n) => io.observe(n));
  }

  function animateCounters(root = document) {
    const counters = root.querySelectorAll("[data-count-to]");
    counters.forEach((el) => {
      if (el.dataset.counted === "1") return;
      el.dataset.counted = "1";
      const target = Number(el.getAttribute("data-count-to"));
      if (!Number.isFinite(target) || prefersReduced) {
        el.textContent = String(target);
        return;
      }
      const start = target > 1900 ? target - 16 : 0;
      const duration = 820;
      const t0 = performance.now();

      function tick(now) {
        const p = Math.max(0, Math.min(1, (now - t0) / duration));
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(start + (target - start) * eased));
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  // 1. F1 Start Lights Ignition Sequence
  function initStartLights() {
    const hero = document.querySelector(".hero");
    const box = document.getElementById("start-lights");
    const label = document.getElementById("start-label");
    if (!hero) return;

    if (prefersReduced || !box) {
      hero.classList.add("is-go");
      if (label) {
        label.textContent = "LIGHTS OUT · TELEMETRY ONLINE";
        label.classList.add("is-go");
      }
      return;
    }

    const pods = Array.from(box.querySelectorAll(".start-pod"));
    pods.forEach((pod, idx) => {
      setTimeout(() => {
        pod.classList.add("is-on");
        if (label) label.textContent = `GRID ARMED // 0${idx + 1} / 05`;
      }, 140 + idx * 170);
    });

    // Lights out & away we go!
    setTimeout(() => {
      pods.forEach((pod) => pod.classList.remove("is-on"));
      box.classList.add("is-go");
      hero.classList.add("is-go");
      if (label) {
        label.textContent = "LIGHTS OUT · AWAY WE GO // S22";
        label.classList.add("is-go");
      }
      animateCounters(hero);
      window.dispatchEvent(new CustomEvent("f1-lights-out"));
    }, 1150);
  }

  // 2. Interactive 270° F1 Tachometer around Kexie Crest
  function initTachometer() {
    const tacho = document.getElementById("hero-tacho");
    const ticksGroup = document.getElementById("tacho-ticks");
    const arcActive = document.getElementById("tacho-arc-active");
    const needle = document.getElementById("tacho-needle");
    const rpmNum = document.getElementById("tacho-rpm");
    const shiftBar = document.getElementById("shift-lights");
    if (!tacho || !ticksGroup || !needle) return;

    const CX = 200;
    const CY = 200;
    const R_OUT = 176;
    const START_DEG = 135; // bottom-left
    const SWEEP_DEG = 270; // clockwise to bottom-right (405 deg)

    function polar(cx, cy, r, deg) {
      const rad = (deg * Math.PI) / 180;
      return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
    }

    // Build 45 precision ticks (0..9 x1000 RPM, redline from 7.2 to 9.0)
    let ticksSvg = "";
    const TOTAL_TICKS = 45;
    for (let i = 0; i <= TOTAL_TICKS; i++) {
      const frac = i / TOTAL_TICKS;
      const deg = START_DEG + frac * SWEEP_DEG;
      const isMajor = i % 5 === 0;
      const isRedZone = frac >= 0.78;
      const r1 = R_OUT;
      const r2 = isMajor ? R_OUT - 15 : R_OUT - 7;
      const [x1, y1] = polar(CX, CY, r1, deg);
      const [x2, y2] = polar(CX, CY, r2, deg);
      const stroke = isRedZone ? "#ff5a1f" : isMajor ? "#f2f3f5" : "rgba(242,243,245,0.28)";
      const sw = isMajor ? 2.2 : 1.1;
      ticksSvg += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${stroke}" stroke-width="${sw}"/>`;

      if (isMajor) {
        const [lx, ly] = polar(CX, CY, R_OUT - 29, deg);
        const numColor = isRedZone ? "#ff5a1f" : "#9aa0a8";
        ticksSvg += `<text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" fill="${numColor}" font-family="monospace" font-size="11" font-weight="700">${i / 5}</text>`;
      }
    }
    ticksGroup.innerHTML = ticksSvg;

    // Arc path helper for active sweep
    const R_ARC = 186;
    function describeArc(endFrac) {
      const clamped = Math.max(0.01, Math.min(1, endFrac));
      const endDeg = START_DEG + clamped * SWEEP_DEG;
      const [sx, sy] = polar(CX, CY, R_ARC, START_DEG);
      const [ex, ey] = polar(CX, CY, R_ARC, endDeg);
      const largeArc = clamped * SWEEP_DEG > 180 ? 1 : 0;
      return `M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${R_ARC} ${R_ARC} 0 ${largeArc} 1 ${ex.toFixed(1)} ${ey.toFixed(1)}`;
    }

    const leds = shiftBar ? Array.from(shiftBar.querySelectorAll("i")) : [];
    let rpm = 1200; // 0 .. 9000
    let targetRpm = 2850;
    let throttling = false;
    let sweepIntro = false;

    window.addEventListener("f1-lights-out", () => {
      sweepIntro = true;
      targetRpm = 8400;
      setTimeout(() => {
        sweepIntro = false;
      }, 650);
    });

    function setThrottle(on) {
      throttling = on;
    }

    tacho.addEventListener("pointerdown", () => setThrottle(true));
    window.addEventListener("pointerup", () => setThrottle(false));
    tacho.addEventListener("pointerleave", () => setThrottle(false));

    document.addEventListener("keydown", (e) => {
      if (e.key.toLowerCase() === "r" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
        setThrottle(true);
      }
    });
    document.addEventListener("keyup", (e) => {
      if (e.key.toLowerCase() === "r") setThrottle(false);
    });

    function renderRpm(now) {
      if (throttling) {
        targetRpm = 8850;
      } else if (!sweepIntro) {
        // Subtle idle telemetry breathing around 3100 RPM
        targetRpm = 3150 + Math.sin(now * 0.0032) * 280 + Math.sin(now * 0.0085) * 95;
      }

      const rate = throttling || sweepIntro ? 0.14 : 0.07;
      rpm += (targetRpm - rpm) * rate;
      // Redline limiter flutter
      const displayRpm = rpm > 8650 ? rpm + Math.sin(now * 0.09) * 110 : rpm;
      const frac = Math.max(0, Math.min(1, displayRpm / 9000));
      const needleDeg = START_DEG + frac * SWEEP_DEG;

      needle.setAttribute("transform", `rotate(${needleDeg.toFixed(2)} ${CX} ${CY})`);
      if (arcActive) arcActive.setAttribute("d", describeArc(frac));
      if (rpmNum) rpmNum.textContent = String(Math.round(displayRpm)).padStart(4, "0");

      tacho.classList.toggle("is-redline", frac > 0.78);

      // Update 10 steering-wheel shift LEDs (4 green, 3 orange, 3 red)
      if (leds.length) {
        const litCount = Math.round(((frac - 0.28) / 0.66) * leds.length);
        leds.forEach((led, idx) => {
          led.className = "";
          if (idx < litCount) {
            if (idx < 4) led.classList.add("on-g");
            else if (idx < 7) led.classList.add("on-o");
            else led.classList.add("on-r");
          }
        });
      }

      if (!prefersReduced) requestAnimationFrame(renderRpm);
    }

    requestAnimationFrame(renderRpm);
  }

  // 3. Full-Bleed Signal-Orange & Scope-Green Telemetry Circuit Canvas
  function initHeroTrackCanvas() {
    const canvas = document.getElementById("hero-track-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const CTRL = [
      [0.05, 0.60],
      [0.14, 0.30],
      [0.31, 0.25],
      [0.47, 0.43],
      [0.62, 0.67],
      [0.80, 0.76],
      [0.94, 0.58],
      [0.91, 0.30],
      [0.74, 0.18],
      [0.54, 0.22],
      [0.42, 0.45],
      [0.31, 0.75],
      [0.15, 0.81]
    ];

    function catmullRom(p0, p1, p2, p3, t) {
      const t2 = t * t;
      const t3 = t2 * t;
      return [
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
      ];
    }

    let pts = [];
    const gateFractions = [0.22, 0.56, 0.84];

    function rebuildSpline(w, h) {
      pts = [];
      const n = CTRL.length;
      const stepsPerSeg = 26;
      for (let i = 0; i < n; i++) {
        const p0 = CTRL[(i - 1 + n) % n];
        const p1 = CTRL[i];
        const p2 = CTRL[(i + 1) % n];
        const p3 = CTRL[(i + 2) % n];
        for (let s = 0; s < stepsPerSeg; s++) {
          const [nx, ny] = catmullRom(p0, p1, p2, p3, s / stepsPerSeg);
          pts.push({ x: nx * w, y: ny * h });
        }
      }
    }

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuildSpline(rect.width, rect.height);
    }

    resize();
    window.addEventListener("resize", resize);

    let progress = 0;
    let dashOffset = 0;

    function draw() {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      if (pts.length > 2) {
        const total = pts.length;

        // Subtle asphalt ribbon trace
        ctx.beginPath();
        pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.closePath();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.032)";
        ctx.lineWidth = 10;
        ctx.stroke();

        // Dashed engineering telemetry reference line
        ctx.setLineDash([6, 10]);
        ctx.lineDashOffset = -dashOffset;
        ctx.strokeStyle = "rgba(242, 243, 245, 0.16)";
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.setLineDash([]);

        // Season-22 Electromagnetic Gate checkpoints (Scope Green)
        const headIdx = Math.floor(progress) % total;
        gateFractions.forEach((gf) => {
          const gi = Math.floor(gf * total) % total;
          const gp = pts[gi];
          const gp2 = pts[(gi + 1) % total];
          const nx = -(gp2.y - gp.y);
          const ny = gp2.x - gp.x;
          const len = Math.hypot(nx, ny) || 1;
          const ux = (nx / len) * 14;
          const uy = (ny / len) * 14;
          const near = Math.abs(headIdx - gi) < 12;

          ctx.strokeStyle = near ? "#34d399" : "rgba(52, 211, 153, 0.35)";
          ctx.lineWidth = near ? 2.4 : 1.5;
          ctx.beginPath();
          ctx.moveTo(gp.x - ux, gp.y - uy);
          ctx.lineTo(gp.x + ux, gp.y + uy);
          ctx.stroke();
        });

        // Signal-Orange Comet Racer + 32-segment tail
        for (let k = 32; k >= 1; k--) {
          const i1 = (headIdx - k + total) % total;
          const i2 = (headIdx - k + 1 + total) % total;
          const alpha = (1 - k / 32) * 0.78;
          ctx.beginPath();
          ctx.moveTo(pts[i1].x, pts[i1].y);
          ctx.lineTo(pts[i2].x, pts[i2].y);
          ctx.strokeStyle = `rgba(255, 90, 31, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 2.8 * (1 - k / 38);
          ctx.stroke();
        }

        const head = pts[headIdx];
        const grad = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 17);
        grad.addColorStop(0, "rgba(255, 245, 238, 0.98)");
        grad.addColorStop(0.35, "rgba(255, 90, 31, 0.72)");
        grad.addColorStop(1, "rgba(255, 90, 31, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(head.x, head.y, 17, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(head.x, head.y, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        progress = (progress + 0.85) % (pts.length || 1);
        dashOffset = (dashOffset + 0.3) % 160;
        requestAnimationFrame(draw);
      }
    }

    draw();
  }

  // 4. 3D Tilt & Signal-Orange Cursor Spotlight
  function bindTiltAndSpotlight() {
    if (prefersReduced) return;
    document.addEventListener(
      "pointermove",
      (e) => {
        const card = e.target.closest?.(".reticle-card, .glass-card, .tilt");
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty("--mx", `${x.toFixed(0)}px`);
        card.style.setProperty("--my", `${y.toFixed(0)}px`);

        if (card.classList.contains("tilt")) {
          const rx = ((y / rect.height) - 0.5) * -4.5;
          const ry = ((x / rect.width) - 0.5) * 5.5;
          card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
        }
      },
      { passive: true }
    );

    document.querySelectorAll(".tilt").forEach((card) => {
      if (card.dataset.tiltBound === "1") return;
      card.dataset.tiltBound = "1";
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  let lightboxEl = null;
  function ensureLightbox() {
    if (lightboxEl) return lightboxEl;
    lightboxEl = document.createElement("div");
    lightboxEl.className = "lightbox";
    lightboxEl.setAttribute("role", "dialog");
    lightboxEl.setAttribute("aria-modal", "true");
    lightboxEl.setAttribute("aria-label", "图片放大预览");
    lightboxEl.innerHTML = `
      <div class="lightbox-frame">
        <div class="lightbox-bar">
          <span id="lightbox-code">OPTICAL SNAPSHOT // VIEWER</span>
          <button type="button" class="lightbox-close" id="lightbox-close">ESC // 关闭</button>
        </div>
        <div class="lightbox-media">
          <img id="lightbox-img" src="" alt="" />
        </div>
        <div class="lightbox-caption" id="lightbox-caption"></div>
      </div>
    `;
    document.body.appendChild(lightboxEl);

    lightboxEl.querySelector("#lightbox-close").addEventListener("click", closeLightbox);
    lightboxEl.addEventListener("click", (e) => {
      if (e.target === lightboxEl) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lightboxEl.classList.contains("is-open")) closeLightbox();
    });
    return lightboxEl;
  }

  function openLightbox({ src, title, code }) {
    const lb = ensureLightbox();
    lb.querySelector("#lightbox-img").src = src;
    lb.querySelector("#lightbox-img").alt = title || "Snapshot";
    lb.querySelector("#lightbox-code").textContent = code || "OPTICAL SNAPSHOT";
    lb.querySelector("#lightbox-caption").textContent = title || "";
    lb.classList.add("is-open");
  }

  function closeLightbox() {
    if (lightboxEl) lightboxEl.classList.remove("is-open");
  }

  function bindLightboxes(root = document) {
    root.querySelectorAll("[data-lightbox-src]").forEach((card) => {
      if (card.dataset.lbBound === "1") return;
      card.dataset.lbBound = "1";
      const handler = () => {
        openLightbox({
          src: card.getAttribute("data-lightbox-src"),
          title: card.getAttribute("data-lightbox-title"),
          code: card.getAttribute("data-lightbox-code")
        });
      };
      card.addEventListener("click", handler);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handler();
        }
      });
    });
  }

  window.LabFX = {
    initReveal,
    animateCounters,
    bindLightboxes,
    bindTiltAndSpotlight,
    openLightbox
  };

  document.addEventListener("DOMContentLoaded", () => {
    initStartLights();
    initTachometer();
    initHeroTrackCanvas();
    initReveal();
    if (!document.querySelector(".hero")) animateCounters();
    bindLightboxes();
    bindTiltAndSpotlight();
  });
})();
