const express = require('express');
const path = require('path');
const Database = require('better-sqlite3');

const app = express();
const dataDir = path.join(__dirname, 'data');
const fs = require('fs');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
const db = new Database(path.join(dataDir, 'data.sqlite'));

db.exec(`
CREATE TABLE IF NOT EXISTS scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  score INTEGER NOT NULL,
  level INTEGER NOT NULL,
  pairs INTEGER DEFAULT 0,
  seed TEXT DEFAULT '',
  is_final INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_scores_created ON scores(created_at);
`);

app.use(express.json());


function normalizeSimple(str){
  return str.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/0/g,'o').replace(/1/g,'i').replace(/3/g,'e').replace(/4/g,'a').replace(/5/g,'s').replace(/7/g,'t')
    .replace(/8/g,'b').replace(/@/g,'a').replace(/\$/g,'s');
}
const BAD_WORDS = [
  'puta','puto','mierda','pendejo','idiota','imbecil','cabron','estupido','marica','chingad',
  'fuck','shit','bitch','asshole','dick','cunt','bastard','slut'
];
function filterName(raw){
  if(!raw) return 'Anon';
  let name = String(raw).trim().replace(/\s+/g,' ').slice(0,24).replace(/[^\p{L}\p{N}\s_\-\.]/gu,'');
  if(name.length < 3) return 'Anon';
  const norm = normalizeSimple(name);
  for(const w of BAD_WORDS){ if(new RegExp(`\\b${w}\\b`, 'i').test(norm)) return 'Anon'; }
  return name;
}


// Sirve el frontend si se ejecuta sin Nginx (útil en desarrollo)
app.use(express.static(path.join(__dirname, 'public')));

// Guardar score
app.post('/api/score', (req, res) => {
  const { name='Anon', score=0, level=1, pairs=0, final=false, seed='' } = req.body||{};
  const cleanName = filterName(name);
  const stmt = db.prepare(`INSERT INTO scores (name,score,level,pairs,seed,is_final) VALUES (?,?,?,?,?,?)`);
  stmt.run(cleanName, Number(score)|0, Number(level)|0, Number(pairs)|0, String(seed||''), final?1:0);
  return res.json({ ok:true });
});

// Top N del día
app.get('/api/leaderboard', (req, res) => {
  const limit = Math.min(100, Number(req.query.limit)||10);
  const rows = db.prepare(`
    SELECT name, MAX(score) AS score, MAX(level) AS max_level
    FROM scores
    WHERE DATE(created_at)=DATE('now','localtime') AND is_final IN (0,1)
    GROUP BY name
    ORDER BY score DESC
    LIMIT ?
  `).all(limit);
  res.json({ rows });
});

app.get('/api/health', (_req,res)=>res.json({ ok:true }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('API escuchando en http://0.0.0.0:'+PORT));
