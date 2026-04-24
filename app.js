// =============================================
// CONFIGURAÇÃO — altere o PIN aqui
const PIN = '1234';
// =============================================

// ── Estado ──
let livroAtual = null;
let deferredPrompt;

// ── Utilitários ──
function thumb(id) {
  return `https://drive.google.com/thumbnail?id=${id}&sz=w300-h400`;
}

// ── PIN ──
let pinAtual = '';

function addPin(n) {
  if (pinAtual.length >= 4) return;
  pinAtual += n;
  for (let i = 0; i < 4; i++) {
    document.getElementById('d' + i).classList.toggle('filled', i < pinAtual.length);
  }
  if (pinAtual.length === 4) setTimeout(verificarPin, 150);
}

function delPin() {
  pinAtual = pinAtual.slice(0, -1);
  for (let i = 0; i < 4; i++) {
    document.getElementById('d' + i).classList.toggle('filled', i < pinAtual.length);
  }
}

function verificarPin() {
  if (pinAtual === PIN) {
    document.getElementById('pin-screen').style.display = 'none';
    document.getElementById('app').style.display = 'block';
    sessionStorage.setItem('auth', '1');
    renderizar(LIVROS);
  } else {
    document.getElementById('pin-error').textContent = 'PIN incorreto. Tente novamente.';
    pinAtual = '';
    for (let i = 0; i < 4; i++) document.getElementById('d' + i).classList.remove('filled');
    setTimeout(() => document.getElementById('pin-error').textContent = '', 2000);
  }
}

// Já autenticado nesta sessão?
if (sessionStorage.getItem('auth')) {
  document.getElementById('pin-screen').style.display = 'none';
  document.getElementById('app').style.display = 'block';
  setTimeout(() => renderizar(LIVROS), 0);
}

// ── Biblioteca ──
function renderizar(lista) {
  const grid = document.getElementById('grid');
  document.getElementById('contador').textContent =
    lista.length + ' livro' + (lista.length !== 1 ? 's' : '');

  if (!lista.length) {
    grid.innerHTML = '<div class="nenhum">Nenhum livro encontrado</div>';
    return;
  }

  grid.innerHTML = lista.map((l, i) => `
    <div class="livro" onclick="abrirLivro(${i})">
      ${l.epub ? '<span class="badge-epub">EPUB</span>' : ''}
      <img class="livro-capa" src="${thumb(l.epub || l.id)}" alt=""
        loading="lazy"
        onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
      <div class="livro-capa-placeholder">📖</div>
      <div class="livro-info"><div class="livro-titulo">${l.t}</div></div>
    </div>
  `).join('');

  window._listaAtual = lista;
}

function filtrar() {
  const q = document.getElementById('busca').value.toLowerCase();
  renderizar(q ? LIVROS.filter(l => l.t.toLowerCase().includes(q)) : LIVROS);
}

// ── Modal Leitor ──
function abrirLivro(idx) {
  const l = (window._listaAtual || LIVROS)[idx];
  livroAtual = l;
  const idLeitura = l.epub || l.id;
  document.getElementById('modal-titulo').textContent = l.t;
  document.getElementById('modal-frame').src =
    `https://drive.google.com/file/d/${idLeitura}/preview`;
  document.getElementById('modal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function fecharModal() {
  document.getElementById('modal').classList.remove('open');
  document.getElementById('modal-frame').src = '';
  document.body.style.overflow = '';
  livroAtual = null;
}

function abrirExterno() {
  if (!livroAtual) return;
  const id = livroAtual.epub || livroAtual.id;
  window.open(`https://drive.google.com/file/d/${id}/view`, '_blank');
}

// ── PWA Install ──
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredPrompt = e;
  document.getElementById('btn-instalar').style.display = 'block';
});

function instalar() {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    deferredPrompt = null;
    document.getElementById('btn-instalar').style.display = 'none';
  }
}

// ── Service Worker (PWA offline) ──
if ('serviceWorker' in navigator) {
  const swCode = `
    self.addEventListener('install', e => self.skipWaiting());
    self.addEventListener('activate', e => clients.claim());
  `;
  navigator.serviceWorker.register(
    URL.createObjectURL(new Blob([swCode], { type: 'application/javascript' }))
  );
}
