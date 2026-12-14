/**
 * High-DPI canvas-to-PNG engineering figure generator.
 * Renders retina-crisp telemetry/profiler PNG data URLs entirely on the
 * client — zero external image assets, zero 404s. Ported 1:1 from the
 * original single-file design.
 */
export function generateEngineeringFigurePng(preset: string): string {
  if (typeof document === "undefined") return "";
  const w = 720;
  const h = 360;
  const dpr = 2;
  const canvas = document.createElement("canvas");
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.scale(dpr, dpr);

  // Dark hardware panel background
  ctx.fillStyle = "#131312";
  ctx.fillRect(0, 0, w, h);

  // Top window chrome bar
  ctx.fillStyle = "#1B1B19";
  ctx.fillRect(0, 0, w, 36);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fillRect(0, 36, w, 1);

  // Subtle window dots
  [20, 34, 48].forEach((x) => {
    ctx.beginPath();
    ctx.arc(x, 18, 4, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.fill();
  });

  const drawGrid = (left: number, top: number, gw: number, gh: number, rows = 4) => {
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= rows; i++) {
      const y = top + (gh / rows) * i;
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(left + gw, y);
      ctx.stroke();
    }
  };

  if (preset === "latency-benchmark") {
    ctx.fillStyle = "#A1A19A";
    ctx.font = "500 11px 'Geist Mono', monospace";
    ctx.fillText("k6-load-test — 2,500 req/s · 60s steady state", 68, 22);

    ctx.fillStyle = "#F4F4F0";
    ctx.font = "600 15px 'Geist', sans-serif";
    ctx.fillText("Tail Latency & Memory Footprint Comparison", 28, 70);

    drawGrid(28, 96, 664, 185, 4);

    const metrics = [
      { label: "p50 Latency", before: 48, after: 14, unit: "ms", max: 160 },
      { label: "p95 Latency", before: 102, after: 36, unit: "ms", max: 160 },
      { label: "p99 Latency", before: 148, after: 53, unit: "ms", max: 160 },
      { label: "Heap Memory", before: 420, after: 38, unit: "MB", max: 460 },
    ];

    metrics.forEach((m, i) => {
      const baseX = 56 + i * 162;
      const baseY = 278;
      const maxH = 158;

      const hBefore = (m.before / m.max) * maxH;
      const hAfter = (m.after / m.max) * maxH;

      // Before bar
      ctx.fillStyle = "#3F3F3C";
      ctx.fillRect(baseX, baseY - hBefore, 42, hBefore);
      ctx.fillStyle = "#A1A19A";
      ctx.font = "500 11px 'Geist Mono', monospace";
      ctx.fillText(`${m.before}${m.unit}`, baseX, baseY - hBefore - 7);

      // After bar (Cobalt)
      ctx.fillStyle = "#2563EB";
      ctx.fillRect(baseX + 52, baseY - hAfter, 42, hAfter);
      ctx.fillStyle = "#60A5FA";
      ctx.fillText(`${m.after}${m.unit}`, baseX + 52, baseY - hAfter - 7);

      ctx.fillStyle = "#D4D4CE";
      ctx.font = "500 12px 'Geist', sans-serif";
      ctx.fillText(m.label, baseX, 304);
    });

    // Legend
    ctx.fillStyle = "#3F3F3C";
    ctx.fillRect(420, 58, 10, 10);
    ctx.fillStyle = "#A1A19A";
    ctx.font = "500 11px 'Geist Mono', monospace";
    ctx.fillText("3 Node Svcs + RMQ", 436, 67);

    ctx.fillStyle = "#2563EB";
    ctx.fillRect(574, 58, 10, 10);
    ctx.fillStyle = "#F4F4F0";
    ctx.fillText("1 Go + Postgres", 590, 67);
  } else if (preset === "frame-profiler") {
    ctx.fillStyle = "#A1A19A";
    ctx.font = "500 11px 'Geist Mono', monospace";
    ctx.fillText("instruments-trace — iPhone 16 Pro · 120Hz ProMotion", 68, 22);

    ctx.fillStyle = "#F4F4F0";
    ctx.font = "600 15px 'Geist', sans-serif";
    ctx.fillText("Gesture Drag Frame Render Time (ms)", 28, 70);

    drawGrid(28, 96, 664, 185, 4);

    // 8.3ms ProMotion budget dashed line
    const budgetY = 278 - (8.3 / 24) * 175;
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = "#10B981";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(28, budgetY);
    ctx.lineTo(692, budgetY);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = "#10B981";
    ctx.font = "500 10px 'Geist Mono', monospace";
    ctx.fillText("8.3ms BUDGET (120Hz)", 555, budgetY - 6);

    // JS Bridge spiky trace
    const jsSamples = [
      4.2, 6.8, 19.4, 21.8, 11.2, 7.5, 18.6, 22.1, 14.3, 8.9, 17.8, 19.9, 6.4, 15.2, 20.4, 9.1, 7.2,
    ];
    ctx.strokeStyle = "#71716B";
    ctx.lineWidth = 2;
    ctx.beginPath();
    jsSamples.forEach((v, idx) => {
      const x = 36 + idx * 40;
      const y = 278 - (v / 24) * 175;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Worklet smooth trace
    const workletSamples = [
      2.1, 2.3, 2.0, 2.4, 2.2, 1.9, 2.1, 2.5, 2.2, 2.0, 2.3, 2.1, 1.9, 2.2, 2.4, 2.1, 2.0,
    ];
    ctx.strokeStyle = "#2563EB";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    workletSamples.forEach((v, idx) => {
      const x = 36 + idx * 40;
      const y = 278 - (v / 24) * 175;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    ctx.fillStyle = "#A1A19A";
    ctx.font = "500 11px 'Geist Mono', monospace";
    ctx.fillText("JS-Thread setState (avg 14.1ms · drops)", 28, 314);
    ctx.fillStyle = "#60A5FA";
    ctx.fillText("UI-Thread Worklet (avg 2.1ms · locked 120fps)", 350, 314);
  } else if (preset === "ota-diff-bundle") {
    ctx.fillStyle = "#A1A19A";
    ctx.font = "500 11px 'Geist Mono', monospace";
    ctx.fillText("shipkit-ota-inspector — edge bundle transfer sizes", 68, 22);

    ctx.fillStyle = "#F4F4F0";
    ctx.font = "600 15px 'Geist', sans-serif";
    ctx.fillText("Payload Size Across Release Strategies", 28, 70);

    const bars = [
      { name: "Full Uncompressed JS Bundle", kb: 4820, color: "#3F3F3C", text: "4,820 KB" },
      { name: "Gzipped Hermes Bytecode", kb: 1640, color: "#575752", text: "1,640 KB" },
      {
        name: "ShipKit bsdiff Content-Hashed Patch",
        kb: 112,
        color: "#2563EB",
        text: "112 KB (-97%)",
      },
    ];

    bars.forEach((b, i) => {
      const y = 112 + i * 74;
      ctx.fillStyle = "#D4D4CE";
      ctx.font = "500 12px 'Geist', sans-serif";
      ctx.fillText(b.name, 28, y);

      ctx.fillStyle = "rgba(255,255,255,0.06)";
      ctx.fillRect(28, y + 10, 664, 28);

      const fillW = Math.max(18, (b.kb / 4820) * 664);
      ctx.fillStyle = b.color;
      ctx.fillRect(28, y + 10, fillW, 28);

      ctx.fillStyle = b.kb === 112 ? "#60A5FA" : "#E4E4DE";
      ctx.font = "500 11px 'Geist Mono', monospace";
      ctx.fillText(b.text, Math.min(585, 36 + fillW), y + 28);
    });
  } else {
    // sync-telemetry
    ctx.fillStyle = "#A1A19A";
    ctx.font = "500 11px 'Geist Mono', monospace";
    ctx.fillText("pulsepay-telemetry — 3G dead-zone simulation (240s window)", 68, 22);

    ctx.fillStyle = "#F4F4F0";
    ctx.font = "600 15px 'Geist', sans-serif";
    ctx.fillText("Local SQLite Outbox Queue vs. Successful Server Commits", 28, 70);

    drawGrid(28, 96, 664, 185, 4);

    // Outage shaded band
    ctx.fillStyle = "rgba(37, 99, 235, 0.12)";
    ctx.fillRect(190, 96, 250, 185);
    ctx.fillStyle = "#60A5FA";
    ctx.font = "500 10px 'Geist Mono', monospace";
    ctx.fillText("CELLULAR DROPOUT (110s)", 238, 114);

    // Queue depth bars
    const depth = [0, 0, 1, 0, 2, 5, 9, 14, 19, 24, 28, 12, 3, 0, 0, 0];
    depth.forEach((d, idx) => {
      const x = 42 + idx * 40;
      const bh = (d / 32) * 160;
      ctx.fillStyle = d > 0 ? "#2563EB" : "#27272A";
      ctx.fillRect(x, 278 - Math.max(3, bh), 24, Math.max(3, bh));
      if (d > 0) {
        ctx.fillStyle = "#D4D4CE";
        ctx.font = "500 10px 'Geist Mono', monospace";
        ctx.fillText(String(d), x + 5, 272 - bh);
      }
    });

    ctx.fillStyle = "#A1A19A";
    ctx.font = "500 11px 'Geist Mono', monospace";
    ctx.fillText("t=0s (Online)", 28, 306);
    ctx.fillText("t=120s (Offline Queueing)", 228, 306);
    ctx.fillStyle = "#10B981";
    ctx.fillText("t=195s (FIFO Burst Sync · 0 Lost)", 468, 306);
  }

  return canvas.toDataURL("image/png");
}
