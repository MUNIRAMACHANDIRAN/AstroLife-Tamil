/**
 * AstroLife - Main Single Page Application Controller
 */
(function (global) {
  'use strict';

  const L = global.AstroLocations;
  const D = global.AstroData;
  const E = global.AstroEphemeris;
  const V = global.AstroVedic;
  const C = global.AstroCharts;
  const Cust = global.AstroCustomizer;
  const SP = global.AstroSharePrint;
  const Admin = global.AstroAdmin;

  const HISTORY_KEY = 'astrolife_history_v1';
  const THEME_KEY = 'astrolife_theme_v1';

  let currentChart = null;
  let currentSession = Admin.loadSession();
  let currentBranding = Cust.loadBranding();
  let tempHeaderImg = currentBranding.headerImage || '';
  let tempFooterImg = currentBranding.footerImage || '';
  let isA4Preview = false;
  let pendingInput = null;
  let currentReportMode = 'both';
  let currentBabyGender = 'all';

  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.add('hidden'), 3200);
  }

  /* ========================================================================
     1. Animated Cosmic Starfield Canvas
     ======================================================================== */
  function initStarfield() {
    const canvas = $('starfieldCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let stars = [];
    let w = 0, h = 0;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const count = Math.min(110, Math.floor((w * h) / 14000));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.5 + 0.4,
        alpha: Math.random() * 0.8 + 0.2,
        speed: (Math.random() * 0.015 + 0.005) * (Math.random() < 0.5 ? 1 : -1),
        gold: Math.random() < 0.22
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.alpha += s.speed;
        if (s.alpha > 0.95 || s.alpha < 0.15) s.speed *= -1;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.gold
          ? `rgba(253, 230, 138, ${s.alpha.toFixed(2)})`
          : `rgba(226, 232, 240, ${s.alpha.toFixed(2)})`;
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(draw);
  }

  /* ========================================================================
     2. Live Today's Panchangam Pill
     ======================================================================== */
  function updateLivePanchangPill() {
    const now = new Date();
    const snap = E.computeChartSnapshot({
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
      hour: now.getHours(),
      minute: now.getMinutes(),
      second: now.getSeconds(),
      lat: 13.0827,
      lon: 80.2707,
      tz: 5.5
    });
    const p = V.computePanchangam(snap, {
      hour: now.getHours(),
      minute: now.getMinutes(),
      second: now.getSeconds(),
      tz: 5.5
    });
    const rasi = V.getRasi(snap.grahas.moon.sidLon);
    $('livePanchangText').textContent =
      `இன்று: ${p.tamilCal.month.ta} ${p.tamilCal.day} • ${p.weekday.ta} • ${p.nakshatra.meta.ta} • ${p.tithi.ta} • ${rasi.meta.ta}`;
  }

  /* ========================================================================
     3. Cascading Country -> State -> District Prefill & Search
     ======================================================================== */
  function initLocations() {
    const selCountry = $('selCountry');
    const selState = $('selState');
    const selDistrict = $('selDistrict');

    selCountry.innerHTML = L.LOCATIONS_DB.map((c, idx) =>
      `<option value="${idx}">${c.countryTa} (${c.country})</option>`
    ).join('');

    function populateStates(countryIdx, targetStateIdx = 0, targetDistIdx = 0) {
      const c = L.LOCATIONS_DB[countryIdx] || L.LOCATIONS_DB[0];
      selState.innerHTML = c.states.map((s, idx) =>
        `<option value="${idx}">${s.stateTa} (${s.state})</option>`
      ).join('');
      selState.value = String(targetStateIdx);
      populateDistricts(countryIdx, targetStateIdx, targetDistIdx);
    }

    function populateDistricts(countryIdx, stateIdx, targetDistIdx = 0) {
      const c = L.LOCATIONS_DB[countryIdx] || L.LOCATIONS_DB[0];
      const s = c.states[stateIdx] || c.states[0];
      selDistrict.innerHTML = s.districts.map((d, idx) =>
        `<option value="${idx}">${d.ta} (${d.name})</option>`
      ).join('');
      selDistrict.value = String(targetDistIdx);
      applyDistrictCoords(countryIdx, stateIdx, targetDistIdx);
    }

    function applyDistrictCoords(countryIdx, stateIdx, distIdx) {
      const c = L.LOCATIONS_DB[countryIdx];
      const s = c && c.states[stateIdx];
      const d = s && s.districts[distIdx];
      if (!d) return;
      $('inpLat').value = d.lat.toFixed(4);
      $('inpLon').value = d.lon.toFixed(4);
      $('inpTz').value = d.tz;
    }

    selCountry.addEventListener('change', () => populateStates(Number(selCountry.value), 0, 0));
    selState.addEventListener('change', () => populateDistricts(Number(selCountry.value), Number(selState.value), 0));
    selDistrict.addEventListener('change', () => applyDistrictCoords(Number(selCountry.value), Number(selState.value), Number(selDistrict.value)));

    // Default prefill: India (0) -> Tamil Nadu (0) -> Chennai (0)
    selCountry.value = '0';
    populateStates(0, 0, 0);

    // Quick Location Search
    const searchInp = $('inpLocSearch');
    const dropdown = $('locSearchResults');

    searchInp.addEventListener('input', () => {
      const q = searchInp.value.trim().toLowerCase();
      if (q.length < 2) {
        dropdown.classList.add('hidden');
        return;
      }
      const matches = L.FLAT_LOCATIONS.filter((item) =>
        item.label.toLowerCase().includes(q) || item.labelTa.includes(q)
      ).slice(0, 12);

      if (!matches.length) {
        dropdown.innerHTML = `<div class="search-item"><span>பொருந்தும் ஊர் கிடைக்கவில்லை</span></div>`;
      } else {
        dropdown.innerHTML = matches.map((m, i) => `
          <div class="search-item" data-idx="${i}">
            <span><strong>${escapeHtml(m.districtTa)}</strong> (${escapeHtml(m.district)})</span>
            <small>${escapeHtml(m.state)}, ${escapeHtml(m.country)}</small>
          </div>
        `).join('');
        dropdown._matches = matches;
      }
      dropdown.classList.remove('hidden');
    });

    dropdown.addEventListener('click', (e) => {
      const row = e.target.closest('.search-item');
      if (!row || !dropdown._matches) return;
      const item = dropdown._matches[Number(row.getAttribute('data-idx'))];
      if (!item) return;

      const cIdx = L.LOCATIONS_DB.findIndex((c) => c.country === item.country);
      const sIdx = L.LOCATIONS_DB[cIdx].states.findIndex((s) => s.state === item.state);
      const dIdx = L.LOCATIONS_DB[cIdx].states[sIdx].districts.findIndex((d) => d.name === item.district);

      selCountry.value = String(cIdx);
      populateStates(cIdx, sIdx, dIdx);
      searchInp.value = `${item.districtTa} (${item.district})`;
      dropdown.classList.add('hidden');
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-wrap')) dropdown.classList.add('hidden');
    });

    // GPS Button
    $('btnUseGPS').addEventListener('click', () => {
      if (!navigator.geolocation) {
        showToast('உங்கள் உலாவியில் GPS வசதி இல்லை.');
        return;
      }
      showToast('தற்போதைய இடம் பெறப்படுகிறது...');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          $('inpLat').value = pos.coords.latitude.toFixed(4);
          $('inpLon').value = pos.coords.longitude.toFixed(4);
          $('inpTz').value = (-new Date().getTimezoneOffset() / 60).toFixed(1).replace(/\.0$/, '');
          $('inpLocSearch').value = 'GPS தற்போதைய இடம்';
          showToast('தற்போதைய அட்சரேகை/தீர்க்கரேகை நிரப்பப்பட்டது!');
        },
        () => showToast('இடம் அனுமதி மறுக்கப்பட்டது அல்லது கிடைக்கவில்லை.')
      );
    });
  }

  /* ========================================================================
     4. Form Presets & Submission -> Generate Horoscope
     ======================================================================== */
  function setFormToDate(dt) {
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    $('inpDate').value = `${yyyy}-${mm}-${dd}`;

    const h24 = dt.getHours();
    const ampm = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    $('inpHour12').value = String(h12);
    $('inpMinute').value = String(dt.getMinutes());
    $('inpSecond').value = String(dt.getSeconds());
    $('inpAmPm').value = ampm;
  }

  function readFormInput() {
    const name = $('inpName').value.trim();
    const gender = $('inpGender').value;
    const dateVal = $('inpDate').value;
    const h12 = Number($('inpHour12').value);
    const minute = Number($('inpMinute').value || 0);
    const second = Number($('inpSecond').value || 0);
    const ampm = $('inpAmPm').value;
    const lat = Number($('inpLat').value);
    const lon = Number($('inpLon').value);
    const tz = Number($('inpTz').value);
    const ayanamsaMode = $('inpAyanamsa').value;
    const useTrueNode = $('inpNodeType').value === 'true';

    if (!name) return { error: 'தயவுசெய்து பெயரை உள்ளிடவும் (Please enter Full Name).' };
    if (!dateVal) return { error: 'தயவுசெய்து பிறந்த தேதியைத் தேர்ந்தெடுக்கவும் (Please select Date of Birth).' };
    if (isNaN(minute) || minute < 0 || minute > 59 || isNaN(second) || second < 0 || second > 59) {
      return { error: 'நிமிடம் மற்றும் விநாடி 0 முதல் 59 வரை இருக்க வேண்டும்.' };
    }
    if (isNaN(lat) || lat < -66 || lat > 66 || isNaN(lon) || lon < -180 || lon > 180 || isNaN(tz)) {
      return { error: 'சரியான அட்சரேகை, தீர்க்கரேகை மற்றும் நேர மண்டலத்தை உள்ளிடவும்.' };
    }

    const [year, month, day] = dateVal.split('-').map(Number);
    let hour = h12 % 12;
    if (ampm === 'PM') hour += 12;

    const c = L.LOCATIONS_DB[Number($('selCountry').value)];
    const s = c && c.states[Number($('selState').value)];
    const d = s && s.districts[Number($('selDistrict').value)];
    const locationLabel = ($('inpLocSearch').value.includes('GPS'))
      ? `GPS (${lat.toFixed(2)}, ${lon.toFixed(2)})`
      : (d ? `${d.ta} (${d.name}), ${s.stateTa}, ${c.countryTa}` : `${lat.toFixed(2)}, ${lon.toFixed(2)}`);

    return {
      name, gender, year, month, day, hour, minute, second,
      lat, lon, tz, ayanamsaMode, useTrueNode, locationLabel
    };
  }

  function switchTab(target) {
    document.body.classList.remove('view-all');
    $('viewAllLabel').textContent = 'முழு பார்வை (All)';
    document.querySelectorAll('.dash-tab').forEach((b) => b.classList.toggle('active', b.getAttribute('data-tab') === target));
    document.querySelectorAll('.tab-panel').forEach((p) => {
      p.classList.toggle('active', p.getAttribute('data-panel') === target);
    });
  }

  function applyReportModeView(mode) {
    currentReportMode = mode || 'both';
    const isSep = currentReportMode === 'numerology' || currentReportMode === 'star';

    // Show/hide tabs when viewing separate Numerology or Birth Star report
    document.querySelectorAll('.dash-tab').forEach((btn) => {
      const t = btn.getAttribute('data-tab');
      if (isSep) {
        btn.style.display = (t === 'babynames') ? '' : 'none';
      } else {
        btn.style.display = '';
      }
    });

    $('numerologySectionCard').classList.toggle('hidden', currentReportMode === 'star');
    $('birthStarNameBanner').classList.toggle('hidden', currentReportMode === 'numerology');

    const banner = $('reportModeBanner');
    if (currentReportMode === 'numerology') {
      banner.innerHTML = `
        <div class="mode-banner-row">
          <div><strong>🔢 எண் கணிதப் பெயர் அறிக்கை (Numerology Separate Report)</strong> — பிறவி எண், விதி எண் &amp; எண் கணிதப் பெயர்கள்</div>
          <button type="button" id="btnSwitchToFullReport" class="btn btn-gold btn-sm">✨ முழு ஜாதகம் &amp; நட்சத்திரம் காண்க</button>
        </div>`;
      banner.classList.remove('hidden');
      $('selBabyMode').value = 'numerology';
      switchTab('babynames');
    } else if (currentReportMode === 'star') {
      banner.innerHTML = `
        <div class="mode-banner-row">
          <div><strong>🌟 நட்சத்திரப் பெயர் அறிக்கை (Birth Star Name Separate Report)</strong> — ஜென்ம நட்சத்திரம், பாத எழுத்து &amp; பெயர்கள்</div>
          <button type="button" id="btnSwitchToFullReport" class="btn btn-gold btn-sm">✨ முழு ஜாதகம் &amp; எண் கணிதம் காண்க</button>
        </div>`;
      banner.classList.remove('hidden');
      $('selBabyMode').value = 'star';
      switchTab('babynames');
    } else {
      banner.innerHTML = `
        <div class="mode-banner-row">
          <div><strong>✨ இரண்டும் சேர்ந்த முழு அறிக்கை (Both: Numerology + Birth Star + Full Horoscope)</strong></div>
        </div>`;
      banner.classList.remove('hidden');
      $('selBabyMode').value = 'both';
      switchTab('overview');
    }

    const swBtn = $('btnSwitchToFullReport');
    if (swBtn) {
      swBtn.addEventListener('click', () => {
        applyReportModeView('both');
        renderBabyNamesGrid(currentChart);
        SP.renderA4SingleSheet(currentChart, currentBranding, 'both', currentBabyGender);
        applyPermissionsToUI(currentSession);
      });
    }
  }

  function runGeneration(input, skipLoader = false, reportMode = 'both', babyGender = 'all') {
    const errEl = $('formError');
    errEl.classList.add('hidden');
    currentReportMode = reportMode;
    currentBabyGender = babyGender;

    const execute = () => {
      currentChart = V.generateHoroscope(input);
      $('selBabyGender').value = currentBabyGender;
      renderDashboard(currentChart);
      applyReportModeView(currentReportMode);
      renderBabyNamesGrid(currentChart);
      SP.renderA4SingleSheet(currentChart, currentBranding, currentReportMode, currentBabyGender);
      applyPermissionsToUI(currentSession);
      saveToHistory(input);
      $('inputSection').classList.add('hidden');
      $('resultSection').classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (skipLoader) {
      execute();
      return;
    }

    $('calcOverlay').classList.remove('hidden');
    setTimeout(() => {
      $('calcOverlay').classList.add('hidden');
      execute();
    }, 480);
  }

  /* ========================================================================
     5. Render Complete Horoscope Dashboard
     ======================================================================== */
  function renderDashboard(chart) {
    Cust.applyBrandingToReport(currentBranding);

    const inp = chart.input;
    const p = chart.panchangam;
    const dobStr = `${String(inp.day).padStart(2, '0')}-${String(inp.month).padStart(2, '0')}-${inp.year}`;
    const ampm = inp.hour >= 12 ? 'PM' : 'AM';
    const h12 = inp.hour % 12 === 0 ? 12 : inp.hour % 12;
    const tobStr = `${String(h12).padStart(2, '0')}:${String(inp.minute).padStart(2, '0')}:${String(inp.second || 0).padStart(2, '0')} ${ampm}`;
    const genderTa = inp.gender === 'female' ? 'பெண்' : inp.gender === 'male' ? 'ஆண்' : 'மற்றவை';

    // Native Banner
    $('nativeBanner').innerHTML = `
      <div class="native-main">
        <h2 class="tamil-serif">${escapeHtml(inp.name)} <small style="font-size:0.75em;opacity:0.75">(${genderTa})</small></h2>
        <div class="native-meta">
          <span>📅 <strong>${dobStr}</strong> (${p.tamilCal.year.ta} — ${p.tamilCal.month.ta} ${p.tamilCal.day})</span>
          <span>⏰ <strong>${tobStr}</strong> (${p.weekday.ta})</span>
          <span>📍 <strong>${escapeHtml(inp.locationLabel)}</strong></span>
          <span>🌐 ${inp.lat.toFixed(3)}°N, ${inp.lon.toFixed(3)}°E (UTC${inp.tz >= 0 ? '+' : ''}${inp.tz})</span>
        </div>
      </div>
      <div class="native-badges">
        <span class="badge-pill gold">லக்னம்: ${chart.lagna.rasi.meta.ta}</span>
        <span class="badge-pill">ராசி: ${chart.moonRasi.meta.ta}</span>
        <span class="badge-pill">நட்சத்திரம்: ${chart.moonNak.meta.ta} (${chart.moonNak.pada})</span>
      </div>
    `;

    // KPI Cards
    $('kpiGrid').innerHTML = [
      { lbl: 'லக்னம் (Ascendant)', val: chart.lagna.rasi.meta.ta, sub: `${chart.lagna.dms} • அதிபதி: ${D.GRAHAS[chart.lagna.rasi.meta.lord].ta}` },
      { lbl: 'ஜென்ம ராசி (Moon Sign)', val: chart.moonRasi.meta.ta, sub: `${chart.moonRasi.meta.en} • அதிபதி: ${D.GRAHAS[chart.moonRasi.meta.lord].ta}` },
      { lbl: 'நட்சத்திரம் & பாதம்', val: `${chart.moonNak.meta.ta} (${chart.moonNak.pada}-ம் பாதம்)`, sub: `நாம எழுத்து: "${chart.moonNak.syllable}" • அதிபதி: ${D.GRAHAS[chart.moonNak.meta.lord].ta}` },
      { lbl: 'பிறப்பு தசா இருப்பு', val: `${chart.dasa.birthDasaLord.ta} தசை`, sub: chart.dasa.balanceAtBirth.textTa },
      { lbl: 'நடப்பு தசை - புத்தி', val: `${chart.dasa.current.maha.ta} - ${chart.dasa.current.bhukti ? chart.dasa.current.bhukti.ta : ''}`, sub: chart.dasa.current.bhukti ? `${chart.dasa.current.bhukti.startStr} – ${chart.dasa.current.bhukti.endStr}` : '' },
      { lbl: 'அயனாம்சம் (Lahiri/Mode)', val: E.formatDMS(chart.snapshot.ayanamsa.trueAyanamsa), sub: `${inp.ayanamsaMode.toUpperCase()} • ${inp.useTrueNode ? 'True Node' : 'Mean Node'}` }
    ].map((k) => `
      <div class="kpi-card">
        <div class="kpi-label">${k.lbl}</div>
        <div class="kpi-val tamil-serif">${k.val}</div>
        <div class="kpi-sub">${k.sub}</div>
      </div>
    `).join('');

    // Charts
    C.renderSouthIndianChart($('rasiChartBox'), chart.rasiBoxes, 'ராசி', `${chart.lagna.rasi.meta.shortTa} லக்னம்`, 'rasi');
    C.renderSouthIndianChart($('navamsaChartBox'), chart.navamsaBoxes, 'நவாம்சம்', `${chart.lagna.navamsa.meta.shortTa} லக்னம்`, 'navamsa');
    C.renderCosmicWheel($('cosmicWheelBox'), chart);

    // Panchangam
    const weekdayNote = p.isBeforeSunrise
      ? `சூரிய உதயத்திற்கு முன் பிறப்பு (ஆங்கில கிழமை: ${p.civilWeekday.ta})`
      : `அதிபதி: ${D.GRAHAS[p.weekday.lord].ta}`;

    $('panchangamGrid').innerHTML = [
      { lbl: 'தமிழ் ஆண்டு & மாதம்', val: `${p.tamilCal.year.ta} — ${p.tamilCal.month.ta} ${p.tamilCal.day}`, sub: `${p.tamilCal.year.en} • ${p.tamilCal.month.en}` },
      { lbl: 'ஜோதிட கிழமை (Vedic Day)', val: p.weekday.ta, sub: weekdayNote },
      { lbl: 'பட்சம் & திதி (Tithi)', val: `${p.tithi.ta}`, sub: `${p.pakshaTa} (${p.tithi.remPct.toFixed(0)}% மீதம், ~${p.tithi.endTimeFormatted} வரை)` },
      { lbl: 'நட்சத்திரம் (Nakshatra)', val: `${p.nakshatra.meta.ta} (${p.nakshatra.pada}-ம் பாதம்)`, sub: `${p.nakshatra.remPct.toFixed(0)}% இருப்பு (~${p.nakshatra.endTimeFormatted} வரை)` },
      { lbl: 'நித்ய யோகம் (Yoga)', val: p.yoga.ta, sub: `${p.yoga.natureTa} (${p.yoga.remPct.toFixed(0)}% மீதம்)` },
      { lbl: 'கரணம் (Karana)', val: p.karana.ta, sub: p.karana.en },
      { lbl: 'சூரிய உதயம் / அஸ்தமனம்', val: `${p.sunrise} / ${p.sunset}`, sub: `பகல் பொழுது: ${p.dinamanaHours.toFixed(2)} மணி` },
      { lbl: 'ராகு / எமகண்டம் / குளிகை', val: `ராகு: ${p.rahuKalam}`, sub: `எம: ${p.yamagandam} | குளிகை: ${p.kuligai}` }
    ].map((t) => `
      <div class="info-tile">
        <div class="lbl">${t.lbl}</div>
        <div class="val">${t.val}</div>
        <div class="sub">${t.sub}</div>
      </div>
    `).join('');

    // Nakshatra Traits
    const mMeta = chart.moonNak.meta;
    $('nakshatraTraitsGrid').innerHTML = [
      { lbl: 'கணம் (Gana)', val: mMeta.ganaTa, sub: mMeta.gana },
      { lbl: 'மிருகம் / யோனி (Yoni)', val: mMeta.yoniTa, sub: mMeta.yoni },
      { lbl: 'ரஜ்ஜு (Rajju)', val: mMeta.rajjuTa, sub: 'திருமணப் பொருத்த முக்கிய கூறு' },
      { lbl: 'நாடி (Nadi)', val: mMeta.nadiTa, sub: mMeta.nadi },
      { lbl: 'பட்சி & விருட்சம்', val: `${mMeta.birdTa} / ${mMeta.treeTa}`, sub: 'நட்சத்திர பறவை & மரம்' },
      { lbl: 'அதிதேவதை & நாம எழுத்து', val: mMeta.deityTa, sub: `பாத எழுத்துக்கள்: ${mMeta.padas.join(', ')} (தற்போது: ${chart.moonNak.syllable})` }
    ].map((t) => `
      <div class="info-tile">
        <div class="lbl">${t.lbl}</div>
        <div class="val">${t.val}</div>
        <div class="sub">${t.sub}</div>
      </div>
    `).join('');

    // Graha Table
    $('grahaTableBody').innerHTML = D.GRAHA_ORDER.map((id) => {
      const g = chart.grahaTable[id];
      const digCls = g.dignity.score >= 75 ? 'dignity-high' : g.dignity.score >= 50 ? 'dignity-mid' : 'dignity-low';
      const notes = [];
      if (g.isRetro && id !== 'rahu' && id !== 'ketu') notes.push('வக்ரம் (R)');
      if (id === 'rahu' || id === 'ketu') notes.push('எப்போதும் வக்ரம்');
      if (g.isCombust) notes.push('அஸ்தமனம்');
      if (!notes.length) notes.push('நேர் கதி');

      return `
        <tr data-graha="${g.id}">
          <td><strong style="color:${g.meta.color}">${g.meta.symbol} ${g.meta.ta}</strong> <small>(${g.meta.en})</small></td>
          <td>${g.rasi.meta.ta} <small>(${g.rasi.meta.symbol})</small></td>
          <td>${g.dms}</td>
          <td>${g.nakshatra.meta.ta} — ${g.nakshatra.pada}</td>
          <td><strong>${g.house}</strong>-ம் வீடு</td>
          <td>${g.navamsa.meta.ta}</td>
          <td><span class="dignity-badge ${digCls}">${g.dignity.ta}</span></td>
          <td>${notes.join(', ')}</td>
        </tr>
      `;
    }).join('');

    // 12 Bhavas
    $('bhavaGrid').innerHTML = chart.predictions.bhavaAnalysis.map((b) => `
      <div class="bhava-card">
        <div class="bhava-head">
          <span>${b.num}. ${b.ta}</span>
          <span>${b.rasiTa}</span>
        </div>
        <div class="bhava-domain">${b.domainTa}</div>
        <div class="bhava-meta">
          <div><strong>அதிபதி:</strong> ${b.lordTa} (${b.lordHouse}-ல், ${b.lordDignity})</div>
          <div><strong>உள்ள கிரகங்கள்:</strong> ${b.occupantsTa}</div>
          <div><strong>பாவ வலிமை:</strong> ${b.statusTa}</div>
        </div>
      </div>
    `).join('');

    // Dasa-Bhukti-Antardasa
    const curD = chart.dasa.current;
    $('currentDasaBanner').innerHTML = `
      <div class="card-head">
        <h3 class="tamil-serif">⚡ தற்போது நடைபெறும் தசா - புத்தி - அந்தரம்</h3>
        <span class="badge-pill gold">பிறப்பு தசா இருப்பு: ${chart.dasa.birthDasaLord.ta} ${chart.dasa.balanceAtBirth.textTa}</span>
      </div>
      <div class="panchangam-grid">
        <div class="info-tile"><div class="lbl">மகா தசை</div><div class="val">${curD.maha.ta} தசை</div><div class="sub">${curD.maha.startStr} – ${curD.maha.endStr}</div></div>
        <div class="info-tile"><div class="lbl">புத்தி (Antardasa)</div><div class="val">${curD.bhukti ? curD.bhukti.ta : '-'} புத்தி</div><div class="sub">${curD.bhukti ? `${curD.bhukti.startStr} – ${curD.bhukti.endStr}` : ''}</div></div>
        <div class="info-tile"><div class="lbl">அந்தரம் (Pratyantardasa)</div><div class="val">${curD.antar ? curD.antar.ta : '-'} அந்தரம்</div><div class="sub">${curD.antar ? `${curD.antar.startStr} – ${curD.antar.endStr}` : ''}</div></div>
      </div>
    `;

    $('dasaAccordion').innerHTML = chart.dasa.dasas.map((d, idx) => {
      const bhuktisHtml = d.bhuktis.map((b) => `
        <div class="bhukti-chip ${b.isCurrent ? 'is-current' : ''}">
          <div><strong>${d.ta} / ${b.ta}</strong> ${b.isCurrent ? '<span class="badge-pill" style="padding:1px 6px;font-size:0.7rem">நடப்பு</span>' : ''}</div>
          <div style="color:var(--text-muted);font-size:0.76rem">${b.startStr} – ${b.endStr}</div>
        </div>
      `).join('');

      return `
        <div class="dasa-item ${d.isCurrent ? 'is-current open' : ''}">
          <button type="button" class="dasa-head" data-dasa-idx="${idx}">
            <span>
              <strong>${d.ta} மகா தசை</strong> (${d.totalYears} வருடங்கள்)
              ${d.isBirthDasa ? '<small style="color:var(--gold-bright)"> • பிறப்பு தசை</small>' : ''}
              ${d.isCurrent ? '<span class="badge-pill" style="margin-left:8px;padding:2px 8px;font-size:0.72rem">தற்போது நடப்பு</span>' : ''}
            </span>
            <span>${d.startStr} → ${d.endStr} ▾</span>
          </button>
          <div class="dasa-body">
            <div class="bhukti-grid">${bhuktisHtml}</div>
          </div>
        </div>
      `;
    }).join('');

    // Doshas
    const sevTone = chart.doshas.sevvai.status === 'none' ? 'tone-good' : chart.doshas.sevvai.status === 'cancelled' ? 'tone-info' : 'tone-warn';
    const ksTone = chart.doshas.kalaSarpa.present ? 'tone-warn' : 'tone-good';
    const rkTone = chart.doshas.rahuKetu.status === 'present' ? 'tone-warn' : 'tone-good';

    $('doshaGrid').innerHTML = `
      <div class="status-card ${sevTone}">
        <h4>🔥 செவ்வாய் தோஷம் (Sevvai / Mangal Dosha)</h4>
        <p>${chart.doshas.sevvai.summaryTa}</p>
      </div>
      <div class="status-card ${ksTone}">
        <h4>🐍 கால சர்ப்ப தோஷம்: ${chart.doshas.kalaSarpa.nameTa}</h4>
        <p>${chart.doshas.kalaSarpa.summaryTa}</p>
      </div>
      <div class="status-card ${rkTone}">
        <h4>☊ நாக / ராகு-கேது தோஷம்</h4>
        <p>${chart.doshas.rahuKetu.summaryTa}</p>
      </div>
    `;

    // Yogas
    $('yogasGrid').innerHTML = chart.yogas.map((y) => `
      <div class="status-card tone-info">
        <h4>👑 ${y.nameTa} <small style="opacity:0.75">(${y.strength})</small></h4>
        <p>${y.descTa}</p>
      </div>
    `).join('');

    // Deep Predictions
    $('predictionsGrid').innerHTML = chart.predictions.sections.map((s) => `
      <div class="status-card">
        <h4>${s.icon} ${s.titleTa}</h4>
        <p>${s.textTa}</p>
      </div>
    `).join('');

    // Gochara
    const gch = chart.gochara;
    $('gocharaGrid').innerHTML = `
      <div class="status-card ${gch.saturn.tone === 'good' ? 'tone-good' : 'tone-warn'}">
        <h4>🪐 சனி கோசாரம் (${gch.saturn.rasi.ta}) — ${gch.saturn.titleTa}</h4>
        <p>${gch.saturn.effectTa}</p>
      </div>
      <div class="status-card ${gch.jupiter.tone === 'good' ? 'tone-good' : 'tone-info'}">
        <h4>✨ குரு கோசாரம் (${gch.jupiter.rasi.ta} • ${gch.jupiter.house}-ம் இடம்)</h4>
        <p>${gch.jupiter.effectTa}</p>
      </div>
      <div class="status-card ${gch.rahu.tone === 'good' ? 'tone-good' : 'tone-info'}">
        <h4>☊ ராகு-கேது கோசாரம் (${gch.rahu.rasi.ta})</h4>
        <p>${gch.rahu.effectTa}</p>
      </div>
      <div class="status-card ${gch.chandraGood && gch.taraBalam.good ? 'tone-good' : 'tone-warn'}">
        <h4>🌙 இன்றைய தாரா பலன் & சந்திர பலன் (${gch.dateStr})</h4>
        <p><strong>இன்றைய நட்சத்திரம்:</strong> ${gch.todayMoonNak.meta.ta} (${gch.todayMoonRasi.ta})<br>
        <strong>தாரா பலன்:</strong> ${gch.taraBalam.ta}<br>
        <strong>சந்திர பலன்:</strong> ${gch.chandraBalamTa}</p>
      </div>
    `;

    // Lucky & Remedies
    const lk = chart.predictions.lucky;
    $('luckyGrid').innerHTML = [
      { lbl: 'அதிர்ஷ்ட நிறம்', val: lk.colorTa },
      { lbl: 'அதிர்ஷ்ட நாள்', val: lk.dayTa },
      { lbl: 'அதிர்ஷ்ட இரத்தினம்', val: lk.gemTa },
      { lbl: 'அதிர்ஷ்ட திசை', val: lk.directionTa },
      { lbl: 'வழிபட வேண்டிய தெய்வம்', val: lk.deityTa }
    ].map((x) => `
      <div class="info-tile"><div class="lbl">${x.lbl}</div><div class="val">${x.val}</div></div>
    `).join('');

    $('remediesList').innerHTML = chart.predictions.remedies.map((r) => `<li>${r}</li>`).join('');

    // Numerology
    const num = chart.numerology;
    $('numerologyGrid').innerHTML = [
      { lbl: 'பிறவி எண் (Birth / உயிர் எண்)', val: `${num.birthNum} (${num.birthMeta.lordTa})`, sub: num.birthMeta.descTa },
      { lbl: 'விதி எண் (Destiny / கூட்டு எண்)', val: `${num.destinyNum} (${num.destinyMeta.lordTa})`, sub: num.destinyMeta.descTa },
      { lbl: 'பெயர் எண் (Chaldean Name Number)', val: num.nameNum ? `${num.nameTotal} → ${num.nameNum}` : 'ஆங்கில எழுத்துக்களில் பெயர் உள்ளிடவும்', sub: 'ஆங்கில எழுத்துக்கள் அடிப்படையில் கணிப்பு' },
      { lbl: 'அதிர்ஷ்ட எண்கள் & நிறம்', val: num.birthMeta.luckyNums, sub: `நிறம்: ${num.birthMeta.colorTa}` }
    ].map((n) => `
      <div class="info-tile"><div class="lbl">${n.lbl}</div><div class="val">${n.val}</div><div class="sub">${n.sub}</div></div>
    `).join('');

    // Prefill Porutham Dropdowns with Native's Nakshatra & Rasi
    initPoruthamDefaults(chart);

    // Birth Star Banner & Baby Name Matching (reuses mMeta from above)
    const bn = chart.babyNames;
    $('birthStarNameBanner').innerHTML = `
      <h3 class="card-section-title tamil-serif">🌟 நட்சத்திரப் பெயர் எழுத்துக்கள் (Birth Star Syllables)</h3>
      <div class="panchangam-grid">
        <div class="info-tile"><div class="lbl">ஜென்ம நட்சத்திரம்</div><div class="val">${mMeta.ta} (${chart.moonNak.pada}-ம் பாதம்)</div><div class="sub">${mMeta.en}</div></div>
        <div class="info-tile"><div class="lbl">பிறந்த பாத எழுத்து (Exact Pada)</div><div class="val">"${chart.moonNak.syllable}" (${bn.bornPadaEn})</div><div class="sub">மிகச் சிறந்த தொடக்க எழுத்து</div></div>
        <div class="info-tile"><div class="lbl">நட்சத்திர 4 பாத எழுத்துக்கள்</div><div class="val">${mMeta.padas.join(', ')}</div><div class="sub">${bn.starSyllablesEn.join(' | ')}</div></div>
        <div class="info-tile"><div class="lbl">அதிர்ஷ்ட எண்கள் (Lucky Numbers)</div><div class="val">${bn.luckyNumbers.join(', ')}</div><div class="sub">பிறவி எண் ${num.birthNum} &amp; விதி எண் ${num.destinyNum}</div></div>
      </div>
    `;
    renderBabyNamesGrid(chart);
  }

  function renderBabyNamesGrid(chart) {
    if (!chart) return;
    const mode = $('selBabyMode').value || 'both';
    const gender = $('selBabyGender').value || 'all';
    currentBabyGender = gender;
    const res = V.matchBabyNames(chart, { mode, gender });

    if (!res.list.length) {
      $('babyNamesGrid').innerHTML = `<p style="color:var(--text-muted)">தேர்ந்தெடுத்த பிரிவிற்கு பொருந்தும் பெயர்கள் இல்லை — "அனைத்து பெயர்கள்" முயற்சிக்கவும்.</p>`;
      return;
    }

    $('babyNamesGrid').innerHTML = res.list.map((n) => {
      const genderBadge = n.g === 'girl' ? '👧 பெண்' : '👦 ஆண்';
      const starBadge = n.isExactPada
        ? `<span class="bn-badge exact">⭐ பாதம் ${chart.moonNak.pada} (${n.syl})</span>`
        : (n.isStarMatch ? `<span class="bn-badge star">🌟 நட்சத்திரம்</span>` : '');
      const numBadge = n.numEval.level === 'best'
        ? `<span class="bn-badge num-best">🔢 எண் ${n.numEval.total}→${n.numEval.reduced} (உத்தமம்)</span>`
        : `<span class="bn-badge num">🔢 எண் ${n.numEval.total}→${n.numEval.reduced}</span>`;

      return `
        <div class="baby-name-card">
          <div class="bn-top">
            <div>
              <div class="bn-ta tamil-serif">${escapeHtml(n.ta)}</div>
              <div class="bn-en">${escapeHtml(n.en)}</div>
            </div>
            <span class="bn-gender">${genderBadge}</span>
          </div>
          <div class="bn-meanings">
            <div><strong>தமிழ் அர்த்தம்:</strong> ${escapeHtml(n.meaningTa)}</div>
            <div><strong>Meaning:</strong> ${escapeHtml(n.meaningEn)}</div>
          </div>
          <div class="bn-badges">${starBadge}${numBadge}</div>
        </div>
      `;
    }).join('');
  }

  /* ========================================================================
     6. 10-Porutham Marriage Matching
     ======================================================================== */
  function initPoruthamSelectors() {
    const nakOpts = D.NAKSHATRAS.map((n, i) => `<option value="${i}">${i + 1}. ${n.ta} (${n.en})</option>`).join('');
    const rasiOpts = D.RASIS.map((r, i) => `<option value="${i}">${r.ta} (${r.en})</option>`).join('');
    $('porGirlNak').innerHTML = nakOpts;
    $('porBoyNak').innerHTML = nakOpts;
    $('porGirlRasi').innerHTML = rasiOpts;
    $('porBoyRasi').innerHTML = rasiOpts;

    $('btnCalcPorutham').addEventListener('click', runPoruthamCalc);
  }

  function initPoruthamDefaults(chart) {
    const nakId = chart.moonNak.id;
    const rasiId = chart.moonRasi.id;
    if (chart.input.gender === 'female') {
      $('porGirlNak').value = String(nakId);
      $('porGirlRasi').value = String(rasiId);
    } else {
      $('porBoyNak').value = String(nakId);
      $('porBoyRasi').value = String(rasiId);
    }
    runPoruthamCalc();
  }

  function runPoruthamCalc() {
    const gN = Number($('porGirlNak').value);
    const gR = Number($('porGirlRasi').value);
    const bN = Number($('porBoyNak').value);
    const bR = Number($('porBoyRasi').value);
    const res = V.computePorutham(gN, gR, bN, bR);

    $('poruthamResult').innerHTML = `
      <div class="status-card ${res.rajjuOk && res.score >= 6 ? 'tone-good' : 'tone-warn'}">
        <h4>💞 மொத்தப் பொருத்தம்: ${res.score} / 10 — ${res.verdictTa}</h4>
        <p>பெண்: ${res.gNak.ta} (${res.gRasi.ta}, ${res.gNak.rajjuTa}) | ஆண்: ${res.bNak.ta} (${res.bRasi.ta}, ${res.bNak.rajjuTa})</p>
      </div>
      <div class="porutham-list">
        ${res.items.map((it) => `
          <div class="por-item ${it.ok ? 'ok' : 'no'}">
            <span>${it.ta}</span>
            <strong>${it.ok ? '✅ உண்டு' : '❌ இல்லை'}</strong>
          </div>
        `).join('')}
      </div>
    `;
  }

  /* ========================================================================
     7. Saved Horoscopes History
     ======================================================================== */
  function loadHistory() {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function saveToHistory(input) {
    const list = loadHistory().filter((item) =>
      !(item.name === input.name && item.year === input.year && item.month === input.month && item.day === input.day && item.hour === input.hour && item.minute === input.minute)
    );
    list.unshift({ ...input, savedAt: Date.now() });
    const trimmed = list.slice(0, 20);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
    $('historyCount').textContent = String(trimmed.length);
  }

  function renderHistoryModal() {
    const list = loadHistory();
    $('historyCount').textContent = String(list.length);
    const el = $('historyList');
    if (!list.length) {
      el.innerHTML = `<p style="color:var(--text-muted)">சேமிக்கப்பட்ட ஜாதகங்கள் எதுவும் இல்லை.</p>`;
      return;
    }
    el.innerHTML = list.map((item, idx) => `
      <div class="history-row">
        <div>
          <strong>${escapeHtml(item.name)}</strong><br>
          <small style="color:var(--text-muted)">${String(item.day).padStart(2, '0')}-${String(item.month).padStart(2, '0')}-${item.year} • ${escapeHtml(item.locationLabel)}</small>
        </div>
        <button type="button" class="btn btn-primary btn-sm" data-load-hist="${idx}">திற</button>
      </div>
    `).join('');
  }

  /* ========================================================================
     8. Customizer Modal & Theme & Event Bindings
     ======================================================================== */
  function openModal(id) { $(id).classList.remove('hidden'); }
  function closeModal(id) { $(id).classList.add('hidden'); }

  function populateCustomizerFields(b) {
    $('custCenterName').value = b.centerName;
    $('custSubtitle').value = b.subtitle;
    $('custAstrologer').value = b.astrologerName;
    $('custPhone').value = b.phone;
    $('custEmail').value = b.email;
    $('custAddress').value = b.address;
    $('custFooterNote').value = b.footerNote;
    $('custHeaderSize').value = b.headerImgSize || 64;
    $('custFooterSize').value = b.footerImgSize || 56;
    $('custShowBranding').checked = b.showBrandingInReport !== false;
    tempHeaderImg = b.headerImage || '';
    tempFooterImg = b.footerImage || '';

    const hp = $('custHeaderPreview');
    if (tempHeaderImg) { hp.src = tempHeaderImg; hp.classList.remove('hidden'); }
    else hp.classList.add('hidden');

    const fp = $('custFooterPreview');
    if (tempFooterImg) { fp.src = tempFooterImg; fp.classList.remove('hidden'); }
    else fp.classList.add('hidden');
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || 'cosmic';
    document.documentElement.setAttribute('data-theme', saved);
    $('themeLabel').textContent = saved === 'light' ? 'Dark' : 'Light';
  }

  /* ========================================================================
     9. Session Management (Admin-Only Users, Role Access & Sign Out)
     ======================================================================== */
  function applyPermissionsToUI(session) {
    const perms = Admin.getEffectivePermissions(session);
    const isAdmin = Admin.isAdminSession(session);

    $('btnOpenAdmin').classList.toggle('hidden', !isAdmin);
    $('btnPrintPDF').classList.toggle('hidden', !perms.canPrintPdf);
    $('btnA4Preview').classList.toggle('hidden', !perms.canPrintPdf);
    $('btnSendWhatsApp').classList.toggle('hidden', !perms.canWhatsApp);
    $('inpWhatsAppPhone').classList.toggle('hidden', !perms.canWhatsApp);
    $('btnCopySummary').classList.toggle('hidden', !perms.canWhatsApp);
    $('btnOpenCustomizer').classList.toggle('hidden', !perms.canBranding);
    $('btnCustomizeFromToolbar').classList.toggle('hidden', !perms.canBranding);
    $('btnOpenHistory').classList.toggle('hidden', !perms.canHistory);
    $('btnGenerate').disabled = !perms.canGenerate;

    const bnTab = document.querySelector('[data-tab="babynames"]');
    const porTab = document.querySelector('[data-tab="extra"]');
    if (bnTab && currentReportMode === 'both') bnTab.style.display = perms.canBabyName ? '' : 'none';
    if (porTab && currentReportMode === 'both') porTab.style.display = perms.canPorutham ? '' : 'none';
  }

  function applySessionUI(session) {
    currentSession = session || { signedIn: false };
    const authOverlay = $('authOverlay');
    const userGroup = $('userSessionGroup');
    if (currentSession.signedIn) {
      const rolePreset = Admin.ROLE_PRESETS[currentSession.role];
      $('activeUserName').textContent = currentSession.userName || currentSession.username || 'User';
      $('activeUserRoleTag').textContent = rolePreset ? rolePreset.en : (currentSession.role || 'User');
      document.body.classList.remove('is-signed-out');
      authOverlay.classList.add('hidden');
      userGroup.classList.remove('hidden');
      applyPermissionsToUI(currentSession);
    } else {
      document.body.classList.add('is-signed-out');
      authOverlay.classList.remove('hidden');
      userGroup.classList.add('hidden');
      $('btnOpenAdmin').classList.add('hidden');
    }
  }

  function handleSignOut() {
    Admin.saveSession({ signedIn: false });
    currentChart = null;
    isA4Preview = false;
    document.body.classList.remove('a4-preview-mode', 'view-all');
    ['customizerModal', 'historyModal', 'calcOverlay', 'adminModal', 'reportModeModal'].forEach((id) => {
      const el = $(id);
      if (el) el.classList.add('hidden');
    });
    $('a4SingleSheet').classList.add('hidden');
    $('resultSection').classList.add('hidden');
    $('inputSection').classList.remove('hidden');
    $('authPin').value = '';
    $('authError').classList.add('hidden');
    applySessionUI({ signedIn: false });
    showToast('பாதுகாப்பாக வெளியேறினீர்கள் (Signed Out).');
  }

  /* ========================================================================
     10. Admin Dashboard (User Creation, Role Access Type, Edit, Delete, Reset Password)
     ======================================================================== */
  function renderPermissionCheckboxes(permsObj) {
    const p = permsObj || Admin.ROLE_PRESETS.astrologer.perms;
    $('admPermCheckboxes').innerHTML = Admin.PERMISSION_DEFS.map((def) => `
      <label class="checkbox-label perm-item">
        <input type="checkbox" data-perm-key="${def.key}" ${p[def.key] ? 'checked' : ''} />
        <span>${def.ta} <small>(${def.en})</small></span>
      </label>
    `).join('');
  }

  function readPermissionCheckboxes() {
    const out = {};
    document.querySelectorAll('#admPermCheckboxes [data-perm-key]').forEach((cb) => {
      out[cb.getAttribute('data-perm-key')] = cb.checked;
    });
    return out;
  }

  function resetAdminForm() {
    $('admEditUserId').value = '';
    $('admFullName').value = '';
    $('admUsername').value = '';
    $('admUsername').disabled = false;
    $('admPassword').value = '';
    $('admPasswordWrap').classList.remove('hidden');
    $('admRole').value = 'astrologer';
    $('admStatus').value = 'active';
    $('adminFormHeading').textContent = '➕ புதிய பயனர் உருவாக்கு (Create User — Admin Only)';
    $('btnAdminCancelEdit').classList.add('hidden');
    $('adminFormMsg').classList.add('hidden');
    $('admResetPwdBox').classList.add('hidden');
    renderPermissionCheckboxes(Admin.ROLE_PRESETS.astrologer.perms);
  }

  function renderAdminDashboard() {
    if (!Admin.isAdminSession(currentSession)) return;
    const users = Admin.loadUsers();
    const q = ($('admSearchUsers').value || '').trim().toLowerCase();
    const filtered = users.filter((u) =>
      !q || u.fullName.toLowerCase().includes(q) || u.username.toLowerCase().includes(q) || u.role.toLowerCase().includes(q)
    );

    const activeCount = users.filter((u) => u.status === 'active').length;
    const adminCount = users.filter((u) => u.role === 'admin').length;
    $('adminStatsRow').innerHTML = `
      <div class="info-tile"><div class="lbl">மொத்த பயனர்கள்</div><div class="val">${users.length}</div></div>
      <div class="info-tile"><div class="lbl">செயலில் (Active)</div><div class="val">${activeCount}</div></div>
      <div class="info-tile"><div class="lbl">நிர்வாகிகள் (Admins)</div><div class="val">${adminCount}</div></div>
      <div class="info-tile"><div class="lbl">பயனர் வகை</div><div class="val">Admin-Only RBAC</div></div>
    `;

    $('adminUsersTableBody').innerHTML = filtered.map((u) => {
      const roleMeta = Admin.ROLE_PRESETS[u.role] || { labelTa: u.role };
      const permCount = u.role === 'admin'
        ? Admin.PERMISSION_DEFS.length
        : Admin.PERMISSION_DEFS.filter((d) => u.permissions && u.permissions[d.key]).length;
      const isSelf = currentSession && currentSession.userId === u.id;
      return `
        <tr>
          <td><strong>${escapeHtml(u.fullName)}</strong><br><small style="color:var(--text-muted)">@${escapeHtml(u.username)}</small></td>
          <td><span class="badge-pill ${u.role === 'admin' ? 'gold' : ''}" style="font-size:0.74rem">${roleMeta.labelTa}</span></td>
          <td>${permCount}/${Admin.PERMISSION_DEFS.length} அணுகல்</td>
          <td><span class="dignity-badge ${u.status === 'active' ? 'dignity-high' : 'dignity-low'}">${u.status === 'active' ? 'Active' : 'Disabled'}</span></td>
          <td>
            <div style="display:flex;gap:4px;flex-wrap:wrap">
              <button type="button" class="chip-btn" data-adm-edit="${u.id}">✏️ Edit</button>
              <button type="button" class="chip-btn" data-adm-pwd="${u.id}">🔑 Reset</button>
              ${!isSelf ? `<button type="button" class="chip-btn btn-danger-ghost" data-adm-del="${u.id}">🗑 Del</button>` : '<small style="opacity:0.6">(You)</small>'}
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function setA4PreviewMode(enabled) {
    isA4Preview = enabled;
    document.body.classList.toggle('a4-preview-mode', enabled);
    if (enabled) {
      if (currentChart) SP.renderA4SingleSheet(currentChart, currentBranding, currentReportMode, currentBabyGender);
      $('a4SingleSheet').classList.remove('hidden');
      $('a4PreviewLabel').textContent = 'சாதாரண பார்வை';
    } else {
      $('a4SingleSheet').classList.add('hidden');
      $('a4PreviewLabel').textContent = 'A4 ஒற்றை பக்கம்';
    }
  }

  function bootstrap() {
    initStarfield();
    initTheme();
    applySessionUI(Admin.loadSession());
    initLocations();
    initPoruthamSelectors();
    updateLivePanchangPill();
    renderHistoryModal();

    // Default DOB to today for convenience
    setFormToDate(new Date());

    // Hover sync across charts & table
    C.bindChartHoverSync($('printableReport'));

    // Form submit -> Ask Numerology Separate / Birth Star Separate / Both before generating!
    $('astroForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const res = readFormInput();
      if (res.error) {
        const err = $('formError');
        err.textContent = res.error;
        err.classList.remove('hidden');
        return;
      }
      pendingInput = res;
      $('modeBabyGender').value = res.gender === 'female' ? 'girl' : (res.gender === 'male' ? 'boy' : 'all');
      openModal('reportModeModal');
    });

    $('btnConfirmGenerateMode').addEventListener('click', () => {
      if (!pendingInput) return;
      const checked = document.querySelector('input[name="reportGenMode"]:checked');
      const mode = checked ? checked.value : 'both';
      const gender = $('modeBabyGender').value || 'all';
      closeModal('reportModeModal');
      runGeneration(pendingInput, false, mode, gender);
    });

    // Presets
    $('btnPresetToday').addEventListener('click', () => {
      setFormToDate(new Date());
      if (!$('inpName').value.trim()) $('inpName').value = 'இன்றைய ஜாதகம்';
      showToast('இன்றைய தேதி மற்றும் நேரம் நிரப்பப்பட்டது.');
    });

    $('btnPresetSample').addEventListener('click', () => {
      $('inpName').value = 'அருண்குமார் சுந்தரம்';
      $('inpGender').value = 'male';
      $('inpDate').value = '1994-05-18';
      $('inpHour12').value = '6';
      $('inpMinute').value = '42';
      $('inpSecond').value = '0';
      $('inpAmPm').value = 'AM';
      showToast('மாதிரி விவரம் நிரப்பப்பட்டது — "ஜாதகம் கணி" அழுத்தவும்!');
    });

    $('btnResetForm').addEventListener('click', () => {
      $('astroForm').reset();
      $('selCountry').value = '0';
      $('selCountry').dispatchEvent(new Event('change'));
      setFormToDate(new Date());
      $('formError').classList.add('hidden');
    });

    // Back to edit
    $('btnBackToEdit').addEventListener('click', () => {
      $('resultSection').classList.add('hidden');
      $('inputSection').classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Tabs
    $('dashboardTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('.dash-tab');
      if (!btn) return;
      const target = btn.getAttribute('data-tab');
      document.body.classList.remove('view-all');
      $('viewAllLabel').textContent = 'முழு பார்வை (All)';

      document.querySelectorAll('.dash-tab').forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.tab-panel').forEach((p) => {
        p.classList.toggle('active', p.getAttribute('data-panel') === target);
      });
    });

    // View All Sections toggle
    $('btnViewAllToggle').addEventListener('click', () => {
      const isAll = document.body.classList.toggle('view-all');
      $('viewAllLabel').textContent = isAll ? 'பிரிவு பார்வை (Tabs)' : 'முழு பார்வை (All)';
    });

    // Dasa Accordion toggle
    $('dasaAccordion').addEventListener('click', (e) => {
      const head = e.target.closest('.dasa-head');
      if (!head) return;
      head.closest('.dasa-item').classList.toggle('open');
    });

    // Print / Export PDF (Always uses Single-Page A4 Sheet)
    $('btnPrintPDF').addEventListener('click', () => SP.printOrExportPDF(currentChart, currentBranding, currentReportMode, currentBabyGender));

    // A4 Single-Page Preview toggle
    $('btnA4Preview').addEventListener('click', () => setA4PreviewMode(!isA4Preview));

    // Baby Name Filters & Custom Tester
    $('selBabyMode').addEventListener('change', () => renderBabyNamesGrid(currentChart));
    $('selBabyGender').addEventListener('change', () => {
      renderBabyNamesGrid(currentChart);
      if (currentChart) SP.renderA4SingleSheet(currentChart, currentBranding, currentReportMode, $('selBabyGender').value);
    });
    $('btnTestBabyName').addEventListener('click', () => {
      if (!currentChart) return;
      const val = $('inpTestBabyName').value.trim();
      const resBox = $('customBabyNameResult');
      if (!val) { resBox.classList.add('hidden'); return; }
      const chk = V.checkCustomBabyName(val, currentChart);
      resBox.innerHTML = `
        <strong>"${escapeHtml(val)}"</strong> —
        எண் கணிதம்: <strong>${chk.numEval.total} → ${chk.numEval.reduced}</strong> (${chk.numEval.labelTa}) |
        நட்சத்திரப் பொருத்தம்: <strong>${chk.isExactPada ? '⭐ பிறந்த பாத எழுத்து!' : (chk.isStarMatch ? '🌟 நட்சத்திரப் பொருத்தம்' : 'வேறு எழுத்து')}</strong>
      `;
      resBox.classList.remove('hidden');
    });

    // Sign Out / Sign In (Admin-created users only)
    $('btnSignOut').addEventListener('click', handleSignOut);
    $('authForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const res = Admin.authenticate($('authUserName').value, $('authPin').value);
      if (!res.ok) {
        const err = $('authError');
        err.textContent = res.errorTa;
        err.classList.remove('hidden');
        return;
      }
      $('authError').classList.add('hidden');
      applySessionUI(res.session);
      showToast(`நல்வரவு ${res.session.userName}!`);
    });
    const fillDefaultBtn = $('btnFillDefaultAdmin');
    if (fillDefaultBtn) {
      fillDefaultBtn.addEventListener('click', () => {
        $('authUserName').value = 'admin';
        $('authPin').value = 'admin123';
      });
    }

    // Admin Dashboard Bindings (Admin Side Only)
    $('btnOpenAdmin').addEventListener('click', () => {
      if (!Admin.isAdminSession(currentSession)) {
        showToast('நிர்வாகி (Admin) அணுகல் மட்டுமே அனுமதிக்கப்படும்.');
        return;
      }
      resetAdminForm();
      renderAdminDashboard();
      openModal('adminModal');
    });

    $('admRole').addEventListener('change', () => {
      const preset = Admin.ROLE_PRESETS[$('admRole').value];
      if (preset) renderPermissionCheckboxes(preset.perms);
    });

    $('admSearchUsers').addEventListener('input', renderAdminDashboard);
    $('btnAdminCancelEdit').addEventListener('click', resetAdminForm);

    $('adminUserForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const editId = $('admEditUserId').value;
      const msgEl = $('adminFormMsg');
      msgEl.classList.add('hidden');

      const payload = {
        fullName: $('admFullName').value,
        username: $('admUsername').value,
        password: $('admPassword').value,
        role: $('admRole').value,
        status: $('admStatus').value,
        permissions: readPermissionCheckboxes()
      };

      const res = editId
        ? Admin.updateUser(currentSession, editId, payload)
        : Admin.createUser(currentSession, payload);

      if (!res.ok) {
        msgEl.textContent = res.errorTa;
        msgEl.classList.remove('hidden');
        return;
      }
      resetAdminForm();
      renderAdminDashboard();
      applySessionUI(Admin.loadSession());
      showToast(editId ? 'பயனர் விவரம் புதுப்பிக்கப்பட்டது!' : 'புதிய பயனர் உருவாக்கப்பட்டது!');
    });

    $('adminUsersTableBody').addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-adm-edit]');
      const pwdBtn = e.target.closest('[data-adm-pwd]');
      const delBtn = e.target.closest('[data-adm-del]');

      if (editBtn) {
        const uid = editBtn.getAttribute('data-adm-edit');
        const user = Admin.loadUsers().find((u) => u.id === uid);
        if (!user) return;
        $('admEditUserId').value = user.id;
        $('admFullName').value = user.fullName;
        $('admUsername').value = user.username;
        $('admUsername').disabled = true;
        $('admPasswordWrap').classList.add('hidden');
        $('admRole').value = user.role;
        $('admStatus').value = user.status;
        renderPermissionCheckboxes(user.permissions);
        $('adminFormHeading').textContent = `✏️ பயனர் திருத்து: @${user.username}`;
        $('btnAdminCancelEdit').classList.remove('hidden');
        $('admResetPwdBox').classList.add('hidden');
      } else if (pwdBtn) {
        const uid = pwdBtn.getAttribute('data-adm-pwd');
        const user = Admin.loadUsers().find((u) => u.id === uid);
        if (!user) return;
        $('admResetUserId').value = user.id;
        $('admResetTargetName').textContent = `@${user.username}`;
        $('admNewPassword').value = '';
        $('admResetPwdBox').classList.remove('hidden');
      } else if (delBtn) {
        const uid = delBtn.getAttribute('data-adm-del');
        const res = Admin.deleteUser(currentSession, uid);
        if (!res.ok) {
          showToast(res.errorTa);
          return;
        }
        renderAdminDashboard();
        showToast('பயனர் நீக்கப்பட்டார்.');
      }
    });

    $('btnConfirmPwdReset').addEventListener('click', () => {
      const uid = $('admResetUserId').value;
      const newPwd = $('admNewPassword').value;
      const res = Admin.resetUserPassword(currentSession, uid, newPwd);
      if (!res.ok) {
        showToast(res.errorTa);
        return;
      }
      $('admResetPwdBox').classList.add('hidden');
      showToast('கடவுச்சொல் வெற்றிகரமாக மாற்றப்பட்டது!');
    });

    $('btnCancelPwdReset').addEventListener('click', () => $('admResetPwdBox').classList.add('hidden'));

    // WhatsApp Send & Copy
    $('btnSendWhatsApp').addEventListener('click', () => {
      if (!currentChart) return;
      SP.sendViaWhatsApp(currentChart, currentBranding, $('inpWhatsAppPhone').value, currentReportMode, currentBabyGender);
      showToast('WhatsApp பகிர்வு திறக்கப்பட்டது!');
    });

    $('btnCopySummary').addEventListener('click', async () => {
      if (!currentChart) return;
      const txt = SP.buildWhatsAppMessage(currentChart, currentBranding, currentReportMode, currentBabyGender);
      try {
        await navigator.clipboard.writeText(txt);
        showToast('ஜாதக சுருக்கம் நகலெடுக்கப்பட்டது (Copied)!');
      } catch {
        showToast('நகலெடுக்க முடியவில்லை — WhatsApp பொத்தானைப் பயன்படுத்தவும்.');
      }
    });

    // Theme Toggle
    $('btnToggleTheme').addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme');
      const next = cur === 'light' ? 'cosmic' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem(THEME_KEY, next);
      $('themeLabel').textContent = next === 'light' ? 'Dark' : 'Light';
    });

    // Customizer Modal
    const openCust = () => {
      populateCustomizerFields(currentBranding);
      openModal('customizerModal');
    };
    $('btnOpenCustomizer').addEventListener('click', openCust);
    $('btnCustomizeFromToolbar').addEventListener('click', openCust);

    $('custHeaderImgFile').addEventListener('change', async (e) => {
      if (!e.target.files[0]) return;
      tempHeaderImg = await Cust.processImageFile(e.target.files[0], 640, 220);
      $('custHeaderPreview').src = tempHeaderImg;
      $('custHeaderPreview').classList.remove('hidden');
    });
    $('custFooterImgFile').addEventListener('change', async (e) => {
      if (!e.target.files[0]) return;
      tempFooterImg = await Cust.processImageFile(e.target.files[0], 500, 180);
      $('custFooterPreview').src = tempFooterImg;
      $('custFooterPreview').classList.remove('hidden');
    });
    $('btnClearHeaderImg').addEventListener('click', () => {
      tempHeaderImg = '';
      $('custHeaderImgFile').value = '';
      $('custHeaderPreview').classList.add('hidden');
    });
    $('btnClearFooterImg').addEventListener('click', () => {
      tempFooterImg = '';
      $('custFooterImgFile').value = '';
      $('custFooterPreview').classList.add('hidden');
    });

    $('btnSaveBranding').addEventListener('click', () => {
      currentBranding = {
        centerName: $('custCenterName').value.trim(),
        subtitle: $('custSubtitle').value.trim(),
        astrologerName: $('custAstrologer').value.trim(),
        phone: $('custPhone').value.trim(),
        email: $('custEmail').value.trim(),
        address: $('custAddress').value.trim(),
        footerNote: $('custFooterNote').value.trim(),
        headerImage: tempHeaderImg,
        footerImage: tempFooterImg,
        headerImgSize: Number($('custHeaderSize').value || 64),
        footerImgSize: Number($('custFooterSize').value || 56),
        showBrandingInReport: $('custShowBranding').checked
      };
      Cust.saveBranding(currentBranding);
      Cust.applyBrandingToReport(currentBranding);
      if (currentChart) SP.renderA4SingleSheet(currentChart, currentBranding, currentReportMode, currentBabyGender);
      closeModal('customizerModal');
      showToast('Header & Footer அமைப்புகள் சேமிக்கப்பட்டன!');
    });

    $('btnResetBranding').addEventListener('click', () => {
      currentBranding = { ...Cust.DEFAULT_BRANDING };
      populateCustomizerFields(currentBranding);
      Cust.saveBranding(currentBranding);
      Cust.applyBrandingToReport(currentBranding);
      if (currentChart) SP.renderA4SingleSheet(currentChart, currentBranding, currentReportMode, currentBabyGender);
      showToast('இயல்புநிலை அமைப்பிற்கு மாற்றப்பட்டது.');
    });

    // History Modal
    $('btnOpenHistory').addEventListener('click', () => {
      renderHistoryModal();
      openModal('historyModal');
    });
    $('historyList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-load-hist]');
      if (!btn) return;
      const list = loadHistory();
      const item = list[Number(btn.getAttribute('data-load-hist'))];
      if (!item) return;
      closeModal('historyModal');
      $('inpName').value = item.name;
      $('inpGender').value = item.gender || 'male';
      $('inpDate').value = `${item.year}-${String(item.month).padStart(2, '0')}-${String(item.day).padStart(2, '0')}`;
      const ampm = item.hour >= 12 ? 'PM' : 'AM';
      const h12 = item.hour % 12 === 0 ? 12 : item.hour % 12;
      $('inpHour12').value = String(h12);
      $('inpMinute').value = String(item.minute);
      $('inpSecond').value = String(item.second || 0);
      $('inpAmPm').value = ampm;
      $('inpLat').value = item.lat;
      $('inpLon').value = item.lon;
      $('inpTz').value = item.tz;
      runGeneration(item, true);
    });
    $('btnClearHistory').addEventListener('click', () => {
      localStorage.removeItem(HISTORY_KEY);
      renderHistoryModal();
      showToast('வரலாறு அழிக்கப்பட்டது.');
    });

    // Modal close buttons
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-modal')));
    });
    document.querySelectorAll('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) bd.classList.add('hidden');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})(window);
