# Fetch API Dersleri

JavaScript Fetch API'yi öğrenmek için oluşturulmuş eğitim projesi.  
GET, POST, PATCH ve DELETE işlemlerinin gerçek bir API üzerinde nasıl çalıştığını gösterir.

---

## Amaç

Bu proje; tarayıcının sunucuyla nasıl konuştuğunu, istek gönderip yanıt aldığını  
ve her HTTP metodunun ne işe yaradığını somut örneklerle anlamak için yapılmıştır.

---

## Canlı Demo

[dogusakyuzzzzz-design.github.io/claude-dersleri/](https://dogusakyuzzzzz-design.github.io/claude-dersleri/)

---

## Kullanılan Teknolojiler

| Teknoloji | Amaç |
|---|---|
| HTML | Sayfa yapısı ve formlar |
| CSS | Tasarım, dark mode, animasyonlar |
| JavaScript | Fetch API çağrıları, DOM işlemleri |
| Fetch API | Sunucuyla HTTP iletişimi |
| JSONPlaceholder | Ücretsiz sahte REST API (test verisi) |

---

## Öğrenilen API İşlemleri

### GET — Veri Çek
```js
const yanit = await fetch('https://jsonplaceholder.typicode.com/posts/5');
const veri = await yanit.json();
```
Sunucudan veri okur. Body göndermez, sadece URL yeterlidir.

### POST — Veri Gönder
```js
const yanit = await fetch('https://jsonplaceholder.typicode.com/posts', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ title: 'Başlık', body: 'İçerik', userId: 1 }),
});
```
Yeni kayıt oluşturur. Veriyi JSON olarak body'de gönderir.

### PATCH — Kısmen Güncelle
```js
const yanit = await fetch('https://jsonplaceholder.typicode.com/posts/5', {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ title: 'Yeni Başlık' }),
});
```
Kaydın yalnızca belirtilen alanlarını günceller. Diğer alanlar değişmez.

### DELETE — Kaydı Sil
```js
const yanit = await fetch('https://jsonplaceholder.typicode.com/posts/5', {
  method: 'DELETE',
});
```
Kaydı siler. Body göndermez, URL'deki ID yeterlidir.

---

## Dosya Yapısı

```
claude-dersleri/
├── index.html          # Ana sayfa — profil, beceriler, iletişim formu
├── hakkimda.html       # Hakkımda — zaman çizelgesi, ilgi alanları
├── kullanicilar.html   # GET, POST, PUT, PATCH, DELETE örnekleri — kullanıcı listesi, ekleme, güncelleme, silme
├── gonderi.html        # GET, POST, PATCH, DELETE örnekleri
│
├── script.js           # Dark mode, tema değiştirici, form doğrulama
├── nav.js              # Tüm sayfalara ortak navbar ekler
├── kullanicilar.js     # Kullanıcı listeleme (GET), ekleme (POST), tam/hızlı güncelleme (PUT/PATCH), silme (DELETE), form doğrulama, toast bildirimleri, arama ve sıralama (ada/e-postaya göre, API'ye tekrar istek atmadan)
├── gonderi.js          # Fetch API fonksiyonları (GET, POST, PATCH, DELETE)
│
└── style.css           # Tüm sayfalar için ortak stil dosyası
```

---

## Nasıl Açılır?

Bu proje saf HTML/CSS/JS'dir, kurulum veya build adımı gerekmez.

**Seçenek 1 — Doğrudan aç:**
```
gonderi.html dosyasını tarayıcıya sürükle ve bırak
```

**Seçenek 2 — WSL kullanıyorsan Windows tarayıcısında:**
```
file:///\\wsl.localhost\Ubuntu\home\dogus\claude-dersleri\gonderi.html
```

**Seçenek 3 — VS Code Live Server eklentisiyle:**
```
gonderi.html üzerine sağ tıkla → Open with Live Server
```

---

## JSONPlaceholder Hakkında

Bu proje [JSONPlaceholder](https://jsonplaceholder.typicode.com) kullanır.  
Ücretsiz, kayıt gerektirmeyen sahte bir REST API'dir.  
POST, PATCH, DELETE isteklerine gerçekmiş gibi yanıt verir — ancak veriler gerçekten değişmez.

---

## Not

> Bu proje **eğitim amaçlıdır.**  
> Claude Code ile JavaScript ve Fetch API öğrenme sürecinin bir parçası olarak geliştirilmiştir.
