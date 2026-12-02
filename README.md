# Öğrenci Kayıt Sistemi

Nesne Programlama vize projesi. Web arayüzünden öğrencileri ekleyebilir,
listeleyebilir, düzenleyebilir ve silebilirsiniz. Kayıtlar MongoDB'de saklanır.
Her öğrenci numarası yalnızca bir kez kullanılabilir.

## Çalıştırma

1. [Node.js](https://nodejs.org/en/download) ve [MongoDB Community Server](https://www.mongodb.com/try/download/community) kurun. Windows'ta MongoDB hizmetini başlatın.
2. `package.json` dosyasının olduğu klasörü VS Code'da açın ve **Terminal → New Terminal** seçin.
3. Aşağıdaki komutları çalıştırın.

   ```sh
   npm ci
   npm start
   ```

4. Tarayıcıda [http://localhost:3000](http://localhost:3000) adresini açın.

Varsayılan bağlantı `mongodb://127.0.0.1:27017` adresindeki yerel MongoDB'dir.
Başka bir sunucu kullanacaksanız `.env.example` dosyasını `.env` olarak kopyalayıp
`MONGO_URI` değerini düzenleyin. Uygulama `okul` veritabanını ve `ogrenciler`
koleksiyonunu ilk başlatmada oluşturur.

## Uygulama yapısı

Tarayıcıdaki form, Express API'sine JSON gönderir. Express önce alanları
doğrular, ardından MongoDB sürücüsüyle kayıt üzerinde işlem yapar.

| Metot | Adres | MongoDB işlemi |
| --- | --- | --- |
| GET | `/api/ogrenciler` | `find` ile listele |
| POST | `/api/ogrenciler` | `insertOne` ile ekle |
| PUT | `/api/ogrenciler/:id` | `updateOne` ile güncelle |
| DELETE | `/api/ogrenciler/:id` | `deleteOne` ile sil |

## Sınıfta gösterim

1. Ali Yılmaz, 2026001, Bilgisayar Programcılığı bilgileriyle örnek kayıt ekleyin.
2. Sayfayı yenileyip kaydın listede kaldığını gösterin.
3. **Düzenle** ile bölümü değiştirin ve **Güncelle** butonuna basın.
4. **Sil** butonuna basın ve onay verin.

## Kaynaklar

- [Node.js Learn](https://nodejs.org/learn)
- [W3Schools Node.js MongoDB](https://www.w3schools.com/nodejs/nodejs_mongodb.asp)
- [MongoDB Node.js sürücüsü](https://www.mongodb.com/docs/drivers/node/current/)
