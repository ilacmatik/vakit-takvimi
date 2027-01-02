# Vakit Takvimi

Aile için namaz vakitleri ve hava durumu uygulaması (PWA).

- Vakitler [Adhan](https://github.com/batoulapps/adhan-js) kütüphanesiyle, Türkiye (Diyanet'e yakın) yöntemiyle cihazda hesaplanır. Resmî Diyanet takvimi değildir, birkaç dakika farklı olabilir.
- Hava durumu verisi: [Open-Meteo](https://open-meteo.com/) (CC BY 4.0).
- Konum ve ayarlar cihazda tutulur; hava durumu için koordinat Open-Meteo'ya gönderilir.
- Bildirim açılırsa sunucuya (`sunucu/worker.js`, Cloudflare Workers) yalnızca bildirim adresi, şehir adı ve bildirim saatleri gider. Koordinat gönderilmez.
- Bölümler: vakitler ve kerahat sayacı, imsakiye, dini günler (Diyanet 2027 takvimi), tesbih ve zikirmatik, kıble pusulası, kaza takibi. Zikir ve kaza kayıtları yalnızca cihazda tutulur.
- Kerahat: güneş doğduktan sonra 45, öğleden önce 10, akşamdan önce 45 dakika.
- Görünüm: Ankara gecesi fotoğrafı, gerçek evresinde ay.
- Bahçem: beş vakit beş adımda büyüyen gül ve lale. Her tam gün bahçeye bir çiçek (son 31 gün durur), her 7 tam günde yeni tür, her 33 zikirde bir ateş böceği, Esma Yağmuru'nda öğrenilen her 33 isimde bir kelebek. Arka plan vakte göre sabah, gündüz, akşam ve gece olur. Kayıt yalnızca cihazda.
- Bahçenin kuşu (`kus.js`): tam günlerle yumurtadan kızılgerdana büyür (3, 7, 14, 21 gün), sonra her 7 tam günde gül, tüy ya da lale tohumu getirir. Gün kaçırınca bekler, geri gitmez. Ötüşü telefonda üretilir, kapatılabilir.
- Bayrama Doğru: Ramazan boyunca camiye giden yol. Tutulan her oruç bir fener yakar, iftara ve imsaka geri sayar, tutulamayan gün istenirse oruç kazasına eklenir. Bahçem sayfasındaki düğmeden açılır. Ramazan tarihi `extras.js` içindeki `RAMAZAN` satırındadır, her yıl güncellenir.
- Çini: her zikir yedi desenden birinin bir parçasını boyar, bitenler çini duvarında toplanır. Desenler ilk kullanımda iner, sonra çevrimdışı açılır.
- Ebru: her zikirde suya boya düşer, parmakla kıvrılır; lale, papatya, yürek, battal, taraklı ve bülbül yuvası. Biten ebrular telefonda saklanır, resim olarak paylaşılır. Boyanın hareketi `ebru.js` içinde hesaplanır. 12 çeşit, 8 renk takımı ve Sürpriz; çiçeğin yeri, boyu ve sayısı her teknede değişir (`wDesen`). Biten ebrunun tarifi önce `vt.ebruBek`'e yazılır, resim sonra saklanır.
- Esma Yağmuru: 99 ismi okunuşu ve anlamıyla öğreten oyun, hızı ayarlanır.
- `iphone/vakit.js`: iPhone'daki ücretsiz Scriptable uygulaması için kilit ekranı ve ana ekran widget'ı, ayrı sesli yerel bildirimler.
