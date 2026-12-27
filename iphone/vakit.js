// Vakit Takvimi: iPhone ana ekran ve kilit ekranı sayacı, ayrı sesli vakit bildirimleri.
// Scriptable uygulamasında çalışır. Vakitler telefonda hesaplanır, yaklaşıktır.
const YER = {"ad":"Bursa","lat":40.19,"lon":29.1};
const ADRES = "https://ilacmatik.github.io/vakit-takvimi/";
const AD = ["İmsak", "Güneş", "Öğle", "İkindi", "Akşam", "Yatsı"];
const SESLER = [["Tık (popup)", "popup"], ["Onay (accept)", "accept"], ["Olay (event)", "event"], ["Tamam (complete)", "complete"], ["Piyano (piano_success)", "piano_success"], ["Uyarı (alert)", "alert"]];

const DAY = 86400000, ZONE = 3 * 3600000, r = Math.PI / 180, sin = a => Math.sin(a * r), cos = a => Math.cos(a * r);
const half = a => a - 360 * Math.round(a / 360);
const sunAt = ms => {
  const n = ms / DAY + 2440587.5 - 2451545, T = n / 36525, g = 357.52911 + 35999.05029 * T, node = 125.04 - 1934.136 * T;
  const C = (1.914602 - 0.004817 * T) * sin(g) + (0.019993 - 0.000101 * T) * sin(2 * g) + 0.000289 * sin(3 * g);
  const l = 280.4664567 + 36000.76983 * T + C - 0.00569 - 0.00478 * sin(node), e = 23.439291 - 0.013004 * T + 0.00256 * cos(node);
  return { dec: Math.asin(sin(e) * sin(l)) / r, angle: half(280.46061837 + 360.98564736629 * n - 0.00438 * sin(node) + YER.lon - Math.atan2(cos(e) * sin(l), cos(l)) / r) };
};
const when = (day, h, side) => {
  let t = day * DAY - ZONE + DAY / 2 + side * 6 * 3600000;
  for (let i = 0; i < 6; i++) {
    const s = sunAt(t), want = h === null ? 0 : side * Math.acos(Math.max(-1, Math.min(1, (sin(h) - sin(YER.lat) * sin(s.dec)) / (cos(YER.lat) * cos(s.dec))))) / r;
    t += half(want - s.angle) / 360.98564736629 * DAY;
  }
  return t;
};
const timesOf = day => {
  const dec = sunAt(day * DAY).dec, shadow = Math.atan(1 / (1 + Math.tan(Math.abs(YER.lat - dec) * r))) / r;
  return [[when(day, -18, -1), 0], [when(day, -0.8333, -1), -7], [when(day, null, 0), 5], [when(day, shadow, 1), 4], [when(day, -0.8333, 1), 7], [when(day, -17, 1), 0]]
    .map(([t, add]) => Math.round(t / 60000) * 60000 + add * 60000);
};
const dayOf = ms => Math.floor((ms + ZONE) / DAY);
const two = n => String(n).padStart(2, "0"), clock = ms => { const d = new Date(ms + ZONE); return two(d.getUTCHours()) + ":" + two(d.getUTCMinutes()); };
function durum(now) {
  const day = dayOf(now), today = timesOf(day), i = today.findIndex(t => t > now), yarin = timesOf(day + 1);
  return i < 0 ? { liste: yarin, i: 0, next: yarin[0], yarin: true } : { liste: today, i, next: today[i], yarin: false };
}
function kerahat(now) {
  const M = 60000, day = dayOf(now), w = [day, day + 1].flatMap(d => { const x = timesOf(d); return [[x[1], x[1] + 45 * M], [x[2] - 10 * M, x[2]], [x[4] - 45 * M, x[4]]]; });
  const on = w.find(([a, b]) => now >= a && now < b);
  return on ? { icinde: true, at: on[1] } : { icinde: false, at: w.find(([a]) => a > now)[0] };
}

// ---- Fotoğraf: bir kez indirilir, sonra telefondan okunur.
const foto = async (aile, indir) => {
  if (!YER.foto) return null;
  try {
    const f = FileManager.local(), yol = f.joinPath(f.documentsDirectory(), "vakit-ankara-" + aile + ".jpg");
    if (indir || !f.fileExists(yol)) { const q = new Request(ADRES + "iphone/" + aile + ".jpg"); q.timeoutInterval = 8; f.writeImage(yol, await q.loadImage()); }
    return f.readImage(yol);
  } catch (e) { return null; }
};

