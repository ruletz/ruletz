type AssetsBinding = { fetch: (request: Request) => Promise<Response> };

const HOST_PREFIX: Record<string, string> = {
  'everyhourbeep.ruletz.com': '/everyhourbeep',
  'cryptocompare.ruletz.com': '/cryptocompare',
  'sharkbite.ruletz.com': '/sharkbite',
};

const SHARED_FILES = new Set(['/black.ico', '/favicon.ico', '/robots.txt', '/sitemap.txt']);

export const onRequest = async (context: {
  request: Request;
  env: { ASSETS: AssetsBinding };
  next: () => Promise<Response>;
}): Promise<Response> => {
  const url = new URL(context.request.url);
  const prefix = HOST_PREFIX[url.hostname.toLowerCase()];
  if (!prefix) {
    // Normalize case, en-dash, and earlier alias routes for the new pages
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

    return context.next();
  }

  const pathname = url.pathname;
  // Leave Cloudflare's own endpoints and shared root files alone.
  if (pathname.startsWith('/cdn-cgi/') || SHARED_FILES.has(pathname)) {
    return context.env.ASSETS.fetch(context.request);
  }

  const target = new URL(prefix + (pathname === '/' ? '/' : pathname) + url.search, url.origin);
  return context.env.ASSETS.fetch(new Request(target.toString(), context.request));
};
