
(function () {
  'use strict';

  const STORAGE_KEY_BASE = 'quemsoueu_public_base_url';
  const $ = (id) => document.getElementById(id);

  const cards = Array.isArray(window.CARTOES) ? window.CARTOES : [];
  const groups = Array.isArray(window.VIDEO_GRUPOS) ? window.VIDEO_GRUPOS : [];
  const boardCategories = Array.isArray(window.CATEGORIAS_TABULEIRO) ? window.CATEGORIAS_TABULEIRO : [];
  const app = window.LibrasApp;

  const state = {
    activeGroup: 'todos',
    activeCategory: 'todas',
    searchQuery: '',
    modalItem: null,
    modalGroup: null,
    modalTrigger: null
  };

  function getGroupMeta(groupId) {
    return groups.find((g) => g.id === groupId) || groups[0];
  }

  function getCategoryColor(categoryId) {
    const cat = boardCategories.find((c) => c.id === categoryId);
    return cat ? cat.cor : 'lilas';
  }

  function resolveDirectRequest() {
    const params = new URLSearchParams(location.search);
    const videoParam = params.get('video');
    const cardParam = params.get('cartao');
    const typeParam = params.get('tipo');

    if (videoParam) {
      const match = videoParam.trim().toLowerCase()
        .match(/^(nome|descricao|funcao|uso)-(\d{2})$/);

      if (match) {
        const groupId = app.normalizeGroup(match[1]);
        const cardId = match[2];
        const item = cards.find((c) => c.id === cardId);

        return { mode: 'card', item, groupId };
      }

      if (!cardParam) {
        return { mode: 'legacy', rawVideo: videoParam };
      }
    }

    if (cardParam || typeParam) {
      const item = cards.find(
        (c) => c.id === String(cardParam || '').trim()
      );

      const groupId = app.normalizeGroup(typeParam);

      return { mode: 'card', item, groupId };
    }

    return null;
  }

  function showFocusedPlayer(request) {
    const siteSections = $('site-sections');
    const detailSection = $('detail');
    const invalidSection = $('invalid');
    const menuToggle = $('menu-toggle');
    const mainNav = $('nav-principal');

    if (siteSections) siteSections.hidden = true;
    if (menuToggle) menuToggle.hidden = true;
    if (mainNav) mainNav.hidden = true;

    if (request.mode === 'legacy') {
      const source = app.parseVideoSource(request.rawVideo);

      if (!source) {
        invalidSection.hidden = false;
        return;
      }

      detailSection.hidden = false;

      $('detail-group-pill').textContent = 'Vídeo em Libras';
      $('detail-group-pill').className = 'group-pill pill-lilas';
      $('detail-code').textContent = 'Acesso direto';
      $('heading').textContent = 'Vídeo em Libras';

      $('instruction').textContent =
        'Observe o conteúdo em Libras e retorne ao tabuleiro ao concluir.';

      mountVideoPlayer(source);

      return;
    }

    if (!request.item || !request.groupId) {
      invalidSection.hidden = false;
      return;
    }

    const { item, groupId } = request;
    const groupMeta = getGroupMeta(groupId);
    const isNameVideo = groupId === 'nome';

    detailSection.hidden = false;

    $('detail-group-pill').textContent = groupMeta.titulo;
    $('detail-group-pill').className = `group-pill pill-${groupMeta.cor}`;
    $('detail-code').textContent = `Cartão ${item.id}`;

    $('detail-back-symbol').innerHTML =
      app.cardBackBadgeSVG(item.simbolo, item.id);

    $('instruction').textContent = groupMeta.instrucao;

    const cueBox = $('detail-card-cue');
    const spoilerBox = $('answer-spoiler');

    if (isNameVideo) {
      $('heading').textContent = item.nome;

      document.title =
        `${item.nome} · ${groupMeta.titulo} | Quem sou eu?`;

      cueBox.hidden = false;

      cueBox.innerHTML = `
        <div class="cue-with-icon">
          <div class="cue-svg">
            ${app.COMPONENT_SVGS[item.id] || ''}
          </div>
          <div>
            <span class="cat-badge cat-${getCategoryColor(item.categoriaId)}">
              ${app.CATEGORY_SVGS[item.categoriaId] || ''}
              <span>${item.categoria}</span>
            </span>
            <p class="cue-text">
              Sinal correspondente ao cartão
              <strong>${item.id}</strong>.
            </p>
          </div>
        </div>
      `;

      spoilerBox.hidden = true;

    } else {
      $('heading').textContent =
        `Cartão ${item.id} · ${groupMeta.titulo}`;

      document.title =
        `Cartão ${item.id} · ${groupMeta.titulo} | Quem sou eu?`;

      const cueLabel = groupId === 'descricao'
        ? 'Pista do cartão (Função)'
        : 'Pista do cartão (Uso)';

      const cueText = groupId === 'descricao'
        ? item.frasesCartao.funcao
        : item.frasesCartao.uso;

      cueBox.hidden = false;

      cueBox.innerHTML = `
        <span class="cue-label">${cueLabel}</span>
        <p class="cue-quote">${cueText}</p>
      `;

      spoilerBox.hidden = false;

      $('spoiler-illustration').innerHTML =
        app.COMPONENT_SVGS[item.id] || '';

      $('spoiler-name').textContent =
        `${item.id} · ${item.nome}`;

      $('spoiler-category').textContent =
        `Categoria: ${item.categoria}`;
    }

    const source = app.parseVideoSource(item.videos[groupId]);

    mountVideoPlayer(source);
  }

  // Reprodução otimizada dos vídeos

  function mountVideoPlayer(source) {
    const container = $('video-container');
    const iframe = $('video-player');
    const loading = $('video-loading');
    const alertBox = $('video-fallback-alert');
    const statusTitle = $('status-title');
    const statusMsg = $('status');
    const externalLink = $('external');
    const reloadBtn = $('reload-video');
    const fullscreenBtn = $('fullscreen-video');

    if (!source) {
      container.hidden = true;
      alertBox.hidden = false;
      alertBox.classList.add('is-warning');

      statusTitle.textContent =
        'Vídeo temporariamente indisponível';

      statusMsg.textContent =
        'Este link não pôde ser reproduzido. Verifique as permissões de compartilhamento ou informe ao professor.';

      return;
    }

    document.body.classList.add('video-viewport');

    container.hidden = false;
    loading.hidden = false;

    // Controle de tela cheia nativa

    if (container.requestFullscreen && document.fullscreenEnabled) {
      fullscreenBtn.hidden = false;

      fullscreenBtn.onclick = async () => {
        try {
          await container.requestFullscreen();

        } catch (_) {
          statusTitle.textContent = 'Tela cheia';

          statusMsg.textContent =
            'Use o botão de tela cheia do próprio player, se disponível.';

          alertBox.hidden = false;
          alertBox.classList.add('is-warning');
        }
      };
    }

    externalLink.hidden = false;
    externalLink.href = source.external;
    reloadBtn.hidden = false;

    let loadTimer = null;

    function finishLoading(timedOut) {
      if (loadTimer) {
        clearTimeout(loadTimer);
        loadTimer = null;
      }

      loading.hidden = true;
      alertBox.hidden = false;

      if (timedOut) {
        alertBox.classList.add('is-warning');

        statusTitle.textContent =
          'O vídeo está demorando para abrir';

        statusMsg.textContent =
          'Caso apareça aviso de acesso negado ou erro no Google Drive, use o botão "Abrir vídeo no Google Drive" abaixo.';

      } else {
        alertBox.classList.remove('is-warning');

        statusTitle.textContent =
          'Dica de reprodução em Libras';

        statusMsg.textContent =
          'Não é necessário ativar o áudio. Se o player não exibir o vídeo por restrição do navegador ou do Google Drive, abra pelo botão abaixo.';
      }
    }

    function loadSource() {
      loading.hidden = false;
      alertBox.hidden = true;

      if (loadTimer) {
        clearTimeout(loadTimer);
      }

      loadTimer = setTimeout(
        () => finishLoading(true),
        4000
      );

      iframe.src = source.embed;
    }

    iframe.addEventListener('load', () => {
      if (iframe.getAttribute('src') === source.embed) {
        finishLoading(false);
      }
    });

    reloadBtn.onclick = loadSource;

    loadSource();
  }

  // Menu responsivo

  function setupNavigation() {
    const toggle = $('menu-toggle');
    const nav = $('nav-principal');

    if (!toggle || !nav) return;

    function closeMenu() {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }

    toggle.addEventListener('click', () => {
      const open = !nav.classList.contains('is-open');

      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (
        event.key === 'Escape' &&
        nav.classList.contains('is-open')
      ) {
        closeMenu();
        toggle.focus();
      }
    });
  }

  // Categorias do tabuleiro

  function renderBoardCategories() {
    const list = $('board-categories-list');

    if (!list) return;

    list.innerHTML = '';

    for (const cat of boardCategories) {
      const li = document.createElement('li');

      li.className = `legend-pill cat-${cat.cor}`;

      li.innerHTML = `
        ${app.CATEGORY_SVGS[cat.id] || ''}
        <span>${cat.nome}</span>
      `;

      list.appendChild(li);
    }
  }

  function renderCategoryFilters() {
    const container = $('category-filters');

    if (!container) return;

    container.innerHTML = '';

    const allBtn = document.createElement('button');

    allBtn.type = 'button';
    allBtn.className = 'filter-pill is-active';
    allBtn.textContent = 'Todas';
    allBtn.dataset.category = 'todas';
    allBtn.setAttribute('aria-pressed', 'true');

    container.appendChild(allBtn);

    for (const cat of boardCategories) {
      const btn = document.createElement('button');

      btn.type = 'button';
      btn.className = `filter-pill cat-${cat.cor}`;
      btn.dataset.category = cat.id;
      btn.setAttribute('aria-pressed', 'false');

      btn.innerHTML = `
        ${app.CATEGORY_SVGS[cat.id] || ''}
        <span>${cat.nome}</span>
      `;

      container.appendChild(btn);
    }

    container.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-category]');

      if (!btn) return;

      state.activeCategory = btn.dataset.category;

      container.querySelectorAll('button[data-category]')
        .forEach((b) => {
          const active = b === btn;

          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });

      renderCatalog();
    });
  }

  // Filtros e busca

  function setupVideoToolbar() {
    const tabButtons =
      document.querySelectorAll('.group-tabs [data-group]');

    tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeGroup = btn.dataset.group;

        tabButtons.forEach((b) => {
          const active = b === btn;

          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });

        renderCatalog();
      });
    });

    const searchInput = $('search-components');

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        state.searchQuery =
          searchInput.value.trim().toLowerCase();

        renderCatalog();
      });
    }
  }

  // Catálogo de componentes e vídeos

  function renderCatalog() {
    const catalog = $('catalog');
    const countEl = $('videos-count');

    if (!catalog) return;

    const visibleGroups = state.activeGroup === 'todos'
      ? groups
      : groups.filter((g) => g.id === state.activeGroup);

    const filteredCards = cards.filter((item) => {
      if (
        state.activeCategory !== 'todas' &&
        item.categoriaId !== state.activeCategory
      ) {
        return false;
      }

      if (!state.searchQuery) return true;

      const haystack = `
        ${item.id}
        ${item.nome}
        ${item.categoria}
        ${item.frasesCartao.funcao}
        ${item.frasesCartao.uso}
      `.toLowerCase();

      return haystack.includes(state.searchQuery);
    });

    catalog.replaceChildren();

    if (filteredCards.length === 0) {
      const empty = document.createElement('div');

      empty.className = 'empty-state';

      empty.innerHTML = `
        <p>Nenhum componente encontrado para o filtro atual.</p>
        <button
          type="button"
          class="btn btn-secondary"
          id="reset-filters">
          Limpar filtros
        </button>
      `;

      catalog.appendChild(empty);

      $('reset-filters').addEventListener('click', () => {
        state.activeCategory = 'todas';
        state.searchQuery = '';

        $('search-components').value = '';

        document.querySelectorAll('#category-filters button')
          .forEach((b) => {
            const isAll = b.dataset.category === 'todas';

            b.classList.toggle('is-active', isAll);

            b.setAttribute(
              'aria-pressed',
              String(isAll)
            );
          });

        renderCatalog();
      });

      countEl.textContent = '0 vídeos exibidos.';

      return;
    }

    const totalVideos =
      filteredCards.length * visibleGroups.length;

    countEl.textContent =
      `Exibindo ${totalVideos} vídeo(s) em ${filteredCards.length} componente(s).`;

    for (const item of filteredCards) {
      const card = document.createElement('article');

      card.className = 'component-card';

      const catColor = getCategoryColor(item.categoriaId);
      const header = document.createElement('div');

      header.className = 'component-head';

      header.innerHTML = `
        <div class="component-title-wrap">

          <span class="card-symbol" title="Cartão ${item.id}">
            ${app.cardBackBadgeSVG(item.simbolo, item.id)}
          </span>

          <div>
            <h3>${item.nome}</h3>

            <span class="cat-badge cat-${catColor}">
              ${app.CATEGORY_SVGS[item.categoriaId] || ''}
              <span>${item.categoria}</span>
            </span>
          </div>

        </div>

        <div class="component-art">
          ${app.COMPONENT_SVGS[item.id] || ''}
        </div>
      `;

      const clues = document.createElement('div');

      clues.className = 'component-clues';

      clues.innerHTML = `
        <p>
          <strong>Função:</strong>
          ${item.frasesCartao.funcao}
        </p>

        <p>
          <strong>Uso:</strong>
          ${item.frasesCartao.uso}
        </p>
      `;

      const list = document.createElement('div');

      list.className = 'video-links-list';

      for (const grp of visibleGroups) {
        const videoCode =
          app.buildVideoCode(grp.id, item.id);

        const source =
          app.parseVideoSource(item.videos[grp.id]);

        const row = document.createElement('div');

        row.className = `video-row row-${grp.cor}`;

        const watchLink = document.createElement('a');

        watchLink.className = 'video-watch-link';
        watchLink.href = `?video=${videoCode}`;

        watchLink.innerHTML = `
          <span
            class="group-dot dot-${grp.cor}"
            aria-hidden="true">
          </span>

          <span class="video-row-text">
            <strong>${grp.rotulo}</strong>
            <small>${grp.subtitulo}</small>
          </span>

          <span class="video-row-cta">
            ${source ? 'Assistir' : 'Pendente'}
          </span>
        `;

        const qrBtn = document.createElement('button');

        qrBtn.type = 'button';
        qrBtn.className = 'qr-mini-btn';

        qrBtn.setAttribute(
          'aria-label',
          `Ver QR Code de ${grp.rotulo} — ${item.nome}`
        );

        qrBtn.innerHTML = `
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            aria-hidden="true">

            <rect x="3" y="3" width="7" height="7" rx="1"/>
            <rect x="14" y="3" width="7" height="7" rx="1"/>
            <rect x="3" y="14" width="7" height="7" rx="1"/>

            <path d="M14 14h3v3h-3zM19 14h2v2h-2zM14 19h2v2h-2zM18 18h3v3h-3z"/>

          </svg>

          <span>QR</span>
        `;

        qrBtn.addEventListener(
          'click',
          () => openQrModal(item, grp, qrBtn)
        );

        row.append(watchLink, qrBtn);
        list.appendChild(row);
      }

      card.append(header, clues, list);
      catalog.appendChild(card);
    }
  }

  // Geração e exportação dos QR Codes

  function detectDefaultPublicBase() {
    return app.resolvePublicBaseUrl(STORAGE_KEY_BASE);
  }

  function triggerDownload(blobOrText, filename, mimeType) {
    const blob = blobOrText instanceof Blob
      ? blobOrText
      : new Blob([blobOrText], { type: mimeType });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.href = url;
    a.download = filename;

    document.body.appendChild(a);

    a.click();
    a.remove();

    setTimeout(
      () => URL.revokeObjectURL(url),
      1000
    );
  }

  function updateQrModalPreview() {
    const item = state.modalItem;
    const grp = state.modalGroup;

    if (!item || !grp) return;

    const svgWrap = $('qr-modal-svg');
    const urlText = $('qr-modal-url');
    const feedback = $('qr-modal-feedback');
    const domainBox = $('qr-modal-domain-box');
    const baseInput = $('qr-modal-base');
    const domainNote = $('qr-modal-domain-note');

    const copyBtn = $('qr-copy-link');
    const pngBtn = $('qr-download-png');
    const svgBtn = $('qr-download-svg');

    const isHostedPublic =
      location.protocol === 'https:' &&
      !app.isLocalHostName(location.hostname);

    domainBox.hidden = isHostedPublic;

    const candidateBase = isHostedPublic
      ? new URL('./', location.href).href
      : baseInput.value.trim();

    const check =
      app.validatePublicBaseUrl(candidateBase);

    if (!check.ok) {
      svgWrap.innerHTML = `
        <div class="qr-placeholder-msg">
          Informe uma URL pública HTTPS válida acima
          para gerar o QR Code definitivo.
        </div>
      `;

      urlText.textContent = '';
      domainNote.textContent = check.reason;

      copyBtn.disabled = true;
      pngBtn.disabled = true;
      svgBtn.disabled = true;

      feedback.textContent = '';

      return;
    }

    if (!isHostedPublic) {
      try {
        localStorage.setItem(
          STORAGE_KEY_BASE,
          check.url.href
        );
      } catch (e) {}

      domainNote.textContent =
        'Endereço público configurado para exportação.';
    }

    const targetUrl = app.buildVideoUrl(
      check.url.href,
      grp.id,
      item.id
    );

    const code =
      app.buildVideoCode(grp.id, item.id);

    const label =
      `QR Code ${code} — ${item.nome} (${grp.rotulo})`;

    svgWrap.innerHTML = window.LibrasQR.toSVG(
      targetUrl,
      {
        margin: 4,
        sizePx: 240,
        fg: '#111111',
        bg: '#FFFFFF',
        label
      }
    );

    urlText.textContent = targetUrl;

    copyBtn.disabled = false;
    pngBtn.disabled = false;
    svgBtn.disabled = false;

    feedback.textContent = '';
  }

  function openQrModal(item, grp, triggerEl) {
    const modal = $('qr-modal');

    state.modalItem = item;
    state.modalGroup = grp;

    state.modalTrigger =
      triggerEl || document.activeElement;

    $('qr-modal-badge').textContent =
      `${grp.titulo} · Cartão ${item.id}`;

    $('qr-modal-badge').className =
      `group-pill pill-${grp.cor}`;

    $('qr-modal-title').textContent = item.nome;

    const baseInput = $('qr-modal-base');

    if (baseInput && !baseInput.value) {
      baseInput.value = detectDefaultPublicBase();
    }

    updateQrModalPreview();

    modal.hidden = false;

    $('qr-modal-close').focus();
  }

  function closeQrModal() {
    const modal = $('qr-modal');

    if (!modal || modal.hidden) return;

    modal.hidden = true;

    if (
      state.modalTrigger &&
      typeof state.modalTrigger.focus === 'function'
    ) {
      state.modalTrigger.focus();
    }

    state.modalItem = null;
    state.modalGroup = null;
    state.modalTrigger = null;
  }

  function setupQrModal() {
    const modal = $('qr-modal');

    if (!modal) return;

    $('qr-modal-close').addEventListener(
      'click',
      closeQrModal
    );

    modal.addEventListener('click', (event) => {
      if (event.target === modal) {
        closeQrModal();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !modal.hidden) {
        closeQrModal();
      }
    });

    $('qr-modal-apply-base').addEventListener(
      'click',
      updateQrModalPreview
    );

    $('qr-modal-base').addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          updateQrModalPreview();
        }
      }
    );

    // Copiar link

    $('qr-copy-link').addEventListener('click', async () => {
      const url = $('qr-modal-url').textContent;

      if (!url) return;

      try {
        await navigator.clipboard.writeText(url);

        $('qr-modal-feedback').textContent =
          'Link copiado para a área de transferência.';

      } catch (e) {
        $('qr-modal-feedback').textContent =
          `Copie o endereço: ${url}`;
      }
    });

    // Exportação SVG

    $('qr-download-svg').addEventListener('click', () => {
      if (!state.modalItem || !state.modalGroup) return;

      const url = $('qr-modal-url').textContent;

      if (!url) return;

      const code = app.buildVideoCode(
        state.modalGroup.id,
        state.modalItem.id
      );

      const svg = window.LibrasQR.toSVG(url, {
        margin: 4,
        sizePx: 400,
        fg: '#000000',
        bg: '#FFFFFF',
        label: `QR Code ${code}`
      });

      triggerDownload(
        svg,
        `${code}.svg`,
        'image/svg+xml;charset=utf-8'
      );

      $('qr-modal-feedback').textContent =
        `Arquivo ${code}.svg baixado.`;
    });

    // Exportação PNG

    $('qr-download-png').addEventListener(
      'click',
      async () => {
        if (!state.modalItem || !state.modalGroup) return;

        const url = $('qr-modal-url').textContent;

        if (!url) return;

        const code = app.buildVideoCode(
          state.modalGroup.id,
          state.modalItem.id
        );

        const blob = await window.LibrasQR.toPngBlob(
          url,
          {
            margin: 4,
            scale: 12,
            fg: '#000000',
            bg: '#FFFFFF'
          }
        );

        triggerDownload(
          blob,
          `${code}.png`,
          'image/png'
        );

        $('qr-modal-feedback').textContent =
          `Arquivo ${code}.png baixado.`;
      }
    );
  }

  // Inicialização da aplicação

  function init() {
    const direct = resolveDirectRequest();

    if (direct) {
      showFocusedPlayer(direct);
      return;
    }

    setupNavigation();
    renderBoardCategories();
    renderCategoryFilters();
    setupVideoToolbar();
    renderCatalog();
    setupQrModal();
  }

  init();

})();