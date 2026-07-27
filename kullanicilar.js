const API_URL = 'https://jsonplaceholder.typicode.com/users';
const LOCAL_STORAGE_ANAHTARI = 'kullanicilar';
let kullaniciListesi = [];

// --- localStorage yardımcıları ---

function localStorageOku() {
  try {
    const veri = localStorage.getItem(LOCAL_STORAGE_ANAHTARI);
    if (!veri) return null;
    const liste = JSON.parse(veri);
    return Array.isArray(liste) && liste.length > 0 ? liste : null;
  } catch (hata) {
    return null;
  }
}

function localStorageYaz(liste) {
  try {
    localStorage.setItem(LOCAL_STORAGE_ANAHTARI, JSON.stringify(liste));
  } catch (hata) {
    // localStorage kullanılamıyorsa (ör. gizli mod, kota dolu) sessizce yok say
  }
}

// --- Yerel / API kullanıcısı ayrımı ---
// JSONPlaceholder API'sinde yalnızca id 1-10 arası gerçek kullanıcılar bulunur.
// Bu aralığın dışındaki id'ler (ör. POST sonrası atanan 11) API'de gerçekten var olmadığından
// bu kullanıcılar üzerinde PUT/PATCH/DELETE denemek 500 hatası döndürür.

function apiKullanicisiMi(id) {
  return id >= 1 && id <= 10;
}

function kullaniciYerelMi(kullanici) {
  return kullanici.yerel === true || !apiKullanicisiMi(kullanici.id);
}

async function kullanicilariGetir() {
  const yukleniyorMesaj = document.getElementById('yukleniyorMesaj');
  const hataAlani = document.getElementById('hataAlani');
  const grid = document.getElementById('kullaniciGrid');

  const kayitliListe = localStorageOku();
  if (kayitliListe) {
    kullaniciListesi = kayitliListe;

    let migrasyonGerekli = false;
    kullaniciListesi.forEach(kullanici => {
      if (kullanici.yerel !== true && kullaniciYerelMi(kullanici)) {
        kullanici.yerel = true;
        migrasyonGerekli = true;
      }
    });
    if (migrasyonGerekli) localStorageYaz(kullaniciListesi);

    yukleniyorMesaj.style.display = 'none';

    kullaniciListesi.forEach((kullanici, index) => {
      const kart = kartOlustur(kullanici, index);
      grid.appendChild(kart);
    });

    filtreUygula();
    return;
  }

  try {
    const yanit = await fetch(API_URL);

    if (!yanit.ok) {
      throw new Error(`Sunucu hatası: ${yanit.status}`);
    }

    kullaniciListesi = await yanit.json();
    yukleniyorMesaj.style.display = 'none';

    kullaniciListesi.forEach((kullanici, index) => {
      const kart = kartOlustur(kullanici, index);
      grid.appendChild(kart);
    });

    filtreUygula();
    localStorageYaz(kullaniciListesi);

  } catch (hata) {
    yukleniyorMesaj.style.display = 'none';
    hataAlani.textContent = `❌ Veri çekilemedi: ${hata.message}`;
  }
}

function kartOlustur(kullanici, index) {
  const kart = document.createElement('div');
  kart.className = 'kullanici-kart';
  kart.id = `kullanici-kart-${kullanici.id}`;
  kart.style.animationDelay = `${index * 0.08}s`;

  const isimParcalari = kullanici.name.split(' ');
  const basHarfler = isimParcalari.map(p => p[0]).join('').slice(0, 2);

  kart.innerHTML = `
    <div class="kullanici-avatar" id="kart-avatar-${kullanici.id}">${basHarfler}</div>
    <div class="kullanici-bilgi">
      <h3 id="kart-ad-${kullanici.id}">${kullanici.name}</h3>
      <p>📧 <span id="kart-email-${kullanici.id}">${kullanici.email}</span></p>
      <p>📞 <span id="kart-telefon-${kullanici.id}">${kullanici.phone}</span></p>
      <p>🌐 ${kullanici.website}</p>
      <p>🏢 ${kullanici.company.name}</p>
      <div class="kart-buton-grubu">
        <button class="tam-guncelle-buton">Tam Güncelle</button>
        <button class="hizli-duzenle-buton">Hızlı Düzenle</button>
        <button class="kart-sil-buton">Sil</button>
      </div>
    </div>
  `;

  kart.querySelector('.tam-guncelle-buton').addEventListener('click', () => modalAc(kullanici.id));
  kart.querySelector('.hizli-duzenle-buton').addEventListener('click', () => hizliDuzenleModalAc(kullanici.id));
  kart.querySelector('.kart-sil-buton').addEventListener('click', () => kullaniciSil(kullanici.id));

  return kart;
}

