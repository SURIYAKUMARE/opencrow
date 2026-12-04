import { handlePortalRequest } from './portal-core.mjs';

async function readNodeBodyText(request, maxBytes) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > maxBytes) {
      throw Object.assign(new Error('The request is too large.'), { status: 413 });
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

export async function portalApi(request, response, next) {
  const pathname = request.url?.split('?')[0];
  if (!pathname?.startsWith('/api/')) return next();

  const action = pathname.slice('/api/'.length);
  const result = await handlePortalRequest({
    method: request.method,
    action,
    getHeader: (name) => {
      const value = request.headers[name.toLowerCase()];
      return Array.isArray(value) ? value[0] : value;
    },
    readBodyText: (maxBytes) => readNodeBodyText(request, maxBytes),
    remoteAddress: request.socket?.remoteAddress || 'local',
    isHttps: Boolean(request.socket?.encrypted) || request.headers['x-forwarded-proto'] === 'https',
  });

  response.writeHead(result.status, result.headers);
  response.end(JSON.stringify(result.body));
}
