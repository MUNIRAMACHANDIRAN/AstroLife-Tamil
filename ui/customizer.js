/**
 * AstroLife - Header & Footer Branding Customizer (Text + Images persisted in localStorage)
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'astrolife_branding_v1';

  const DEFAULT_BRANDING = {
    centerName: 'ஸ்ரீ அபிராமி ஜோதிட ஆராய்ச்சி நிலையம்',
    subtitle: 'திருக்கணித பஞ்சாங்கம் & துல்லிய ஜாதக கணிப்பு மையம்',
    astrologerName: 'ஜோதிட வித்வான்',
    phone: '+91 98765 43210',
    email: 'astro@astrolife.in',
    address: 'சென்னை, தமிழ்நாடு',
    footerNote: 'சுபம்! வாழ்க வளமுடன் — இறை அருளால் சகல சௌபாக்கியங்களும் பெருகட்டும்.',
    headerImage: '',
    footerImage: '',
    headerImgSize: 64,
    footerImgSize: 56,
    showBrandingInReport: true
  };

  function loadBranding() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_BRANDING };
      return { ...DEFAULT_BRANDING, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_BRANDING };
    }
  }

  function saveBranding(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Compress & convert uploaded image file to DataURL so it fits cleanly in localStorage & PDF print
   */
  function processImageFile(file, maxWidth = 600, maxHeight = 220) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error('No file'));
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          const ratio = Math.min(1, maxWidth / w, maxHeight / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);

          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/png', 0.9));
        };
        img.onerror = () => resolve(reader.result);
        img.src = reader.result;
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * Render Customized Header & Footer into report banners (screen + print)
   */
  function applyBrandingToReport(branding) {
    const headerEl = document.getElementById('reportCustomHeader');
    const footerEl = document.getElementById('reportCustomFooter');
    if (!headerEl || !footerEl) return;

    if (!branding.showBrandingInReport) {
      headerEl.style.display = 'none';
      footerEl.style.display = 'none';
      return;
    }

    headerEl.style.display = 'flex';
    footerEl.style.display = 'flex';

    const headerImgHtml = branding.headerImage
      ? `<img src="${branding.headerImage}" alt="Center Logo" class="brand-header-img" style="max-height:${branding.headerImgSize}px">`
      : `<div class="brand-emblem">ॐ</div>`;

    headerEl.innerHTML = `
      <div class="brand-header-left">
        ${headerImgHtml}
        <div class="brand-header-text">
          <h2 class="brand-title tamil-serif">${escapeHtml(branding.centerName)}</h2>
          ${branding.subtitle ? `<p class="brand-sub">${escapeHtml(branding.subtitle)}</p>` : ''}
        </div>
      </div>
      <div class="brand-header-contact">
        ${branding.astrologerName ? `<div><strong>${escapeHtml(branding.astrologerName)}</strong></div>` : ''}
        ${branding.phone ? `<div>📞 ${escapeHtml(branding.phone)}</div>` : ''}
        ${branding.email ? `<div>✉ ${escapeHtml(branding.email)}</div>` : ''}
        ${branding.address ? `<div>📍 ${escapeHtml(branding.address)}</div>` : ''}
      </div>
    `;

    const footerImgHtml = branding.footerImage
      ? `<img src="${branding.footerImage}" alt="Footer Seal" class="brand-footer-img" style="max-height:${branding.footerImgSize}px">`
      : '';

    footerEl.innerHTML = `
      <div class="brand-footer-note">
        <p class="tamil-serif">${escapeHtml(branding.footerNote)}</p>
        <small>${escapeHtml(branding.centerName)} ${branding.phone ? '• ' + escapeHtml(branding.phone) : ''}</small>
      </div>
      ${footerImgHtml ? `<div class="brand-footer-right">${footerImgHtml}</div>` : ''}
    `;
  }

  global.AstroCustomizer = {
    DEFAULT_BRANDING,
    loadBranding,
    saveBranding,
    processImageFile,
    applyBrandingToReport
  };
})(window);
