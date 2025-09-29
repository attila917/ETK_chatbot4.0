
import Head from 'next/head';
import { useState, useEffect, useRef } from 'react';

export default function Home() {
  const [messages, setMessages] = useState([{ role:'assistant', content:'Szia! Én az ETK Felvételi Chatbot vagyok. Kérdezz bátran a szakokról, felvételiről, gyakorlatokról.' }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  useEffect(()=>{ bottomRef.current?.scrollIntoView({ behavior:'smooth' }); }, [messages]);

  async function send() {
    if (!input.trim()) return;
    const userMsg = { role:'user', content: input.trim() };
    setMessages(prev=>[...prev, userMsg]); setInput(''); setLoading(true);
    try {
      const res = await fetch('/api/chat', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ messages:[...messages, userMsg] }) });
      const data = await res.json();
      setMessages(prev=>[...prev, { role:'assistant', content: data.reply }]);
    } catch {
      setMessages(prev=>[...prev, { role:'assistant', content: 'Hopp, hiba történt. Próbáld újra!' }]);
    } finally { setLoading(false); }
  }

  function onKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  }

  return (
    <>
      <Head>
        <title>ETK Felvételi Chatbot</title>
        <meta name="description" content="Debreceni Egyetem • Egészségtudományi Kar – felvételi chatbot (statikus adatbázissal)" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap" rel="stylesheet" />
      </Head>

      <header>
        <div className="logo">
          <img src="/de_logo.svg" alt="DE ETK" />
          <div>
            <div className="title">ETK Felvételi Chatbot</div>
            <div className="subtitle">DE zöld + arany • Sötét mód</div>
          </div>
        </div>
      </header>

      <div className="container">
        <div className="card" style={{marginBottom:16}}>
          <span className="badge">Adatbázis alapú</span>
          <span style={{marginLeft:8, fontSize:12}}>A válaszok az ETK szakleírásokból és belső adatbázisból érkeznek.</span>
        </div>

        <div className="card">
          <div className="chat">
            {messages.map((m, i)=>(
              <div key={i} className={'msg ' + (m.role==='user'?'user':'bot')}>
                <div style={{whiteSpace:'pre-wrap'}}>{m.content}</div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          <div className="inputDock">
            <div className="inputRow">
              <textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={onKeyDown} placeholder="Írj ide: pl. Milyen a gyógytornász BSc gyakorlata?" />
              <button onClick={send} disabled={loading}>{loading?'Küldés...':'Küldés'}</button>
            </div>
          </div>
        </div>
      </div>

      <footer>© Debreceni Egyetem • Egészségtudományi Kar</footer>
    </>
  );
}
