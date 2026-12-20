const DEFAULT_TIMEOUT_MS = 15000;
const MAX_TIMEOUT_MS = 30000;

/**
 * Sanitize user-provided text: strips HTML tags/angle brackets, strips ASCII
 * control characters, trims whitespace, and clamps to maxLen.
 * @param {unknown} value
 * @param {number} [maxLen=1000]
 * @returns {string}
 */
export function sanitizeText(value, maxLen = 1000) {
  if (value === null || value === undefined) {
    return '';
  }

  const raw = typeof value === 'string' ? value : String(value);
  const safeMax = Number.isFinite(maxLen) && maxLen > 0 ? Math.floor(maxLen) : 1000;

  let cleaned = '';
  let insideTag = false;

  for (let i = 0; i < raw.length; i += 1) {
    const code = raw.charCodeAt(i);

    if (code === 0x3c) {
      // '<' starts tag stripping
      insideTag = true;
      continue;
    }
    if (code === 0x3e) {
      // '>' closes tag stripping or stray bracket
      insideTag = false;
      continue;
    }
    if (insideTag) {
      continue;
    }

    // Replace tab/newline/CR with a single space; drop all other ASCII control chars
    if (code === 0x09 || code === 0x0a || code === 0x0d) {
      cleaned += ' ';
      continue;
    }
    if (code < 0x20 || code === 0x7f) {
      continue;
    }

    cleaned += raw[i];
  }

  return cleaned.trim().slice(0, safeMax).trim();
}

/**
 * Validate and normalize a URL or base URL. Only allows https:// origins
 * without embedded credentials, query, or hash, or relative /api paths.
 * @param {unknown} rawUrl
 * @returns {string} Safe normalized URL or empty string.
 */
function normalizeSafeUrl(rawUrl) {
  if (typeof rawUrl !== 'string') {
    return '';
  }

  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  if (!trimmed || /\s/.test(trimmed)) {
    return '';
  }

  // Allow relative /api paths (reject protocol-relative //, traversal .., or query ?)
  if (trimmed === '/api' || trimmed.startsWith('/api/')) {
    if (trimmed.startsWith('//') || trimmed.includes('..') || trimmed.includes('?')) {
      return '';
    }
    return trimmed;
  }

  // Allow strict HTTPS origins without credentials, query, or hash
  if (trimmed.toLowerCase().startsWith('https://')) {
    try {
      const parsed = new URL(trimmed);
      if (
        parsed.protocol !== 'https:' ||
        !parsed.hostname ||
        parsed.username ||
        parsed.password ||
        parsed.search ||
        parsed.hash
      ) {
        return '';
      }
      return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '');
    } catch {
      return '';
    }
  }

  return '';
}

/**
 * Resolve and validate VITE_API_BASE_URL. Only allows https:// origins
 * without embedded credentials, or relative /api paths.
 * @returns {string} Safe normalized base URL or empty string.
 */
function resolveSafeApiBaseUrl() {
  return normalizeSafeUrl(import.meta.env?.VITE_API_BASE_URL);
}

/**
 * Check whether a safe live API base URL is configured in VITE_API_BASE_URL.
 * @returns {boolean}
 */
export function isLiveApiConfigured() {
  return Boolean(resolveSafeApiBaseUrl());
}

function buildSafeRequestUrl(baseUrl, endpoint) {
  if (typeof endpoint !== 'string' || !endpoint.startsWith('/') || endpoint.startsWith('//')) {
    throw new Error('Invalid API endpoint path.');
  }
  if (endpoint.includes('..') || /[\s?]/.test(endpoint)) {
    throw new Error('Unsafe API endpoint path.');
  }

  if (baseUrl.endsWith('/api') && endpoint.startsWith('/api/')) {
    return `${baseUrl}${endpoint.slice('/api'.length)}`;
  }
  return `${baseUrl}${endpoint}`;
}

/**
 * Generate a collision-resistant reference ID with the given prefix.
 * @param {string} prefix
 * @returns {string}
 */
export function createReferenceId(prefix) {
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    const bytes = new Uint8Array(4);
    globalThis.crypto.getRandomValues(bytes);
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
    return `${prefix}-${hex}`;
  }
  const fallback = Math.random().toString(36).slice(2, 10).toUpperCase();
  return `${prefix}-${fallback}`;
}

/**
 * Post a JSON payload to a validated https:// or /api URL with AbortController
 * timeout enforcement, safe text parsing, and `{ statusCode: 1 }` validation.
 * @param {string} url
 * @param {Record<string, unknown>} payload
 * @param {{ timeoutMs?: number }} [options]
 * @returns {Promise<Record<string, unknown>>}
 */
export async function postToUrl(url, payload, { timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const safeUrl = normalizeSafeUrl(url);
  if (!safeUrl) {
    throw new Error('Invalid API URL. Only https:// URLs or /api paths are allowed.');
  }

  const safeTimeout =
    Number.isFinite(timeoutMs) && timeoutMs > 0
      ? Math.min(Math.floor(timeoutMs), MAX_TIMEOUT_MS)
      : DEFAULT_TIMEOUT_MS;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, safeTimeout);

  try {
    const response = await fetch(safeUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const responseText = await response.text();
    let data = null;
    if (responseText) {
      try {
        data = JSON.parse(responseText);
      } catch {
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}.`);
        }
        throw new Error('Invalid response received from API.');
      }
    }

    if (!response.ok || !data || typeof data !== 'object' || data.statusCode !== 1) {
      const serverMsg = sanitizeText(data?.response || data?.message, 240);
      throw new Error(
        serverMsg ||
          (!response.ok
            ? `Request failed with status ${response.status}.`
            : 'Server rejected the submission.'),
      );
    }

    return data;
  } catch (err) {
    if (err && err.name === 'AbortError') {
      throw new Error(`Request timed out after ${safeTimeout}ms.`, { cause: err });
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Post a JSON payload to a configured live API endpoint with AbortController
 * timeout enforcement and strict `{ statusCode: 1 }` response validation.
 * @param {string} endpoint
 * @param {Record<string, unknown>} payload
 * @param {{ timeoutMs?: number }} [options]
 * @returns {Promise<Record<string, unknown>>}
 */
export async function postJson(endpoint, payload, { timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const baseUrl = resolveSafeApiBaseUrl();
  if (!baseUrl) {
    throw new Error('Live API base URL is not configured or not allowed.');
  }

  const url = buildSafeRequestUrl(baseUrl, endpoint);
  return postToUrl(url, payload, { timeoutMs });
}
