# Vakit Takvimi

Aile için namaz vakitleri ve hava durumu uygulaması (PWA).

- Vakitler [Adhan](https://github.com/batoulapps/adhan-js) kütüphanesiyle, Türkiye (Diyanet'e yakın) yöntemiyle cihazda hesaplanır. Resmî Diyanet takvimi değildir, birkaç dakika farklı olabilir.
- Hava durumu verisi: [Open-Meteo](https://open-meteo.com/) (CC BY 4.0).
- Konum ve ayarlar cihazda tutulur; hava durumu için koordinat Open-Meteo'ya gönderilir.
- Bildirim açılırsa sunucuya (`sunucu/worker.js`, Cloudflare Workers) yalnızca bildirim adresi, şehir adı ve bildirim saatleri gider. Koordinat gönderilmez.
