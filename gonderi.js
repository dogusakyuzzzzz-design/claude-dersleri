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
const PATCH_URL = 'https://jsonplaceholder.typicode.com/posts';
const DEPOLAMA_ANAHTARI = 'sonGonderi';

async function gonderiDuzenle() {
  const sonucKutusu = document.getElementById('duzenSonucKutusu');
  const buton = document.getElementById('duzenleButon');
  const yeniBaslik = document.getElementById('yeniBaslik').value.trim();
  const yeniIcerik = document.getElementById('yeniIcerik').value.trim();

  // localStorage'dan son gönderinin id'sini oku
  const kayit = localStorage.getItem(DEPOLAMA_ANAHTARI);
  if (!kayit) {
    sonucKutusu.innerHTML = '<span style="color:#ef4444">❌ Düzenlenecek gönderi bulunamadı. Önce yukarıdan bir gönderi oluştur.</span>';
    return;
  }

  if (!yeniBaslik && !yeniIcerik) {
    sonucKutusu.innerHTML = '<span style="color:#ef4444">❌ En az bir alan doldurulmalı.</span>';
    return;
  }

  const sonGonderi = JSON.parse(kayit);
  const gonderiId = sonGonderi.id;

  buton.disabled = true;
  buton.textContent = 'Güncelleniyor...';
  sonucKutusu.innerHTML = '<span class="sonuc-bos">⏳ Yanıt bekleniyor...</span>';

  // Sadece doldurulan alanları gönder — PATCH'in özü bu
  const guncellenecekAlanlar = {};
  if (yeniBaslik) guncellenecekAlanlar.title = yeniBaslik;
  if (yeniIcerik) guncellenecekAlanlar.body = yeniIcerik;

  try {
    const yanit = await fetch(`${PATCH_URL}/${gonderiId}`, {
      method: 'PATCH',                        // PUT değil PATCH — sadece belirtilen alanlar değişir
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(guncellenecekAlanlar),
    });

    if (!yanit.ok) {
      throw new Error(`Sunucu hatası: ${yanit.status}`);
    }

    const veri = await yanit.json();

    sonucKutusu.innerHTML = `
      <div class="sonuc-basarili">
        <p class="sonuc-etiket">✅ Gönderi güncellendi! Sunucudan gelen yanıt:</p>
        <pre>${JSON.stringify(veri, null, 2)}</pre>
      </div>
    `;

  } catch (hata) {
    sonucKutusu.innerHTML = `<span style="color:#ef4444">❌ Hata: ${hata.message}</span>`;
  } finally {
    buton.disabled = false;
    buton.textContent = 'Düzenle (PATCH)';
  }
}

async function gonderiSil() {
  const sonucKutusu = document.getElementById('silSonucKutusu');
  const buton = document.getElementById('silButon');

  const kayit = localStorage.getItem(DEPOLAMA_ANAHTARI);
  if (!kayit) {
    sonucKutusu.innerHTML = '<span style="color:#ef4444">❌ Silinecek gönderi bulunamadı. Önce yukarıdan bir gönderi oluştur.</span>';
    return;
  }

  const sonGonderi = JSON.parse(kayit);
  const gonderiId = sonGonderi.id;

  buton.disabled = true;
  buton.textContent = 'Siliniyor...';
  sonucKutusu.innerHTML = '<span class="sonuc-bos">⏳ Yanıt bekleniyor...</span>';

  try {
    const yanit = await fetch(`${PATCH_URL}/${gonderiId}`, {
      method: 'DELETE',   // body yok — URL'deki id yeterli
    });

    if (!yanit.ok) {
      throw new Error(`Sunucu hatası: ${yanit.status}`);
    }

    // Kayıt silindi, localStorage'dan da temizle
    localStorage.removeItem(DEPOLAMA_ANAHTARI);

    sonucKutusu.innerHTML = `
      <div class="sonuc-basarili">
        <p class="sonuc-etiket">🗑️ Gönderi silindi! (id: ${gonderiId})</p>
        <pre>${JSON.stringify(await yanit.json(), null, 2)}</pre>
      </div>
    `;

  } catch (hata) {
    sonucKutusu.innerHTML = `<span style="color:#ef4444">❌ Hata: ${hata.message}</span>`;
  } finally {
    buton.disabled = false;
    buton.textContent = 'Sil (DELETE)';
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