// ---- Bildirimler: her birinin kimliği sabittir, yeniden kurmak kopya üretmez.
const AYAR = "vakit-takvimi-ayar", ON = "vakit-";
const ILK = { acik: false, ses: "popup", uses: "accept", gunes: true, once: 0 };
const ayarOku = () => { try { return { ...ILK, ...JSON.parse(Keychain.get(AYAR)) }; } catch (e) { return { ...ILK }; } };
const ayarYaz = a => Keychain.set(AYAR, JSON.stringify(a));
// iPhone en çok 64 bekleyen bildirim tutar: gün sayısı buna göre ayarlanır.
const gunSay = a => Math.min(11, Math.floor(62 / (5 + (a.gunes ? 1 : 0) + (a.once ? 5 : 0))));
async function sil() {
  const ids = (await Notification.allPending()).map(n => n.identifier).filter(x => String(x || "").startsWith(ON));
  if (ids.length) await Notification.removePending(ids);
}
async function kur(a) {
  const M = 60000, now = Date.now(), day = dayOf(now), N = gunSay(a), hepsi = [];
  const ekle = (id, t, title, body, ses, url) => { if (t > now + 5000) hepsi.push([ON + id, t, title, body, ses, url || ADRES]); };
  for (let d = day; d < day + N; d++) timesOf(d).forEach((t, k) => {
    if (k === 1) { if (a.gunes) ekle(d + "-g", t - 30 * M, "Güneşe 30 dakika kaldı", "Sabah namazı vaktinin bitişi " + clock(t) + " (yaklaşık)", a.uses); return; }
    ekle(d + "-" + k, t, AD[k] + " vakti girdi", YER.ad + " " + clock(t) + " (yaklaşık)", a.ses);
    if (a.once) ekle(d + "-o" + k, t - a.once * M, AD[k] + " vaktine " + a.once + " dakika", YER.ad + " " + clock(t) + " (yaklaşık)", a.uses);
  });
  ekle("yenile", (day + N - 1) * DAY - ZONE + 12 * 3600000, "Vakit bildirimleri bitiyor", "Scriptable'da Vakit'i bir kez açın, " + N + " gün daha kurulur.", a.uses, "scriptable:///run/" + encodeURIComponent(Script.name()));
  for (const [id, t, title, body, ses, url] of hepsi) {
    const n = new Notification();
    n.identifier = id; n.threadIdentifier = "vakit"; n.title = title; n.body = body; n.sound = ses; n.openURL = url;
    n.setTriggerDate(new Date(t)); await n.schedule();
  }
  a.acik = true; a.son = now; ayarYaz(a); return N;
}
const tamam = async (baslik, yazi) => { const o = new Alert(); o.title = baslik; o.message = yazi; o.addAction("Tamam"); await o.present(); };
const sesAdi = k => (SESLER.find(x => x[1] === k) || SESLER[0])[0];
async function sesSec(baslik) {
  let secim = null;
  while (true) {
    const q = new Alert(); q.title = baslik; q.message = secim ? "Birazdan deneme bildirimi gelecek. Beğendiyseniz “Bunu kullan”a dokunun." : "Bir sese dokunun, deneme bildirimi gelsin. Telefon sessizde olmasın.";
    SESLER.forEach(([n]) => q.addAction(n)); if (secim) q.addAction("Bunu kullan"); q.addCancelAction("Vazgeç");
    const i = await q.presentSheet(); if (i < 0) return null; if (i === SESLER.length) return secim;
    secim = SESLER[i][1]; const d = new Notification(); d.title = "Deneme"; d.body = SESLER[i][0]; d.sound = secim; d.setTriggerDate(new Date(Date.now() + 2000)); await d.schedule();
  }
}
async function uyarilar(a) {
  while (true) {
    const q = new Alert(); q.title = "Uyarılar"; q.message = "Değiştirmek için satıra dokunun. Bitince “Kaydet”e basın.";
    q.addAction("Güneşe 30 dakika kala: " + (a.gunes ? "Açık" : "Kapalı")); q.addAction("Vakitten önce: " + (a.once ? a.once + " dakika" : "Kapalı")); q.addAction("Uyarı sesi: " + sesAdi(a.uses)); q.addAction("Kaydet"); q.addCancelAction("Vazgeç");
    const i = await q.presentSheet(); if (i < 0) return false; if (i === 3) return true;
    if (i === 0) a.gunes = !a.gunes; else if (i === 1) a.once = { 0: 10, 10: 15, 15: 30, 30: 0 }[a.once]; else a.uses = (await sesSec("Uyarı sesi")) || a.uses;
  }
}

