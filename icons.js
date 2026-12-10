/*
 * Icones SVG inspirados no tabuleiro e nos cartoes fisicos + utilitarios compartilhados.
 */
(function (global) {
  'use strict';

  const COMPONENT_SVGS = {
    '01': `<svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <g stroke="#25223A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <path d="M27 12v6M34 12v6M40 12v6M46 12v6M53 12v6M27 62v6M34 62v6M40 62v6M46 62v6M53 62v6M12 27h6M12 34h6M12 40h6M12 46h6M12 53h6M62 27h6M62 34h6M62 40h6M62 46h6M62 53h6"/>
        <rect x="19" y="19" width="42" height="42" rx="6" fill="#EBF4FB"/>
        <rect x="26" y="26" width="28" height="28" rx="3" fill="#FFFFFF"/>
      </g>
      <text x="40" y="44" text-anchor="middle" font-family="inherit" font-size="12" font-weight="800" fill="#25223A">CPU</text>
    </svg>`,
    '02': `<svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <g stroke="#25223A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <rect x="10" y="24" width="60" height="24" rx="4" fill="#CBE7DC"/>
        <rect x="16" y="30" width="9" height="12" rx="1.5" fill="#3B495E"/>
        <rect x="29" y="30" width="9" height="12" rx="1.5" fill="#3B495E"/>
        <rect x="42" y="30" width="9" height="12" rx="1.5" fill="#3B495E"/>
        <rect x="55" y="30" width="9" height="12" rx="1.5" fill="#3B495E"/>
        <path d="M16 48v6M21 48v6M26 48v6M31 48v6M36 48v6M43 48v6M48 48v6M53 48v6M58 48v6M63 48v6"/>
      </g>
    </svg>`,
    '03': `<svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <g stroke="#25223A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <rect x="15" y="20" width="50" height="36" rx="6" fill="#EBF4FB"/>
        <rect x="21" y="26" width="38" height="24" rx="3" fill="#FFFFFF"/>
        <path d="M24 56v6M30 56v6"/>
      </g>
      <text x="40" y="42" text-anchor="middle" font-family="inherit" font-size="13" font-weight="800" fill="#25223A">SSD</text>
    </svg>`,
    '04': `<svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <g stroke="#25223A" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
        <rect x="14" y="14" width="52" height="52" rx="5" fill="#CBE7DC"/>
        <rect x="23" y="21" width="18" height="16" rx="2.5" fill="#EBF4FB"/>
        <rect x="48" y="22" width="5" height="28" rx="1" fill="#5D728A"/>
        <rect x="56" y="22" width="5" height="28" rx="1" fill="#5D728A"/>
        <rect x="21" y="48" width="18" height="7" rx="1.5" fill="#EBF4FB"/>
        <path d="M32 37v6h16"/>
        <circle cx="19" cy="19" r="1.5" fill="#FFFFFF"/>
        <circle cx="61" cy="61" r="1.5" fill="#FFFFFF"/>
      </g>
    </svg>`,
    '05': `<svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <g stroke="#25223A" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
        <rect x="12" y="21" width="44" height="38" rx="4" fill="#EBF4FB"/>
        <circle cx="34" cy="40" r="13" fill="#FFFFFF"/>
        <circle cx="34" cy="40" r="8"/>
        <circle cx="34" cy="40" r="3"/>
        <path d="M34 27v26M21 40h26M56 32h11M56 40h11M56 48h11"/>
      </g>
    </svg>`,
    '06': `<svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <g stroke="#25223A" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
        <rect x="10" y="25" width="60" height="27" rx="4" fill="#EBF4FB"/>
        <circle cx="27" cy="38.5" r="9.5" fill="#FFFFFF"/>
        <circle cx="53" cy="38.5" r="9.5" fill="#FFFFFF"/>
        <path d="M27 38.5l-4-6h8l-4 6zm0 0l6 4v-7l-6 3zm0 0l-6 4v-7l6 3z" fill="#7C98B6"/>
        <path d="M53 38.5l-4-6h8l-4 6zm0 0l6 4v-7l-6 3zm0 0l-6 4v-7l6 3z" fill="#7C98B6"/>
        <rect x="20" y="52" width="24" height="5" rx="1" fill="#E5BA64"/>
      </g>
    </svg>`,
    '07': `<svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <g stroke="#25223A" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
        <rect x="16" y="16" width="48" height="48" rx="7" fill="#EBF4FB"/>
        <circle cx="40" cy="40" r="18" fill="#FFFFFF"/>
        <path d="M40 40c-2-8 4-14 8-12 3 2 0 9-8 12zm0 0c8-2 14 4 12 8-2 3-9 0-12-8zm0 0c2 8-4 14-8 12-3-2 0-9 8-12zm0 0c-8 2-14-4-12-8 2-3 9 0 12 8z" fill="#7C98B6"/>
        <circle cx="40" cy="40" r="4" fill="#FFFFFF"/>
      </g>
    </svg>`,
    '08': `<svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <g stroke="#25223A" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
        <rect x="10" y="23" width="60" height="34" rx="5" fill="#EBF4FB"/>
        <path d="M16 30h6v5h-6zM26 30h6v5h-6zM36 30h6v5h-6zM46 30h6v5h-6zM56 30h8v5h-8zM16 39h6v5h-6zM26 39h6v5h-6zM36 39h6v5h-6zM46 39h6v5h-6zM56 39h8v5h-8zM24 48h32v4H24z" fill="#FFFFFF"/>
      </g>
    </svg>`,
    '09': `<svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <g stroke="#25223A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <rect x="24" y="14" width="32" height="52" rx="16" fill="#EBF4FB"/>
        <path d="M24 34h32M40 14v20"/>
        <rect x="37" y="20" width="6" height="9" rx="3" fill="#7C98B6"/>
      </g>
    </svg>`,
    '10': `<svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <g stroke="#25223A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <rect x="12" y="18" width="56" height="36" rx="4" fill="#EBF4FB"/>
        <rect x="17" y="23" width="46" height="26" rx="2" fill="#FFFFFF"/>
        <path d="M40 54v8M28 62h24"/>
      </g>
    </svg>`
  };

  const CATEGORY_SVGS = {
    entrada: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h2M10 9h2M14 9h4M6 13h2M10 13h2M14 13h4M8 16h8"/></svg>`,
    processamento: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/></svg>`,
    armazenamento: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.66 3.13 3 7 3s7-1.34 7-3V6"/><path d="M5 12c0 1.66 3.13 3 7 3s7-1.34 7-3"/></svg>`,
    saida: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/></svg>`,
    interconexao: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2.5"/><circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M6.8 7.5l3.4 3M17.2 7.5l-3.4 3M6.8 16.5l3.4-3M17.2 16.5l-3.4-3"/></svg>`,
    energia: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" fill="#F6C85F"/></svg>`,
    refrigeracao: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 10c0-3 2-5 4-4s1 4-4 4zm2 2c3 0 5 2 4 4s-4 1-4-4zm-2 2c0 3-2 5-4 4s-1-4 4-4zm-2-2c-3 0-5-2-4-4s4-1 4 4z"/></svg>`
  };

  function cardBackBadgeSVG(simbolo, id) {
    let shape = '';
    if (simbolo === 'circulo') {
      shape = '<circle cx="24" cy="24" r="19" fill="#EFEAF8" stroke="#25223A" stroke-width="2.5"/>';
    } else if (simbolo === 'quadrado') {
      shape = '<rect x="6" y="6" width="36" height="36" rx="8" fill="#EFEAF8" stroke="#25223A" stroke-width="2.5"/>';
    } else {
      shape = '<polygon points="24,3 45,24 24,45 3,24" fill="#EFEAF8" stroke="#25223A" stroke-width="2.5" stroke-linejoin="round"/>';
    }
    return `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">${shape}<text x="24" y="29" text-anchor="middle" font-family="inherit" font-size="14" font-weight="800" fill="#25223A">${id}</text></svg>`;
  }

  function parseVideoSource(value) {
    if (!value) return null;
    const trimmed = String(value).trim();
    if (/^[\w-]{20,}$/.test(trimmed)) {
      return {
        provider: 'drive',
        id: trimmed,
        embed: `https://drive.google.com/file/d/${trimmed}/preview`,
        external: `https://drive.google.com/file/d/${trimmed}/view`
      };
    }
    try {
      const u = new URL(trimmed);
      if (u.hostname === 'drive.google.com') {
        const id = u.pathname.match(/\/file\/d\/([\w-]+)/)?.[1] || u.searchParams.get('id');
        if (id && /^[\w-]+$/.test(id)) return parseVideoSource(id);
      }
      if ([
        'youtube.com',
        'www.youtube.com',
        'm.youtube.com',
        'youtu.be',
        'www.youtube-nocookie.com'
      ].includes(u.hostname)) {
        const id = u.hostname === 'youtu.be'
          ? u.pathname.slice(1)
          : u.searchParams.get('v') || u.pathname.match(/\/(?:shorts|embed)\/([\w-]+)/)?.[1];
        if (id && /^[\w-]{11}$/.test(id)) {
          return {
            provider: 'youtube',
            id,
            embed: `https://www.youtube-nocookie.com/embed/${id}`,
            external: `https://www.youtube.com/watch?v=${id}`
          };
        }
      }
    } catch (e) {
      return null;
    }
    return null;
  }

  function normalizeGroup(rawType) {
    if (!rawType) return null;
    const t = String(rawType).trim().toLowerCase();
    if (t === 'funcao') return 'descricao';
    if (t === 'nome' || t === 'descricao' || t === 'uso') return t;
    return null;
  }

  function buildVideoCode(groupId, cardId) {
    return `${groupId}-${cardId}`;
  }

  function buildVideoUrl(baseUrl, groupId, cardId) {
    const target = new URL(baseUrl);
    target.search = '';
    target.hash = '';
    target.searchParams.set('video', buildVideoCode(groupId, cardId));
    return target.href;
  }

  function isLocalHostName(hostname) {
    const h = String(hostname || '').toLowerCase();
    return !h || h === 'localhost' || h === '127.0.0.1' || h === '::1' || h === '[::1]';
  }

  function validatePublicBaseUrl(rawUrl) {
    try {
      const u = new URL(String(rawUrl || '').trim());
      if (u.protocol !== 'https:') {
        return { ok: false, reason: 'Use um endereço público com HTTPS (ex.: https://usuario.github.io/projeto/).' };
      }
      if (isLocalHostName(u.hostname)) {
        return { ok: false, reason: 'Não utilize localhost ou 127.0.0.1 para gerar QR Codes definitivos.' };
      }
      return { ok: true, url: u };
    } catch (e) {
      return { ok: false, reason: 'Informe um endereço público válido (ex.: https://usuario.github.io/projeto/).' };
    }
  }

  function resolvePublicBaseUrl(storageKey) {
    if (location.protocol === 'https:' && !isLocalHostName(location.hostname)) {
      return new URL('./', location.href).href;
    }
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved && validatePublicBaseUrl(saved).ok) {
        return saved;
      }
    } catch (e) {}
    const configured = global.PUBLIC_BASE_URL || 'https://anadisigant.github.io/quemSouEu_LIBRAS/';
    return validatePublicBaseUrl(configured).ok ? configured : '';
  }

  global.LibrasApp = {
    COMPONENT_SVGS,
    CATEGORY_SVGS,
    cardBackBadgeSVG,
    parseVideoSource,
    normalizeGroup,
    buildVideoCode,
    buildVideoUrl,
    isLocalHostName,
    validatePublicBaseUrl,
    resolvePublicBaseUrl
  };
})(window);
