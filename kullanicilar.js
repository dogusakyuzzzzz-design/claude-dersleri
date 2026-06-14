const API_URL = 'https://jsonplaceholder.typicode.com/users';

async function kullanicilariGetir() {
  const yukleniyorMesaj = document.getElementById('yukleniyorMesaj');
  const hataAlani = document.getElementById('hataAlani');
  const grid = document.getElementById('kullaniciGrid');

  try {
    // 1. İstek at — sunucudan yanıt gelene kadar bekle
    const yanit = await fetch(API_URL);

    // 2. Sunucu hata kodu döndürdüyse (404, 500 vb.) fırlat
    if (!yanit.ok) {
      throw new Error(`Sunucu hatası: ${yanit.status}`);
    }

    // 3. Ham metni JavaScript dizisine çevir
    const kullanicilar = await yanit.json();

    // 4. Yükleniyor mesajını gizle
    yukleniyorMesaj.style.display = 'none';

    // 5. Her kullanıcı için kart oluştur ve grid'e ekle
    kullanicilar.forEach((kullanici, index) => {
      const kart = kartOlustur(kullanici, index);
      grid.appendChild(kart);
    });

  } catch (hata) {
    // İnternet yoksa veya sunucu cevap vermezse burası çalışır
    yukleniyorMesaj.style.display = 'none';
    hataAlani.textContent = `❌ Veri çekilemedi: ${hata.message}`;
  }
}

function kartOlustur(kullanici, index) {
  const kart = document.createElement('div');
  kart.className = 'kullanici-kart';
  kart.style.animationDelay = `${index * 0.08}s`;

  // İsmin baş harflerini avatar olarak kullan
  const isimParcalari = kullanici.name.split(' ');
  const basHarfler = isimParcalari.map(p => p[0]).join('').slice(0, 2);

  kart.innerHTML = `
    <div class="kullanici-avatar">${basHarfler}</div>
    <div class="kullanici-bilgi">
      <h3>${kullanici.name}</h3>
      <p>📧 ${kullanici.email}</p>
      <p>🌐 ${kullanici.website}</p>
      <p>🏢 ${kullanici.company.name}</p>
    </div>
  `;

  return kart;
}

// Sayfa hazır olunca çalıştır
kullanicilariGetir();
