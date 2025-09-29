
export async function fetchTextFrom(url, timeoutMs = 6000) {
  const controller = new AbortController();
  const t = setTimeout(()=>controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal, headers: { 'user-agent': 'Mozilla/5.0 ETKChatbot/1.0' } });
    if (!res.ok) return null;
    const html = await res.text();
    // very naive strip + keep some separators
    const text = html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<br\s*\/?>(?=\S)/gi, '\n')
      .replace(/<\/(p|li|h\d)>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return text.slice(0, 12000); // cap text to 12k chars
  } catch (e) {
    return null;
  } finally {
    clearTimeout(t);
  }
}

export async function tryWebFallback(query, whitelistCsv) {
  const domains = (whitelistCsv||'').split(',').map(s=>s.trim()).filter(Boolean);
  const candidates = [];
  // naive candidates per domain
  for (const d of domains) {
    if (d.includes('felvi.hu')) {
      candidates.push(`https://www.felvi.hu/ponthatarok`);
      candidates.push(`https://www.felvi.hu/felveteli/pontrendszer`);
    }
    if (d.includes('unideb.hu') || d.includes('etk.unideb.hu')) {
      candidates.push(`https://${d}/`);
      candidates.push(`https://${d}/hu/kereses?search_api_fulltext=${encodeURIComponent(query)}`);
    }
  }
  const seen = new Set();
  const texts = [];
  for (const url of candidates) {
    if (seen.has(url)) continue;
    seen.add(url);
    const txt = await fetchTextFrom(url);
    if (txt && txt.length > 500) {
      texts.push({ url, text: txt.slice(0, 6000) });
    }
    if (texts.length >= 3) break;
  }
  return texts;
}
