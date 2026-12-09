/* ==========================================================================
   60FPS Sub-Group Closed-Loop Smart Car Dynamics & Oscilloscope Lab Engine
   Exposes window.SubGroupSim.applyProfile(...) so each competition sub-group
   loads its own characteristic speed, PD gains, EDF downforce & disturbance!
   ========================================================================== */

(function () {
  function initSimulator() {
    const canvas = document.getElementById("sim-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const kpInput = document.getElementById("sim-kp");
    const kdInput = document.getElementById("sim-kd");
    const spdInput = document.getElementById("sim-spd");
    const edfBtn = document.getElementById("sim-edf-btn");
    const disturbBtn = document.getElementById("sim-disturb-btn");
    const kpValEl = document.getElementById("sim-kp-val");
    const kdValEl = document.getElementById("sim-kd-val");
    const spdValEl = document.getElementById("sim-spd-val");
    const modeTitleEl = document.getElementById("sim-group-label");

    const readSpd = document.getElementById("tele-spd");
    const readErr = document.getElementById("tele-err");
    const readLap = document.getElementById("tele-lap");
    const readState = document.getElementById("tele-state");

    const NUM_PTS = 360;
    const trackPts = [];
    for (let i = 0; i < NUM_PTS; i++) {
      const t = (i / NUM_PTS) * Math.PI * 2;
      const x = 185 * Math.cos(t) + 32 * Math.cos(2 * t);
      const y = 96 * Math.sin(t) + 28 * Math.sin(3 * t);
      trackPts.push({ x, y, t });
    }

    const gateIndices = [35, 155, 275];

    const state = {
      groupTag: "穿针引线组 // EM-GATE",
      kp: 1.55,
      kd: 1.0,
      targetSpd: 3.5,
      edfOn: false,
      carX: trackPts[0].x,
      carY: trackPts[0].y,
      heading: Math.atan2(trackPts[2].y - trackPts[0].y, trackPts[2].x - trackPts[0].x),
      speed: 2.6,
      prevErr: 0,
      slipAngle: 0,
      trail: [],
      scopeErr: new Array(140).fill(0),
      scopeSteer: new Array(140).fill(0),
      lapStart: performance.now(),
      lastLapSec: 0,
      passedHalf: false,
      gateFlash: [0, 0, 0]
    };

    function nearestTrackPoint(px, py) {
      let bestIdx = 0;
      let bestD2 = Infinity;
      for (let i = 0; i < NUM_PTS; i++) {
        const dx = px - trackPts[i].x;
        const dy = py - trackPts[i].y;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD2) {
          bestD2 = d2;
          bestIdx = i;
        }
      }
      const next = trackPts[(bestIdx + 1) % NUM_PTS];
      const cur = trackPts[bestIdx];
      const tx = next.x - cur.x;
      const ty = next.y - cur.y;
      const len = Math.hypot(tx, ty) || 1;
      const signedErr = ((px - cur.x) * -ty + (py - cur.y) * tx) / len;
      return { idx: bestIdx, signedErr, dist: Math.sqrt(bestD2) };
    }

    function stepPhysics(dt) {
      const near = nearestTrackPoint(state.carX, state.carY);

      if (near.dist > 68) {
        const p = trackPts[near.idx];
        const p2 = trackPts[(near.idx + 3) % NUM_PTS];
        state.carX = p.x;
        state.carY = p.y;
        state.heading = Math.atan2(p2.y - p.y, p2.x - p.x);
        state.prevErr = 0;
        state.slipAngle = 0;
      }

      if (near.idx > 160 && near.idx < 200) state.passedHalf = true;
      if (state.passedHalf && near.idx < 18) {
        state.passedHalf = false;
        state.lastLapSec = (performance.now() - state.lapStart) / 1000;
        state.lapStart = performance.now();
      }

      gateIndices.forEach((gIdx, gi) => {
        const d = Math.abs(near.idx - gIdx);
        if (d < 5) state.gateFlash[gi] = 1.0;
        else state.gateFlash[gi] = Math.max(0, state.gateFlash[gi] - dt * 2.4);
      });

      const lookIdx = (near.idx + 14) % NUM_PTS;
      const targetPt = trackPts[lookIdx];

      const dx = targetPt.x - state.carX;
      const dy = targetPt.y - state.carY;
      let angleErr = Math.atan2(dy, dx) - state.heading;
      while (angleErr > Math.PI) angleErr -= Math.PI * 2;
      while (angleErr < -Math.PI) angleErr += Math.PI * 2;

      const compositeErr = angleErr + near.signedErr * 0.014;
      const dErr = (compositeErr - state.prevErr) / Math.max(dt, 0.008);
      state.prevErr = compositeErr;

      const rawSteer = state.kp * compositeErr * 1.9 + state.kd * dErr * 0.095;
      const steerCmd = Math.max(-1.35, Math.min(1.35, rawSteer));

      const maxGrip = state.edfOn ? 5.6 : 3.1;
      const latDemand = Math.abs(steerCmd) * state.speed * 1.15;
      if (latDemand > maxGrip) {
        const excess = (latDemand - maxGrip) * 0.35;
        state.slipAngle += Math.sign(steerCmd) * excess * dt * 3.2;
      }
      state.slipAngle *= 0.88;

      state.speed += (state.targetSpd - state.speed) * Math.min(1, dt * 4.5);
      const pxPerSec = state.speed * 44;

      const effectiveTurnRate = steerCmd * 2.5 - state.slipAngle * 1.4;
      state.heading += effectiveTurnRate * dt * (0.65 + state.speed * 0.16);

      const moveAngle = state.heading - state.slipAngle * 0.45;
      state.carX += Math.cos(moveAngle) * pxPerSec * dt;
      state.carY += Math.sin(moveAngle) * pxPerSec * dt;

      state.trail.push({ x: state.carX, y: state.carY, slip: Math.abs(state.slipAngle) > 0.06 });
      if (state.trail.length > 85) state.trail.shift();

      state.scopeErr.push(Math.max(-1, Math.min(1, near.signedErr / 26)));
      state.scopeErr.shift();
      state.scopeSteer.push(Math.max(-1, Math.min(1, steerCmd / 1.35)));
      state.scopeSteer.shift();

      return { near, targetPt, slipping: Math.abs(state.slipAngle) > 0.07 || near.dist > 22 };
    }

    function drawFrame(tele) {
      const w = canvas.width;
      const h = canvas.height;
      const scopeH = 74;
      const arenaH = h - scopeH;
      const cx = w * 0.5;
      const cy = arenaH * 0.52;
      const scale = Math.min(w / 470, arenaH / 275);

      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = "rgba(255,255,255,0.03)";
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 28) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, arenaH); ctx.stroke();
      }
      for (let gy = 0; gy < arenaH; gy += 28) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
      }

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);

      ctx.beginPath();
      trackPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      ctx.strokeStyle = "#171a20";
      ctx.lineWidth = 34;
      ctx.lineJoin = "round";
      ctx.stroke();

      ctx.strokeStyle = "#2b303a";
      ctx.lineWidth = 36;
      ctx.globalCompositeOperation = "destination-over";
      ctx.stroke();
      ctx.globalCompositeOperation = "source-over";

      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.setLineDash([]);

      gateIndices.forEach((gIdx, gi) => {
        const gp = trackPts[gIdx];
        const gp2 = trackPts[(gIdx + 1) % NUM_PTS];
        const ang = Math.atan2(gp2.y - gp.y, gp2.x - gp.x) + Math.PI / 2;
        const gx1 = gp.x + Math.cos(ang) * 21;
        const gy1 = gp.y + Math.sin(ang) * 21;
        const gx2 = gp.x - Math.cos(ang) * 21;
        const gy2 = gp.y - Math.sin(ang) * 21;

        const flash = state.gateFlash[gi];
        ctx.strokeStyle = flash > 0.1 ? "#34d399" : "rgba(52, 211, 153, 0.5)";
        ctx.lineWidth = 2.4 + flash * 2;
        ctx.beginPath(); ctx.moveTo(gx1, gy1); ctx.lineTo(gx2, gy2); ctx.stroke();

        ctx.fillStyle = "#34d399";
        ctx.beginPath();
        ctx.arc(gx1, gy1, 3, 0, Math.PI * 2);
        ctx.arc(gx2, gy2, 3, 0, Math.PI * 2);
        ctx.fill();

        if (gi === 0) {
          ctx.fillStyle = "rgba(52, 211, 153, 0.85)";
          ctx.font = "10px monospace";
          ctx.fillText("EM-GATE", gx1 + 6, gy1 - 4);
        }
      });

      for (let i = 1; i < state.trail.length; i++) {
        const a = state.trail[i - 1];
        const b = state.trail[i];
        const alpha = (i / state.trail.length) * 0.78;
        ctx.strokeStyle = b.slip ? `rgba(239, 68, 68, ${alpha})` : `rgba(255, 90, 31, ${alpha})`;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }

      ctx.strokeStyle = "rgba(52, 211, 153, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(state.carX, state.carY); ctx.lineTo(tele.targetPt.x, tele.targetPt.y); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = "#34d399";
      ctx.strokeRect(tele.targetPt.x - 4, tele.targetPt.y - 4, 8, 8);

      ctx.save();
      ctx.translate(state.carX, state.carY);
      ctx.rotate(state.heading);

      if (state.edfOn) {
        ctx.strokeStyle = "rgba(52, 211, 153, 0.6)";
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.stroke();
      }

      ctx.fillStyle = "rgba(255, 90, 31, 0.1)";
      ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(38, -16); ctx.lineTo(38, 16); ctx.closePath(); ctx.fill();

      ctx.fillStyle = "#f2f3f5";
      ctx.strokeStyle = "#ff5a1f";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(-9, -5.5, 18, 11, 2.5); ctx.fill(); ctx.stroke();

      ctx.fillStyle = state.edfOn ? "#34d399" : "#262a31";
      ctx.beginPath(); ctx.arc(-1, 0, 3, 0, Math.PI * 2); ctx.fill();

      ctx.restore();
      ctx.restore();

      // Dual-channel oscilloscope strip
      ctx.fillStyle = "#08090c";
      ctx.fillRect(0, arenaH, w, scopeH);
      ctx.strokeStyle = "#262a31";
      ctx.beginPath(); ctx.moveTo(0, arenaH); ctx.lineTo(w, arenaH); ctx.stroke();

      const midY = arenaH + scopeH / 2;
      const amp = scopeH * 0.38;

      ctx.strokeStyle = "#ff5a1f";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      state.scopeErr.forEach((v, idx) => {
        const sx = (idx / (state.scopeErr.length - 1)) * w;
        const sy = midY - v * amp;
        if (idx === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      });
      ctx.stroke();

      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      state.scopeSteer.forEach((v, idx) => {
        const sx = (idx / (state.scopeSteer.length - 1)) * w;
        const sy = midY - v * amp;
        if (idx === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      });
      ctx.stroke();

      ctx.font = "10px monospace";
      ctx.fillStyle = "#ff5a1f";
      ctx.fillText("CH1: LAT_ERR e(t)", 10, arenaH + 14);
      ctx.fillStyle = "#34d399";
      ctx.fillText("CH2: PD_STEER u(t)", 132, arenaH + 14);

      if (readSpd) readSpd.textContent = `${state.speed.toFixed(2)} m/s`;
      if (readErr) readErr.textContent = `${(tele.near.signedErr * 2.4).toFixed(1)} mm`;
      if (readLap) readLap.textContent = state.lastLapSec > 0 ? `${state.lastLapSec.toFixed(2)} s` : "TIMING...";
      if (readState) {
        readState.textContent = tele.slipping ? "SLIP / OVERSTEER!" : state.edfOn ? "EDF LOCKED" : "GRIP NOMINAL";
        readState.style.color = tele.slipping ? "var(--alert-red)" : "var(--scope-green)";
      }
    }

    function injectImpulse(strength = 18) {
      const perp = state.heading + Math.PI / 2;
      const sign = Math.random() > 0.5 ? 1 : -1;
      state.carX += Math.cos(perp) * strength * sign;
      state.carY += Math.sin(perp) * strength * sign;
      state.slipAngle += 0.28 * sign;
    }

    function syncControlsUI() {
      if (kpInput) kpInput.value = String(state.kp);
      if (kdInput) kdInput.value = String(state.kd);
      if (spdInput) spdInput.value = String(state.targetSpd);
      if (kpValEl) kpValEl.textContent = state.kp.toFixed(2);
      if (kdValEl) kdValEl.textContent = state.kd.toFixed(2);
      if (spdValEl) spdValEl.textContent = `${state.targetSpd.toFixed(1)} m/s`;
      if (modeTitleEl) modeTitleEl.textContent = state.groupTag;
      if (edfBtn) {
        edfBtn.classList.toggle("is-checked", state.edfOn);
        edfBtn.setAttribute("aria-pressed", String(state.edfOn));
        const label = edfBtn.querySelector("[data-edf-text]");
        if (label) label.textContent = state.edfOn ? "涵道负压 ON" : "涵道负压 OFF";
      }
    }

    kpInput?.addEventListener("input", () => { state.kp = Number(kpInput.value); syncControlsUI(); });
    kdInput?.addEventListener("input", () => { state.kd = Number(kdInput.value); syncControlsUI(); });
    spdInput?.addEventListener("input", () => { state.targetSpd = Number(spdInput.value); syncControlsUI(); });
    edfBtn?.addEventListener("click", () => { state.edfOn = !state.edfOn; syncControlsUI(); });
    disturbBtn?.addEventListener("click", () => injectImpulse(18));

    document.querySelectorAll("[data-sim-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = btn.getAttribute("data-sim-preset");
        if (p === "stable") { state.kp = 1.45; state.kd = 0.95; state.targetSpd = 3.2; state.edfOn = true; }
        else if (p === "turbo") { state.kp = 1.95; state.kd = 1.35; state.targetSpd = 4.9; state.edfOn = true; }
        else if (p === "oscillate") { state.kp = 2.95; state.kd = 0.05; state.targetSpd = 4.2; state.edfOn = false; }
        syncControlsUI();
      });
    });

    window.SubGroupSim = {
      applyProfile(profile = {}) {
        if (profile.groupTag) state.groupTag = profile.groupTag;
        if (typeof profile.kp === "number") state.kp = profile.kp;
        if (typeof profile.kd === "number") state.kd = profile.kd;
        if (typeof profile.targetSpd === "number") state.targetSpd = profile.targetSpd;
        if (typeof profile.edfOn === "boolean") state.edfOn = profile.edfOn;
        syncControlsUI();
        if (profile.impulse) injectImpulse(profile.impulse);
      }
    };

    syncControlsUI();

    let lastTime = performance.now();
    function loop(now) {
      const dt = Math.min(0.04, (now - lastTime) / 1000);
      lastTime = now;
      drawFrame(stepPhysics(dt));
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  document.addEventListener("DOMContentLoaded", initSimulator);
})();
