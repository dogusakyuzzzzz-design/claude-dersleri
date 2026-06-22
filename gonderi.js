const POST_URL = 'https://jsonplaceholder.typicode.com/posts';

async function gonderiGetir() {
  const sonucKutusu = document.getElementById('getSonucKutusu');
  const buton = document.getElementById('getirButon');
  const id = Number(document.getElementById('gonderiId').value);

  if (!id || id < 1 || id > 100) {
    sonucKutusu.innerHTML = '<span style="color:#ef4444">❌ 1 ile 100 arasında bir ID gir.</span>';
    return;
  }

  buton.disabled = true;
  buton.textContent = 'Getiriliyor...';
  sonucKutusu.innerHTML = '<span class="sonuc-bos">⏳ Yanıt bekleniyor...</span>';

  try {
    // GET — en sade Fetch çağrısı: sadece URL yeterli
    const yanit = await fetch(`${POST_URL}/${id}`);

    if (!yanit.ok) {
      throw new Error(`Sunucu hatası: ${yanit.status}`);
    }

    const veri = await yanit.json();

    sonucKutusu.innerHTML = `
      <div class="sonuc-basarili">
        <p class="sonuc-etiket">✅ Gönderi getirildi! (id: ${id})</p>
        <pre>${JSON.stringify(veri, null, 2)}</pre>
      </div>
    `;

  } catch (hata) {
    sonucKutusu.innerHTML = `<span style="color:#ef4444">❌ Hata: ${hata.message}</span>`;
  } finally {
    buton.disabled = false;
    buton.textContent = 'Getir (GET)';
  }
}
const DEPOLAMA_ANAHTARI = 'sonGonderi';

async function gonderiGuncelle() {
  const sonucKutusu = document.getElementById('guncelSonucKutusu');
  const buton = document.getElementById('guncelleButon');

  // Kullanıcının girdiği değerleri al
  const id = Number(document.getElementById('guncId').value);
  const yeniBaslik = document.getElementById('guncBaslik').value.trim();
  const yeniIcerik = document.getElementById('guncIcerik').value.trim();

  // ID doğrulama
  if (!id || id < 1 || id > 100) {
    sonucKutusu.innerHTML = '<span style="color:#ef4444">❌ Lütfen 1 ile 100 arasında bir ID gir.</span>';
    return;
  }

  // En az bir alan dolu olmalı
  if (!yeniBaslik && !yeniIcerik) {
    sonucKutusu.innerHTML = '<span style="color:#ef4444">❌ Başlık veya içerikten en az birini doldur.</span>';
    return;
  }

  // Butonu devre dışı bırak — çift tıklamayı önle
  buton.disabled = true;
  buton.textContent = 'Güncelleniyor...';
  sonucKutusu.innerHTML = '<span class="sonuc-bos">⏳ Yanıt bekleniyor...</span>';

  // Sadece doldurulan alanları gönder — PATCH'in özü bu
  const gonderilecekVeri = {};
  if (yeniBaslik) gonderilecekVeri.title = yeniBaslik;
  if (yeniIcerik) gonderilecekVeri.body = yeniIcerik;

  try {
    const yanit = await fetch(`https://jsonplaceholder.typicode.com/posts/${id}`, {
      method: 'PATCH',                        // PUT değil PATCH — sadece belirtilen alanlar değişir
      headers: {
        'Content-Type': 'application/json',   // "JSON gönderiyorum" de
      },
      body: JSON.stringify(gonderilecekVeri), // JS objesini JSON metnine çevir
    });

    if (!yanit.ok) {
      throw new Error(`Sunucu hatası: ${yanit.status}`);
    }

    const veri = await yanit.json();

    sonucKutusu.innerHTML = `
      <div class="sonuc-basarili">
        <p class="sonuc-etiket">✅ Gönderi başarıyla güncellendi.</p>
        <pre>${JSON.stringify(veri, null, 2)}</pre>
      </div>
    `;

  } catch (hata) {
    sonucKutusu.innerHTML = `<span style="color:#ef4444">❌ Hata: ${hata.message}</span>`;
  } finally {
    // İstek bitse de bitmese de butonu geri aç
    buton.disabled = false;
    buton.textContent = 'Güncelle (PATCH)';
  }
}

