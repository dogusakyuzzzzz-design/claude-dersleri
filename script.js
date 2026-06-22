// Dark mode — sayfa açılınca localStorage'dan oku
const modButon = document.getElementById('modButon');
let karanlikMod = localStorage.getItem('karanlik') === 'true';

function modUygula() {
  document.body.classList.toggle('karanlik', karanlikMod);
  modButon.textContent = karanlikMod ? '☀️' : '🌙';
}

function modDegistir() {
  karanlikMod = !karanlikMod;
  localStorage.setItem('karanlik', karanlikMod);
  modUygula();
}

modUygula(); // sayfa ilk açıldığında kayıtlı tercihi uygula

// --- Form doğrulama (sadece index.html'de çalışır) ---
const form = document.getElementById('iletisimForm');
if (form) {
  form.addEventListener('submit', function (e) {
    e.preventDefault(); // sayfanın yenilenmesini engelle

    const ad = document.getElementById('ad');
    const eposta = document.getElementById('eposta');
    const mesaj = document.getElementById('mesaj');
    let gecerli = true;

    // Her alanı doğrula
    if (ad.value.trim().length < 2) {
      hataGoster(ad, 'adHata', 'En az 2 karakter gir.');
      gecerli = false;
    } else {
      hataTepizle(ad, 'adHata');
    }

    const epostaRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!epostaRegex.test(eposta.value)) {
      hataGoster(eposta, 'epostaHata', 'Geçerli bir e-posta gir.');
      gecerli = false;
    } else {
      hataTepizle(eposta, 'epostaHata');
    }

    if (mesaj.value.trim().length < 10) {
      hataGoster(mesaj, 'mesajHata', 'En az 10 karakter yaz.');
      gecerli = false;
    } else {
      hataTepizle(mesaj, 'mesajHata');
    }

    if (gecerli) {
      document.getElementById('basariMesaj').textContent = '✅ Mesajın gönderildi!';
      this.reset();
    }
  });
}

function hataGoster(alan, hataId, mesaj) {
  alan.classList.add('hatali');
  document.getElementById(hataId).textContent = mesaj;
}

function hataTepizle(alan, hataId) {
  alan.classList.remove('hatali');
  document.getElementById(hataId).textContent = '';
}

// --- Tema değiştirici ---
const temalar = [
  { ana: '#6366f1', acik: '#eef2ff', koyu: '#4338ca' }, // indigo (varsayılan)
  { ana: '#10b981', acik: '#ecfdf5', koyu: '#047857' }, // yeşil
  { ana: '#f59e0b', acik: '#fffbeb', koyu: '#b45309' }, // sarı
  { ana: '#ef4444', acik: '#fef2f2', koyu: '#b91c1c' }, // kırmızı
  { ana: '#8b5cf6', acik: '#f5f3ff', koyu: '#6d28d9' }, // mor
];

let mevcutTema = 0;

function temaDeğiştir() {
  mevcutTema = (mevcutTema + 1) % temalar.length;
  const tema = temalar[mevcutTema];

  const kok = document.documentElement;
  kok.style.setProperty('--ana-renk', tema.ana);
  kok.style.setProperty('--acik-renk', tema.acik);
  kok.style.setProperty('--koyu-renk', tema.koyu);
}
