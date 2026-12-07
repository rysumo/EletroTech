/**
 * Validacao e normalizacao segura de URLs de video para a secao "Veja em Acao".
 * Aceita links do YouTube, Vimeo, arquivos diretos (.mp4, .webm, .ogg) ou vazio (placeholder).
 */

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
]);

const VIMEO_HOSTS = new Set([
  'vimeo.com',
  'www.vimeo.com',
  'player.vimeo.com',
]);

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const VIMEO_ID_RE = /^\d{4,15}$/;

const DIRECT_EXT_MIME = {
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.ogg': 'video/ogg',
};

function getDirectMimeType(pathname) {
  const lower = String(pathname || '').toLowerCase();
  for (const [ext, mime] of Object.entries(DIRECT_EXT_MIME)) {
    if (lower.endsWith(ext)) return mime;
  }
  return '';
}

function extractYouTubeId(parsed) {
  const host = parsed.hostname.toLowerCase();
  const segments = parsed.pathname.split('/').filter(Boolean);

  if (host === 'youtu.be') {
    const candidate = segments[0] || '';
    return YOUTUBE_ID_RE.test(candidate) ? candidate : null;
  }

  const vParam = parsed.searchParams.get('v');
  if (vParam && YOUTUBE_ID_RE.test(vParam)) {
    return vParam;
  }

  if (segments.length >= 2 && ['embed', 'shorts', 'live', 'v'].includes(segments[0])) {
    const candidate = segments[1];
    return YOUTUBE_ID_RE.test(candidate) ? candidate : null;
  }

  return null;
}

function extractVimeoId(parsed) {
  const segments = parsed.pathname.split('/').filter(Boolean);
  if (segments.length === 1 && VIMEO_ID_RE.test(segments[0])) {
    return segments[0];
  }
  if (segments.length >= 2 && segments[0] === 'video' && VIMEO_ID_RE.test(segments[1])) {
    return segments[1];
  }
  return null;
}

function validateAndParseVideoUrl(rawUrl) {
  const raw = String(rawUrl || '').trim();

  if (!raw) {
    return {
      ok: true,
      kind: 'empty',
      normalizedUrl: '',
      embedUrl: '',
      mimeType: '',
    };
  }

  if (raw.length > 2048 || /[\s\u0000-\u001F\u007F]/.test(raw)) {
    return {
      ok: false,
      error: 'Link de vídeo inválido. Remova espaços ou caracteres inválidos.',
    };
  }

  // Relative local direct video paths (/assets/... or /uploads/...) without traversal
  if (raw.startsWith('/')) {
    if (raw.startsWith('//') || raw.includes('..') || raw.includes('\\')) {
      return {
        ok: false,
        error: 'Caminho relativo inválido para arquivo de vídeo.',
      };
    }
    if (!raw.startsWith('/assets/') && !raw.startsWith('/uploads/')) {
      return {
        ok: false,
        error: 'Caminhos locais de vídeo devem estar em /assets/ ou /uploads/.',
      };
    }
    const cleanPath = raw.split('?')[0].split('#')[0];
    const mimeType = getDirectMimeType(cleanPath);
    if (!mimeType) {
      return {
        ok: false,
        error: 'Formato de arquivo local não suportado. Use .mp4, .webm ou .ogg.',
      };
    }
    return {
      ok: true,
      kind: 'direct',
      normalizedUrl: raw,
      embedUrl: raw,
      mimeType,
    };
  }

  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    return {
      ok: false,
      error: 'URL inválida. Informe um link completo iniciando com https://.',
    };
  }

  const protocol = parsed.protocol.toLowerCase();
  const host = parsed.hostname.toLowerCase();
  const isLocalHttp = protocol === 'http:' && (host === 'localhost' || host === '127.0.0.1');

  if (protocol !== 'https:' && !isLocalHttp) {
    return {
      ok: false,
      error: 'Por segurança, apenas links HTTPS (YouTube, Vimeo ou arquivo direto) são permitidos.',
    };
  }

  if (YOUTUBE_HOSTS.has(host)) {
    const videoId = extractYouTubeId(parsed);
    if (!videoId) {
      return {
        ok: false,
        error: 'Link do YouTube inválido. Use um link de vídeo válido (ex: youtube.com/watch?v=... ou youtu.be/...).',
      };
    }
    return {
      ok: true,
      kind: 'youtube',
      normalizedUrl: raw,
      embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
      mimeType: '',
    };
  }

  if (VIMEO_HOSTS.has(host)) {
    const videoId = extractVimeoId(parsed);
    if (!videoId) {
      return {
        ok: false,
        error: 'Link do Vimeo inválido. Use um link de vídeo válido (ex: vimeo.com/123456789).',
      };
    }
    return {
      ok: true,
      kind: 'vimeo',
      normalizedUrl: raw,
      embedUrl: `https://player.vimeo.com/video/${videoId}`,
      mimeType: '',
    };
  }

  const mimeType = getDirectMimeType(parsed.pathname);
  if (mimeType) {
    const normalized = parsed.toString();
    return {
      ok: true,
      kind: 'direct',
      normalizedUrl: normalized,
      embedUrl: normalized,
      mimeType,
    };
  }

  return {
    ok: false,
    error: 'Formato de link não suportado. Use um link do YouTube, Vimeo ou arquivo direto (.mp4, .webm, .ogg).',
  };
}

function enrichVideoRecord(row) {
  if (!row) return row;
  const parsed = validateAndParseVideoUrl(row.video_url);
  if (!parsed.ok) {
    return {
      ...row,
      media_type: 'empty',
      embed_url: '',
      mime_type: '',
    };
  }
  return {
    ...row,
    media_type: parsed.kind,
    embed_url: parsed.embedUrl,
    mime_type: parsed.mimeType,
  };
}

module.exports = {
  validateAndParseVideoUrl,
  enrichVideoRecord,
};
