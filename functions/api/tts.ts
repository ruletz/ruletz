// Cloudflare Pages Function: Free MP3 TTS proxy for /AI-voice-crypto-prices
// Returns audio/mpeg so HTML5 <audio> plays reliably in every browser and webview.

export const onRequestGet = async (context: { request: Request }): Promise<Response> => {
  const url = new URL(context.request.url);
  const q = (url.searchParams.get('q') || '').trim().slice(0, 190);
  const tl = (url.searchParams.get('tl') || 'en').replace(/[^a-zA-Z-]/g, '') || 'en';

  if (!q) {
    return new Response('Missing q parameter', { status: 400 });
  }

  const upstreamUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(q)}`;
  try {
    const res = await fetch(upstreamUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
    });
    if (!res.ok) {
      return new Response(`Upstream TTS failed (${res.status})`, { status: 502 });
    }
    return new Response(res.body, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'no-store',
      },
    });
  } catch {
    return new Response('TTS upstream unreachable', { status: 502 });
  }
};
