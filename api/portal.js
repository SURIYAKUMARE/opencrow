import { metric } from '@vercel/functions';
import { ALLOWED_API_ACTIONS, handlePortalRequest } from '../server/portal-core.mjs';

async function readWebBodyText(request, maxBytes) {
  const declared = Number(request.headers.get('content-length') || 0);
  if (Number.isFinite(declared) && declared > maxBytes) {
    throw Object.assign(new Error('The request is too large.'), { status: 413 });
  }
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw Object.assign(new Error('The request is too large.'), { status: 413 });
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString('utf8');
}

export default {
  async fetch(request) {
    const startedAt = performance.now();
    const url = new URL(request.url);
    const rawAction = url.searchParams.get('action')
      ?? (url.pathname.startsWith('/api/') ? url.pathname.slice('/api/'.length) : '');
    const action = rawAction.replace(/^\/+/, '');
    const metricAction = ALLOWED_API_ACTIONS.has(action) ? action : 'unknown';

    let outcome = 'error';
    try {
      const forwardedFor = request.headers.get('x-forwarded-for');
      const remoteAddress = forwardedFor ? forwardedFor.split(',')[0].trim() : 'vercel';
      const result = await handlePortalRequest({
        method: request.method,
        action,
        getHeader: (name) => request.headers.get(name) ?? undefined,
        readBodyText: (maxBytes) => readWebBodyText(request, maxBytes),
        remoteAddress,
        isHttps: url.protocol === 'https:' || request.headers.get('x-forwarded-proto') === 'https',
      });
      outcome = result.status < 400 ? 'success' : 'rejected';
      return new Response(JSON.stringify(result.body), {
        status: result.status,
        headers: result.headers,
      });
    } finally {
      metric('opencrow.api.requests', 1, { action: metricAction, outcome });
      metric('opencrow.api.duration_ms', performance.now() - startedAt, { action: metricAction, outcome });
    }
  },
};