// --- Arama / Filtreleme ---

function filtreUygula() {
  const aramaInput = document.getElementById('aramaInput');
  const siralamaSelect = document.getElementById('siralamaSelect');
  const sonucYokMesaji = document.getElementById('aramaSonucYok');
  const grid = document.getElementById('kullaniciGrid');
  const arama = aramaInput.value.trim().toLowerCase();
  const siralama = siralamaSelect.value;

  const siraliListe = [...kullaniciListesi];

  if (siralama === 'ad-az') {
    siraliListe.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
  } else if (siralama === 'ad-za') {
    siraliListe.sort((a, b) => b.name.toLowerCase().localeCompare(a.name.toLowerCase()));
  } else if (siralama === 'email-az') {
    siraliListe.sort((a, b) => a.email.toLowerCase().localeCompare(b.email.toLowerCase()));
  } else if (siralama === 'email-za') {
    siraliListe.sort((a, b) => b.email.toLowerCase().localeCompare(a.email.toLowerCase()));
  }
  // 'varsayilan' -> sıralama uygulanmaz, kullaniciListesi'nin doğal (API) sırası korunur

  let eslesenSayisi = 0;

  siraliListe.forEach(kullanici => {
    const kart = document.getElementById(`kullanici-kart-${kullanici.id}`);
    if (!kart) return;

    const eslesiyor = !arama ||
      kullanici.name.toLowerCase().includes(arama) ||
      kullanici.email.toLowerCase().includes(arama) ||
      kullanici.phone.toLowerCase().includes(arama);

    kart.style.display = eslesiyor ? '' : 'none';
    if (eslesiyor) eslesenSayisi++;

    grid.appendChild(kart);
  });

  sonucYokMesaji.style.display = (arama && eslesenSayisi === 0) ? 'block' : 'none';
}

// --- Doğrulama yardımcıları ---

function dogrulaAd(deger) {
  if (!deger.trim()) return 'Ad alanı boş olamaz.';
  if (deger.trim().length < 2) return 'Ad en az 2 karakter olmalı.';
  return null;
}

function dogrulaEposta(deger) {
  if (!deger.trim()) return 'E-posta alanı boş olamaz.';
  const epostaRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!epostaRegex.test(deger.trim())) return 'Geçerli bir e-posta gir.';
  return null;
}

function dogrulaTelefon(deger) {
  if (!deger.trim()) return 'Telefon alanı boş olamaz.';
  const rakamSayisi = (deger.match(/\d/g) || []).length;
  if (rakamSayisi < 7) return 'Telefon en az 7 rakam içermeli.';
  return null;
}

// --- PUT: Modal aç ---

