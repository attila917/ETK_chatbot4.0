
import OpenAI from 'openai';
import programs from '../../data/programs.json';
import faq from '../../data/faq.json';
import { tryWebFallback } from '../../utils/webFetch';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { messages = [] } = req.body || {};
    const userText = messages[messages.length-1]?.content || '';

    const items = programs.programs || []; const faqs = faq || [];
    const query = (userText||'').toLowerCase();
    // Simple keyword score over programs
    const relevant = items.map(it=>{
      const blob = [it.domain,it.program,it.track,it.goals,it.practice,it.careers].filter(Boolean).join(' ').toLowerCase();
      const score = query.split(/\s+/).reduce((s,w)=> s + (w && blob.includes(w) ? 1 : 0), 0);
      return { it, score };
    }).sort((a,b)=> b.score - a.score).slice(0,6).map(s=>s.it);

  
  const context = JSON.stringify(relevant, null, 2);

  // Optional web fallback (server-side fetch from whitelisted domains)
  const enableWeb = String(process.env.ENABLE_WEB_SEARCH || '').toLowerCase() === 'true';
  let webSnippets = [];
  if (enableWeb && (!relevant || relevant.length === 0)) {
    const whitelist = process.env.DOMAIN_WHITELIST || 'etk.unideb.hu,unideb.hu,felvi.hu';
    try {
      webSnippets = await tryWebFallback(query, whitelist);
    } catch {}
  }

    // FAQ intent detection
    let faqHit = null;
    try {
      const q = query.trim();
      for (const f of faqs) {
        const hit = (f.keywords||[]).some(k => q.includes(k.toLowerCase()));
        if (hit) { faqHit = f; break; }
      }
    } catch {}

    // If no or very weak program match, still keep top items as context
    const hasStrong = relevant && relevant.length && query && relevant[0];
    const systemFallback = faqHit
      ? `GYIK_VALASZ:\n${faqHit.answer}`
      : `ALTALANOS_VALASZ:\nAz ETK-n gyakorlatorientált képzés, erős klinikai/területi jelenlét, és jó elhelyezkedési esélyek várnak. Írj konkrét szakot vagy kulcsszót, és célzott, szak-specifikus választ adok.`;

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      temperature: 0.4,
      messages: [
        { role:'system', content: systemFallback },
        { role:'system', content: webSnippets && webSnippets.length ? 'WEB_TALALATOK:\n' + webSnippets.map(w=>`URL: ${w.url}\n${w.text}`).join('\n---\n') : '' },
        { role:'system', content: 'Te az ETK Felvételi Chatbot vagy. Válaszolj röviden, lényegre törően, marketing-szakértő hangnemben. Ha nincs elég adat, jelezd: Erre most nincs forrásom a belső adatbázisban.' },
        { role:'system', content: `ETK_ADATBAZIS:\n${context}` },
        ...messages
      ]
    });

    const reply = completion.choices?.[0]?.message?.content || 'Hiba történt.';
    return res.status(200).json({ reply });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}