// ---- Widget
const BEYAZ = new Color("#FFFFFF"), SOLUK = new Color(YER.sade ? "#D0D3DA" : "#C9D8EE"), ALTIN = new Color(YER.sade ? "#E3B04A" : "#FFDC94");
function yaz(s, metin, font, renk) { const x = s.addText(metin); x.font = font; if (renk) x.textColor = renk; x.lineLimit = 1; x.minimumScaleFactor = 0.6; return x; }
function sayac(s, t, font, renk) { const x = s.addDate(new Date(t)); x.applyTimerStyle(); x.font = font; if (renk) x.textColor = renk; x.lineLimit = 1; x.minimumScaleFactor = 0.6; return x; }
const tarih = (t, ops, dil) => new Intl.DateTimeFormat(dil || "tr-TR", { timeZone: "Europe/Istanbul", ...ops }).format(new Date(t));
function hicri(t) {
  const H = ["Muharrem", "Safer", "Rebiülevvel", "Rebiülahir", "Cemaziyelevvel", "Cemaziyelahir", "Recep", "Şaban", "Ramazan", "Şevval", "Zilkade", "Zilhicce"];
  const [m, d, y] = tarih(t, { day: "numeric", month: "numeric", year: "numeric" }, "en-US-u-ca-islamic-umalqura").match(/\d+/g).map(Number);
  return d + " " + H[m - 1] + " " + y;
}
async function yap(aile) {
  const now = Date.now(), s = durum(now), k = kerahat(now), w = new ListWidget(), ad = AD[s.i], baslik = s.yarin ? "Yarın imsak" : ad;
  w.url = ADRES; w.refreshAfterDate = new Date(Math.min(s.next, k.at) + 20000);
  if (aile === "accessoryInline") { yaz(w, ad + " " + clock(s.next), Font.body()); return w; }
  if (aile === "accessoryCircular") {
    w.addAccessoryWidgetBackground = true;
    yaz(w, ad, Font.semiboldSystemFont(11)).centerAlignText(); yaz(w, clock(s.next), Font.boldSystemFont(15)).centerAlignText(); sayac(w, s.next, Font.systemFont(10)).centerAlignText(); return w;
  }
  if (aile === "accessoryRectangular") {
    yaz(w, ad + " " + clock(s.next), Font.semiboldSystemFont(14)); sayac(w, s.next, Font.boldMonospacedSystemFont(22));
    yaz(w, (k.icinde ? "Kerahat bitişi " : "Kerahat ") + clock(k.at), Font.systemFont(12)); return w;
  }
  const g = new LinearGradient(); g.colors = YER.foto ? [new Color("#04101F"), new Color("#1B2130")] : YER.sade ? [new Color("#000000"), new Color("#000000")] : [new Color("#1C4D90"), new Color("#0B2650")]; g.locations = [0, 1]; w.backgroundGradient = g;
  const f = await foto(aile, false); if (f) w.backgroundImage = f;
  w.setPadding(14, 16, 13, 16);
  const kr = st => yaz(st, k.icinde ? "Kerahat, bitiş " + clock(k.at) : "Kerahat " + clock(k.at), Font.semiboldSystemFont(12), k.icinde ? ALTIN : SOLUK);
  const sol = st => {
    yaz(st, baslik, Font.semiboldSystemFont(15), ALTIN); yaz(st, clock(s.next), Font.boldSystemFont(34), BEYAZ);
    sayac(st, s.next, Font.semiboldMonospacedSystemFont(17), BEYAZ); st.addSpacer(); kr(st);
  };
  if (aile === "small") { sol(w); return w; }
  if (aile === "large") {
    const ust = w.addStack(), a = ust.addStack(); a.layoutVertically(); yaz(a, baslik, Font.semiboldSystemFont(16), ALTIN); yaz(a, clock(s.next), Font.boldSystemFont(36), BEYAZ);
    ust.addSpacer(); const b = ust.addStack(); b.layoutVertically(); b.size = new Size(150, 0);
    yaz(b, tarih(now, { day: "numeric", month: "long", weekday: "long" }), Font.mediumSystemFont(13), BEYAZ); yaz(b, hicri(now), Font.mediumSystemFont(13), SOLUK); b.addSpacer(3); sayac(b, s.next, Font.semiboldMonospacedSystemFont(19), BEYAZ);
    w.addSpacer(12);
    [[0, 1, 2], [3, 4, 5]].forEach((sira, n) => {
      if (n) w.addSpacer(8); const q = w.addStack();
      sira.forEach((i, j) => {
        if (j) q.addSpacer(8); const c = q.addStack(), renk = i === s.i ? ALTIN : BEYAZ; c.layoutVertically(); c.size = new Size(0, 54); c.cornerRadius = 13; c.backgroundColor = new Color(YER.sade && !YER.foto ? "#1C1C1E" : "#0A1220", YER.foto ? 0.72 : YER.sade ? 1 : 0.45); c.centerAlignContent();
        for (const [m, fo] of [[AD[i], Font.mediumSystemFont(13)], [clock(s.liste[i]), Font.boldSystemFont(19)]]) { const z = c.addStack(); z.addSpacer(); yaz(z, m, fo, renk); z.addSpacer(); }
      });
    });
    w.addSpacer(); const alt = w.addStack(); alt.addSpacer(); kr(alt); return w;
  }
  const row = w.addStack(), a = row.addStack(); a.layoutVertically(); a.size = new Size(128, 0); sol(a); row.addSpacer();
  const b = row.addStack(); b.layoutVertically();
  s.liste.forEach((t, i) => { const c = i === s.i ? ALTIN : BEYAZ, f = i === s.i ? Font.boldSystemFont(14) : Font.mediumSystemFont(14), q = b.addStack(); q.size = new Size(106, 22); q.centerAlignContent(); yaz(q, AD[i], f, c); q.addSpacer(); yaz(q, clock(t), f, c); });
  return w;
}