async function gonderiSil() {
  const sonucKutusu = document.getElementById('silSonucKutusu');
  const buton = document.getElementById('silButon');

  // Kullanıcının girdiği ID'yi al ve sayıya çevir
  const id = Number(document.getElementById('silId').value);

  // ID geçerli mi kontrol et
  if (!id || id < 1 || id > 100) {
    sonucKutusu.innerHTML = '<span style="color:#ef4444">❌ Lütfen 1 ile 100 arasında bir ID gir.</span>';
    return;
  }

  // Butonu devre dışı bırak — çift tıklamayı önle
  buton.disabled = true;
  buton.textContent = 'Siliniyor...';
  sonucKutusu.innerHTML = '<span class="sonuc-bos">⏳ Yanıt bekleniyor...</span>';

  try {
    // DELETE isteği — sadece URL'deki id yeterli, body göndermiyoruz
    const yanit = await fetch(`https://jsonplaceholder.typicode.com/posts/${id}`, {
      method: 'DELETE',
    });

    if (!yanit.ok) {
      throw new Error(`Sunucu hatası: ${yanit.status}`);
    }

    // Başarılı — Türkçe mesaj göster
    sonucKutusu.innerHTML = `
      <div class="sonuc-basarili">
        <p class="sonuc-etiket">✅ Gönderi başarıyla silindi.</p>
        <pre>Silinen gönderi ID: ${id}
Sunucu yanıtı: {}</pre>
      </div>
    `;

  } catch (hata) {
    sonucKutusu.innerHTML = `<span style="color:#ef4444">❌ Hata: ${hata.message}</span>`;
  } finally {
    // İstek bitse de bitmese de butonu geri aç
    buton.disabled = false;
    buton.textContent = 'Gönderiyi Sil (DELETE)';
  }
}

// Sayfa açılınca önceki gönderiyi göster
function sonGonderiYukle() {
  const kayit = localStorage.getItem(DEPOLAMA_ANAHTARI);
  if (!kayit) return;

  const veri = JSON.parse(kayit);
  const sonucKutusu = document.getElementById('sonucKutusu');
  sonucKutusu.innerHTML = `
    <div class="sonuc-basarili">
      <p class="sonuc-etiket">🕓 Son gönderiniz (sayfa kapanmadan önce):</p>
      <pre>${JSON.stringify(veri, null, 2)}</pre>
    </div>
  `;
}

sonGonderiYukle();

async function gonderiOlustur() {
  const baslik = document.getElementById('baslik').value.trim();
  const icerik = document.getElementById('icerik').value.trim();
  const sonucKutusu = document.getElementById('sonucKutusu');
  const buton = document.getElementById('gonderButon');

  if (!baslik || !icerik) {
    sonucKutusu.innerHTML = '<span style="color:#ef4444">❌ Başlık ve içerik boş bırakılamaz.</span>';
    return;
  }

  // Butonu devre dışı bırak — çift gönderimi önle
  buton.disabled = true;
  buton.textContent = 'Gönderiliyor...';
  sonucKutusu.innerHTML = '<span class="sonuc-bos">⏳ Yanıt bekleniyor...</span>';

  try {
    const yanit = await fetch(POST_URL, {
      method: 'POST',                         // GET yerine POST
      headers: {
        'Content-Type': 'application/json',   // "JSON gönderiyorum" de
      },
      body: JSON.stringify({                  // JS objesini JSON metnine çevir
        title: baslik,
        body: icerik,
        userId: 1,
      }),
    });

    if (!yanit.ok) {
      throw new Error(`Sunucu hatası: ${yanit.status}`);
    }

    const veri = await yanit.json();

    // Yanıtı localStorage'a kaydet
    localStorage.setItem(DEPOLAMA_ANAHTARI, JSON.stringify(veri));

    // Yanıtı güzel formatla ve göster
    sonucKutusu.innerHTML = `
      <div class="sonuc-basarili">
        <p class="sonuc-etiket">✅ Gönderi oluşturuldu! Sunucudan gelen yanıt:</p>
        <pre>${JSON.stringify(veri, null, 2)}</pre>
      </div>
    `;

  } catch (hata) {
    sonucKutusu.innerHTML = `<span style="color:#ef4444">❌ Hata: ${hata.message}</span>`;
  } finally {
    // İstek başarılı da olsa başarısız da olsa butonu geri aç
    buton.disabled = false;
    buton.textContent = 'Gönder';
  }
}
