// Vakit Takvimi bildirim sunucusu (Cloudflare Workers + D1).
// Telefon, bildirim saatlerinin listesini gönderir; konum hiç gönderilmez.
const APP = 'https://ilacmatik.github.io';
const APP_URL = APP + '/vakit-takvimi/';
const MAX_DEVICES = 40;
const LATE_MIN = 10; // bundan geç kalan bildirim atılmaz
const NAMES = ['İmsak', 'Güneş', 'Öğle', 'İkindi', 'Akşam', 'Yatsı'];
const TO = ['İmsaka', 'Güneşin doğmasına', 'Öğleye', 'İkindiye', 'Akşama', 'Yatsıya'];
const HOSTS = [/^fcm\.googleapis\.com$/, /(^|\.)push\.apple\.com$/, /(^|\.)push\.services\.mozilla\.com$/, /(^|\.)notify\.windows\.com$/];

const te = new TextEncoder();
const b64 = b => { let s = ''; for (const x of new Uint8Array(b)) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };

let keys = null;
async function setup(db) {
  if (keys) return keys;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS subs(endpoint TEXT PRIMARY KEY, p256dh TEXT NOT NULL, auth TEXT NOT NULL, place TEXT NOT NULL, jobs TEXT NOT NULL, until_min INTEGER NOT NULL, warned INTEGER NOT NULL DEFAULT 0, tested INTEGER NOT NULL DEFAULT 0)'),
  ]);
  const get = () => db.prepare("SELECT v FROM meta WHERE k='vapid'").first('v');
  let v = await get();
  if (!v) {
    const p = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    const o = { pub: b64(await crypto.subtle.exportKey('raw', p.publicKey)), jwk: await crypto.subtle.exportKey('jwk', p.privateKey) };
    await db.prepare("INSERT OR IGNORE INTO meta(k,v) VALUES('vapid',?)").bind(JSON.stringify(o)).run();
    v = await get();
  }
  const o = JSON.parse(v);
  keys = { pub: o.pub, priv: await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: o.jwk.x, y: o.jwk.y, d: o.jwk.d }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']) };
  return keys;
}

const tokens = new Map();
async function vapid(origin) {
  const c = tokens.get(origin);
  if (c && c.exp - Date.now() / 1000 > 3600) return c.h;
  const exp = Math.floor(Date.now() / 1000) + 12 * 3600;
  const body = b64(te.encode('{"typ":"JWT","alg":"ES256"}')) + '.' + b64(te.encode(JSON.stringify({ aud: origin, exp, sub: APP_URL })));
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, keys.priv, te.encode(body));
  const h = `vapid t=${body}.${b64(sig)}, k=${keys.pub}`;
  tokens.set(origin, { exp, h });
  return h;
}

async function hkdf(salt, ikm, info, len) {
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, len * 8));
}
// RFC 8291, aes128gcm
async function encrypt(sub, text) {
  const ua = unb64(sub.p256dh), auth = unb64(sub.auth);
  const pair = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const as = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const secret = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, pair.privateKey, 256));
  const ikm = await hkdf(auth, secret, cat(te.encode('WebPush: info\0'), ua, as), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const k = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, k, cat(te.encode(text), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0, 65]), as, ct);
}
async function push(db, sub, msg, ttl = 900) {
  const send = async () => fetch(sub.endpoint, {
    method: 'POST', body: await encrypt(sub, JSON.stringify(msg)),
    headers: { Authorization: await vapid(new URL(sub.endpoint).origin), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: String(ttl), Urgency: 'high' },
  });
  let r;
  try { r = await send(); if (r.status >= 500) r = await send(); } catch { return 0; }
  if (r.status === 404 || r.status === 410) await db.prepare('DELETE FROM subs WHERE endpoint=?').bind(sub.endpoint).run();
  return r.status;
}

const clock = min => new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(min * 6e4);
function message(place, [min, k, pre, text]) {
  const at = text || clock(min + pre);
  return {
    title: pre ? `${TO[k]} ${pre} dakika var` : k === 1 ? 'Güneş doğdu' : `${NAMES[k]} vakti girdi`,
    body: `${place} ${at} (yaklaşık)`, tag: 'vakit-' + k,
  };
}

