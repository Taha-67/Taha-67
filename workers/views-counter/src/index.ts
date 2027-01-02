import { ViewsCounterDO, type CounterSnapshot } from './counter.ts';
import { renderCounterSvg, type CounterVariant } from './svg.ts';

export { ViewsCounterDO };

export interface Env {
  VIEWS_DO: DurableObjectNamespace<ViewsCounterDO>;
  DEFAULT_KEY?: string;
  ALLOWED_KEYS?: string;
  DEFAULT_LABEL?: string;
  DEFAULT_VARIANT?: string;
  ADMIN_TOKEN?: string;
}

const KEY_PATTERN = /^[a-z0-9][a-z0-9_-]{0,48}$/;

const NO_CACHE_HEADERS = {
  'Cache-Control': 'max-age=0, no-cache, no-store, must-revalidate, private',
  Pragma: 'no-cache',
  Expires: '0',
  'X-Content-Type-Options': 'nosniff',
};

function parseAllowedKeys(env: Env): Set<string> {
  const raw = env.ALLOWED_KEYS ?? env.DEFAULT_KEY ?? 'taha-67';
  const keys = raw
    .split(',')
    .map((k) => k.trim().toLowerCase())
    .filter((k) => KEY_PATTERN.test(k));
  return new Set(keys.length > 0 ? keys : ['taha-67']);
}

function resolveKey(url: URL, env: Env): string | null {
  const defaultKey = (env.DEFAULT_KEY ?? 'taha-67').trim().toLowerCase();
  const requested = (url.searchParams.get('key') ?? url.searchParams.get('user') ?? defaultKey)
    .trim()
    .toLowerCase();
  if (!KEY_PATTERN.test(requested)) return null;
  return parseAllowedKeys(env).has(requested) ? requested : null;
}

function resolveVariant(url: URL, env: Env): CounterVariant {
  const raw = (url.searchParams.get('variant') ?? env.DEFAULT_VARIANT ?? 'pill').trim().toLowerCase();
  return raw === 'card' ? 'card' : 'pill';
}

function isPrefetch(request: Request): boolean {
  const purpose = (request.headers.get('purpose') ?? '').toLowerCase();
  const secPurpose = (request.headers.get('sec-purpose') ?? '').toLowerCase();
  return purpose.includes('prefetch') || secPurpose.includes('prefetch');
}

function isTruthy(val: string | null): boolean {
  if (!val) return false;
  return val === '1' || val.toLowerCase() === 'true' || val.toLowerCase() === 'yes';
}

function timingSafeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  if (ab.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < ab.length; i += 1) {
    diff |= ab[i] ^ bb[i];
  }
  return diff === 0;
}

function svgResponse(svg: string, status = 200): Response {
  return new Response(svg, {
    status,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      ...NO_CACHE_HEADERS,
    },
  });
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...NO_CACHE_HEADERS,
    },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    if (path === '/favicon.ico' || path === '/robots.txt') {
      return new Response(null, { status: 204 });
    }

    if (path === '/health') {
      return jsonResponse({ ok: true, service: 'taha-67-profile-views' });
    }

    // Protected admin endpoint to seed or adjust a count without exposing a public URL parameter.
    if (path === '/admin/set') {
      if (request.method !== 'POST') {
        return jsonResponse({ error: 'Method not allowed' }, 405);
      }
      const token = env.ADMIN_TOKEN;
      const auth = request.headers.get('authorization') ?? '';
      const expected = token ? `Bearer ${token}` : '';
      if (!token || !timingSafeEqual(auth, expected)) {
        return jsonResponse({ error: 'Unauthorized' }, 401);
      }

      let payload: { key?: string; views?: number };
      try {
        payload = (await request.json()) as { key?: string; views?: number };
      } catch {
        return jsonResponse({ error: 'Invalid JSON body' }, 400);
      }

      const key = (payload.key ?? env.DEFAULT_KEY ?? 'taha-67').trim().toLowerCase();
      if (!KEY_PATTERN.test(key) || !parseAllowedKeys(env).has(key)) {
        return jsonResponse({ error: 'Key not allowed' }, 400);
      }
      if (typeof payload.views !== 'number' || !Number.isFinite(payload.views) || payload.views < 0) {
        return jsonResponse({ error: 'views must be a non-negative number' }, 400);
      }

      const stub = env.VIEWS_DO.get(env.VIEWS_DO.idFromName(key));
      const snap = await stub.set(key, payload.views);
      return jsonResponse(snap);
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method Not Allowed', { status: 405 });
    }

    const key = resolveKey(url, env);
    if (!key) {
      return jsonResponse({ error: 'Unknown or invalid counter key' }, 404);
    }

    const label = url.searchParams.get('label') ?? env.DEFAULT_LABEL ?? 'PROFILE VIEWS';
    const variant = resolveVariant(url, env);
    const animated = url.searchParams.get('animated') !== '0';
    const wantJson = path === '/stats' || url.searchParams.get('format') === 'json';
    const shouldPeek =
      path === '/stats' ||
      request.method === 'HEAD' ||
      isPrefetch(request) ||
      isTruthy(url.searchParams.get('peek'));

    let snapshot: CounterSnapshot | null = null;
    try {
      const stub = env.VIEWS_DO.get(env.VIEWS_DO.idFromName(key));
      snapshot = shouldPeek ? await stub.peek(key) : await stub.increment(key);
    } catch {
      if (wantJson) {
        return jsonResponse({ error: 'Counter temporarily unavailable' }, 503);
      }
      // Graceful fallback SVG so GitHub never renders a broken image icon.
      return svgResponse(renderCounterSvg({ label, count: null, variant, animated }), 503);
    }

    if (wantJson) {
      return jsonResponse({
        key: snapshot.key,
        views: snapshot.views,
        updatedAt: snapshot.updatedAt,
        peeked: shouldPeek,
      });
    }

    const svg = renderCounterSvg({
      label,
      count: snapshot.views,
      variant,
      animated,
    });
    return request.method === 'HEAD'
      ? new Response(null, {
          status: 200,
          headers: {
            'Content-Type': 'image/svg+xml; charset=utf-8',
            ...NO_CACHE_HEADERS,
          },
        })
      : svgResponse(svg, 200);
  },
};
