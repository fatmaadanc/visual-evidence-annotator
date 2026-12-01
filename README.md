# Görsel Kanıt İşaretleyici

Kalite uzmanının bir ürün görselindeki kanıt bölgelerini elle tanımlaması için bağımsız bir frontend aracı. **Kalite Çelişkisi Dedektörü'nün prototipi değildir;** yapay zekâ veya backend içermez. Ürün tasarımı ve frontend geliştirme becerisini göstermek için hazırlanmıştır.

![Pembe temada çalışan uygulama; sentetik görsel üzerinde örnek bölge](ekran-goruntusu.jpg)

## Başlatma

Node.js 20 veya üzeri gerekir. Paket kurulumu yoktur.

```bash
node server.js
```

Ardından `http://127.0.0.1:4173` adresini açın. Testler için:

```bash
node --test
```

## Kullanıcı akışı

1. Açılışta **sentetik demo görseli** yüklenir. İsterseniz **Görsel aç** ile kendi PNG/JPEG dosyanızı seçin. `demo.svg` şematik ve sentetiktir; gerçek ürün fotoğrafı değildir.
2. Görsel üzerinde sürükleyerek dikdörtgen çizin veya X, Y, genişlik ve yükseklik alanlarını elle doldurun.
3. **parça**, **etiket** veya **diğer** türünü seçin; kısa bir not ekleyip **Bölge ekle** düğmesine basın.
4. Listedeki bölgeye tıklayarak hem görselde hem listede seçili hale getirin. Formdan tür, not ve koordinatları düzenleyin; **Değişiklikleri kaydet** ile güncelleyin. Satırdaki **×** düğmesi bölgeyi siler.
5. **JSON indir** ile kaydedin. Daha sonra aynı görsel açıkken **JSON içe aktar** ile geri yükleyin. Yeni görsel seçmek mevcut bölge listesini temizler.
6. Üstteki **Pembe tema** seçeneği görsel temayı değiştirir; tercih tarayıcının yerel depolamasında tutulur.

## Teknik yaklaşım

- Saf HTML, CSS ve JavaScript kullanılır. `server.js` yalnızca statik dosyaları yerel adres üzerinden sunar. Görseller tarayıcıda işlenir ve sunucuya yüklenmez.
- Sürükleme noktaları, ekranda görünen görselin `getBoundingClientRect()` ölçüsünden orijinal görsel pikseline dönüştürülür. Bölge verisi `[x, y, genişlik, yükseklik]` biçiminde tamsayı olarak saklanır. Kutular orijinal boyuta göre yüzde konumlandırıldığı için ekran ölçeği değişse de doğru yerde kalır.
- Koordinat formu ve JSON içe aktarma aynı sınır doğrulamasını kullanır. Negatif, kesirli, sıfır boyutlu ve görsel sınırını aşan bölgeler reddedilir. JSON içe aktarımı görsel adı ve boyutlarının eşleşmesini ister.
- Yeni yerel görsel açılırken önceki `object URL` temizlenir. JSON indirme için oluşturulan geçici URL de temizlenir.

Örnek veri:

```json
{
  "image_name": "sentetik-demo.svg",
  "image_width": 960,
  "image_height": 540,
  "annotations": [
    {
      "id": "region-1",
      "type": "parça",
      "region": [245, 205, 45, 45],
      "note": "Vida konumu"
    }
  ]
}
```

## Test ve doğrulama

`node --test` üç testi çalıştırır: farklı ekranda gösterim boyutlarında aynı piksel bölgesinin korunması, JSON dönüşünde bölge ve notların korunması, geçersiz koordinatların reddi. Ayrıca tarayıcıda masaüstü ve 390 px dar ekran düzeni, bölge ekleme, JSON indirme ve aynı dosyayı içe alma akışı kontrol edilmiştir. `ekran-goruntusu.jpg` çalışan uygulamanın pembe tema ve örnek bölge içeren ekran görüntüsüdür.

## Sınırlamalar

- JSON yalnızca işaretlemeleri içerir; görseli içermez. İçe aktarmadan önce aynı adlı ve aynı boyuttaki görseli açmak gerekir.
- Otomatik kaydetme veya hesap yoktur. Sayfa kapatılmadan önce JSON indirilmelidir.
- Serbest biçimli çokgen, yakınlaştırma aracı ve otomatik nesne algılama yoktur.
- Bu proje için gerçek kullanıcı testi veya ölçülmüş kullanılabilirlik sonucu iddia edilmez.