async function tick(env, when) {
  const db = env.DB, now = Math.floor(when / 6e4);
  await setup(db);
  const last = Number(await db.prepare("SELECT v FROM meta WHERE k='last'").first('v')) || now - 1;
  if (last >= now) return;
  // Önce işaretle: aynı bildirim iki kez gitmesin.
  await db.prepare("INSERT INTO meta(k,v) VALUES('last',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").bind(String(now)).run();
  const from = Math.max(last, now - LATE_MIN);
  const { results } = await db.prepare('SELECT * FROM subs').all();
  await Promise.all(results.map(async s => {
    const due = JSON.parse(s.jobs).filter(j => j[0] > from && j[0] <= now).slice(-2);
    for (const j of due) await push(db, s, message(s.place, j));
    if (!s.warned && s.until_min - now < 4320) {
      await db.prepare('UPDATE subs SET warned=1 WHERE endpoint=?').bind(s.endpoint).run();
      await push(db, s, { title: 'Takvimi bir kez açın', body: 'Bildirimlerin sürmesi için uygulamayı açmanız yeterli.', tag: 'yenile' }, 86400);
    }
    if (now - s.until_min > 43200) await db.prepare('DELETE FROM subs WHERE endpoint=?').bind(s.endpoint).run();
  }));
}

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': APP, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET, POST', 'Cache-Control': 'no-store', Vary: 'Origin' } });
function validSub(b) {
  try {
    const u = new URL(b.endpoint);
    return u.protocol === 'https:' && !u.port && HOSTS.some(h => h.test(u.hostname)) && b.endpoint.length < 1200 && unb64(b.p256dh).length === 65 && unb64(b.auth).length === 16;
  } catch { return false; }
}
const int = (n, a, z) => Number.isInteger(n) && n >= a && n <= z;

export default {
  async scheduled(ev, env) { await tick(env, ev.scheduledTime); },
  async fetch(req, env) {
    const db = env.DB, path = new URL(req.url).pathname;
    if (req.method === 'OPTIONS') return json({});
    const k = await setup(db);
    if (req.method === 'GET' && path === '/key') return json({ key: k.pub });
    if (req.method === 'GET' && path === '/') {
      const last = Number(await db.prepare("SELECT v FROM meta WHERE k='last'").first('v')) || 0;
      const ok = Date.now() / 6e4 - last < 5;
      return new Response(`<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Bildirim sunucusu</title><body style="font:22px/1.5 system-ui;padding:24px;max-width:30em"><h1 style="font-size:28px">Bildirim sunucusu hazır</h1><p>${ok ? 'Zamanlayıcı çalışıyor. Son çalışma: ' + clock(last) : 'Zamanlayıcı henüz çalışmadı. İlk kurulumda 15 dakika kadar sürebilir, sonra sayfayı yenileyin.'}</p>`, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
    }
    if (req.method !== 'POST') return json({ error: 'yok' }, 404);
    if (req.headers.get('Origin') !== APP) return json({ error: 'izin yok' }, 403);
    if (Number(req.headers.get('Content-Length') || 0) > 60000) return json({ error: 'büyük' }, 413);
    let b; try { const t = await req.text(); if (t.length > 60000) return json({ error: 'büyük' }, 413); b = JSON.parse(t); } catch { return json({ error: 'bozuk' }, 400); }
    if (!b || !validSub(b)) return json({ error: 'abonelik geçersiz' }, 400);
    const old = await db.prepare('SELECT * FROM subs WHERE endpoint=?').bind(b.endpoint).first();
    if (old && old.auth !== b.auth) return json({ error: 'izin yok' }, 403);
    if (path === '/sub') {
      const now = Math.floor(Date.now() / 6e4);
      if (typeof b.place !== 'string' || !b.place || b.place.length > 20 || !Array.isArray(b.jobs) || b.jobs.length > 1000 || !int(b.until, now - 1440, now + 129600)
        || !b.jobs.every(j => Array.isArray(j) && int(j[0], now - 2880, now + 129600) && int(j[1], 0, 5) && int(j[2], 0, 60) && (j[3] === undefined || /^\d\d:\d\d$/.test(j[3])))) return json({ error: 'liste geçersiz' }, 400);
      if (!old && await db.prepare('SELECT COUNT(*) c FROM subs').first('c') >= MAX_DEVICES) return json({ error: 'dolu' }, 429);
      await db.prepare('INSERT INTO subs(endpoint,p256dh,auth,place,jobs,until_min) VALUES(?,?,?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET p256dh=excluded.p256dh, place=excluded.place, jobs=excluded.jobs, until_min=excluded.until_min, warned=0')
        .bind(b.endpoint, b.p256dh, b.auth, b.place, JSON.stringify(b.jobs), b.until).run();
      return json({ ok: true });
    }
    if (path === '/del') { await db.prepare('DELETE FROM subs WHERE endpoint=?').bind(b.endpoint).run(); return json({ ok: true }); }
    if (path === '/test') {
      if (!old) return json({ error: 'kayıt yok' }, 404);
      const now = Date.now(); if (now - old.tested < 10000) return json({ error: 'bekleyin' }, 429);
      await db.prepare('UPDATE subs SET tested=? WHERE endpoint=?').bind(now, b.endpoint).run();
      const s = await push(db, old, { title: 'Deneme bildirimi', body: 'Bildirimler bu telefona geliyor.', tag: 'deneme' }, 60);
      return json({ ok: s >= 200 && s < 300, status: s }, s >= 200 && s < 300 ? 200 : 502);
    }
    return json({ error: 'yok' }, 404);
  },
};
