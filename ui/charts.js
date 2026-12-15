/**
 * AstroLife - Interactive South Indian Chart, Navamsa & Cosmic Zodiac Wheel Renderers
 */
(function (global) {
  'use strict';

  const D = global.AstroData;

  function renderSouthIndianChart(containerEl, boxes, centerTitleTa, centerSubTa, chartKind) {
    if (!containerEl) return;

    const gridCells = D.SOUTH_INDIAN_GRID.map((rasiId, idx) => {
      // Center 2x2 merged area: render once at idx === 5, skip 6, 9, 10
      if (rasiId === -1) {
        if (idx === 5) {
          return `
            <div class="si-center">
              <div class="si-center-mandala">ॐ</div>
              <div class="si-center-title tamil-serif">${centerTitleTa}</div>
              <div class="si-center-sub">${centerSubTa}</div>
            </div>
          `;
        }
        return '';
      }

      const box = boxes[rasiId];
      const grahaPills = box.grahas.map((g) => {
        const flags = [];
        if (g.isRetro && g.id !== 'rahu' && g.id !== 'ketu') flags.push('வ');
        if (g.isCombust) flags.push('அ');
        if (g.dignity.code === 'exalted') flags.push('↑');
        else if (g.dignity.code === 'debilitated') flags.push('↓');
        else if (g.dignity.code === 'own' || g.dignity.code === 'moolatrikona') flags.push('★');
        const flagStr = flags.length ? `<sup>(${flags.join(',')})</sup>` : '';
        return `
          <span class="graha-pill" data-graha="${g.id}" style="--g-color:${g.meta.color}" title="${g.meta.ta} (${g.meta.en}) - ${g.dms} - ${g.dignity.ta}">
            ${g.meta.shortTa}${flagStr}
          </span>
        `;
      }).join('');

      const lagnaBadge = box.isLagna ? `<span class="lagna-tag">லக்</span>` : '';
      const houseTag = box.houseNum ? `<span class="house-num">${box.houseNum}</span>` : '';

      return `
        <div class="si-cell ${box.isLagna ? 'is-lagna' : ''}" data-rasi="${rasiId}" data-chart="${chartKind}">
          <div class="si-cell-head">
            <span class="si-rasi-name">${box.rasi.shortTa}</span>
            ${houseTag}
            ${lagnaBadge}
          </div>
          <div class="si-cell-body">
            ${grahaPills || '<span class="si-empty">·</span>'}
          </div>
        </div>
      `;
    }).join('');

    containerEl.innerHTML = `<div class="si-grid">${gridCells}</div>`;
  }

  /**
   * Animated SVG Cosmic Zodiac Wheel showing exact sidereal degree positions
   */
  function renderCosmicWheel(containerEl, chart) {
    if (!containerEl) return;
    const size = 340;
    const cx = size / 2;
    const cy = size / 2;
    const rOuter = 152;
    const rInner = 112;
    const rPlanet = 86;

    const toRad = (deg) => ((deg - 90) * Math.PI) / 180; // 0° Mesha at top, clockwise

    let segmentsSvg = '';
    for (let i = 0; i < 12; i++) {
      const a1 = toRad(i * 30);
      const a2 = toRad((i + 1) * 30);
      const x1o = cx + rOuter * Math.cos(a1), y1o = cy + rOuter * Math.sin(a1);
      const x2o = cx + rOuter * Math.cos(a2), y2o = cy + rOuter * Math.sin(a2);
      const x1i = cx + rInner * Math.cos(a1), y1i = cy + rInner * Math.sin(a1);
      const x2i = cx + rInner * Math.cos(a2), y2i = cy + rInner * Math.sin(a2);

      const isLagna = i === chart.lagna.rasi.id;
      const isMoon = i === chart.moonRasi.id;
      const fill = isLagna ? 'rgba(245, 158, 11, 0.22)' : (isMoon ? 'rgba(56, 189, 248, 0.16)' : 'rgba(255, 255, 255, 0.03)');
      const stroke = isLagna ? 'rgba(251, 191, 36, 0.7)' : 'rgba(148, 163, 184, 0.25)';

      const midA = toRad(i * 30 + 15);
      const tx = cx + ((rOuter + rInner) / 2) * Math.cos(midA);
      const ty = cy + ((rOuter + rInner) / 2) * Math.sin(midA);

      segmentsSvg += `
        <path d="M ${x1i.toFixed(1)} ${y1i.toFixed(1)} L ${x1o.toFixed(1)} ${y1o.toFixed(1)} A ${rOuter} ${rOuter} 0 0 1 ${x2o.toFixed(1)} ${y2o.toFixed(1)} L ${x2i.toFixed(1)} ${y2i.toFixed(1)} A ${rInner} ${rInner} 0 0 0 ${x1i.toFixed(1)} ${y1i.toFixed(1)} Z"
              fill="${fill}" stroke="${stroke}" stroke-width="1"/>
        <text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" dominant-baseline="central"
              fill="#e2e8f0" font-size="9.5" font-weight="600" class="wheel-rasi-label">
          ${D.RASIS[i].shortTa}
        </text>
      `;
    }

    // Lagna pointer
    const lagA = toRad(chart.lagna.sidLon);
    const lx1 = cx + (rInner - 4) * Math.cos(lagA), ly1 = cy + (rInner - 4) * Math.sin(lagA);
    const lx2 = cx + (rOuter + 6) * Math.cos(lagA), ly2 = cy + (rOuter + 6) * Math.sin(lagA);

    // Planet dots (resolve angular overlaps gently)
    const sorted = D.GRAHA_ORDER.map((id) => ({
      id,
      lon: chart.grahaTable[id].sidLon,
      meta: D.GRAHAS[id]
    })).sort((a, b) => a.lon - b.lon);

    let planetsSvg = '';
    sorted.forEach((p, idx) => {
      // Stagger radius slightly if close to previous planet
      let rad = rPlanet;
      if (idx > 0 && Math.abs(p.lon - sorted[idx - 1].lon) < 13) {
        rad = (idx % 2 === 0) ? rPlanet : rPlanet - 20;
      }
      const a = toRad(p.lon);
      const px = cx + rad * Math.cos(a);
      const py = cy + rad * Math.sin(a);
      const ox = cx + rInner * Math.cos(a);
      const oy = cy + rInner * Math.sin(a);

      planetsSvg += `
        <line x1="${ox.toFixed(1)}" y1="${oy.toFixed(1)}" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}"
              stroke="${p.meta.color}" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="2,2"/>
        <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="11" fill="#0b1124" stroke="${p.meta.color}" stroke-width="1.6"/>
        <text x="${px.toFixed(1)}" y="${py.toFixed(1)}" text-anchor="middle" dominant-baseline="central"
              fill="${p.meta.color}" font-size="9" font-weight="700">
          ${p.meta.shortTa}
        </text>
      `;
    });

    containerEl.innerHTML = `
      <svg viewBox="0 0 ${size} ${size}" class="cosmic-wheel-svg" role="img" aria-label="Sidereal Zodiac Wheel">
        <defs>
          <radialGradient id="wheelGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.18"/>
            <stop offset="70%" stop-color="#6366f1" stop-opacity="0.06"/>
            <stop offset="100%" stop-color="transparent"/>
          </radialGradient>
        </defs>
        <circle cx="${cx}" cy="${cy}" r="${rOuter + 8}" fill="url(#wheelGlow)"/>
        <circle cx="${cx}" cy="${cy}" r="${rInner}" fill="none" stroke="rgba(251,191,36,0.25)" stroke-width="1"/>
        <circle cx="${cx}" cy="${cy}" r="42" fill="rgba(15,23,42,0.85)" stroke="rgba(251,191,36,0.4)" stroke-width="1.2"/>
        ${segmentsSvg}
        <line x1="${lx1.toFixed(1)}" y1="${ly1.toFixed(1)}" x2="${lx2.toFixed(1)}" y2="${ly2.toFixed(1)}"
              stroke="#fbbf24" stroke-width="2.4"/>
        ${planetsSvg}
        <text x="${cx}" y="${cy - 6}" text-anchor="middle" fill="#fbbf24" font-size="11" font-weight="700">${chart.lagna.rasi.meta.shortTa}</text>
        <text x="${cx}" y="${cy + 10}" text-anchor="middle" fill="#94a3b8" font-size="8.5">${chart.lagna.dms.slice(0, 6)}</text>
      </svg>
    `;
  }

  /**
   * Bind hover cross-highlighting between Rasi, Navamsa, and Planetary Table
   */
  function bindChartHoverSync(rootEl) {
    if (!rootEl) return;
    rootEl.addEventListener('mouseover', (e) => {
      const pill = e.target.closest('[data-graha]');
      if (!pill) return;
      const gId = pill.getAttribute('data-graha');
      rootEl.querySelectorAll(`[data-graha="${gId}"]`).forEach((el) => el.classList.add('graha-active'));
    });
    rootEl.addEventListener('mouseout', (e) => {
      const pill = e.target.closest('[data-graha]');
      if (!pill) return;
      rootEl.querySelectorAll('.graha-active').forEach((el) => el.classList.remove('graha-active'));
    });
  }

  global.AstroCharts = {
    renderSouthIndianChart,
    renderCosmicWheel,
    bindChartHoverSync
  };
})(window);
