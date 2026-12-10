import type { Request, Response } from 'express';

const ALLOWED_HOSTS = new Set(['upload.wikimedia.org', 'thumb.wikimedia.org']);
const WIKIMEDIA_UA = 'PramongPanyaTrivia/1.0 (https://pramongpanya.app; contact@pramongpanya.app)';
const MAX_CACHE_ENTRIES = 360;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB safety cap
const UPSTREAM_TIMEOUT_MS = 9000;

interface CachedPhoto {
  buffer: Buffer;
  contentType: string;
}

/**
 * Strictly validates and normalizes an external Wikimedia photograph URL.
 * Rejects non-HTTPS, non-Wikimedia hosts, credentials, or path traversal to prevent SSRF.
 */
export function normalizeAllowedWikimediaUrl(raw: string): string | null {
  if (!raw || typeof raw !== 'string' || raw.length > 2048) return null;
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:') return null;
  if (parsed.username || parsed.password) return null;
  if (!ALLOWED_HOSTS.has(parsed.hostname.toLowerCase())) return null;
  if (!parsed.pathname.startsWith('/wikipedia/')) return null;
  if (parsed.pathname.includes('..') || parsed.pathname.includes('\\')) return null;

  // Always fetch from upload.wikimedia.org without query params for stable caching
  return `https://upload.wikimedia.org${parsed.pathname}`;
}

async function fetchWikimediaImage(targetUrl: string): Promise<CachedPhoto | null> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
    try {
      const upstream = await fetch(targetUrl, {
        headers: {
          'User-Agent': WIKIMEDIA_UA,
          Accept: 'image/webp,image/jpeg,image/png,image/*;q=0.8',
        },
        redirect: 'follow',
        signal: controller.signal,
      });

      if (upstream.status === 429 || upstream.status >= 500) {
        clearTimeout(timer);
        await new Promise((res) => setTimeout(res, 650 * (attempt + 1)));
        continue;
      }

      if (!upstream.ok) {
        clearTimeout(timer);
        return null;
      }

      const contentType = (upstream.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
      if (!contentType.startsWith('image/')) {
        clearTimeout(timer);
        return null;
      }

      const contentLength = Number(upstream.headers.get('content-length') || '0');
      if (contentLength > MAX_IMAGE_BYTES) {
        clearTimeout(timer);
        return null;
      }

      const arrayBuf = await upstream.arrayBuffer();
      clearTimeout(timer);
      if (arrayBuf.byteLength === 0 || arrayBuf.byteLength > MAX_IMAGE_BYTES) {
        return null;
      }

      return {
        buffer: Buffer.from(arrayBuf),
        contentType,
      };
    } catch {
      clearTimeout(timer);
      await new Promise((res) => setTimeout(res, 300 * (attempt + 1)));
    }
  }
  return null;
}

/**
 * Creates an Express GET handler for /api/photo?src=...
 * Features strict Wikimedia host allowlisting, LRU memory cache, and in-flight coalescing
 * so all multiplayer players in a room share one single upstream fetch.
 */
export function createPhotoProxyHandler() {
  const cache = new Map<string, CachedPhoto>();
  const inFlight = new Map<string, Promise<CachedPhoto | null>>();

  const touchCache = (key: string, value: CachedPhoto) => {
    cache.delete(key);
    cache.set(key, value);
    if (cache.size > MAX_CACHE_ENTRIES) {
      const oldestKey = cache.keys().next().value;
      if (oldestKey) cache.delete(oldestKey);
    }
  };

  return async (req: Request, res: Response) => {
    const rawSrc = typeof req.query.src === 'string' ? req.query.src : '';
    const normalized = normalizeAllowedWikimediaUrl(rawSrc);
    if (!normalized) {
      res.status(400).json({ error: 'Invalid or disallowed photo URL' });
      return;
    }

    const cached = cache.get(normalized);
    if (cached) {
      touchCache(normalized, cached);
      res.setHeader('Content-Type', cached.contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.send(cached.buffer);
      return;
    }

    let pending = inFlight.get(normalized);
    if (!pending) {
      pending = fetchWikimediaImage(normalized).finally(() => {
        inFlight.delete(normalized);
      });
      inFlight.set(normalized, pending);
    }

    const photo = await pending;
    if (!photo) {
      res.status(502).json({ error: 'Unable to load source photograph' });
      return;
    }

    touchCache(normalized, photo);
    res.setHeader('Content-Type', photo.contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(photo.buffer);
  };
}
