const MAX_BYTES = 600_000;
const MAX_CHARS = 20_000;

function assertPublicUrl(raw: string): URL {
  let url: URL;
  try { url = new URL(raw); } catch { throw new Error('Enter a full website address starting with https://'); }
  if (url.protocol !== 'https:') throw new Error('Only https:// pages can be imported.');
  const host = url.hostname.toLowerCase();
  const isIp = /^[\d.]+$/.test(host) || host.includes(':') || host.startsWith('[');
  if (isIp || host === 'localhost' || !host.includes('.') || /\.(local|internal|localhost|lan|home|corp)$/.test(host) || url.port || url.username)
    throw new Error('This address cannot be imported.');
  return url;
}

function htmlToText(html: string): { title: string; text: string } {
  const title = /<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1]?.trim() ?? '';
  const text = html
    .replace(/<(script|style|noscript|svg|template|head)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/(p|div|li|h[1-6]|tr|section|article|br)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .trim();
  return { title, text };
}

/** Fetches one public web page and returns its readable text. */
export async function importPage(raw: string): Promise<{ title: string; content: string }> {
  let url = assertPublicUrl(raw);
  let response: Response | undefined;
  for (let hop = 0; hop < 4; hop++) {
    response = await fetch(url, { redirect: 'manual', headers: { accept: 'text/html,text/plain' } });
    const location = response.headers.get('location');
    if (response.status >= 300 && response.status < 400 && location) { url = assertPublicUrl(new URL(location, url).toString()); continue; }
    break;
  }
  if (!response || !response.ok) throw new Error(`The page could not be loaded (status ${response?.status ?? 'unknown'}).`);
  const type = response.headers.get('content-type') ?? '';
  if (!/text\/(html|plain)/.test(type)) throw new Error('Only web pages and plain text can be imported.');
  const reader = response.body?.getReader();
  if (!reader) throw new Error('The page was empty.');
  const decoder = new TextDecoder();
  let body = '';
  let bytes = 0;
  while (bytes < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    body += decoder.decode(value, { stream: true });
  }
  await reader.cancel().catch(() => undefined);
  const { title, text } = type.includes('html') ? htmlToText(body) : { title: '', text: body.trim() };
  if (text.length < 20) throw new Error('No readable text was found on this page.');
  return { title: title || url.hostname, content: text.slice(0, MAX_CHARS) };
}
