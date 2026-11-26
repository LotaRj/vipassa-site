# VIPASSA — site portfólio

Site estático + uma função serverless na Vercel.

- `index.html` — o site inteiro (estilos e scripts inline).
- `media/` — intro do logo (`intro-*.webm` com transparência, `intro-*.mp4` fallback), logo e ícones.
- `data/clips.json` — retrato da playlist "Clipes por Vipassa" (títulos, canais, datas, views). Alimenta o acervo e serve de fallback do contador.
- `api/views.js` — soma as views de todos os vídeos da playlist pela YouTube Data API v3 (cache de 5 min).

## Contador de views ao vivo
Na Vercel, em Settings → Environment Variables, criar `YT_API_KEY` (tipo Sensitive) com uma chave da YouTube Data API v3.
Na chave do Google Cloud, restringir por API (só YouTube Data API v3). Sem a chave, o site mostra o número do `data/clips.json`.

## Contato
Trocar `CONTACT_URL` no início do `<script>` do `index.html` pelo link `https://wa.me/55...` quando tiver o WhatsApp.
