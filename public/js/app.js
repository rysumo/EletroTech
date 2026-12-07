/* =============================================
   ELETROTECH — App (Main Orchestrator)
   ============================================= */

const App = (() => {
  async function init() {
    console.log('[Eletrotech] Site initializing...');

    // Set current year in footer
    const yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // Initialize modules
    Navigation.init();
    Animations.init();
    I18n.init();
    Products.initModal();

    // Fetch and render dynamic content
    await Promise.all([
      typeof SiteSettings !== 'undefined' ? SiteSettings.init() : Promise.resolve(),
      Products.init(),
      FAQ.init(),
      fetchServices(),
      fetchDemoVideos(),
    ]);

    console.log('[Eletrotech] Site ready.');
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isSafeMediaUrl(url) {
    const raw = String(url || '').trim();
    if (!raw) return false;
    if (raw.startsWith('/assets/') || raw.startsWith('/uploads/')) {
      return !raw.includes('..') && !raw.includes('\\');
    }
    try {
      const parsed = new URL(raw);
      return parsed.protocol === 'https:' || (parsed.protocol === 'http:' && (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1'));
    } catch {
      return false;
    }
  }

  async function fetchDemoVideos() {
    try {
      const res = await fetch('/api/videos');
      if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
        const videos = await res.json();
        if (Array.isArray(videos)) {
          renderDemoVideos(videos);
        }
      }
    } catch (err) {
      console.error('Error fetching demo videos:', err);
    }
  }

  function renderDemoVideos(videos) {
    const grid = document.getElementById('demo-grid');
    if (!grid) return;

    if (videos.length === 0) {
      grid.style.display = 'none';
      grid.innerHTML = '';
      return;
    }

    grid.style.display = '';
    grid.classList.toggle('demo-grid-single', videos.length === 1);

    const suffix = I18n.getLangSuffix();
    const soonLabels = {
      _pt: 'Vídeo em breve',
      _en: 'Video coming soon',
      _es: 'Video próximamente',
    };
    const soonText = soonLabels[suffix] || soonLabels._pt;

    grid.innerHTML = videos.map((video, idx) => {
      const title = video[`title${suffix}`] || video.title_pt || '';
      const desc = video[`description${suffix}`] || video.description_pt || '';
      const placeholderTitle = video[`placeholder_title${suffix}`] || video.placeholder_title_pt || title;
      const revealClass = idx % 2 === 0 ? 'reveal-left' : 'reveal-right';

      let mediaMarkup = '';
      if ((video.media_type === 'youtube' || video.media_type === 'vimeo') && isSafeMediaUrl(video.embed_url)) {
        mediaMarkup = `<iframe src="${escapeHtml(video.embed_url)}" title="${escapeHtml(title)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
      } else if (video.media_type === 'direct' && isSafeMediaUrl(video.embed_url)) {
        const mimeAttr = video.mime_type ? ` type="${escapeHtml(video.mime_type)}"` : '';
        mediaMarkup = `<video controls playsinline preload="metadata"><source src="${escapeHtml(video.embed_url)}"${mimeAttr}></video>`;
      } else {
        mediaMarkup = `
          <div class="demo-placeholder">
            <div class="play-icon">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>
            </div>
            <p>${escapeHtml(placeholderTitle)}</p>
            <span class="demo-badge-soon" data-i18n="demo.video_soon">${escapeHtml(soonText)}</span>
          </div>
        `;
      }

      return `
        <div class="demo-card ${revealClass}">
          <div class="demo-video-wrapper">
            ${mediaMarkup}
          </div>
          <div class="demo-info">
            <h3>${escapeHtml(title)}</h3>
            <p>${escapeHtml(desc)}</p>
          </div>
        </div>
      `;
    }).join('');

    Animations.initRevealAnimations();
  }

  async function fetchServices() {
    try {
      const res = await fetch('/api/services');
      if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
        const services = await res.json();
        renderServices(services);
      }
    } catch (err) {
      console.error('Error fetching services:', err);
    }
  }

  function renderServices(services) {
    const grid = document.getElementById('services-grid');
    if (!grid) return;

    const suffix = I18n.getLangSuffix();

    grid.innerHTML = services.map(service => {
      const title = service[`title${suffix}`] || service.title_pt;
      const desc = service[`description${suffix}`] || service.description_pt;
      const iconSvg = typeof Icons !== 'undefined' ? Icons.getServiceIcon(service) : '';

      return `
        <div class="service-card reveal-scale">
          <div class="service-card-icon">${iconSvg}</div>
          <h5 class="service-card-title">${title}</h5>
          <p class="service-card-text">${desc}</p>
        </div>
      `;
    }).join('');

    Animations.initRevealAnimations();
  }

  async function refreshDynamic() {
    await Promise.all([
      fetchServices(),
      fetchDemoVideos(),
    ]);
  }

  return { init, refreshDynamic };
})();

window.App = App;

// Boot the app
document.addEventListener('DOMContentLoaded', () => App.init());
