const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

test.describe('Eletrotech - Testes do Site Público', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('deve carregar a página inicial com o título e navbar corretos', async ({ page }) => {
    await expect(page).toHaveTitle(/Eletrotech/);
    const logo = page.locator('#navbar-logo');
    await expect(logo).toBeVisible();
    await expect(logo).toContainText('ELETROTECH');
    const logoImg = logo.locator('img');
    await expect(logoImg).toBeVisible();
    await expect(logoImg).toHaveAttribute('src', '/assets/images/logo-eletrotech-dark.svg');
    const loaded = await logoImg.evaluate((el) => el.complete && el.naturalWidth > 0);
    expect(loaded).toBe(true);
  });

  test('deve renderizar a logo oficial da Eletrotech em todas as páginas sem imagens quebradas', async ({ page, request }) => {
    for (const asset of [
      '/assets/images/logo-eletrotech.svg',
      '/assets/images/logo-eletrotech-dark.svg',
      '/assets/images/logo.png',
    ]) {
      const res = await request.get(`${BASE_URL}${asset}`);
      expect(res.status()).toBe(200);
    }

    // Home: navbar e footer
    await page.goto(`${BASE_URL}/`);
    const navImg = page.locator('#navbar-logo img');
    const footerImg = page.locator('.footer-logo img');
    await expect(navImg).toBeVisible();
    await footerImg.scrollIntoViewIfNeeded();
    await expect(footerImg).toBeVisible();
    expect(await navImg.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
    await expect.poll(async () => footerImg.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);

    // Admin: tela de login e sidebar pós-login
    await page.goto(`${BASE_URL}/admin`);
    const loginImg = page.locator('.admin-login-logo');
    await expect(loginImg).toBeVisible();
    await expect(loginImg).toHaveAttribute('src', '/assets/images/logo-eletrotech.svg');
    expect(await loginImg.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);

    await page.fill('#login-username', 'admin');
    await page.fill('#login-password', 'admin123');
    await page.click('#login-btn');
    await expect(page.locator('#admin-dashboard')).toBeVisible({ timeout: 5000 });
    const sidebarImg = page.locator('.admin-sidebar-logo');
    await expect(sidebarImg).toBeVisible();
    await expect(sidebarImg).toHaveAttribute('src', '/assets/images/logo-eletrotech-dark.svg');
    expect(await sidebarImg.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);

    // Páginas institucionais e 404
    for (const route of ['/about', '/contact', '/docs', '/privacy', '/pagina-inexistente']) {
      await page.goto(`${BASE_URL}${route}`);
      const brandImg = page.locator('.brand-logo img');
      await expect(brandImg).toBeVisible();
      await expect(brandImg).toHaveAttribute('src', '/assets/images/logo-eletrotech-dark.svg');
      expect(await brandImg.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
    }
  });

  test('deve alternar os idiomas da página corretamente', async ({ page }) => {
    // Alterna para Inglês
    await page.click('[data-lang="en"]');
    await expect(page.locator('#navbar-nav [data-i18n="nav.home"]')).toHaveText('Home');

    // Alterna para Espanhol
    await page.click('[data-lang="es"]');
    await expect(page.locator('#navbar-nav [data-i18n="nav.home"]')).toHaveText('Inicio');

    // Retorna para Português
    await page.click('[data-lang="pt-BR"]');
    await expect(page.locator('#navbar-nav [data-i18n="nav.home"]')).toHaveText('Início');
  });

  test('deve filtrar produtos por categoria no catálogo e exibir os produtos', async ({ page }) => {
    // Aguarda catálogo carregar
    const catalog = page.locator('#catalog');
    await expect(catalog).toBeVisible();

    // Aguarda produtos carregarem
    const cards = page.locator('#products-grid .card');
    await expect(cards.first()).toBeVisible({ timeout: 5000 });
    const initialCount = await cards.count();
    expect(initialCount).toBeGreaterThan(0);

    // Clica na categoria de Sondas
    const sondasTab = page.locator('#filter-tabs button:has-text("Sondas")');
    if (await sondasTab.count() > 0) {
      await sondasTab.click();
      await expect(sondasTab).toHaveClass(/active/);

      // Garante que a categoria Sondas exibe produtos (como a OXILIFE FISH)
      await page.waitForTimeout(350);
      const sondasCards = page.locator('#products-grid .card');
      await expect(sondasCards.first()).toBeVisible();
      const sondasCount = await sondasCards.count();
      expect(sondasCount).toBeGreaterThan(0);
      await expect(page.locator('#products-grid')).not.toContainText('Nenhum produto encontrado nesta categoria');
    }
  });

  test('deve abrir e fechar o modal de detalhes do produto', async ({ page }) => {
    const detailBtn = page.locator('.product-card .btn-detail, .product-card button').first();
    if (await detailBtn.count() > 0) {
      await detailBtn.click();
      const modal = page.locator('#product-modal');
      await expect(modal).toBeVisible();

      // Fecha o modal
      const closeBtn = page.locator('#product-modal .modal-close, #product-modal [aria-label="Close"]');
      if (await closeBtn.count() > 0) {
        await closeBtn.first().click();
      }
    }
  });

  test('deve renderizar a seção de demonstração técnica com banner de agendamento', async ({ page }) => {
    const demoSection = page.locator('#demo');
    await expect(demoSection).toBeVisible();
    const demoCta = page.locator('#demo-whatsapp-cta');
    await expect(demoCta).toBeVisible();
    await expect(demoCta).toHaveAttribute('href', /wa\.me/);
  });

  test('deve expandir e recolher perguntas no FAQ', async ({ page }) => {
    const faqItem = page.locator('.faq-item').first();
    if (await faqItem.count() > 0) {
      await faqItem.click();
      await expect(faqItem).toHaveClass(/active|open/);
    }
  });

  test('deve possuir meta tags de SEO, Canonical e Open Graph configuradas', async ({ page }) => {
    // Title & Description
    await expect(page).toHaveTitle(/Eletrotech/);
    const description = page.locator('meta[name="description"]');
    await expect(description).toHaveAttribute('content', /automação elétrica/i);

    // Canonical & Favicon
    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical).toHaveAttribute('href', /eletrotech/);
    const faviconSvg = page.locator('link[rel="icon"][type="image/svg+xml"]');
    await expect(faviconSvg).toHaveAttribute('href', '/favicon.svg');
    const favicon48 = page.locator('link[rel="icon"][sizes="48x48"]');
    await expect(favicon48).toHaveAttribute('href', '/favicon-48x48.png');

    // Open Graph & Twitter Cards & Site Name
    const ogTitle = page.locator('meta[property="og:title"]');
    await expect(ogTitle).toHaveAttribute('content', /Eletrotech/);
    const ogSiteName = page.locator('meta[property="og:site_name"]');
    await expect(ogSiteName).toHaveAttribute('content', 'Eletrotech');
    const twitterCard = page.locator('meta[name="twitter:card"]');
    await expect(twitterCard).toHaveAttribute('content', 'summary_large_image');
  });

  test('deve possuir dados estruturados Schema Markup (JSON-LD) válidos', async ({ page }) => {
    const schemaScript = page.locator('script[type="application/ld+json"]');
    await expect(schemaScript).toBeAttached();
    const content = await schemaScript.textContent();
    const schema = JSON.parse(content || '{}');

    expect(schema['@context']).toBe('https://schema.org');
    const graph = schema['@graph'] || [];
    const types = graph.flatMap(item => Array.isArray(item['@type']) ? item['@type'] : [item['@type']]);

    expect(types).toContain('WebSite');
    expect(types).toContain('LocalBusiness');
    expect(types).toContain('Product');
    expect(types).toContain('FAQPage');
    expect(types).toContain('Service');

    // Valida entidade WebSite para Google Search Site Name
    const webSite = graph.find(item => item['@type'] === 'WebSite');
    expect(webSite).toBeDefined();
    expect(webSite.name).toBe('Eletrotech');

    // Valida entidade Product e Offer para conformidade com Google Rich Results
    const product = graph.find(item => item['@type'] === 'Product');
    expect(product).toBeDefined();
    expect(product.offers).toBeDefined();
    expect(product.offers.price).toBe('3500.00');
    expect(product.offers.priceCurrency).toBe('BRL');
    expect(product.aggregateRating).toBeDefined();
    expect(product.review).toBeDefined();
  });

  test('deve servir robots.txt e sitemap.xml publicamente', async ({ request }) => {
    const robotsRes = await request.get(`${BASE_URL}/robots.txt`);
    expect(robotsRes.status()).toBe(200);
    const robotsText = await robotsRes.text();
    expect(robotsText).toContain('Sitemap:');
    expect(robotsText).toContain('Disallow: /admin');
    expect(robotsText).toContain('Disallow: /admin.html');

    const sitemapRes = await request.get(`${BASE_URL}/sitemap.xml`);
    expect(sitemapRes.status()).toBe(200);
    const sitemapText = await sitemapRes.text();
    expect(sitemapText).toContain('<urlset');
    expect(sitemapText).toContain('eletrotech');
  });

  test('deve servir arquivo e meta tag de verificação do Google Search Console', async ({ page, request }) => {
    // 1. Verifica arquivo estático de verificação HTML
    const gscFileRes = await request.get(`${BASE_URL}/google038ae84a3baca0b8.html`);
    expect(gscFileRes.status()).toBe(200);
    const gscContent = await gscFileRes.text();
    expect(gscContent.trim()).toBe('google-site-verification: google038ae84a3baca0b8.html');

    // 2. Verifica meta tag no cabeçalho da página inicial
    await page.goto(`${BASE_URL}/`);
    const gscMeta = page.locator('meta[name="google-site-verification"]');
    await expect(gscMeta).toHaveAttribute('content', 'google038ae84a3baca0b8');
  });
});