function modalAc(kullaniciId) {
  const kullanici = kullaniciListesi.find(k => k.id === kullaniciId);
  if (!kullanici) return;

  const mevcutModal = document.getElementById('putModal');
  if (mevcutModal) mevcutModal.remove();

  const modal = document.createElement('div');
  modal.id = 'putModal';
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-icerik">
      <div class="modal-baslik">
        <h2>Kullanıcıyı Tam Güncelle</h2>
        <button class="modal-kapat" id="modalKapatButon">✕</button>
      </div>
      <div class="form-grup">
        <label>Ad Soyad</label>
        <input id="putAd" type="text" />
        <span id="putAdHata" class="hata"></span>
      </div>
      <div class="form-grup">
        <label>E-posta</label>
        <input id="putEmail" type="email" />
        <span id="putEmailHata" class="hata"></span>
      </div>
      <div class="form-grup">
        <label>Telefon</label>
        <input id="putTelefon" type="text" />
        <span id="putTelefonHata" class="hata"></span>
      </div>
      <div id="putBasari" class="basari"></div>
      <button class="gonder-buton" id="putKaydetButon">Kaydet (PUT)</button>
    </div>
  `;

  document.body.appendChild(modal);

  const putAdAlani = document.getElementById('putAd');
  const putEmailAlani = document.getElementById('putEmail');
  const putTelefonAlani = document.getElementById('putTelefon');

  putAdAlani.value = kullanici.name;
  putEmailAlani.value = kullanici.email;
  putTelefonAlani.value = kullanici.phone;

  putAdAlani.addEventListener('input', () => hataTepizle(putAdAlani, 'putAdHata'));
  putEmailAlani.addEventListener('input', () => hataTepizle(putEmailAlani, 'putEmailHata'));
  putTelefonAlani.addEventListener('input', () => hataTepizle(putTelefonAlani, 'putTelefonHata'));

  modal.addEventListener('click', (e) => { if (e.target === modal) modalKapat(); });
  document.getElementById('modalKapatButon').addEventListener('click', modalKapat);
  document.getElementById('putKaydetButon').addEventListener('click', () => kullaniciPutGuncelle(kullaniciId));
}

function modalKapat() {
  const modal = document.getElementById('putModal');
  if (modal) modal.remove();
}

// --- Bildirim (toast) ---

function bildirimGoster(mesaj) {
  const eskiToast = document.getElementById('toastBildirim');
  if (eskiToast) eskiToast.remove();

  const toast = document.createElement('div');
  toast.id = 'toastBildirim';
  toast.className = 'toast-bildirim';
  toast.textContent = mesaj;
  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add('kayboluyor'), 2200);
  setTimeout(() => toast.remove(), 2600);
}

// --- PUT: Tam güncelle isteği ---

async function kullaniciPutGuncelle(kullaniciId) {
  const adAlani = document.getElementById('putAd');
  const emailAlani = document.getElementById('putEmail');
  const telefonAlani = document.getElementById('putTelefon');
  const yeniAd = adAlani.value.trim();
  const yeniEmail = emailAlani.value.trim();
  const yeniTelefon = telefonAlani.value.trim();
  const basariMesaj = document.getElementById('putBasari');
  const buton = document.getElementById('putKaydetButon');

  let gecerli = true;

  const adHata = dogrulaAd(yeniAd);
  if (adHata) { hataGoster(adAlani, 'putAdHata', adHata); gecerli = false; }
  else hataTepizle(adAlani, 'putAdHata');

  const epostaHata = dogrulaEposta(yeniEmail);
  if (epostaHata) { hataGoster(emailAlani, 'putEmailHata', epostaHata); gecerli = false; }
  else hataTepizle(emailAlani, 'putEmailHata');

  const telefonHata = dogrulaTelefon(yeniTelefon);
  if (telefonHata) { hataGoster(telefonAlani, 'putTelefonHata', telefonHata); gecerli = false; }
  else hataTepizle(telefonAlani, 'putTelefonHata');

  if (!gecerli) return;

  const kullanici = kullaniciListesi.find(k => k.id === kullaniciId);

  buton.disabled = true;
  buton.textContent = 'Kaydediliyor...';
  basariMesaj.textContent = '';

  try {
    if (!kullaniciYerelMi(kullanici)) {
      const yanit = await fetch(`${API_URL}/${kullaniciId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...kullanici, name: yeniAd, email: yeniEmail, phone: yeniTelefon }),
      });

      if (!yanit.ok) throw new Error(`Sunucu hatası: ${yanit.status}`);
    }

    kullanici.name = yeniAd;
    kullanici.email = yeniEmail;
    kullanici.phone = yeniTelefon;

    document.getElementById(`kart-ad-${kullaniciId}`).textContent = yeniAd;
    document.getElementById(`kart-email-${kullaniciId}`).textContent = yeniEmail;
    document.getElementById(`kart-telefon-${kullaniciId}`).textContent = yeniTelefon;
    document.getElementById(`kart-avatar-${kullaniciId}`).textContent =
      yeniAd.split(' ').map(p => p[0]).join('').slice(0, 2);

    filtreUygula();
    localStorageYaz(kullaniciListesi);

    basariMesaj.style.color = '#10b981';
    basariMesaj.textContent = '✅ Kullanıcı başarıyla güncellendi!';

    bildirimGoster('✅ Kullanıcı başarıyla güncellendi');

    setTimeout(modalKapat, 1500);

  } catch (hata) {
    basariMesaj.style.color = '#ef4444';
    basariMesaj.textContent = `❌ Hata: ${hata.message}`;
  } finally {
    buton.disabled = false;
    buton.textContent = 'Kaydet (PUT)';
  }
}

// --- POST: Ekleme modalı aç ---

