/* =============================================
   ELETROTECH — Admin Panel JavaScript
   ============================================= */

const AdminApp = (() => {
  const API = '/api';
  let token = localStorage.getItem('eletrotech-admin-token');
  let categories = [];

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const SVG_EDIT = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="margin-right: 4px;"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>Editar`;
  const SVG_DELETE = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>`;

  // ============================
  // AUTH
  // ============================
  function authHeaders() {
    return { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' };
  }

  async function login(username, password) {
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      token = data.token;
      localStorage.setItem('eletrotech-admin-token', token);
      showDashboard(data.user);
    } catch (err) {
      document.getElementById('login-error').textContent = err.message || 'Erro ao fazer login';
    }
  }

  async function verifyToken() {
    if (!token) return false;
    try {
      const res = await fetch(`${API}/auth/verify`, { headers: authHeaders() });
      if (!res.ok) throw new Error();
      const data = await res.json();
      return data.valid ? data.user : false;
    } catch {
      localStorage.removeItem('eletrotech-admin-token');
      token = null;
      return false;
    }
  }

  function logout() {
    token = null;
    localStorage.removeItem('eletrotech-admin-token');
    document.getElementById('admin-dashboard').style.display = 'none';
    document.getElementById('admin-login').style.display = '';
  }

  function showDashboard(user) {
    document.getElementById('admin-login').style.display = 'none';
    document.getElementById('admin-dashboard').style.display = 'flex';
    document.getElementById('admin-user-name').textContent = user.username;
    loadProducts();
    loadCategoriesSelect();

    const initialSection = window.location.hash ? window.location.hash.substring(1) : 'products';
    if (['products', 'categories', 'faq', 'services', 'videos', 'settings'].includes(initialSection)) {
      switchSection(initialSection);
    }
  }

  // ============================
  // PRODUCTS
  // ============================
  async function loadCategoriesSelect() {
    try {
      const res = await fetch(`${API}/categories/all`, { headers: authHeaders() });
      if (!res.ok) return;
      const data = await res.json();
      categories = Array.isArray(data) ? data : [];
      const select = document.getElementById('product-category');
      if (select) {
        select.innerHTML = '<option value="">Sem categoria</option>' +
          categories.map(c => `<option value="${c.id}">${c.name_pt}${c.is_active ? '' : ' (inativa)'}</option>`).join('');
      }
    } catch (err) { console.error(err); }
  }

  async function loadProducts() {
    try {
      const res = await fetch(`${API}/products/all`, { headers: authHeaders() });
      const products = await res.json();
      const tbody = document.getElementById('products-tbody');
      if (!tbody) return;
      tbody.innerHTML = products.map(p => `
        <tr>
          <td>${p.id}</td>
          <td>${p.name_pt}</td>
          <td>${p.category_name_pt || '-'}</td>
          <td><span class="badge-active ${p.is_featured ? 'badge-yes' : 'badge-no'}">${p.is_featured ? 'Sim' : 'Não'}</span></td>
          <td>${p.discount_percent > 0 ? p.discount_percent + '%' : '-'}</td>
          <td><span class="badge-active ${p.is_active ? 'badge-yes' : 'badge-no'}">${p.is_active ? 'Sim' : 'Não'}</span></td>
          <td class="actions">
            <button class="btn-action btn-edit" onclick="AdminApp.editProduct(${p.id})">${SVG_EDIT}</button>
            <button class="btn-action btn-delete" onclick="AdminApp.deleteProduct(${p.id})" title="Excluir">${SVG_DELETE}</button>
          </td>
        </tr>
      `).join('');
    } catch (err) { console.error(err); }
  }

  function openProductForm(product = null) {
    const modal = document.getElementById('product-form-modal');
    document.getElementById('product-form-title').textContent = product ? 'Editar Produto' : 'Novo Produto';
    document.getElementById('product-form').reset();
    document.getElementById('product-image-preview').style.display = 'none';
    document.getElementById('product-id').value = product ? product.id : '';

    if (product) {
      document.getElementById('product-category').value = product.category_id || '';
      document.getElementById('product-name-pt').value = product.name_pt || '';
      document.getElementById('product-name-en').value = product.name_en || '';
      document.getElementById('product-name-es').value = product.name_es || '';
      document.getElementById('product-desc-pt').value = product.description_pt || '';
      document.getElementById('product-desc-en').value = product.description_en || '';
      document.getElementById('product-desc-es').value = product.description_es || '';
      document.getElementById('product-features-pt').value = product.features_pt || '';
      document.getElementById('product-features-en').value = product.features_en || '';
      document.getElementById('product-features-es').value = product.features_es || '';
      document.getElementById('product-discount').value = product.discount_percent || 0;
      document.getElementById('product-featured').checked = !!product.is_featured;
      document.getElementById('product-active').checked = product.is_active !== 0;
      document.getElementById('product-whatsapp-pt').value = product.whatsapp_message_pt || '';
      document.getElementById('product-sort').value = product.sort_order || 0;
      if (product.image) {
        const preview = document.getElementById('product-image-preview');
        preview.src = product.image;
        preview.style.display = 'block';
      }
    }
    modal.classList.add('active');
  }

  async function editProduct(id) {
    try {
      const res = await fetch(`${API}/products/${id}`, { headers: authHeaders() });
      const product = await res.json();
      openProductForm(product);
    } catch (err) { console.error(err); }
  }

  async function saveProduct(e) {
    e.preventDefault();
    const id = document.getElementById('product-id').value;
    const formData = new FormData();

    formData.append('category_id', document.getElementById('product-category').value);
    formData.append('name_pt', document.getElementById('product-name-pt').value);
    formData.append('name_en', document.getElementById('product-name-en').value);
    formData.append('name_es', document.getElementById('product-name-es').value);
    formData.append('description_pt', document.getElementById('product-desc-pt').value);
    formData.append('description_en', document.getElementById('product-desc-en').value);
    formData.append('description_es', document.getElementById('product-desc-es').value);
    formData.append('features_pt', document.getElementById('product-features-pt').value);
    formData.append('features_en', document.getElementById('product-features-en').value);
    formData.append('features_es', document.getElementById('product-features-es').value);
    formData.append('discount_percent', document.getElementById('product-discount').value);
    formData.append('is_featured', document.getElementById('product-featured').checked ? '1' : '0');
    formData.append('is_active', document.getElementById('product-active').checked ? '1' : '0');
    formData.append('whatsapp_message_pt', document.getElementById('product-whatsapp-pt').value);
    formData.append('sort_order', document.getElementById('product-sort').value);

    const imageFile = document.getElementById('product-image').files[0];
    if (imageFile) formData.append('image', imageFile);

    const preview = document.getElementById('product-image-preview');
    if (preview.src && !imageFile) formData.append('existing_image', preview.src.replace(window.location.origin, ''));

    try {
      const url = id ? `${API}/products/${id}` : `${API}/products`;
      const method = id ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      if (!res.ok) throw new Error('Erro ao salvar');
      closeModal('product-form-modal');
      loadProducts();
    } catch (err) { alert(err.message); }
  }

  async function deleteProduct(id) {
    if (!confirm('Tem certeza que deseja excluir este produto?')) return;
    try {
      await fetch(`${API}/products/${id}`, { method: 'DELETE', headers: authHeaders() });
      loadProducts();
    } catch (err) { console.error(err); }
  }

  // ============================
  // CATEGORIES
  // ============================
  let categoriesTableData = [];

  async function loadCategoriesTable() {
    try {
      const res = await fetch(`${API}/categories/all`, { headers: authHeaders() });
      if (!res.ok) return;
      const cats = await res.json();
      const tbody = document.getElementById('categories-tbody');
      if (!tbody) return;
      if (!Array.isArray(cats)) return;
      categoriesTableData = cats;
      tbody.innerHTML = cats.map(c => `
        <tr>
          <td>${c.id}</td>
          <td>${c.icon || '-'}</td>
          <td>${c.name_pt}</td>
          <td>${c.slug}</td>
          <td>${c.sort_order}</td>
          <td><span class="badge-active ${c.is_active ? 'badge-yes' : 'badge-no'}">${c.is_active ? 'Sim' : 'Não'}</span></td>
          <td class="actions">
            <button class="btn-action btn-edit" onclick="AdminApp.editCategory(${c.id})">${SVG_EDIT}</button>
            <button class="btn-action btn-delete" onclick="AdminApp.deleteCategory(${c.id})" title="Excluir">${SVG_DELETE}</button>
          </td>
        </tr>
      `).join('');
    } catch (err) { console.error(err); }
  }

  function openCategoryForm(category = null) {
    const modal = document.getElementById('category-form-modal');
    document.getElementById('category-form-title').textContent = category ? 'Editar Categoria' : 'Nova Categoria';
    document.getElementById('category-form').reset();
    document.getElementById('category-id').value = category ? category.id : '';

    if (category) {
      document.getElementById('category-icon').value = category.icon || '';
      document.getElementById('category-name-pt').value = category.name_pt || '';
      document.getElementById('category-name-en').value = category.name_en || '';
      document.getElementById('category-name-es').value = category.name_es || '';
      document.getElementById('category-slug').value = category.slug || '';
      document.getElementById('category-sort').value = category.sort_order || 0;
      document.getElementById('category-active').checked = category.is_active !== 0;
    }
    modal.classList.add('active');
  }

  function editCategory(id) {
    const category = categoriesTableData.find(c => c.id === id);
    if (category) {
      openCategoryForm(category);
    }
  }

  async function saveCategory(e) {
    e.preventDefault();
    const id = document.getElementById('category-id').value;
    const body = {
      icon: document.getElementById('category-icon').value,
      name_pt: document.getElementById('category-name-pt').value,
      name_en: document.getElementById('category-name-en').value,
      name_es: document.getElementById('category-name-es').value,
      slug: document.getElementById('category-slug').value.trim().toLowerCase(),
      sort_order: document.getElementById('category-sort').value,
      is_active: document.getElementById('category-active').checked ? '1' : '0',
    };

    try {
      const url = id ? `${API}/categories/${id}` : `${API}/categories`;
      const method = id ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers: authHeaders(), body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao salvar categoria');
      closeModal('category-form-modal');
      loadCategoriesTable();
      loadCategoriesSelect();
    } catch (err) { alert(err.message); }
  }

  async function deleteCategory(id) {
    if (!confirm('Tem certeza que deseja excluir esta categoria?')) return;
    try {
      const res = await fetch(`${API}/categories/${id}`, { method: 'DELETE', headers: authHeaders() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao remover categoria');
      loadCategoriesTable();
      loadCategoriesSelect();
    } catch (err) { alert(err.message); }
  }

  // ============================
  // FAQ
  // ============================
  async function loadFaq() {
    try {
      const res = await fetch(`${API}/faq/all`, { headers: authHeaders() });
      const faqs = await res.json();
      const tbody = document.getElementById('faq-tbody');
      if (!tbody) return;
      tbody.innerHTML = faqs.map(f => `
        <tr>
          <td>${f.id}</td>
          <td>${f.question_pt}</td>
          <td>${f.sort_order}</td>
          <td><span class="badge-active ${f.is_active ? 'badge-yes' : 'badge-no'}">${f.is_active ? 'Sim' : 'Não'}</span></td>
          <td class="actions">
            <button class="btn-action btn-edit" onclick="AdminApp.editFaq(${f.id}, '${encodeURIComponent(JSON.stringify(f))}')">${SVG_EDIT}</button>
            <button class="btn-action btn-delete" onclick="AdminApp.deleteFaq(${f.id})" title="Excluir">${SVG_DELETE}</button>
          </td>
        </tr>
      `).join('');
    } catch (err) { console.error(err); }
  }

  function openFaqForm(faq = null) {
    const modal = document.getElementById('faq-form-modal');
    document.getElementById('faq-form-title').textContent = faq ? 'Editar FAQ' : 'Nova Pergunta';
    document.getElementById('faq-form').reset();
    document.getElementById('faq-id').value = faq ? faq.id : '';

    if (faq) {
      document.getElementById('faq-question-pt').value = faq.question_pt || '';
      document.getElementById('faq-question-en').value = faq.question_en || '';
      document.getElementById('faq-question-es').value = faq.question_es || '';
      document.getElementById('faq-answer-pt').value = faq.answer_pt || '';
      document.getElementById('faq-answer-en').value = faq.answer_en || '';
      document.getElementById('faq-answer-es').value = faq.answer_es || '';
      document.getElementById('faq-sort').value = faq.sort_order || 0;
      document.getElementById('faq-active').checked = faq.is_active !== 0;
    }
    modal.classList.add('active');
  }

  function editFaq(id, encodedData) {
    const faq = JSON.parse(decodeURIComponent(encodedData));
    openFaqForm(faq);
  }

  async function saveFaq(e) {
    e.preventDefault();
    const id = document.getElementById('faq-id').value;
    const body = {
      question_pt: document.getElementById('faq-question-pt').value,
      question_en: document.getElementById('faq-question-en').value,
      question_es: document.getElementById('faq-question-es').value,
      answer_pt: document.getElementById('faq-answer-pt').value,
      answer_en: document.getElementById('faq-answer-en').value,
      answer_es: document.getElementById('faq-answer-es').value,
      sort_order: document.getElementById('faq-sort').value,
      is_active: document.getElementById('faq-active').checked ? '1' : '0',
    };

    try {
      const url = id ? `${API}/faq/${id}` : `${API}/faq`;
      const method = id ? 'PUT' : 'POST';
      await fetch(url, { method, headers: authHeaders(), body: JSON.stringify(body) });
      closeModal('faq-form-modal');
      loadFaq();
    } catch (err) { alert('Erro ao salvar FAQ'); }
  }

  async function deleteFaq(id) {
    if (!confirm('Tem certeza?')) return;
    await fetch(`${API}/faq/${id}`, { method: 'DELETE', headers: authHeaders() });
    loadFaq();
  }

  // ============================
  // SERVICES
  // ============================
  async function loadServices() {
    try {
      const res = await fetch(`${API}/services/all`, { headers: authHeaders() });
      const services = await res.json();
      const tbody = document.getElementById('services-tbody');
      if (!tbody) return;
      tbody.innerHTML = services.map(s => `
        <tr>
          <td>${s.id}</td>
          <td>${s.title_pt}</td>
          <td>${s.icon || '-'}</td>
          <td>${s.sort_order}</td>
          <td><span class="badge-active ${s.is_active ? 'badge-yes' : 'badge-no'}">${s.is_active ? 'Sim' : 'Não'}</span></td>
          <td class="actions">
            <button class="btn-action btn-edit" onclick="AdminApp.editService(${s.id}, '${encodeURIComponent(JSON.stringify(s))}')">${SVG_EDIT}</button>
            <button class="btn-action btn-delete" onclick="AdminApp.deleteService(${s.id})" title="Excluir">${SVG_DELETE}</button>
          </td>
        </tr>
      `).join('');
    } catch (err) { console.error(err); }
  }

  function openServiceForm(service = null) {
    const modal = document.getElementById('service-form-modal');
    document.getElementById('service-form-title').textContent = service ? 'Editar Serviço' : 'Novo Serviço';
    document.getElementById('service-form').reset();
    document.getElementById('service-id').value = service ? service.id : '';

    if (service) {
      document.getElementById('service-icon').value = service.icon || '';
      document.getElementById('service-title-pt').value = service.title_pt || '';
      document.getElementById('service-title-en').value = service.title_en || '';
      document.getElementById('service-title-es').value = service.title_es || '';
      document.getElementById('service-desc-pt').value = service.description_pt || '';
      document.getElementById('service-desc-en').value = service.description_en || '';
      document.getElementById('service-desc-es').value = service.description_es || '';
      document.getElementById('service-sort').value = service.sort_order || 0;
      document.getElementById('service-active').checked = service.is_active !== 0;
    }
    modal.classList.add('active');
  }

  function editService(id, encodedData) {
    const service = JSON.parse(decodeURIComponent(encodedData));
    openServiceForm(service);
  }

  async function saveService(e) {
    e.preventDefault();
    const id = document.getElementById('service-id').value;
    const body = {
      icon: document.getElementById('service-icon').value,
      title_pt: document.getElementById('service-title-pt').value,
      title_en: document.getElementById('service-title-en').value,
      title_es: document.getElementById('service-title-es').value,
      description_pt: document.getElementById('service-desc-pt').value,
      description_en: document.getElementById('service-desc-en').value,
      description_es: document.getElementById('service-desc-es').value,
      sort_order: document.getElementById('service-sort').value,
      is_active: document.getElementById('service-active').checked ? '1' : '0',
    };

    try {
      const url = id ? `${API}/services/${id}` : `${API}/services`;
      const method = id ? 'PUT' : 'POST';
      await fetch(url, { method, headers: authHeaders(), body: JSON.stringify(body) });
      closeModal('service-form-modal');
      loadServices();
    } catch (err) { alert('Erro ao salvar serviço'); }
  }

  async function deleteService(id) {
    if (!confirm('Tem certeza?')) return;
    await fetch(`${API}/services/${id}`, { method: 'DELETE', headers: authHeaders() });
    loadServices();
  }

  // ============================
  // DEMO VIDEOS
  // ============================
  let videosTableData = [];

  function parseVideoPreview(rawUrl) {
    const raw = String(rawUrl || '').trim();
    if (!raw) return { kind: 'empty', embedUrl: '', mimeType: '' };
    if (raw.startsWith('/')) {
      if (raw.startsWith('//') || raw.includes('..') || raw.includes('\\')) return { kind: 'invalid' };
      if (!raw.startsWith('/assets/') && !raw.startsWith('/uploads/')) return { kind: 'invalid' };
      const clean = raw.split('?')[0].split('#')[0].toLowerCase();
      if (clean.endsWith('.mp4')) return { kind: 'direct', embedUrl: raw, mimeType: 'video/mp4' };
      if (clean.endsWith('.webm')) return { kind: 'direct', embedUrl: raw, mimeType: 'video/webm' };
      if (clean.endsWith('.ogg')) return { kind: 'direct', embedUrl: raw, mimeType: 'video/ogg' };
      return { kind: 'invalid' };
    }
    try {
      const u = new URL(raw);
      const proto = u.protocol.toLowerCase();
      const host = u.hostname.toLowerCase();
      if (proto !== 'https:' && !(proto === 'http:' && (host === 'localhost' || host === '127.0.0.1'))) {
        return { kind: 'invalid' };
      }
      if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(host)) {
        const segs = u.pathname.split('/').filter(Boolean);
        let id = host === 'youtu.be' ? (segs[0] || '') : (u.searchParams.get('v') || '');
        if (!id && segs.length >= 2 && ['embed', 'shorts', 'live', 'v'].includes(segs[0])) id = segs[1];
        if (/^[A-Za-z0-9_-]{11}$/.test(id)) {
          return { kind: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${id}`, mimeType: '' };
        }
        return { kind: 'invalid' };
      }
      if (['vimeo.com', 'www.vimeo.com', 'player.vimeo.com'].includes(host)) {
        const segs = u.pathname.split('/').filter(Boolean);
        const id = segs.length === 1 ? segs[0] : (segs.length >= 2 && segs[0] === 'video' ? segs[1] : '');
        if (/^\d{4,15}$/.test(id)) {
          return { kind: 'vimeo', embedUrl: `https://player.vimeo.com/video/${id}`, mimeType: '' };
        }
        return { kind: 'invalid' };
      }
      const lowerPath = u.pathname.toLowerCase();
      if (lowerPath.endsWith('.mp4')) return { kind: 'direct', embedUrl: u.toString(), mimeType: 'video/mp4' };
      if (lowerPath.endsWith('.webm')) return { kind: 'direct', embedUrl: u.toString(), mimeType: 'video/webm' };
      if (lowerPath.endsWith('.ogg')) return { kind: 'direct', embedUrl: u.toString(), mimeType: 'video/ogg' };
      return { kind: 'invalid' };
    } catch {
      return { kind: 'invalid' };
    }
  }

  function renderVideoSourceBadge(video) {
    const labels = {
      youtube: 'YouTube',
      vimeo: 'Vimeo',
      direct: 'MP4/Direto',
      empty: 'Em breve',
    };
    const type = video.media_type || 'empty';
    const cls = type === 'empty' ? 'badge-video-soon' : 'badge-video-ready';
    return `<span class="video-source-badge ${cls}">${labels[type] || 'Em breve'}</span>`;
  }

  function updateVideoUrlPreview(rawUrl) {
    const container = document.getElementById('video-preview-container');
    const box = document.getElementById('video-url-preview');
    if (!container || !box) return;

    const info = parseVideoPreview(rawUrl);
    if (info.kind === 'youtube' || info.kind === 'vimeo') {
      container.style.display = 'block';
      box.innerHTML = `<iframe src="${escapeHtml(info.embedUrl)}" title="Prévia do vídeo" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
    } else if (info.kind === 'direct') {
      container.style.display = 'block';
      box.innerHTML = `<video controls playsinline preload="metadata"><source src="${escapeHtml(info.embedUrl)}" type="${escapeHtml(info.mimeType)}"></video>`;
    } else {
      container.style.display = 'none';
      box.innerHTML = '';
    }
  }

  async function loadVideos() {
    try {
      const res = await fetch(`${API}/videos/all`, { headers: authHeaders() });
      const videos = await res.json();
      const tbody = document.getElementById('videos-tbody');
      if (!tbody || !Array.isArray(videos)) return;
      videosTableData = videos;
      tbody.innerHTML = videos.map(v => `
        <tr>
          <td>${Number(v.id)}</td>
          <td>${escapeHtml(v.title_pt)}</td>
          <td>${renderVideoSourceBadge(v)}</td>
          <td>${Number(v.sort_order) || 0}</td>
          <td><span class="badge-active ${v.is_active ? 'badge-yes' : 'badge-no'}">${v.is_active ? 'Sim' : 'Não'}</span></td>
          <td class="actions">
            <button class="btn-action btn-edit" onclick="AdminApp.editVideo(${Number(v.id)})">${SVG_EDIT}</button>
            <button class="btn-action btn-delete" onclick="AdminApp.deleteVideo(${Number(v.id)})" title="Excluir">${SVG_DELETE}</button>
          </td>
        </tr>
      `).join('');
    } catch (err) { console.error(err); }
  }

  function openVideoForm(video = null) {
    const modal = document.getElementById('video-form-modal');
    document.getElementById('video-form-title').textContent = video ? 'Editar Vídeo' : 'Novo Vídeo';
    document.getElementById('video-form').reset();
    document.getElementById('video-id').value = video ? video.id : '';
    const errEl = document.getElementById('video-form-error');
    if (errEl) errEl.textContent = '';

    if (video) {
      document.getElementById('video-url').value = video.video_url || '';
      document.getElementById('video-title-pt').value = video.title_pt || '';
      document.getElementById('video-title-en').value = video.title_en || '';
      document.getElementById('video-title-es').value = video.title_es || '';
      document.getElementById('video-desc-pt').value = video.description_pt || '';
      document.getElementById('video-desc-en').value = video.description_en || '';
      document.getElementById('video-desc-es').value = video.description_es || '';
      document.getElementById('video-placeholder-pt').value = video.placeholder_title_pt || '';
      document.getElementById('video-placeholder-en').value = video.placeholder_title_en || '';
      document.getElementById('video-placeholder-es').value = video.placeholder_title_es || '';
      document.getElementById('video-sort').value = video.sort_order || 0;
      document.getElementById('video-active').checked = video.is_active !== 0 && video.is_active !== false;
    }

    updateVideoUrlPreview(document.getElementById('video-url').value);
    modal.classList.add('active');
  }

  function editVideo(id) {
    const video = videosTableData.find(v => Number(v.id) === Number(id));
    if (video) {
      openVideoForm(video);
    }
  }

  async function saveVideo(e) {
    e.preventDefault();
    const id = document.getElementById('video-id').value;
    const errEl = document.getElementById('video-form-error');
    if (errEl) errEl.textContent = '';

    const body = {
      video_url: document.getElementById('video-url').value.trim(),
      title_pt: document.getElementById('video-title-pt').value,
      title_en: document.getElementById('video-title-en').value,
      title_es: document.getElementById('video-title-es').value,
      description_pt: document.getElementById('video-desc-pt').value,
      description_en: document.getElementById('video-desc-en').value,
      description_es: document.getElementById('video-desc-es').value,
      placeholder_title_pt: document.getElementById('video-placeholder-pt').value,
      placeholder_title_en: document.getElementById('video-placeholder-en').value,
      placeholder_title_es: document.getElementById('video-placeholder-es').value,
      sort_order: document.getElementById('video-sort').value,
      is_active: document.getElementById('video-active').checked ? '1' : '0',
    };

    try {
      const url = id ? `${API}/videos/${id}` : `${API}/videos`;
      const method = id ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers: authHeaders(), body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao salvar vídeo');
      closeModal('video-form-modal');
      loadVideos();
    } catch (err) {
      if (errEl) {
        errEl.textContent = err.message;
      } else {
        alert(err.message);
      }
    }
  }

  async function deleteVideo(id) {
    if (!confirm('Tem certeza que deseja excluir este vídeo?')) return;
    try {
      const res = await fetch(`${API}/videos/${id}`, { method: 'DELETE', headers: authHeaders() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao remover vídeo');
      loadVideos();
    } catch (err) { alert(err.message); }
  }

  // ============================
  // SETTINGS
  // ============================
  async function loadSiteSettings() {
    try {
      const res = await fetch(`${API}/settings`);
      const settings = await res.json();
      Object.entries(settings).forEach(([key, value]) => {
        const el = document.getElementById(`setting-${key}`);
        if (el) el.value = value;
      });
    } catch (err) { console.error(err); }
  }

  async function saveSiteSettings(e) {
    e.preventDefault();
    const msg = document.getElementById('site-settings-message');
    const body = {
      whatsapp_number: document.getElementById('setting-whatsapp_number').value.replace(/\D/g, ''),
      phone_display: document.getElementById('setting-phone_display').value,
      email: document.getElementById('setting-email').value,
      instagram_handle: document.getElementById('setting-instagram_handle').value,
      instagram_url: document.getElementById('setting-instagram_url').value,
    };

    try {
      const res = await fetch(`${API}/settings`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao salvar');
      msg.textContent = 'Configurações salvas com sucesso!';
      msg.style.color = 'var(--color-success)';
    } catch (err) {
      msg.textContent = err.message;
      msg.style.color = 'var(--color-danger)';
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    const currentPassword = document.getElementById('current-password').value;
    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    const msg = document.getElementById('password-message');

    if (newPassword !== confirmPassword) {
      msg.textContent = 'As senhas não coincidem';
      msg.style.color = 'var(--color-danger)';
      return;
    }

    try {
      const res = await fetch(`${API}/auth/change-password`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      msg.textContent = 'Senha alterada com sucesso!';
      msg.style.color = 'var(--color-success)';
      document.getElementById('change-password-form').reset();
    } catch (err) {
      msg.textContent = err.message;
      msg.style.color = 'var(--color-danger)';
    }
  }

  // ============================
  // NAVIGATION
  // ============================
  function switchSection(section) {
    document.querySelectorAll('.admin-section').forEach(s => s.style.display = 'none');
    const targetSection = document.getElementById(`section-${section}`);
    if (targetSection) targetSection.style.display = 'block';

    const pageTitle = {
      products: 'Produtos',
      categories: 'Categorias',
      faq: 'FAQ',
      services: 'Serviços',
      videos: 'Vídeos',
      settings: 'Configurações'
    }[section] || section;

    const titleEl = document.getElementById('admin-page-title');
    if (titleEl) titleEl.textContent = pageTitle;

    document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
    document.querySelector(`.sidebar-link[data-section="${section}"]`)?.classList.add('active');

    // Sync clean section in browser URL
    if (window.location.hash !== `#${section}`) {
      window.history.replaceState(null, '', `/admin#${section}`);
    }

    // Load data for section
    if (section === 'categories') loadCategoriesTable();
    else if (section === 'faq') loadFaq();
    else if (section === 'services') loadServices();
    else if (section === 'videos') loadVideos();
    else if (section === 'settings') loadSiteSettings();
    else if (section === 'products') loadProducts();
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove('active');
  }

  // ============================
  // INIT
  // ============================
  async function init() {
    // Client-side Canonical URL enforcement: normalize /admin.html to /admin
    if (window.location.pathname.endsWith('/admin.html')) {
      window.history.replaceState(null, '', '/admin' + window.location.hash);
    }

    // Login form
    document.getElementById('login-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      login(
        document.getElementById('login-username').value,
        document.getElementById('login-password').value
      );
    });

    // Logout
    document.getElementById('logout-btn')?.addEventListener('click', logout);

    // Sidebar navigation
    document.querySelectorAll('.sidebar-link[data-section]').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        switchSection(link.dataset.section);
        // Close mobile sidebar
        document.getElementById('admin-sidebar')?.classList.remove('active');
      });
    });

    // Mobile sidebar
    document.getElementById('mobile-sidebar-toggle')?.addEventListener('click', () => {
      document.getElementById('admin-sidebar')?.classList.toggle('active');
    });

    // Product form
    document.getElementById('btn-add-product')?.addEventListener('click', () => openProductForm());
    document.getElementById('product-form')?.addEventListener('submit', saveProduct);
    document.getElementById('product-form-close')?.addEventListener('click', () => closeModal('product-form-modal'));
    document.getElementById('product-form-cancel')?.addEventListener('click', () => closeModal('product-form-modal'));

    // Image preview
    document.getElementById('product-image')?.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          const preview = document.getElementById('product-image-preview');
          preview.src = ev.target.result;
          preview.style.display = 'block';
        };
        reader.readAsDataURL(file);
      }
    });

    // Category form
    document.getElementById('btn-add-category')?.addEventListener('click', () => openCategoryForm());
    document.getElementById('category-form')?.addEventListener('submit', saveCategory);
    document.getElementById('category-form-close')?.addEventListener('click', () => closeModal('category-form-modal'));
    document.getElementById('category-form-cancel')?.addEventListener('click', () => closeModal('category-form-modal'));

    // FAQ form
    document.getElementById('btn-add-faq')?.addEventListener('click', () => openFaqForm());
    document.getElementById('faq-form')?.addEventListener('submit', saveFaq);
    document.getElementById('faq-form-close')?.addEventListener('click', () => closeModal('faq-form-modal'));
    document.getElementById('faq-form-cancel')?.addEventListener('click', () => closeModal('faq-form-modal'));

    // Service form
    document.getElementById('btn-add-service')?.addEventListener('click', () => openServiceForm());
    document.getElementById('service-form')?.addEventListener('submit', saveService);
    document.getElementById('service-form-close')?.addEventListener('click', () => closeModal('service-form-modal'));
    document.getElementById('service-form-cancel')?.addEventListener('click', () => closeModal('service-form-modal'));

    // Video form
    document.getElementById('btn-add-video')?.addEventListener('click', () => openVideoForm());
    document.getElementById('video-form')?.addEventListener('submit', saveVideo);
    document.getElementById('video-form-close')?.addEventListener('click', () => closeModal('video-form-modal'));
    document.getElementById('video-form-cancel')?.addEventListener('click', () => closeModal('video-form-modal'));
    document.getElementById('video-url')?.addEventListener('input', (e) => updateVideoUrlPreview(e.target.value));

    // Settings
    document.getElementById('site-settings-form')?.addEventListener('submit', saveSiteSettings);
    document.getElementById('change-password-form')?.addEventListener('submit', changePassword);

    // Close modals on overlay click
    document.querySelectorAll('.admin-modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) overlay.classList.remove('active');
      });
    });

    // Keyboard support: Escape closes active modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.admin-modal-overlay.active').forEach(m => m.classList.remove('active'));
      }
    });

    // Check if already logged in
    const user = await verifyToken();
    if (user) {
      showDashboard(user);
    }
  }

  // Start
  document.addEventListener('DOMContentLoaded', init);

  return {
    editProduct, deleteProduct,
    editCategory, deleteCategory,
    editFaq, deleteFaq,
    editService, deleteService,
    editVideo, deleteVideo,
  };
})();
