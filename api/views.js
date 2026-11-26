// Soma as visualizações de todos os vídeos da playlist "Clipes por Vipassa".
// A chave da YouTube Data API v3 fica só no servidor (variável YT_API_KEY na Vercel).
// Sem chave, devolve o último retrato salvo em data/clips.json.
const fs = require('fs');
const path = require('path');

const PLAYLIST_ID = process.env.YT_PLAYLIST_ID || 'PL4TYUJYQBAxc-S9ub1gQ3JBpYmvb_eDcs';
const API = 'https://www.googleapis.com/youtube/v3';

let memo = null; // cache em memória da instância (5 min)

function snapshot() {
  const file = path.join(process.cwd(), 'data', 'clips.json');
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  return { source: 'snapshot', total: data.total, videos: data.videos.length, updatedAt: data.snapshotAt };
}

async function getJson(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error('YouTube API ' + r.status);
  return r.json();
}

async function live(key) {
  const ids = [];
  let pageToken = '';
  do {
    const u = `${API}/playlistItems?part=contentDetails&maxResults=50&playlistId=${PLAYLIST_ID}&key=${key}` + (pageToken ? `&pageToken=${pageToken}` : '');
    const j = await getJson(u);
    j.items.forEach(it => ids.push(it.contentDetails.videoId));
    pageToken = j.nextPageToken || '';
  } while (pageToken && ids.length < 500);

  let total = 0, counted = 0;
  for (let i = 0; i < ids.length; i += 50) {
    const j = await getJson(`${API}/videos?part=statistics&id=${ids.slice(i, i + 50).join(',')}&key=${key}`);
    j.items.forEach(v => { total += Number(v.statistics.viewCount || 0); counted++; });
  }
  return { source: 'youtube', total, videos: counted, updatedAt: new Date().toISOString() };
}

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  // CDN da Vercel guarda a resposta por 5 min: o YouTube é consultado no máximo ~288x/dia.
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  const key = process.env.YT_API_KEY;
  try {
    if (!key) return res.status(200).send(JSON.stringify(snapshot()));
    if (memo && Date.now() - memo.t < 300000) return res.status(200).send(JSON.stringify(memo.data));
    const data = await live(key);
    memo = { t: Date.now(), data };
    return res.status(200).send(JSON.stringify(data));
  } catch (e) {
    const fallback = memo ? memo.data : snapshot();
    return res.status(200).send(JSON.stringify({ ...fallback, stale: true }));
  }
};