function ekleModalAc() {
  const mevcutModal = document.getElementById('ekleModal');
  if (mevcutModal) mevcutModal.remove();

  const modal = document.createElement('div');
  modal.id = 'ekleModal';
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-icerik">
      <div class="modal-baslik">
        <h2>Yeni Kullanıcı Ekle</h2>
        <button class="modal-kapat" id="ekleModalKapatButon">✕</button>
      </div>
      <div class="form-grup">
        <label>Ad Soyad</label>
        <input id="ekleAd" type="text" />
        <span id="ekleAdHata" class="hata"></span>
      </div>
      <div class="form-grup">
        <label>E-posta</label>
        <input id="ekleEmail" type="email" />
        <span id="ekleEmailHata" class="hata"></span>
      </div>
      <div class="form-grup">
        <label>Telefon</label>
        <input id="ekleTelefon" type="text" />
        <span id="ekleTelefonHata" class="hata"></span>
      </div>
      <div id="ekleBasari" class="basari"></div>
      <button class="gonder-buton" id="ekleKaydetButon">Ekle (POST)</button>
    </div>
  `;

  document.body.appendChild(modal);

  const ekleAdAlani = document.getElementById('ekleAd');
  const ekleEmailAlani = document.getElementById('ekleEmail');
  const ekleTelefonAlani = document.getElementById('ekleTelefon');

  ekleAdAlani.addEventListener('input', () => hataTepizle(ekleAdAlani, 'ekleAdHata'));
  ekleEmailAlani.addEventListener('input', () => hataTepizle(ekleEmailAlani, 'ekleEmailHata'));
  ekleTelefonAlani.addEventListener('input', () => hataTepizle(ekleTelefonAlani, 'ekleTelefonHata'));

  modal.addEventListener('click', (e) => { if (e.target === modal) ekleModalKapat(); });
  document.getElementById('ekleModalKapatButon').addEventListener('click', ekleModalKapat);
  document.getElementById('ekleKaydetButon').addEventListener('click', kullaniciPostEkle);
}

function ekleModalKapat() {
  const modal = document.getElementById('ekleModal');
  if (modal) modal.remove();
}

// --- POST: Kullanıcı ekleme isteği ---

async function kullaniciPostEkle() {
  const adAlani = document.getElementById('ekleAd');
  const emailAlani = document.getElementById('ekleEmail');
  const telefonAlani = document.getElementById('ekleTelefon');
  const ad = adAlani.value.trim();
  const email = emailAlani.value.trim();
  const telefon = telefonAlani.value.trim();
  const basariMesaj = document.getElementById('ekleBasari');
  const buton = document.getElementById('ekleKaydetButon');

  let gecerli = true;

  const adHata = dogrulaAd(ad);
  if (adHata) { hataGoster(adAlani, 'ekleAdHata', adHata); gecerli = false; }
  else hataTepizle(adAlani, 'ekleAdHata');

  const epostaHata = dogrulaEposta(email);
  if (epostaHata) { hataGoster(emailAlani, 'ekleEmailHata', epostaHata); gecerli = false; }
  else hataTepizle(emailAlani, 'ekleEmailHata');

  const telefonHata = dogrulaTelefon(telefon);
  if (telefonHata) { hataGoster(telefonAlani, 'ekleTelefonHata', telefonHata); gecerli = false; }
  else hataTepizle(telefonAlani, 'ekleTelefonHata');

  if (!gecerli) return;

  buton.disabled = true;
  buton.textContent = 'Ekleniyor...';
  basariMesaj.textContent = '';

  try {
    const yanit = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: ad, email, phone: telefon }),
    });

    if (!yanit.ok) throw new Error(`Sunucu hatası: ${yanit.status}`);

    const yeniKullanici = await yanit.json();

    const eklenecekKullanici = {
      id: yeniKullanici.id,
      name: ad,
      email,
      phone: telefon,
      website: '-',
      company: { name: '-' },
      yerel: true,
    };

    kullaniciListesi.push(eklenecekKullanici);

    const grid = document.getElementById('kullaniciGrid');
    const kart = kartOlustur(eklenecekKullanici, kullaniciListesi.length - 1);
    grid.appendChild(kart);

    filtreUygula();
    localStorageYaz(kullaniciListesi);

    basariMesaj.style.color = '#10b981';
    basariMesaj.textContent = '✅ Kullanıcı başarıyla eklendi!';

    bildirimGoster('✅ Kullanıcı başarıyla eklendi');

    setTimeout(ekleModalKapat, 1500);

  } catch (hata) {
    basariMesaj.style.color = '#ef4444';
    basariMesaj.textContent = `❌ Hata: ${hata.message}`;
  } finally {
    buton.disabled = false;
    buton.textContent = 'Ekle (POST)';
  }
}

document.getElementById('kullaniciEkleButon').addEventListener('click', ekleModalAc);
document.getElementById('aramaInput').addEventListener('input', filtreUygula);
document.getElementById('siralamaSelect').addEventListener('change', filtreUygula);

// --- DELETE: Kullanıcı sil ---

async function kullaniciSil(kullaniciId) {
  const kullanici = kullaniciListesi.find(k => k.id === kullaniciId);
  if (!kullanici) return;

  const onay = confirm(`"${kullanici.name}" kullanıcısını silmek istediğinize emin misiniz?`);
  if (!onay) return;

  const kart = document.getElementById(`kullanici-kart-${kullaniciId}`);
  const buton = kart.querySelector('.kart-sil-buton');

  buton.disabled = true;
  buton.textContent = 'Siliniyor...';

  try {
    if (!kullaniciYerelMi(kullanici)) {
      const yanit = await fetch(`${API_URL}/${kullaniciId}`, { method: 'DELETE' });

      if (!yanit.ok) throw new Error(`Sunucu hatası: ${yanit.status}`);
    }

    kullaniciListesi = kullaniciListesi.filter(k => k.id !== kullaniciId);
    kart.remove();

    filtreUygula();
    localStorageYaz(kullaniciListesi);

    bildirimGoster('✅ Kullanıcı başarıyla silindi');

  } catch (hata) {
    bildirimGoster(`❌ Hata: ${hata.message}`);
    buton.disabled = false;
    buton.textContent = 'Sil';
  }
}

// --- PATCH: Hızlı düzenle modalı aç ---

function hizliDuzenleModalAc(kullaniciId) {
  const kullanici = kullaniciListesi.find(k => k.id === kullaniciId);
  if (!kullanici) return;

  const mevcutModal = document.getElementById('hizliDuzenleModal');
  if (mevcutModal) mevcutModal.remove();

  const modal = document.createElement('div');
  modal.id = 'hizliDuzenleModal';
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-icerik">
      <div class="modal-baslik">
        <h2>Hızlı Düzenle (Ad)</h2>
        <button class="modal-kapat" id="hizliDuzenleKapatButon">✕</button>
      </div>
      <div class="form-grup">
        <label>Ad Soyad</label>
        <input id="hizliAd" type="text" />
        <span id="hizliAdHata" class="hata"></span>
      </div>
      <div id="hizliBasari" class="basari"></div>
      <button class="gonder-buton" id="hizliKaydetButon">Güncelle (PATCH)</button>
    </div>
  `;

  document.body.appendChild(modal);

  const hizliAdAlani = document.getElementById('hizliAd');
  hizliAdAlani.value = kullanici.name;

  hizliAdAlani.addEventListener('input', () => hataTepizle(hizliAdAlani, 'hizliAdHata'));

  modal.addEventListener('click', (e) => { if (e.target === modal) hizliDuzenleModalKapat(); });
  document.getElementById('hizliDuzenleKapatButon').addEventListener('click', hizliDuzenleModalKapat);
  document.getElementById('hizliKaydetButon').addEventListener('click', () => kullaniciPatchGuncelle(kullaniciId));
}

