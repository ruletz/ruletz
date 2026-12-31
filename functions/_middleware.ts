type AssetsBinding = { fetch: (request: Request) => Promise<Response> };

const HOST_PREFIX: Record<string, string> = {
  'everyhourbeep.ruletz.com': '/everyhourbeep',
  'cryptocompare.ruletz.com': '/cryptocompare',
  'sharkbite.ruletz.com': '/sharkbite',
};

const SHARED_FILES = new Set(['/black.ico', '/favicon.ico', '/robots.txt', '/sitemap.txt', '/sitemap.xml']);

const ERROR_LABELS: Record<number, string> = {
  400: 'BAD REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT FOUND',
  405: 'METHOD NOT ALLOWED',
  500: 'SERVER ERROR',
  502: 'BAD GATEWAY',
  503: 'UNAVAILABLE',
};

function renderStampError(status: number): Response {
  const label = ERROR_LABELS[status] || 'ERROR';
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link href="/black.ico" rel="icon" type="image/x-icon">
<link href="https://fonts.googleapis.com/css2?family=Black+Ops+One&family=Special+Elite&display=swap" rel="stylesheet">
<title>${status} ${label} — ruletz</title>
<style>
*{box-sizing:border-box}
html,body{margin:0;padding:24px;min-height:100vh;background:#000;color:#fff;font-family:'Special Elite','Courier New',monospace;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.stamp{display:inline-block;color:#c81e1e;border:6px solid #c81e1e;border-radius:10px;padding:16px 34px;font-family:'Black Ops One','Impact','Courier New',monospace;font-size:clamp(30px,7vw,64px);letter-spacing:.1em;text-transform:uppercase;transform:rotate(-6deg);box-shadow:inset 0 0 0 3px #000,inset 0 0 0 6px #c81e1e;filter:url(#inkRough);opacity:.92;margin-bottom:42px;user-select:none}
.stamp small{display:block;font-family:'Special Elite','Courier New',monospace;font-size:clamp(14px,2.2vw,20px);letter-spacing:.22em;margin-top:6px}
.back{color:#fff;text-decoration:none;border:2px dashed #fff;padding:10px 22px;font-family:'Helvetica Neue',Arial,sans-serif;font-size:.88rem;font-weight:bold;letter-spacing:.1em;text-transform:uppercase}
.back:hover{background:#fff;color:#000}
</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute"><filter id="inkRough"><feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="2" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="1.6" xChannelSelector="R" yChannelSelector="G"/></filter></svg>
<div class="stamp">${status}<small>${label}</small></div>
<a href="/" class="back">&larr; Home</a>
</body>
</html>`;
  return new Response(html, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}

function shouldRenderHtmlError(request: Request, res: Response): boolean {
  if (res.status < 400 || res.status >= 600) return false;
  const url = new URL(request.url);
  if (url.pathname.startsWith('/api/')) return false;
  const accept = request.headers.get('Accept') || '';
  return accept.includes('text/html') || accept === '*/*' || accept === '';
}

export const onRequest = async (context: {
  request: Request;
  env: { ASSETS: AssetsBinding };
  next: () => Promise<Response>;
}): Promise<Response> => {
  const url = new URL(context.request.url);
  const prefix = HOST_PREFIX[url.hostname.toLowerCase()];

  if (!prefix) {
    let decoded = url.pathname;
    try {
      decoded = decodeURIComponent(url.pathname);
    } catch {}
    const normalized = decoded.replace(/[\u2013\u2014]/g, '-').replace(/\/+$/, '');
    const lower = normalized.toLowerCase();

    if (
      (lower === '/ai-voice-crypto-prices' && normalized !== '/AI-voice-crypto-prices') ||
      lower === '/ai/voices/crypto/prices' ||
      lower === '/ai/voices/crypto-prices'
    ) {
      return Response.redirect(new URL('/AI-voice-crypto-prices' + url.search, url.origin).toString(), 302);
    }

    if (lower === '/yt-frame-downaloder' || lower === '/frame') {
      return Response.redirect(new URL('/yt-frame-downloader' + url.search, url.origin).toString(), 302);
    }

    if (lower === '/support/crypto') {
      return Response.redirect(new URL('/crypto' + url.search, url.origin).toString(), 302);
    }

    const res = await context.next();
    if (shouldRenderHtmlError(context.request, res)) {
      return renderStampError(res.status);
    }
    return res;
  }

  const pathname = url.pathname;
  if (pathname.startsWith('/cdn-cgi/') || SHARED_FILES.has(pathname)) {
    return context.env.ASSETS.fetch(context.request);
  }

  const target = new URL(prefix + (pathname === '/' ? '/' : pathname) + url.search, url.origin);
  const res = await context.env.ASSETS.fetch(new Request(target.toString(), context.request));
  if (shouldRenderHtmlError(context.request, res)) {
    return renderStampError(res.status);
  }
  return res;
};
