# Vakit Takvimi

Aile için namaz vakitleri ve hava durumu uygulaması (PWA).

- Vakitler [Adhan](https://github.com/batoulapps/adhan-js) kütüphanesiyle, Türkiye (Diyanet'e yakın) yöntemiyle cihazda hesaplanır. Resmî Diyanet takvimi değildir, birkaç dakika farklı olabilir.
- Hava durumu verisi: [Open-Meteo](https://open-meteo.com/) (CC BY 4.0).
- Konum ve ayarlar cihazda tutulur; hava durumu için koordinat Open-Meteo'ya gönderilir.
- Bildirim açılırsa sunucuya (`sunucu/worker.js`, Cloudflare Workers) yalnızca bildirim adresi, şehir adı ve bildirim saatleri gider. Koordinat gönderilmez.
- Bölümler: vakitler ve kerahat sayacı, imsakiye, dini günler (Diyanet 2027 takvimi), tesbih ve zikirmatik, kıble pusulası, kaza takibi. Zikir ve kaza kayıtları yalnızca cihazda tutulur.
- Kerahat: güneş doğduktan sonra 45, öğleden önce 10, akşamdan önce 45 dakika.
- Görünüm: Ankara gecesi fotoğrafı, gerçek evresinde ay.
- Bahçem: beş vakit beş adımda büyüyen gül. Her tam gün bahçeye bir gül, her 7 tam günde yeni renk, her 33 zikirde bir ateş böceği. Kayıt yalnızca cihazda.
- `iphone/vakit.js`: iPhone'daki ücretsiz Scriptable uygulaması için kilit ekranı ve ana ekran widget'ı, ayrı sesli yerel bildirimler.