function hizliDuzenleModalKapat() {
  const modal = document.getElementById('hizliDuzenleModal');
  if (modal) modal.remove();
}

// --- PATCH: Hızlı düzenle isteği ---

async function kullaniciPatchGuncelle(kullaniciId) {
  const adAlani = document.getElementById('hizliAd');
  const yeniAd = adAlani.value.trim();
  const basariMesaj = document.getElementById('hizliBasari');
  const buton = document.getElementById('hizliKaydetButon');

  const adHata = dogrulaAd(yeniAd);
  if (adHata) {
    hataGoster(adAlani, 'hizliAdHata', adHata);
    return;
  }
  hataTepizle(adAlani, 'hizliAdHata');

  const kullanici = kullaniciListesi.find(k => k.id === kullaniciId);

  buton.disabled = true;
  buton.textContent = 'Güncelleniyor...';
  basariMesaj.textContent = '';

  try {
    if (!kullaniciYerelMi(kullanici)) {
      const yanit = await fetch(`${API_URL}/${kullaniciId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: yeniAd }),
      });

      if (!yanit.ok) throw new Error(`Sunucu hatası: ${yanit.status}`);
    }

    kullanici.name = yeniAd;

    document.getElementById(`kart-ad-${kullaniciId}`).textContent = yeniAd;
    document.getElementById(`kart-avatar-${kullaniciId}`).textContent =
      yeniAd.split(' ').map(p => p[0]).join('').slice(0, 2);

    filtreUygula();
    localStorageYaz(kullaniciListesi);

    basariMesaj.style.color = '#10b981';
    basariMesaj.textContent = '✅ Ad başarıyla güncellendi!';

    bildirimGoster('✅ Ad başarıyla güncellendi');

    setTimeout(hizliDuzenleModalKapat, 1500);

  } catch (hata) {
    basariMesaj.style.color = '#ef4444';
    basariMesaj.textContent = `❌ Hata: ${hata.message}`;
    bildirimGoster(`❌ Hata: ${hata.message}`);
  } finally {
    buton.disabled = false;
    buton.textContent = 'Güncelle (PATCH)';
  }
}

kullanicilariGetir();
