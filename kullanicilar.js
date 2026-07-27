const API_URL = 'https://jsonplaceholder.typicode.com/users';
let kullaniciListesi = [];

async function kullanicilariGetir() {
  const yukleniyorMesaj = document.getElementById('yukleniyorMesaj');
  const hataAlani = document.getElementById('hataAlani');
  const grid = document.getElementById('kullaniciGrid');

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
      <button class="tam-guncelle-buton">Tam Güncelle</button>
    </div>
  `;

  kart.querySelector('.tam-guncelle-buton').addEventListener('click', () => modalAc(kullanici.id));

  return kart;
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
      </div>
      <div class="form-grup">
        <label>E-posta</label>
        <input id="putEmail" type="email" />
      </div>
      <div class="form-grup">
        <label>Telefon</label>
        <input id="putTelefon" type="text" />
      </div>
      <div id="putBasari" class="basari"></div>
      <button class="gonder-buton" id="putKaydetButon">Kaydet (PUT)</button>
    </div>
  `;

  document.body.appendChild(modal);

  document.getElementById('putAd').value = kullanici.name;
  document.getElementById('putEmail').value = kullanici.email;
  document.getElementById('putTelefon').value = kullanici.phone;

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
  const yeniAd = document.getElementById('putAd').value.trim();
  const yeniEmail = document.getElementById('putEmail').value.trim();
  const yeniTelefon = document.getElementById('putTelefon').value.trim();
  const basariMesaj = document.getElementById('putBasari');
  const buton = document.getElementById('putKaydetButon');

  if (!yeniAd || !yeniEmail || !yeniTelefon) {
    basariMesaj.style.color = '#ef4444';
    basariMesaj.textContent = '❌ Tüm alanları doldurun.';
    return;
  }

  const kullanici = kullaniciListesi.find(k => k.id === kullaniciId);

  buton.disabled = true;
  buton.textContent = 'Kaydediliyor...';
  basariMesaj.textContent = '';

  try {
    const yanit = await fetch(`${API_URL}/${kullaniciId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...kullanici, name: yeniAd, email: yeniEmail, phone: yeniTelefon }),
    });

    if (!yanit.ok) throw new Error(`Sunucu hatası: ${yanit.status}`);

    kullanici.name = yeniAd;
    kullanici.email = yeniEmail;
    kullanici.phone = yeniTelefon;

    document.getElementById(`kart-ad-${kullaniciId}`).textContent = yeniAd;
    document.getElementById(`kart-email-${kullaniciId}`).textContent = yeniEmail;
    document.getElementById(`kart-telefon-${kullaniciId}`).textContent = yeniTelefon;
    document.getElementById(`kart-avatar-${kullaniciId}`).textContent =
      yeniAd.split(' ').map(p => p[0]).join('').slice(0, 2);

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

kullanicilariGetir();
