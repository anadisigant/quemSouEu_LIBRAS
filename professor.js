(function () {
  'use strict';

  const STORAGE_KEY_BASE = 'quemsoueu_public_base_url';
  const $ = (id) => document.getElementById(id);

  const rows = Array.isArray(window.CARTOES) ? window.CARTOES : [];
  const groups = Array.isArray(window.VIDEO_GRUPOS) ? window.VIDEO_GRUPOS : [];
  const app = window.LibrasApp;

  const state = {
    activeGroup: 'todos',
    publicBase: ''
  };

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
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function detectInitialBaseUrl() {
    return app.resolvePublicBaseUrl(STORAGE_KEY_BASE);
  }

  function getAllQrItems() {
    const items = [];
    for (const grp of groups) {
      for (const card of rows) {
        items.push({
          card,
          group: grp,
          code: app.buildVideoCode(grp.id, card.id)
        });
      }
    }
    return items;
  }

  function setBatchButtonsEnabled(enabled) {
    $('download-zip-png').disabled = !enabled;
    $('download-zip-svg').disabled = !enabled;
    $('print-qrs').disabled = !enabled;
  }

  function renderQRCodes() {
    const container = $('qrs');
    const feedback = $('feedback');
    const rawBase = $('base').value.trim();
    const check = app.validatePublicBaseUrl(rawBase);

    container.replaceChildren();

    if (!check.ok) {
      state.publicBase = '';
      setBatchButtonsEnabled(false);
      feedback.textContent = check.reason;
      feedback.classList.add('is-error');
      const notice = document.createElement('div');
      notice.className = 'empty-state no-print';
      notice.innerHTML = `<p>${check.reason}</p>`;
      container.appendChild(notice);
      return;
    }

    state.publicBase = check.url.href;
    try {
      localStorage.setItem(STORAGE_KEY_BASE, state.publicBase);
    } catch (e) {}

    feedback.classList.remove('is-error');
    setBatchButtonsEnabled(true);

    const allItems = getAllQrItems();
    const visibleItems = state.activeGroup === 'todos'
      ? allItems
      : allItems.filter((item) => item.group.id === state.activeGroup);

    for (const item of visibleItems) {
      const targetUrl = app.buildVideoUrl(state.publicBase, item.group.id, item.card.id);
      const article = document.createElement('article');
      article.className = 'qr-card';

      const head = document.createElement('div');
      head.className = 'qr-card-head';
      head.innerHTML = `
        <span class="group-pill pill-${item.group.cor}">${item.group.rotulo}</span>
        <span class="qr-card-id">${item.code}</span>
      `;

      const title = document.createElement('h2');
      title.className = 'qr-card-title';
      title.textContent = `${item.card.id} · ${item.card.nome}`;

      const qrBox = document.createElement('div');
      qrBox.className = 'qr-svg-frame';
      qrBox.innerHTML = window.LibrasQR.toSVG(targetUrl, {
        margin: 4,
        sizePx: 220,
        fg: '#000000',
        bg: '#FFFFFF',
        label: `QR Code ${item.code} — ${item.card.nome}`
      });

      const urlEl = document.createElement('p');
      urlEl.className = 'qr-card-url no-print';
      urlEl.textContent = targetUrl;

      const actions = document.createElement('div');
      actions.className = 'qr-card-actions no-print';

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'btn-mini';
      copyBtn.textContent = 'Copiar link';
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(targetUrl);
          feedback.textContent = `Link de ${item.code} copiado.`;
        } catch (e) {
          feedback.textContent = `Link de ${item.code}: ${targetUrl}`;
        }
      });

      const pngBtn = document.createElement('button');
      pngBtn.type = 'button';
      pngBtn.className = 'btn-mini btn-mini-primary';
      pngBtn.textContent = 'PNG';
      pngBtn.setAttribute('aria-label', `Baixar ${item.code}.png`);
      pngBtn.addEventListener('click', async () => {
        const blob = await window.LibrasQR.toPngBlob(targetUrl, {
          margin: 4,
          scale: 12,
          fg: '#000000',
          bg: '#FFFFFF'
        });
        triggerDownload(blob, `${item.code}.png`, 'image/png');
        feedback.textContent = `Arquivo ${item.code}.png baixado.`;
      });

      const svgBtn = document.createElement('button');
      svgBtn.type = 'button';
      svgBtn.className = 'btn-mini';
      svgBtn.textContent = 'SVG';
      svgBtn.setAttribute('aria-label', `Baixar ${item.code}.svg`);
      svgBtn.addEventListener('click', () => {
        const svg = window.LibrasQR.toSVG(targetUrl, {
          margin: 4,
          sizePx: 400,
          fg: '#000000',
          bg: '#FFFFFF',
          label: `QR Code ${item.code}`
        });
        triggerDownload(svg, `${item.code}.svg`, 'image/svg+xml;charset=utf-8');
        feedback.textContent = `Arquivo ${item.code}.svg baixado.`;
      });

      const testLink = document.createElement('a');
      testLink.className = 'btn-mini';
      testLink.href = `./?video=${item.code}`;
      testLink.target = '_blank';
      testLink.rel = 'noopener noreferrer';
      testLink.textContent = 'Testar';

      actions.append(copyBtn, pngBtn, svgBtn, testLink);
      article.append(head, title, qrBox, urlEl, actions);
      container.appendChild(article);
    }

    feedback.textContent = `${visibleItems.length} QR Code(s) prontos para visualização, download e impressão.`;
  }

  async function downloadAllZip(format) {
    if (!state.publicBase) return;
    const feedback = $('feedback');
    const items = getAllQrItems();
    const entries = [];

    feedback.textContent = `Gerando pacote ZIP com 30 arquivos ${format.toUpperCase()}...`;

    for (const item of items) {
      const targetUrl = app.buildVideoUrl(state.publicBase, item.group.id, item.card.id);
      if (format === 'svg') {
        const svg = window.LibrasQR.toSVG(targetUrl, {
          margin: 4,
          sizePx: 400,
          fg: '#000000',
          bg: '#FFFFFF',
          label: `QR Code ${item.code}`
        });
        entries.push({
          name: `${item.group.id}/${item.code}.svg`,
          data: window.LibrasQR.toUtf8Bytes(svg)
        });
      } else {
        const blob = await window.LibrasQR.toPngBlob(targetUrl, {
          margin: 4,
          scale: 12,
          fg: '#000000',
          bg: '#FFFFFF'
        });
        const buf = await blob.arrayBuffer();
        entries.push({
          name: `${item.group.id}/${item.code}.png`,
          data: new Uint8Array(buf)
        });
      }
    }

    const zipBlob = window.LibrasQR.createZipBlob(entries);
    triggerDownload(zipBlob, `qrcodes-quem-sou-eu-${format}.zip`, 'application/zip');
    feedback.textContent = `Pacote com 30 QR Codes (${format.toUpperCase()}) baixado com sucesso.`;
  }

  function renderEditorFields() {
    const fields = $('fields');
    if (!fields) return;
    fields.replaceChildren();

    for (const c of rows) {
      const box = document.createElement('article');
      box.className = 'editor-card';
      const h = document.createElement('h3');
      h.textContent = `${c.id} · ${c.nome}`;
      box.appendChild(h);

      for (const grp of groups) {
        const label = document.createElement('label');
        const input = document.createElement('input');
        input.id = `edit-${c.id}-${grp.id}`;
        label.htmlFor = input.id;
        label.textContent = `Vídeo de ${grp.rotulo}`;
        input.value = c.videos[grp.id] || '';
        input.placeholder = 'Link do Google Drive ou YouTube';
        box.append(label, input);
      }

      fields.appendChild(box);
    }
  }

  function exportVideosJs() {
    const updated = rows.map((c) => ({
      ...c,
      videos: Object.fromEntries(
        groups.map((grp) => [grp.id, $(`edit-${c.id}-${grp.id}`).value.trim()])
      )
    }));

    const baseLine = window.PUBLIC_BASE_URL
      ? `window.PUBLIC_BASE_URL = ${JSON.stringify(window.PUBLIC_BASE_URL)};\n\n`
      : '';
    const content =
      baseLine +
      `window.VIDEO_GRUPOS = ${JSON.stringify(groups, null, 2)};\n\n` +
      `window.CATEGORIAS_TABULEIRO = ${JSON.stringify(window.CATEGORIAS_TABULEIRO || [], null, 2)};\n\n` +
      `window.CARTOES = ${JSON.stringify(updated, null, 2)};\n`;

    triggerDownload(content, 'videos.js', 'text/javascript;charset=utf-8');
    $('save-feedback').textContent = 'Arquivo videos.js exportado. Substitua no projeto e publique novamente.';
  }

  function setupTabs() {
    const tabs = document.querySelectorAll('[data-qr-group]');
    tabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeGroup = btn.dataset.qrGroup;
        tabs.forEach((t) => {
          const active = t === btn;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        renderQRCodes();
      });
    });
  }

  function init() {
    const baseInput = $('base');
    baseInput.value = detectInitialBaseUrl();

    setupTabs();
    renderEditorFields();

    $('generate').addEventListener('click', renderQRCodes);
    baseInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        renderQRCodes();
      }
    });

    $('download-zip-png').addEventListener('click', () => downloadAllZip('png'));
    $('download-zip-svg').addEventListener('click', () => downloadAllZip('svg'));
    $('print-qrs').addEventListener('click', () => window.print());
    $('save').addEventListener('click', exportVideosJs);

    renderQRCodes();
  }

  init();
})();
