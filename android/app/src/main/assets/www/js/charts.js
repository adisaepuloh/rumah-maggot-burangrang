/**
 * Grafik Produksi Offline (SVG Responsive Chart Engine, tanpa CDN)
 * Rumah Maggot Burangrang
 */
(function (global) {
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  /**
   * Merender Grouped Bar Chart SVG yang responsif & offline-ready.
   * series: [{ label, color, values: [number...] }]
   */
  function renderGroupedBarChart(containerEl, labels, series, unit = 'kg') {
    if (!containerEl) return;
    if (!labels.length) {
      containerEl.innerHTML = '<div class="empty-state">Belum ada data pada periode ini.</div>';
      return;
    }

    const barCount = labels.length;
    const seriesCount = series.length;
    const width = Math.max(360, barCount * (seriesCount * 16 + 24) + 64);
    const height = 220;
    const padL = 42;
    const padR = 16;
    const padT = 18;
    const padB = 38;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const allVals = series.flatMap(s => s.values);
    const maxVal = Math.max(5, ...allVals);
    const niceMax = Math.ceil(maxVal / 5) * 5;

    let svg = `<svg viewBox="0 0 ${width} ${height}" width="100%" style="min-width:${Math.min(width, 340)}px; height:auto; display:block;">`;

    // Horizontal grid lines & Y axis labels
    const ticks = 4;
    for (let i = 0; i <= ticks; i++) {
      const val = (niceMax / ticks) * i;
      const y = padT + plotH - (val / niceMax) * plotH;
      svg += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1" />`;
      svg += `<text x="${padL - 6}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10" fill="#64748b">${val.toFixed(0)}</text>`;
    }

    // Bars
    const groupW = plotW / barCount;
    const barW = Math.min(18, Math.max(7, (groupW - 10) / seriesCount));

    labels.forEach((lbl, idx) => {
      const groupX = padL + idx * groupW;
      const totalBarsW = barW * seriesCount + (seriesCount - 1) * 3;
      const startX = groupX + (groupW - totalBarsW) / 2;

      series.forEach((s, sIdx) => {
        const v = Number(s.values[idx] || 0);
        const h = (v / niceMax) * plotH;
        const x = startX + sIdx * (barW + 3);
        const y = padT + plotH - h;
        svg += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(1, h).toFixed(1)}" rx="3" fill="${s.color}">
          <title>${escapeHtml(lbl)} • ${escapeHtml(s.label)}: ${v.toFixed(1)} ${unit}</title>
        </rect>`;
        if (v > 0 && barCount <= 10) {
          svg += `<text x="${(x + barW / 2).toFixed(1)}" y="${(y - 4).toFixed(1)}" text-anchor="middle" font-size="9" fill="#334155">${v.toFixed(1)}</text>`;
        }
      });

      // X axis label
      svg += `<text x="${(groupX + groupW / 2).toFixed(1)}" y="${height - 14}" text-anchor="middle" font-size="10" fill="#475569">${escapeHtml(lbl)}</text>`;
    });

    svg += `</svg>`;

    const legendHtml = `<div class="chart-legend">${series.map(s =>
      `<span class="legend-item"><span class="legend-dot" style="background:${s.color}"></span>${escapeHtml(s.label)}</span>`
    ).join('')}</div>`;

    containerEl.innerHTML = `<div class="chart-box">${svg}</div>${legendHtml}`;
  }

  global.RMB_CHARTS = { renderGroupedBarChart };
})(window);