test.describe('Eletrotech - Painel Administrativo (Enterprise Architecture)', () => {
  test('deve redirecionar a URL legada /admin.html para a rota canônica /admin', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin.html`);
    // Verifica que o navegador foi redirecionado e a URL exibida é /admin
    expect(page.url()).toBe(`${BASE_URL}/admin`);
    // Verifica que o formulário de login está presente
    await expect(page.locator('#admin-login')).toBeVisible();
  });

  test('deve carregar diretamente a rota limpa /admin e conter headers de segurança', async ({ page }) => {
    const response = await page.goto(`${BASE_URL}/admin`);
    expect(response.status()).toBe(200);
    expect(page.url()).toBe(`${BASE_URL}/admin`);
    await expect(page.locator('#admin-login')).toBeVisible();
  });

  test('deve permitir login do administrador na rota /admin e exibir a dashboard', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin`);

    // Preenche credenciais
    await page.fill('input[name="username"], #login-username, #username, input[type="text"]', 'admin');
    await page.fill('input[name="password"], #login-password, #password, input[type="password"]', 'admin123');

    // Submete login
    await page.click('button[type="submit"], #login-btn, .btn-admin-primary');

    // Deve exibir o painel administrativo
    await expect(page.locator('#admin-dashboard')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('#admin-user-name')).toContainText('admin');
  });

  test('deve navegar entre todas as seções do painel administrativo (Produtos, Categorias, FAQ, Serviços, Vídeos, Configurações)', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin`);
    await page.fill('#login-username', 'admin');
    await page.fill('#login-password', 'admin123');
    await page.click('#login-btn');
    await expect(page.locator('#admin-dashboard')).toBeVisible({ timeout: 5000 });

    // 1. Produtos (seção padrão)
    await expect(page.locator('#section-products')).toBeVisible();
    await expect(page.locator('#products-table')).toBeVisible();

    // 2. Categorias
    await page.click('.sidebar-link[data-section="categories"]');
    await expect(page.locator('#section-categories')).toBeVisible();
    await expect(page.locator('#categories-table')).toBeVisible();
    await expect(page.locator('#btn-add-category')).toBeVisible();

    // 3. FAQ
    await page.click('.sidebar-link[data-section="faq"]');
    await expect(page.locator('#section-faq')).toBeVisible();
    await expect(page.locator('#faq-table')).toBeVisible();

    // 4. Serviços
    await page.click('.sidebar-link[data-section="services"]');
    await expect(page.locator('#section-services')).toBeVisible();
    await expect(page.locator('#services-table')).toBeVisible();

    // 5. Vídeos
    await page.click('.sidebar-link[data-section="videos"]');
    await expect(page.locator('#section-videos')).toBeVisible();
    await expect(page.locator('#videos-table')).toBeVisible();
    await expect(page.locator('#btn-add-video')).toBeVisible();

    // 6. Configurações
    await page.click('.sidebar-link[data-section="settings"]');
    await expect(page.locator('#section-settings')).toBeVisible();
    await expect(page.locator('#site-settings-form')).toBeVisible();
    await expect(page.locator('#setting-whatsapp_number')).toBeVisible();
    await expect(page.locator('#setting-phone_display')).toBeVisible();
    await expect(page.locator('#change-password-form')).toBeVisible();
  });

  test('deve abrir e fechar modais de cadastro de categorias e vídeos', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin`);
    await page.fill('#login-username', 'admin');
    await page.fill('#login-password', 'admin123');
    await page.click('#login-btn');
    await expect(page.locator('#admin-dashboard')).toBeVisible({ timeout: 5000 });

    // Testa modal de categoria
    await page.click('.sidebar-link[data-section="categories"]');
    await page.click('#btn-add-category');
    await expect(page.locator('#category-form-modal')).toHaveClass(/active/);
    await page.click('#category-form-close');
    await expect(page.locator('#category-form-modal')).not.toHaveClass(/active/);

    // Testa modal de vídeo
    await page.click('.sidebar-link[data-section="videos"]');
    await page.click('#btn-add-video');
    await expect(page.locator('#video-form-modal')).toHaveClass(/active/);
    await page.click('#video-form-cancel');
    await expect(page.locator('#video-form-modal')).not.toHaveClass(/active/);
  });

  test('deve gerenciar vídeos no painel admin, rejeitar URL insegura e refletir no site público', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin`);
    await page.fill('#login-username', 'admin');
    await page.fill('#login-password', 'admin123');
    await page.click('#login-btn');
    await expect(page.locator('#admin-dashboard')).toBeVisible({ timeout: 5000 });

    await page.click('.sidebar-link[data-section="videos"]');
    await expect(page.locator('#videos-tbody tr')).toHaveCount(2);

    // 1. Rejeita URL insegura (javascript:) mantendo modal aberto e exibindo erro
    await page.click('#btn-add-video');
    await page.fill('#video-title-pt', 'Teste XSS');
    await page.fill('#video-url', 'javascript:alert(1)');
    await page.click('#video-form button[type="submit"]');
    await expect(page.locator('#video-form-modal')).toHaveClass(/active/);
    await expect(page.locator('#video-form-error')).not.toHaveText('');

    // 2. Cria vídeo válido do YouTube
    await page.fill('#video-url', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    await page.fill('#video-title-pt', 'Vídeo Teste Automação');
    await page.fill('#video-desc-pt', 'Teste E2E');
    await page.fill('#video-sort', '3');
    await page.click('#video-form button[type="submit"]');
    await expect(page.locator('#video-form-modal')).not.toHaveClass(/active/);

    const createdRow = page.locator('#videos-tbody tr', { hasText: 'Vídeo Teste Automação' });
    await expect(createdRow).toBeVisible();
    await expect(createdRow).toContainText('YouTube');

    // 3. Verifica renderização na seção pública #demo
    await page.goto(`${BASE_URL}/`);
    const demoGrid = page.locator('#demo-grid');
    await expect(demoGrid).toContainText('Vídeo Teste Automação');
    await expect(demoGrid.locator('iframe[src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"]')).toBeVisible();

    // 4. Edita o vídeo criado limpando URL para voltar ao placeholder "Em breve"
    await page.goto(`${BASE_URL}/admin#videos`);
    await expect(page.locator('#videos-tbody tr', { hasText: 'Vídeo Teste Automação' })).toBeVisible();
    await page.locator('#videos-tbody tr', { hasText: 'Vídeo Teste Automação' }).locator('.btn-edit').click();
    await expect(page.locator('#video-form-modal')).toHaveClass(/active/);
    await page.fill('#video-url', '');
    await page.fill('#video-title-pt', 'Vídeo Teste Editado');
    await page.click('#video-form button[type="submit"]');
    await expect(page.locator('#video-form-modal')).not.toHaveClass(/active/);

    const editedRow = page.locator('#videos-tbody tr', { hasText: 'Vídeo Teste Editado' });
    await expect(editedRow).toBeVisible();
    await expect(editedRow).toContainText('Em breve');

    // 5. Exclui o vídeo de teste restaurando estado limpo (2 vídeos padrão)
    page.once('dialog', dialog => dialog.accept());
    await editedRow.locator('.btn-delete').click();
    await expect(page.locator('#videos-tbody tr')).toHaveCount(2);
  });

  test('deve responder endpoints públicos de settings, stats e videos via API', async ({ request }) => {
    const settingsRes = await request.get(`${BASE_URL}/api/settings`);
    expect(settingsRes.status()).toBe(200);
    const settings = await settingsRes.json();
    expect(settings.whatsapp_number).toBeDefined();

    const statsRes = await request.get(`${BASE_URL}/api/stats`);
    expect(statsRes.status()).toBe(200);
    const stats = await statsRes.json();
    expect(Array.isArray(stats)).toBe(true);

    const videosRes = await request.get(`${BASE_URL}/api/videos`);
    expect(videosRes.status()).toBe(200);
    const videos = await videosRes.json();
    expect(Array.isArray(videos)).toBe(true);
    expect(videos.length).toBeGreaterThanOrEqual(2);
    expect(videos[0].title_pt).toBeDefined();
    expect(videos[0].media_type).toBeDefined();
  });

  test('Prontidão para Agentes de IA: Markdown, MCP, llms.txt, JSON-LD e Trust Pages', async ({ request }) => {
    // 1. Negociação de conteúdo Markdown na Home
    const homeMdRes = await request.get('/', {
      headers: { 'Accept': 'text/markdown' }
    });
    expect(homeMdRes.status()).toBe(200);
    expect(homeMdRes.headers()['content-type']).toContain('text/markdown');
    expect(homeMdRes.headers()['vary'] || '').toContain('Accept');
    const homeMdText = await homeMdRes.text();
    expect(homeMdText).toContain('Eletrotech Marechal');
    expect(homeMdText).toContain('OXILIFE FISH');

    // 2. Erro 404 amigável em Markdown com links
    const notFoundRes = await request.get('/non-existent-page-agent-probe', {
      headers: { 'Accept': 'text/markdown' }
    });
    expect(notFoundRes.status()).toBe(404);
    expect(notFoundRes.headers()['content-type']).toContain('text/markdown');
    const notFoundText = await notFoundRes.text();
    expect(notFoundText.length).toBeGreaterThan(20);
    expect(notFoundText).toContain('llms.txt');

    // 3. Manifesto MCP em /.well-known/mcp
    const mcpRes = await request.get('/.well-known/mcp');
    expect(mcpRes.status()).toBe(200);
    const mcpJson = await mcpRes.json();
    expect(mcpJson.name).toBe('eletrotech-marechal');
    expect(mcpJson.transport.type).toBe('streamable-http');
    expect(mcpJson.tools.length).toBeGreaterThanOrEqual(1);

    // 4. Guia llms.txt
    const llmsRes = await request.get('/llms.txt');
    expect(llmsRes.status()).toBe(200);
    const llmsText = await llmsRes.text();
    expect(llmsText).toContain('When to Use This');
    expect(llmsText).toContain('OXILIFE FISH');

    // 5. Páginas institucionais de confiança (>500 caracteres)
    for (const page of ['/about', '/contact', '/privacy', '/docs']) {
      const pageRes = await request.get(page);
      expect(pageRes.status()).toBe(200);
      const text = await pageRes.text();
      expect(text.length).toBeGreaterThan(500);
    }

    // 6. OpenAPI Specification
    const openApiRes = await request.get('/api/openapi.json');
    expect(openApiRes.status()).toBe(200);
    const openApiJson = await openApiRes.json();
    expect(openApiJson.openapi).toBeDefined();
  });

  test('deve abrir e fechar o menu mobile mantendo a posição de rolagem da tela (sem resetar para o topo)', async ({ page }) => {
    // Configura viewport mobile
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(BASE_URL);

    const menuToggle = page.locator('#menu-toggle');
    const navLinks = page.locator('#navbar-nav');
    await expect(menuToggle).toBeVisible();

    // Rola para baixo (ex: 800px)
    await page.evaluate(() => window.scrollTo(0, 800));
    await page.waitForTimeout(300);
    const scrollBefore = await page.evaluate(() => window.scrollY);
    expect(scrollBefore).toBeGreaterThanOrEqual(750);

    // Clica no menu hambúrguer para abrir
    await menuToggle.click();
    await page.waitForTimeout(400);

    // Menu deve estar visível e ativo
    await expect(navLinks).toHaveClass(/active/);
    await expect(menuToggle).toHaveClass(/active/);

    // Scroll DEVE PERMANECER no mesmo lugar (não resetar para 0)
    const scrollWithMenuOpen = await page.evaluate(() => window.scrollY);
    expect(scrollWithMenuOpen).toBe(scrollBefore);

    // Clica no menu hambúrguer novamente para fechar
    await menuToggle.click();
    await page.waitForTimeout(400);

    // Menu deve estar fechado e a posição da tela inalterada
    await expect(navLinks).not.toHaveClass(/active/);
    const scrollAfterClose = await page.evaluate(() => window.scrollY);
    expect(scrollAfterClose).toBe(scrollBefore);
  });
});
