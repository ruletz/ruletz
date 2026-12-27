// Cloudflare Pages Function: CORS-enabled video proxy for direct online video URLs
// Allows /yt-frame-downloader to load remote .mp4/.webm/.mov URLs into <video> + <canvas> without CORS taint.

const PRIVATE_HOST_RE = /^(localhost|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|0\.0\.0\.0|\[::1\])/i;

function corsHeaders(extra: Record<string, string> = {}): Headers {
  const h = new Headers(extra);
  h.set('Access-Control-Allow-Origin', '*');
  h.set('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  h.set('Access-Control-Allow-Headers', 'Range');
  h.set('Access-Control-Expose-Headers', 'Content-Length, Content-Range, Accept-Ranges, Content-Type');
  return h;
}

export const onRequest = async (context: { request: Request }): Promise<Response> => {
  const { request } = context;

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405, headers: corsHeaders() });
  }

  const reqUrl = new URL(request.url);
  const rawTarget = reqUrl.searchParams.get('url');
  if (!rawTarget) {
    return new Response('Missing url parameter', { status: 400, headers: corsHeaders() });
  }

  let target: URL;
  try {
    target = new URL(rawTarget);
  } catch {
    return new Response('Invalid URL', { status: 400, headers: corsHeaders() });
  }

  if (target.protocol !== 'http:' && target.protocol !== 'https:') {
    return new Response('Only http and https URLs are supported', { status: 400, headers: corsHeaders() });
  }

  if (PRIVATE_HOST_RE.test(target.hostname)) {
    return new Response('Blocked host', { status: 403, headers: corsHeaders() });
  }

  const upstreamHeaders = new Headers();
  const range = request.headers.get('Range');
  if (range) upstreamHeaders.set('Range', range);
  upstreamHeaders.set('User-Agent', 'Mozilla/5.0 (compatible; ruletz-frame-proxy/1.0)');

  let upstream: Response;
  try {
    upstream = await fetch(target.toString(), {
      method: request.method,
      headers: upstreamHeaders,
      redirect: 'follow',
    });
  } catch {
    return new Response('Failed to reach upstream video URL', { status: 502, headers: corsHeaders() });
  }

  const contentType = upstream.headers.get('Content-Type') || '';
  const isVideoLike =
    contentType.startsWith('video/') ||
    contentType.startsWith('application/octet-stream') ||
    /\.(mp4|webm|mov|m4v|ogv)(\?|$)/i.test(target.pathname);

  if (!isVideoLike && upstream.ok) {
    return new Response(`Upstream URL did not return a video stream (${contentType || 'unknown'})`, {
      status: 415,
      headers: corsHeaders(),
    });
  }

  const outHeaders = corsHeaders();
  for (const key of ['Content-Type', 'Content-Length', 'Content-Range', 'Accept-Ranges', 'ETag', 'Last-Modified']) {
    const val = upstream.headers.get(key);
    if (val) outHeaders.set(key, val);
  }
  outHeaders.set('Cache-Control', 'public, max-age=300');

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: outHeaders,
  });
};
