/*
 * Gerador leve de QR Code (ISO/IEC 18004, modo Byte, correcao M, versoes 1 a 12)
 * e empacotador ZIP (Store + CRC32) sem dependencias externas.
 */
(function (global) {
  'use strict';

  // Tabelas GF(256) com polinomio primitivo 0x11d
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  for (let i = 0, v = 1; i < 255; i++) {
    GF_EXP[i] = v;
    GF_EXP[i + 255] = v;
    GF_LOG[v] = i;
    v <<= 1;
    if (v >= 256) v ^= 0x11d;
  }

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGenerator(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecCount) {
    const gen = rsGenerator(ecCount);
    const work = new Uint8Array(data.length + ecCount);
    work.set(data);
    for (let i = 0; i < data.length; i++) {
      const coef = work[i];
      if (coef !== 0) {
        for (let j = 1; j < gen.length; j++) {
          work[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return work.slice(data.length);
  }

  // [versao, totalDataBytes, ecPerBlock, g1Count, g1Data, g2Count, g2Data, alignCenters]
  const SPECS = [
    null,
    [1, 16, 10, 1, 16, 0, 0, []],
    [2, 28, 16, 1, 28, 0, 0, [6, 18]],
    [3, 44, 26, 1, 44, 0, 0, [6, 22]],
    [4, 64, 18, 2, 32, 0, 0, [6, 26]],
    [5, 86, 24, 2, 43, 0, 0, [6, 30]],
    [6, 108, 16, 4, 27, 0, 0, [6, 34]],
    [7, 124, 18, 4, 31, 0, 0, [6, 22, 38]],
    [8, 154, 22, 2, 38, 2, 39, [6, 24, 42]],
    [9, 182, 22, 3, 36, 2, 37, [6, 26, 46]],
    [10, 216, 26, 4, 43, 1, 44, [6, 28, 50]],
    [11, 254, 30, 1, 50, 4, 51, [6, 30, 54]],
    [12, 290, 22, 6, 36, 2, 37, [6, 32, 58]]
  ];

  function toUtf8Bytes(text) {
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(text);
    }
    const encoded = unescape(encodeURIComponent(text));
    const arr = new Uint8Array(encoded.length);
    for (let i = 0; i < encoded.length; i++) arr[i] = encoded.charCodeAt(i);
    return arr;
  }

  function pickSpec(byteLength) {
    for (let v = 1; v < SPECS.length; v++) {
      const headerBits = v < 10 ? 12 : 20; // 4 bits modo + 8 ou 16 bits tamanho
      const usableBytes = Math.floor((SPECS[v][1] * 8 - headerBits) / 8);
      if (byteLength <= usableBytes) return SPECS[v];
    }
    throw new Error('URL muito longa para o limite do gerador de QR Code.');
  }

  function buildCodewords(bytes, spec) {
    const version = spec[0];
    const totalData = spec[1];
    const bits = [];

    function pushBits(val, len) {
      for (let i = len - 1; i >= 0; i--) {
        bits.push((val >>> i) & 1);
      }
    }

    pushBits(0b0100, 4); // Modo Byte
    pushBits(bytes.length, version < 10 ? 8 : 16);
    for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

    const maxBits = totalData * 8;
    const term = Math.min(4, maxBits - bits.length);
    for (let i = 0; i < term; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const padBytes = [0xec, 0x11];
    let padIdx = 0;
    while (bits.length < maxBits) {
      pushBits(padBytes[padIdx % 2], 8);
      padIdx++;
    }

    const dataBytes = new Uint8Array(totalData);
    for (let i = 0; i < totalData; i++) {
      let b = 0;
      for (let k = 0; k < 8; k++) b = (b << 1) | bits[i * 8 + k];
      dataBytes[i] = b;
    }

    const [, , ecLen, g1Count, g1Size, g2Count, g2Size] = spec;
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;

    for (let i = 0; i < g1Count; i++) {
      const blk = dataBytes.slice(offset, offset + g1Size);
      offset += g1Size;
      dataBlocks.push(blk);
      ecBlocks.push(rsEncode(blk, ecLen));
    }
    for (let i = 0; i < g2Count; i++) {
      const blk = dataBytes.slice(offset, offset + g2Size);
      offset += g2Size;
      dataBlocks.push(blk);
      ecBlocks.push(rsEncode(blk, ecLen));
    }

    const out = [];
    const maxDataBlockLen = Math.max(g1Size, g2Size);
    for (let i = 0; i < maxDataBlockLen; i++) {
      for (let b = 0; b < dataBlocks.length; b++) {
        if (i < dataBlocks[b].length) out.push(dataBlocks[b][i]);
      }
    }
    for (let i = 0; i < ecLen; i++) {
      for (let b = 0; b < ecBlocks.length; b++) {
        out.push(ecBlocks[b][i]);
      }
    }
    return out;
  }

  function createMatrix(size) {
    const modules = Array.from({ length: size }, () => new Int8Array(size));
    const reserved = Array.from({ length: size }, () => new Uint8Array(size));
    return { size, modules, reserved };
  }

  function setFixed(mat, r, c, dark) {
    mat.modules[r][c] = dark ? 1 : 0;
    mat.reserved[r][c] = 1;
  }

  function placeFinder(mat, top, left) {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = top + dr;
        const c = left + dc;
        if (r < 0 || r >= mat.size || c < 0 || c >= mat.size) continue;
        const inBox = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const border = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const inner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setFixed(mat, r, c, inBox && (border || inner));
      }
    }
  }

  function placeAlignment(mat, cr, cc) {
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        const dark = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
        setFixed(mat, cr + dr, cc + dc, dark);
      }
    }
  }

  function placeFunctionPatterns(mat, spec) {
    const s = mat.size;
    const version = spec[0];
    const centers = spec[7];

    placeFinder(mat, 0, 0);
    placeFinder(mat, 0, s - 7);
    placeFinder(mat, s - 7, 0);

    for (let i = 8; i < s - 8; i++) {
      const dark = i % 2 === 0;
      if (!mat.reserved[6][i]) setFixed(mat, 6, i, dark);
      if (!mat.reserved[i][6]) setFixed(mat, i, 6, dark);
    }

    const firstCenter = centers[0];
    const lastCenter = centers[centers.length - 1];
    for (const r of centers) {
      for (const c of centers) {
        const overlapsFinder =
          (r === firstCenter && c === firstCenter) ||
          (r === firstCenter && c === lastCenter) ||
          (r === lastCenter && c === firstCenter);
        if (!overlapsFinder) placeAlignment(mat, r, c);
      }
    }

    setFixed(mat, s - 8, 8, true); // Modulo escuro obrigatorio

    // Reserva area de formatacao
    for (let i = 0; i < 9; i++) {
      if (i !== 6) {
        mat.reserved[8][i] = 1;
        mat.reserved[i][8] = 1;
      }
    }
    for (let i = s - 8; i < s; i++) {
      mat.reserved[8][i] = 1;
    }
    for (let i = s - 7; i < s; i++) {
      mat.reserved[i][8] = 1;
    }

    // Versao >= 7: informa bits de versao
    if (version >= 7) {
      let rem = version;
      for (let i = 0; i < 12; i++) {
        rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
      }
      const bits = (version << 12) | rem;
      for (let i = 0; i < 18; i++) {
        const dark = ((bits >>> i) & 1) === 1;
        const a = Math.floor(i / 3);
        const b = s - 11 + (i % 3);
        setFixed(mat, a, b, dark);
        setFixed(mat, b, a, dark);
      }
    }
  }

  function placeDataBits(mat, codewords) {
    const s = mat.size;
    let bitIdx = 0;
    const totalBits = codewords.length * 8;
    let upward = true;

    for (let right = s - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let step = 0; step < s; step++) {
        const r = upward ? s - 1 - step : step;
        for (let dx = 0; dx < 2; dx++) {
          const c = right - dx;
          if (!mat.reserved[r][c]) {
            let bit = 0;
            if (bitIdx < totalBits) {
              const byte = codewords[bitIdx >> 3];
              bit = (byte >>> (7 - (bitIdx & 7))) & 1;
              bitIdx++;
            }
            mat.modules[r][c] = bit;
          }
        }
      }
      upward = !upward;
    }
  }

  function maskCondition(mask, r, c) {
    switch (mask) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function applyFormatInfo(mat, mask) {
    // Nivel M = 00
    const data = mask;
    let rem = data;
    for (let i = 0; i < 10; i++) {
      rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    }
    const bits = ((data << 10) | rem) ^ 0x5412;
    const s = mat.size;

    for (let i = 0; i < 15; i++) {
      const dark = ((bits >>> i) & 1) === 1 ? 1 : 0;
      if (i < 6) mat.modules[i][8] = dark;
      else if (i < 8) mat.modules[i + 1][8] = dark;
      else mat.modules[s - 15 + i][8] = dark;

      if (i < 8) mat.modules[8][s - 1 - i] = dark;
      else if (i < 9) mat.modules[8][7] = dark;
      else mat.modules[8][14 - i] = dark;
    }
  }

  function penaltyScore(mat) {
    const s = mat.size;
    const m = mat.modules;
    let score = 0;

    // Regra 1: 5+ modulos consecutivos na mesma cor
    for (let r = 0; r < s; r++) {
      let runColor = m[r][0];
      let runLen = 1;
      for (let c = 1; c < s; c++) {
        if (m[r][c] === runColor) {
          runLen++;
        } else {
          if (runLen >= 5) score += 3 + (runLen - 5);
          runColor = m[r][c];
          runLen = 1;
        }
      }
      if (runLen >= 5) score += 3 + (runLen - 5);
    }
    for (let c = 0; c < s; c++) {
      let runColor = m[0][c];
      let runLen = 1;
      for (let r = 1; r < s; r++) {
        if (m[r][c] === runColor) {
          runLen++;
        } else {
          if (runLen >= 5) score += 3 + (runLen - 5);
          runColor = m[r][c];
          runLen = 1;
        }
      }
      if (runLen >= 5) score += 3 + (runLen - 5);
    }

    // Regra 2: blocos 2x2
    for (let r = 0; r < s - 1; r++) {
      for (let c = 0; c < s - 1; c++) {
        const v = m[r][c];
        if (v === m[r][c + 1] && v === m[r + 1][c] && v === m[r + 1][c + 1]) {
          score += 3;
        }
      }
    }

    // Regra 3: padrao 1011101 + 4 claros
    const p1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
    const p2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
    for (let r = 0; r < s; r++) {
      for (let c = 0; c <= s - 11; c++) {
        let match1 = true;
        let match2 = true;
        for (let k = 0; k < 11; k++) {
          if (m[r][c + k] !== p1[k]) match1 = false;
          if (m[r][c + k] !== p2[k]) match2 = false;
        }
        if (match1 || match2) score += 40;
      }
    }
    for (let c = 0; c < s; c++) {
      for (let r = 0; r <= s - 11; r++) {
        let match1 = true;
        let match2 = true;
        for (let k = 0; k < 11; k++) {
          if (m[r + k][c] !== p1[k]) match1 = false;
          if (m[r + k][c] !== p2[k]) match2 = false;
        }
        if (match1 || match2) score += 40;
      }
    }

    // Regra 4: proporcao de escuros
    let darkCount = 0;
    for (let r = 0; r < s; r++) {
      for (let c = 0; c < s; c++) darkCount += m[r][c];
    }
    const percent = (darkCount * 100) / (s * s);
    const prev5 = Math.floor(Math.abs(percent - 50) / 5);
    score += prev5 * 10;

    return score;
  }

  function encodeQR(text) {
    const bytes = toUtf8Bytes(text);
    const spec = pickSpec(bytes.length);
    const version = spec[0];
    const size = version * 4 + 17;
    const codewords = buildCodewords(bytes, spec);

    const base = createMatrix(size);
    placeFunctionPatterns(base, spec);
    placeDataBits(base, codewords);

    let bestMask = 0;
    let bestScore = Infinity;
    let bestMatrix = null;

    for (let mask = 0; mask < 8; mask++) {
      const candidate = createMatrix(size);
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          candidate.reserved[r][c] = base.reserved[r][c];
          const val = base.modules[r][c];
          candidate.modules[r][c] = !base.reserved[r][c] && maskCondition(mask, r, c) ? val ^ 1 : val;
        }
      }
      applyFormatInfo(candidate, mask);
      const score = penaltyScore(candidate);
      if (score < bestScore) {
        bestScore = score;
        bestMask = mask;
        bestMatrix = candidate;
      }
    }

    return {
      version,
      size,
      mask: bestMask,
      modules: bestMatrix.modules
    };
  }

  function toSVG(text, options) {
    const opts = Object.assign({ margin: 4, sizePx: 320, fg: '#111111', bg: '#FFFFFF', label: '' }, options);
    const qr = encodeQR(text);
    const total = qr.size + opts.margin * 2;
    const paths = [];
    for (let r = 0; r < qr.size; r++) {
      for (let c = 0; c < qr.size; c++) {
        if (qr.modules[r][c]) {
          paths.push(`M${c + opts.margin},${r + opts.margin}h1v1h-1z`);
        }
      }
    }
    const aria = opts.label ? ` role="img" aria-label="${escapeXml(opts.label)}"` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${opts.sizePx}" height="${opts.sizePx}" shape-rendering="crispEdges"${aria}><rect width="${total}" height="${total}" fill="${opts.bg}"/><path d="${paths.join('')}" fill="${opts.fg}"/></svg>`;
  }

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function toCanvas(text, options) {
    const opts = Object.assign({ margin: 4, scale: 12, fg: '#000000', bg: '#FFFFFF' }, options);
    const qr = encodeQR(text);
    const total = qr.size + opts.margin * 2;
    const px = total * opts.scale;
    const canvas = document.createElement('canvas');
    canvas.width = px;
    canvas.height = px;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = opts.bg;
    ctx.fillRect(0, 0, px, px);
    ctx.fillStyle = opts.fg;
    for (let r = 0; r < qr.size; r++) {
      for (let c = 0; c < qr.size; c++) {
        if (qr.modules[r][c]) {
          ctx.fillRect((c + opts.margin) * opts.scale, (r + opts.margin) * opts.scale, opts.scale, opts.scale);
        }
      }
    }
    return canvas;
  }

  function toPngBlob(text, options) {
    return new Promise((resolve, reject) => {
      try {
        const canvas = toCanvas(text, options);
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Falha ao gerar imagem PNG.'));
        }, 'image/png');
      } catch (err) {
        reject(err);
      }
    });
  }

  // Empacotador ZIP sem compressao (Store) + CRC32
  const CRC_TABLE = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    CRC_TABLE[i] = c >>> 0;
  }

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function createZipBlob(entries) {
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const entry of entries) {
      const nameBytes = toUtf8Bytes(entry.name);
      const data = entry.data instanceof Uint8Array ? entry.data : new Uint8Array(entry.data);
      const crc = crc32(data);

      const localHeader = new ArrayBuffer(30 + nameBytes.length);
      const lv = new DataView(localHeader);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); // UTF-8
      lv.setUint16(8, 0, true); // Store
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      new Uint8Array(localHeader, 30).set(nameBytes);

      localParts.push(new Uint8Array(localHeader), data);

      const centralHeader = new ArrayBuffer(46 + nameBytes.length);
      const cv = new DataView(centralHeader);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      new Uint8Array(centralHeader, 46).set(nameBytes);

      centralParts.push(new Uint8Array(centralHeader));
      offset += 30 + nameBytes.length + data.length;
    }

    let centralSize = 0;
    for (const part of centralParts) centralSize += part.length;

    const eocd = new ArrayBuffer(22);
    const ev = new DataView(eocd);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob([...localParts, ...centralParts, new Uint8Array(eocd)], {
      type: 'application/zip'
    });
  }

  global.LibrasQR = {
    encode: encodeQR,
    toSVG,
    toCanvas,
    toPngBlob,
    createZipBlob,
    toUtf8Bytes
  };
})(window);
