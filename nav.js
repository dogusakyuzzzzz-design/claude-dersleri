const navHTML = `
  <nav class="navbar">
    <span class="nav-logo">🚀 Doğuş</span>
    <div class="nav-linkler">
      <a href="index.html">Ana Sayfa</a>
      <a href="hakkimda.html">Hakkımda</a>
      <a href="kullanicilar.html">Kullanıcılar</a>
      <a href="gonderi.html">Gönderi</a>
    </div>
  </nav>
`;

document.body.insertAdjacentHTML('afterbegin', navHTML);

// Aktif sayfanın linkini vurgula
const mevcutSayfa = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-linkler a').forEach(link => {
  if (link.getAttribute('href') === mevcutSayfa) {
    link.classList.add('aktif');
  }
});