if (config.runsInWidget) {
  Script.setWidget(await yap(config.widgetFamily));
  // Widget her yenilendiğinde bildirimler de ileriye taşınır.
  try { const a = ayarOku(); if (a.acik && Date.now() - (a.son || 0) > DAY) await kur(a); } catch (e) {}
} else {
  const a = ayarOku(); let N = gunSay(a);
  for (const x of ["small", "medium", "large"]) await foto(x, true);
  if (a.acik) { await sil(); N = await kur(a); }
  const m = new Alert(); m.title = "Vakit Takvimi (" + YER.ad + ")";
  m.message = a.acik ? "Vakit bildirimleri açık ve " + N + " gün ileriye kuruldu." : "Widget hazır. İsterseniz kendi sesi olan vakit bildirimlerini de açın.";
  const is = a.acik ? ["ses", "uyari", "bak", "kapat"] : ["ses", "bak"];
  is.forEach(x => x === "kapat" ? m.addDestructiveAction("Bildirimleri kapat") : m.addAction({ ses: a.acik ? "Vakit sesini değiştir" : "Bildirimleri aç ve ses seç", uyari: "Uyarıları ayarla", bak: "Widget'ı göster" }[x])); m.addCancelAction("Tamam");
  const c = is[await m.presentSheet()];
  if (c === "ses") {
    const ilk = !a.acik, yeni = await sesSec("Vakit sesi");
    if (yeni) {
      a.ses = yeni; if (ilk && a.uses === yeni) a.uses = yeni === "accept" ? "complete" : "accept";
      await sil(); N = await kur(a);
      await tamam("Bildirimler kuruldu", N + " günlük bildirim hazır." + (a.gunes ? " Güneşe 30 dakika kala da ayrı bir sesle uyarır." : "") + " Uyarıları değiştirmek için Vakit'i yeniden çalıştırın. Vakit Takvimi uygulamasındaki bildirimleri kapatın, yoksa çift gelir.");
    }
  } else if (c === "uyari") { if (await uyarilar(a)) { await sil(); N = await kur(a); await tamam("Kaydedildi", N + " günlük bildirim kuruldu."); } }
  else if (c === "bak") await (await yap("large")).presentLarge();
  else if (c === "kapat") { await sil(); a.acik = false; ayarYaz(a); }
}
Script.complete();
