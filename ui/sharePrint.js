/**
 * AstroLife - WhatsApp Result Formatter/Sender & Print/Export PDF Orchestrator
 */
(function (global) {
  'use strict';

  const D = global.AstroData;

  function buildWhatsAppMessage(chart, branding, reportMode = 'both', babyGender = 'all') {
    const inp = chart.input;
    const p = chart.panchangam;
    const curD = chart.dasa.current;
    const V = global.AstroVedic;
    const bnRes = V ? V.matchBabyNames(chart, { mode: reportMode === 'both' ? 'both' : reportMode, gender: babyGender }) : { list: [] };

    const dobStr = `${String(inp.day).padStart(2, '0')}-${String(inp.month).padStart(2, '0')}-${inp.year}`;
    const ampm = inp.hour >= 12 ? 'PM' : 'AM';
    const h12 = inp.hour % 12 === 0 ? 12 : inp.hour % 12;
    const tobStr = `${String(h12).padStart(2, '0')}:${String(inp.minute).padStart(2, '0')} ${ampm}`;

    const topNames = (bnRes.list || []).slice(0, 6).map((n) =>
      `• ${n.ta} (${n.en}) [எண் ${n.numEval.reduced}] — ${n.meaningTa} / ${n.meaningEn}`
    ).join('\n');

    if (reportMode === 'numerology') {
      return [
        `🔢 *${branding.centerName || 'AstroLife'} — எண் கணிதப் பெயர் அறிக்கை (Numerology)*`,
        `━━━━━━━━━━━━━━━━━━`,
        `👤 *பெயர்:* ${inp.name || 'பெயர் இல்லை'}`,
        `📅 *பிறந்த தேதி:* ${dobStr}`,
        `• *பிறவி எண் (Birth):* ${chart.numerology.birthNum} (${chart.numerology.birthMeta.lordTa})`,
        `• *விதி எண் (Destiny):* ${chart.numerology.destinyNum} (${chart.numerology.destinyMeta.lordTa})`,
        chart.numerology.nameNum ? `• *பெயர் எண்:* ${chart.numerology.nameTotal} → ${chart.numerology.nameNum}` : '',
        `• *அதிர்ஷ்ட எண்கள்:* ${chart.numerology.birthMeta.luckyNums}`,
        `• *அதிர்ஷ்ட நிறம்:* ${chart.numerology.birthMeta.colorTa}`,
        ``,
        `👶 *எண் கணிதப் பொருத்தமான பெயர்கள்:*`,
        topNames,
        `━━━━━━━━━━━━━━━━━━`,
        branding.footerNote ? `🙏 ${branding.footerNote}` : '',
        branding.phone ? `📞 ${branding.phone}` : ''
      ].filter(Boolean).join('\n');
    }

    if (reportMode === 'star') {
      return [
        `🌟 *${branding.centerName || 'AstroLife'} — நட்சத்திரப் பெயர் அறிக்கை (Birth Star)*`,
        `━━━━━━━━━━━━━━━━━━`,
        `👤 *பெயர்:* ${inp.name || 'பெயர் இல்லை'}`,
        `📅 *பிறந்த தேதி & நேரம்:* ${dobStr} | ${tobStr}`,
        `• *ராசி:* ${chart.moonRasi.meta.ta} (${chart.moonRasi.meta.en})`,
        `• *நட்சத்திரம்:* ${chart.moonNak.meta.ta} - ${chart.moonNak.pada}-ம் பாதம்`,
        `• *பிறப்பு நாம எழுத்து:* "${chart.moonNak.syllable}"`,
        `• *4 பாத எழுத்துக்கள்:* ${chart.moonNak.meta.padas.join(', ')}`,
        ``,
        `👶 *நட்சத்திரப் பொருத்தமான குழந்தை பெயர்கள்:*`,
        topNames,
        `━━━━━━━━━━━━━━━━━━`,
        branding.footerNote ? `🙏 ${branding.footerNote}` : '',
        branding.phone ? `📞 ${branding.phone}` : ''
      ].filter(Boolean).join('\n');
    }

    const grahaLines = D.GRAHA_ORDER.map((id) => {
      const g = chart.grahaTable[id];
      const flags = [];
      if (g.isRetro && id !== 'rahu' && id !== 'ketu') flags.push('வ');
      if (g.isCombust) flags.push('அ');
      const flagStr = flags.length ? ` (${flags.join(',')})` : '';
      return `• ${g.meta.ta}: ${g.rasi.meta.ta} (${g.dms}) - ${g.nakshatra.meta.ta} ${g.nakshatra.pada}-ம் பாதம்${flagStr} [${g.dignity.ta}]`;
    }).join('\n');

    const yogaNames = chart.yogas.map((y) => y.nameTa).slice(0, 4).join(', ');

    const lines = [
      `🕉️ *${branding.centerName || 'AstroLife - தமிழ் ஜாதக கணிப்பு'}*`,
      branding.subtitle ? `_${branding.subtitle}_` : '',
      `━━━━━━━━━━━━━━━━━━`,
      `👤 *பெயர்:* ${inp.name || 'பெயர் இல்லை'}`,
      `📅 *பிறந்த தேதி:* ${dobStr} (${p.tamilCal.year.ta} - ${p.tamilCal.month.ta} ${p.tamilCal.day})`,
      `⏰ *பிறந்த நேரம்:* ${tobStr} | *கிழமை:* ${p.weekday.ta}`,
      `📍 *பிறந்த இடம்:* ${inp.locationLabel}`,
      ``,
      `✨ *முக்கிய ஜாதக விவரம்*`,
      `• *லக்னம்:* ${chart.lagna.rasi.meta.ta} (${chart.lagna.dms})`,
      `• *ராசி:* ${chart.moonRasi.meta.ta} (${chart.moonRasi.meta.en})`,
      `• *நட்சத்திரம்:* ${chart.moonNak.meta.ta} - ${chart.moonNak.pada}-ம் பாதம்`,
      `• *நாம எழுத்து:* "${chart.moonNak.syllable}" | *கணம்:* ${chart.moonNak.meta.ganaTa}`,
      `• *திதி:* ${p.pakshaTa.split(' ')[0]} ${p.tithi.ta}`,
      `• *யோகம் / கரணம்:* ${p.yoga.ta} / ${p.karana.ta}`,
      ``,
      `🪐 *கிரக நிலைகள் (திருக்கணிதம்)*`,
      grahaLines,
      ``,
      `⏳ *தசா இருப்பு & நடப்பு தசை*`,
      `• *பிறப்பு தசா இருப்பு:* ${chart.dasa.birthDasaLord.ta} தசை ${chart.dasa.balanceAtBirth.textTa}`,
      `• *நடப்பு மகா தசை:* ${curD.maha.ta} (${curD.maha.startStr} – ${curD.maha.endStr})`,
      curD.bhukti ? `• *நடப்பு புத்தி:* ${curD.bhukti.ta} (${curD.bhukti.startStr} – ${curD.bhukti.endStr})` : '',
      ``,
      `🛡️ *தோஷம் & யோகம்*`,
      `• *செவ்வாய் தோஷம்:* ${chart.doshas.sevvai.status === 'none' ? 'இல்லை (சுத்த ஜாதகம்)' : chart.doshas.sevvai.status === 'cancelled' ? 'நிவர்த்தி (லேசானது)' : 'உள்ளது'}`,
      `• *கால சர்ப்ப தோஷம்:* ${chart.doshas.kalaSarpa.present ? chart.doshas.kalaSarpa.nameTa : 'இல்லை'}`,
      `• *முக்கிய யோகங்கள்:* ${yogaNames}`,
      ``,
      `🌟 *கோசார நிலை (${chart.gochara.dateStr})*`,
      `• *சனி:* ${chart.gochara.saturn.titleTa}`,
      `• *குரு:* ${chart.gochara.jupiter.rasi.ta} (${chart.gochara.jupiter.house}-ம் இடம்)`,
      ``,
      topNames ? `👶 *பரிந்துரைக்கப்படும் பெயர்கள்:*\n${topNames}\n` : '',
      `💎 *அதிர்ஷ்ட விவரம்:* எண் ${chart.numerology.birthNum}/${chart.numerology.destinyNum} | கல்: ${chart.predictions.lucky.gemTa} | நாள்: ${chart.predictions.lucky.dayTa}`,
      `━━━━━━━━━━━━━━━━━━`,
      branding.footerNote ? `🙏 ${branding.footerNote}` : '',
      branding.phone ? `📞 தொடர்புக்கு: ${branding.phone}` : ''
    ];

    return lines.filter((l) => l !== null && l !== undefined && l !== '').join('\n');
  }

  function sendViaWhatsApp(chart, branding, rawPhone, reportMode = 'both', babyGender = 'all') {
    const text = buildWhatsAppMessage(chart, branding, reportMode, babyGender);
    const digits = String(rawPhone || '').replace(/[^\d]/g, '');
    const encoded = encodeURIComponent(text);
    const url = digits
      ? `https://wa.me/${digits}?text=${encoded}`
      : `https://api.whatsapp.com/send?text=${encoded}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    return text;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * Render ALL Horoscope Details into a compact, crisp Single-Page A4 Sheet (#a4SingleSheet)
   * Supports reportMode: 'both' | 'numerology' | 'star'
   */
  function renderA4SingleSheet(chart, branding, reportMode = 'both', babyGender = 'all') {
    const host = document.getElementById('a4SingleSheet');
    if (!host || !chart) return;

    const E = global.AstroEphemeris;
    const C = global.AstroCharts;
    const V = global.AstroVedic;
    const inp = chart.input;
    const p = chart.panchangam;
    const curD = chart.dasa.current;

    const dobStr = `${String(inp.day).padStart(2, '0')}-${String(inp.month).padStart(2, '0')}-${inp.year}`;
    const ampm = inp.hour >= 12 ? 'PM' : 'AM';
    const h12 = inp.hour % 12 === 0 ? 12 : inp.hour % 12;
    const tobStr = `${String(h12).padStart(2, '0')}:${String(inp.minute).padStart(2, '0')}:${String(inp.second || 0).padStart(2, '0')} ${ampm}`;
    const genderTa = inp.gender === 'female' ? 'பெண்' : inp.gender === 'male' ? 'ஆண்' : 'மற்றவை';

    const showBrand = branding.showBrandingInReport !== false;
    const headerImg = branding.headerImage
      ? `<img src="${branding.headerImage}" alt="Logo" class="a4-logo" style="max-height:${Math.min(44, branding.headerImgSize || 44)}px">`
      : `<div class="a4-emblem">ॐ</div>`;
    const footerImg = branding.footerImage
      ? `<img src="${branding.footerImage}" alt="Seal" class="a4-seal" style="max-height:${Math.min(36, branding.footerImgSize || 36)}px">`
      : '';

    const bnRes = V ? V.matchBabyNames(chart, { mode: reportMode, gender: babyGender }) : { list: [], luckyNumbers: [], starSyllablesTa: [], starSyllablesEn: [] };
    const headerBlock = showBrand ? `
      <div class="a4-header">
        <div class="a4-header-left">
          ${headerImg}
          <div>
            <div class="a4-brand-title tamil-serif">${escapeHtml(branding.centerName)}</div>
            <div class="a4-brand-sub">${escapeHtml(branding.subtitle)}</div>
          </div>
        </div>
        <div class="a4-header-contact">
          ${branding.astrologerName ? `<div><strong>${escapeHtml(branding.astrologerName)}</strong></div>` : ''}
          <div>${[branding.phone, branding.email].filter(Boolean).map(escapeHtml).join(' • ')}</div>
          ${branding.address ? `<div>${escapeHtml(branding.address)}</div>` : ''}
        </div>
      </div>` : '';

    const footerBlock = showBrand ? `
      <div class="a4-footer">
        <div>
          <strong>${escapeHtml(branding.footerNote)}</strong>
          <span> — ${escapeHtml(branding.centerName)} ${branding.phone ? '(' + escapeHtml(branding.phone) + ')' : ''}</span>
        </div>
        ${footerImg}
      </div>` : '';

    // Separate Numerology OR Birth Star A4 Single Page Report
    if (reportMode === 'numerology' || reportMode === 'star') {
      const isNum = reportMode === 'numerology';
      const titleTa = isNum
        ? '🔢 எண் கணிதப் பெயர் அறிக்கை (Numerology & Baby Name Matching)'
        : '🌟 நட்சத்திரப் பெயர் அறிக்கை (Birth Star & Baby Name Matching)';
      const num = chart.numerology;
      const mMeta = chart.moonNak.meta;
      const namesRows = (bnRes.list || []).slice(0, 18).map((n, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td><strong>${escapeHtml(n.ta)}</strong></td>
          <td><strong>${escapeHtml(n.en)}</strong></td>
          <td>${n.g === 'girl' ? 'பெண்' : 'ஆண்'}</td>
          <td>${n.numEval.total} (${n.numEval.reduced})</td>
          <td>${n.isExactPada ? '⭐ பிறந்த பாதம்' : (n.isStarMatch ? '🌟 நட்சத்திரம்' : '🔢 எண் பொருத்தம்')}</td>
          <td>${escapeHtml(n.meaningTa)} / ${escapeHtml(n.meaningEn)}</td>
        </tr>
      `).join('');

      host.innerHTML = `
        ${headerBlock}
        <div class="a4-box" style="background:#fffbeb;border-color:#b45309;text-align:center">
          <strong class="tamil-serif" style="color:#92400e;font-size:9.5pt">${titleTa}</strong>
        </div>
        <div class="a4-meta-strip">
          <div><strong>பெயர்:</strong> ${escapeHtml(inp.name)} (${genderTa})</div>
          <div><strong>தேதி &amp; நேரம்:</strong> ${dobStr} • ${tobStr} (${p.weekday.ta})</div>
          <div><strong>இடம்:</strong> ${escapeHtml(inp.locationLabel)}</div>
          <div><strong>ராசி / லக்னம்:</strong> ${chart.moonRasi.meta.ta} / ${chart.lagna.rasi.meta.ta}</div>
          <div><strong>நட்சத்திரம் &amp; பாதம்:</strong> ${mMeta.ta} (${chart.moonNak.pada}-ம் பாதம், எழுத்து: "${chart.moonNak.syllable}")</div>
          <div><strong>4 பாத எழுத்துக்கள்:</strong> ${mMeta.padas.join(', ')} (${bnRes.starSyllablesEn.join(' / ')})</div>
          <div><strong>பிறவி எண் / விதி எண்:</strong> ${num.birthNum} (${num.birthMeta.lordTa}) / ${num.destinyNum} (${num.destinyMeta.lordTa})</div>
          <div><strong>அதிர்ஷ்ட எண்கள் &amp; நிறம்:</strong> ${bnRes.luckyNumbers.join(', ')} | ${num.birthMeta.colorTa}</div>
        </div>
        <div class="a4-row-2-even">
          <div class="a4-box">
            <div class="a4-box-title tamil-serif">${isNum ? 'எண் கணித விவரம்' : 'நட்சத்திர குணாதிசயம்'}</div>
            <div class="a4-kv">
              <div><strong>பிறவி எண் (${num.birthNum}):</strong> ${num.birthMeta.descTa}</div>
              <div><strong>விதி எண் (${num.destinyNum}):</strong> ${num.destinyMeta.descTa}</div>
              <div><strong>நட்சத்திர கணம் / யோனி / நாடி:</strong> ${mMeta.ganaTa} / ${mMeta.yoniTa} / ${mMeta.nadiTa}</div>
              <div><strong>ரஜ்ஜு / அதிதேவதை / விருட்சம்:</strong> ${mMeta.rajjuTa} / ${mMeta.deityTa} / ${mMeta.treeTa}</div>
            </div>
          </div>
          <div class="a4-box">
            <div class="a4-box-title tamil-serif">${isNum ? 'அதிர்ஷ்ட & பரிகாரக் குறிப்பு' : 'பிறப்பு ராசி கட்டம்'}</div>
            ${isNum ? `
              <div class="a4-kv">
                <div><strong>அதிர்ஷ்ட எண்கள்:</strong> ${num.birthMeta.luckyNums}</div>
                <div><strong>அதிர்ஷ்ட நிறம் / நாள்:</strong> ${num.birthMeta.colorTa} | ${chart.predictions.lucky.dayTa}</div>
                <div><strong>அதிர்ஷ்ட கல் / தெய்வம்:</strong> ${chart.predictions.lucky.gemTa} | ${chart.predictions.lucky.deityTa}</div>
                <div><strong>பெயர் எண் (தற்போது):</strong> ${num.nameNum ? `${num.nameTotal} → ${num.nameNum}` : 'ஆங்கிலத்தில் பெயர் இட்டுச் சோதிக்கவும்'}</div>
              </div>
            ` : `<div id="a4RasiChart"></div>`}
          </div>
        </div>
        <div class="a4-box">
          <div class="a4-box-title tamil-serif">👶 பரிந்துரைக்கப்படும் தமிழ் &amp; ஆங்கில குழந்தை பெயர்கள் (அர்த்தத்துடன்)</div>
          <table class="a4-table">
            <thead>
              <tr><th>#</th><th>தமிழ் பெயர்</th><th>English Name</th><th>பால்</th><th>எண்</th><th>பொருத்தம்</th><th>அர்த்தம் (Meaning)</th></tr>
            </thead>
            <tbody>${namesRows || '<tr><td colspan="7">பொருந்தும் பெயர்கள் இல்லை</td></tr>'}</tbody>
          </table>
        </div>
        ${footerBlock}
      `;
      if (!isNum) {
        C.renderSouthIndianChart(document.getElementById('a4RasiChart'), chart.rasiBoxes, 'ராசி', chart.lagna.rasi.meta.shortTa, 'a4rasi');
      }
      return;
    }

    const grahaRows = D.GRAHA_ORDER.map((id) => {
      const g = chart.grahaTable[id];
      const flags = [];
      if (g.isRetro && id !== 'rahu' && id !== 'ketu') flags.push('வ');
      if (g.isCombust) flags.push('அ');
      const flagStr = flags.length ? ` (${flags.join(',')})` : '';
      return `
        <tr>
          <td><strong>${g.meta.ta}</strong>${flagStr}</td>
          <td>${g.rasi.meta.shortTa}</td>
          <td>${g.dms}</td>
          <td>${g.nakshatra.meta.ta} (${g.nakshatra.pada})</td>
          <td>${g.house}</td>
          <td>${g.navamsa.meta.shortTa}</td>
          <td>${g.dignity.ta}</td>
        </tr>
      `;
    }).join('');

    const dasaRows = chart.dasa.dasas.map((d) => `
      <tr class="${d.isCurrent ? 'a4-row-hl' : ''}">
        <td><strong>${d.ta}</strong> (${d.totalYears}வ)${d.isCurrent ? ' ★' : ''}</td>
        <td>${d.startStr} – ${d.endStr}</td>
      </tr>
    `).join('');

    const bhavaCells = chart.predictions.bhavaAnalysis.map((b) => `
      <div class="a4-bhava-cell">
        <strong>${b.num}.${b.rasiTa}</strong> <span>(${b.lordTa}→${b.lordHouse})</span>
        <div class="a4-bhava-occ">${b.occupantsTa === 'கிரகங்கள் இல்லை' ? b.statusTa : b.occupantsTa}</div>
      </div>
    `).join('');

    const mMeta = chart.moonNak.meta;
    const num = chart.numerology;
    const gch = chart.gochara;
    const lk = chart.predictions.lucky;
    const yogaList = chart.yogas.slice(0, 4).map((y) => y.nameTa).join(' • ');
    const predBrief = chart.predictions.sections.map((s) =>
      `<div><strong>${s.titleTa}:</strong> ${s.textTa}</div>`
    ).join('');
    const babyBrief = (bnRes.list || []).slice(0, 4).map((n) =>
      `<strong>${escapeHtml(n.ta)} (${escapeHtml(n.en)})</strong> [${n.numEval.reduced}] - ${escapeHtml(n.meaningTa)}`
    ).join(' • ');

    host.innerHTML = `
      ${headerBlock}

      <div class="a4-meta-strip">
        <div><strong>பெயர்:</strong> ${escapeHtml(inp.name)} (${genderTa})</div>
        <div><strong>தேதி / தமிழ் தேதி:</strong> ${dobStr} (${p.tamilCal.year.ta} ${p.tamilCal.month.ta} ${p.tamilCal.day})</div>
        <div><strong>நேரம் / கிழமை:</strong> ${tobStr} (${p.weekday.ta})</div>
        <div><strong>இடம்:</strong> ${escapeHtml(inp.locationLabel)} (${inp.lat.toFixed(2)}°N, ${inp.lon.toFixed(2)}°E)</div>
        <div><strong>லக்னம்:</strong> ${chart.lagna.rasi.meta.ta} (${chart.lagna.dms})</div>
        <div><strong>ராசி / நட்சத்திரம்:</strong> ${chart.moonRasi.meta.ta} / ${chart.moonNak.meta.ta} (${chart.moonNak.pada}-ம் பாதம், "${chart.moonNak.syllable}")</div>
        <div><strong>திதி / யோகம் / கரணம்:</strong> ${p.pakshaTa.split(' ')[0]} ${p.tithi.ta} / ${p.yoga.ta} / ${p.karana.ta}</div>
        <div><strong>உதயம் / ராகு / எம:</strong> ${p.sunrise}–${p.sunset} | ராகு ${p.rahuKalam} | அயனாம்சம் ${E.formatDMS(chart.snapshot.ayanamsa.trueAyanamsa)}</div>
      </div>

      <div class="a4-row-3">
        <div class="a4-box">
          <div class="a4-box-title tamil-serif">ராசி கட்டம் (D1)</div>
          <div id="a4RasiChart"></div>
        </div>
        <div class="a4-box">
          <div class="a4-box-title tamil-serif">நவாம்ச கட்டம் (D9)</div>
          <div id="a4NavamsaChart"></div>
        </div>
        <div class="a4-box a4-traits-box">
          <div class="a4-box-title tamil-serif">முக்கிய அமைப்புகள் & எண் கணிதம்</div>
          <div class="a4-kv">
            <div><strong>தசா இருப்பு:</strong> ${chart.dasa.birthDasaLord.ta} ${chart.dasa.balanceAtBirth.textTa}</div>
            <div><strong>நடப்பு தசை:</strong> ${curD.maha.ta} → ${curD.bhukti ? curD.bhukti.ta : ''} → ${curD.antar ? curD.antar.ta : ''} (${curD.bhukti ? curD.bhukti.endStr : ''} வரை)</div>
            <div><strong>கணம் / யோனி / நாடி:</strong> ${mMeta.ganaTa} / ${mMeta.yoniTa} / ${mMeta.nadiTa}</div>
            <div><strong>ரஜ்ஜு / பட்சி / விருட்சம்:</strong> ${mMeta.rajjuTa.split(' ')[0]} / ${mMeta.birdTa} / ${mMeta.treeTa}</div>
            <div><strong>அதிதேவதை:</strong> ${mMeta.deityTa}</div>
            <div><strong>எண் கணிதம்:</strong> பிறவி ${num.birthNum}, விதி ${num.destinyNum}${num.nameNum ? `, பெயர் ${num.nameNum}` : ''}</div>
            <div><strong>அதிர்ஷ்ட நாள் / நிறம்:</strong> ${lk.dayTa} | ${lk.colorTa}</div>
            <div><strong>அதிர்ஷ்ட கல் / திசை:</strong> ${lk.gemTa} | ${lk.directionTa}</div>
          </div>
        </div>
      </div>

      <div class="a4-row-2">
        <div class="a4-box">
          <div class="a4-box-title tamil-serif">கிரக நிலைகள் (திருக்கணிதம்)</div>
          <table class="a4-table">
            <thead>
              <tr><th>கிரகம்</th><th>ராசி</th><th>பாகை</th><th>நட்சத்திரம்</th><th>பா</th><th>நவா</th><th>நிலை</th></tr>
            </thead>
            <tbody>${grahaRows}</tbody>
          </table>
        </div>
        <div class="a4-box">
          <div class="a4-box-title tamil-serif">விம்ஷோத்தரி மகா தசைகள் (120 வரு)</div>
          <table class="a4-table">
            <thead><tr><th>மகா தசை</th><th>கால அளவு</th></tr></thead>
            <tbody>${dasaRows}</tbody>
          </table>
        </div>
      </div>

      <div class="a4-box a4-bhava-strip">
        <div class="a4-box-title tamil-serif">12 பாவக சுருக்கம் (பாவம் • அதிபதி→இடம் • நிலை/கிரகம்)</div>
        <div class="a4-bhava-grid">${bhavaCells}</div>
      </div>

      <div class="a4-row-2-even">
        <div class="a4-box">
          <div class="a4-box-title tamil-serif">தோஷம், யோகம் & கோசாரம் (${gch.dateStr})</div>
          <div class="a4-kv">
            <div><strong>செவ்வாய் தோஷம்:</strong> ${chart.doshas.sevvai.status === 'none' ? 'இல்லை (சுத்த ஜாதகம்)' : chart.doshas.sevvai.status === 'cancelled' ? 'நிவர்த்தி (லேசானது)' : 'உள்ளது'} • <strong>கால சர்ப்பம்:</strong> ${chart.doshas.kalaSarpa.present ? chart.doshas.kalaSarpa.nameTa : 'இல்லை'} • <strong>ராகு-கேது:</strong> ${chart.doshas.rahuKetu.status === 'present' ? 'உள்ளது' : 'இல்லை'}</div>
            <div><strong>சிறப்பு யோகங்கள்:</strong> ${yogaList}</div>
            <div><strong>கோசாரம்:</strong> சனி (${gch.saturn.titleTa}) | குரு (${gch.jupiter.rasi.ta} ${gch.jupiter.house}-ல்) | ${gch.taraBalam.ta} | ${gch.chandraBalamTa}</div>
            <div><strong>பரிகாரம்:</strong> ${chart.predictions.remedies.slice(0, 2).join(' ')}</div>
            ${babyBrief ? `<div><strong>குழந்தை பெயர்கள்:</strong> ${babyBrief}</div>` : ''}
          </div>
        </div>
        <div class="a4-box">
          <div class="a4-box-title tamil-serif">விரிவான வாழ்க்கை பலன்கள்</div>
          <div class="a4-preds">${predBrief}</div>
        </div>
      </div>

      ${footerBlock}
    `;

    C.renderSouthIndianChart(document.getElementById('a4RasiChart'), chart.rasiBoxes, 'ராசி', chart.lagna.rasi.meta.shortTa, 'a4rasi');
    C.renderSouthIndianChart(document.getElementById('a4NavamsaChart'), chart.navamsaBoxes, 'நவாம்சம்', chart.lagna.navamsa.meta.shortTa, 'a4nav');
  }

  function printOrExportPDF(chart, branding, reportMode = 'both', babyGender = 'all') {
    if (!chart) return;
    if (branding) renderA4SingleSheet(chart, branding, reportMode, babyGender);
    const sheet = document.getElementById('a4SingleSheet');
    const wasHidden = sheet ? sheet.classList.contains('hidden') : false;
    if (sheet) sheet.classList.remove('hidden');

    const prevTitle = document.title;
    const nameSafe = (chart.input.name || 'Jathagam').replace(/[^\w\u0B80-\u0BFF\s-]/g, '').trim() || 'Jathagam';
    document.title = `AstroLife_${nameSafe}_${chart.input.year}-${chart.input.month}-${chart.input.day}`;
    document.body.classList.add('is-printing');

    // Allow layout to settle cleanly for print
    setTimeout(() => {
      window.print();
      setTimeout(() => {
        document.body.classList.remove('is-printing');
        if (sheet && wasHidden && !document.body.classList.contains('a4-preview-mode')) {
          sheet.classList.add('hidden');
        }
        document.title = prevTitle;
      }, 300);
    }, 100);
  }

  global.AstroSharePrint = {
    buildWhatsAppMessage,
    sendViaWhatsApp,
    renderA4SingleSheet,
    printOrExportPDF
  };
})(window);
