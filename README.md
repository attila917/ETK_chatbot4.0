
# ETK Chatbot – Repo-ready (Pages Router, Modern UI)

Készen áll új GitHub repóba feltölteni és Vercelen deployolni.
- **Pages Router**: `pages/` struktúra, nincs App Router, nincs TypeScript.
- **Modern UI**: glassmorphism + gradient, Inter font, sticky input.
- **OpenAI**: `/pages/api/chat.js`, relatív import a `data/programs.json`-ra.

## Használat
1) Új GitHub repó → töltsd fel a ZIP tartalmát a **gyökérbe**.
2) Vercel → *New Project* → importáld a repót.
3) **Environment Variables**: `OPENAI_API_KEY = sk-...`
4) Deploy.

## Lokálisan
```bash
npm i
cp .env.example .env
# .env-ben töltsd ki az OPENAI_API_KEY-t
npm run dev
```

## Struktúra
- `pages/index.js` – chat UI
- `pages/api/chat.js` – OpenAI hívás + egyszerű relevancia-szűrés
- `styles/globals.css` – modern kinézet
- `data/programs.json` – statikus tudásbázis
- `public/de_logo.svg` – logó

## Biztonság
- `.env` fájl **gitignore-ban** van.
- API kulcsot **soha** ne committold, csak Vercel env-ben add meg.

Sok sikert a deployhoz! Ha kérsz, átalakítom Tailwind/shadcn-ui irányba is.


## Opcionális webes fallback (ha a belső adat kevés)
Kapcsold be környezeti változóval:
- `ENABLE_WEB_SEARCH=true`
- `DOMAIN_WHITELIST=etk.unideb.hu,unideb.hu,felvi.hu`

Ha nincs jó helyi találat, a szerver kísérel **rövid szöveges kivonatot lekérni** a megadott domainekről, és azt adja át kontextusnak a modellnek. (Nincs külső kereső API; csak egyszerű, whitelistes `fetch`. Néhány oldal letilthatja.)

**Megjegyzés:** mindig a hivatalos forrás a mérvadó; a válaszban javasolt linkelt forrásokat ellenőrizni.
