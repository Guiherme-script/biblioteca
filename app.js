// =============================================
// CONFIGURAÇÃO — altere o PIN aqui
const PIN = '1234';
// =============================================

// ── Estado ──
let livroAtual = null;
let deferredPrompt;
let _listaAtual = LIVROS;

// ── Utilitários ──
function thumb(id) {
  return `https://drive.google.com/thumbnail?id=${id}&sz=w300-h400`;
}

function urlLeitura(livro) {
  const id = livro.epub || livro.id;
  return `https://drive.google.com/file/d/${id}/preview`;
}

function urlExterno(livro) {
  const id = livro.epub || livro.id;
  return `https://drive.google.com/file/d/${id}/view`;
}

// ── PIN ──
let pinAtual = '';

function addPin(n) {
  if (pinAtual.length >= 4) return;
  pinAtual += n;
  atualizarDots();
  if (pinAtual.length === 4) setTimeout(verificarPin, 160);
}

function delPin() {
  pinAtual = pinAtual.slice(0, -1);
  atualizarDots();
}

function atualizarDots() {
  for (let i = 0; i < 4; i++) {
    document.getElementById('d' + i).classList.toggle('filled', i < pinAtual.length);
  }
}

function verificarPin() {
  if (pinAtual === PIN) {
    const pinScreen = document.getElementById('pin-screen');
    pinScreen.classList.add('fade-out');
    setTimeout(() => {
      pinScreen.style.display = 'none';
      document.getElementById('app').style.display = 'block';
    }, 400);
    sessionStorage.setItem('auth', '1');
    renderizar(LIVROS);
  } else {
    const errEl = document.getElementById('pin-error');
    errEl.textContent = 'PIN incorreto. Tente novamente.';
    errEl.style.animation = 'none';
    errEl.offsetHeight; // reflow
    errEl.style.animation = '';
    pinAtual = '';
    atualizarDots();
    setTimeout(() => errEl.textContent = '', 2200);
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
  _listaAtual = lista;
  const grid = document.getElementById('grid');
  document.getElementById('contador').textContent =
    lista.length + ' livro' + (lista.length !== 1 ? 's' : '');

  if (!lista.length) {
    grid.innerHTML = '<div class="nenhum">📭<br><br>Nenhum livro encontrado</div>';
    return;
  }

  grid.innerHTML = lista.map((l, i) => {
    const capaId = l.epub || l.id;
    return `
      <div class="livro" id="livro-${i}" onclick="abrirLivro(${i})" role="button" tabindex="0">
        ${l.epub ? '<span class="badge-epub">EPUB</span>' : ''}
        <div class="livro-capa-wrap">
          <img class="livro-capa" src="${thumb(capaId)}" alt="${l.t}" loading="lazy"
            onerror="this.style.display='none';this.parentElement.querySelector('.livro-capa-placeholder').style.display='flex'">
          <div class="livro-capa-placeholder">📖</div>
          <div class="livro-overlay"><span>Ler agora</span></div>
        </div>
        <div class="livro-info">
          <div class="livro-titulo">${l.t}</div>
        </div>
      </div>
    `;
  }).join('');
}

function filtrar() {
  const q = document.getElementById('busca').value.toLowerCase().trim();
  renderizar(q ? LIVROS.filter(l => l.t.toLowerCase().includes(q)) : LIVROS);
}

// ── Modal Leitor ──
function abrirLivro(idx) {
  const l = _listaAtual[idx];
  livroAtual = l;

  // Preenche o modal
  document.getElementById('modal-titulo').textContent = l.t;
  document.getElementById('loading-title').textContent = l.t;
  document.getElementById('modal-tipo').textContent = l.epub ? '📗 EPUB' : '📄 PDF via Google Drive';

  // Reseta o iframe e o loading
  const frame = document.getElementById('modal-frame');
  const loading = document.getElementById('reader-loading');
  frame.classList.remove('loaded');
  loading.classList.remove('hidden');
  frame.src = urlLeitura(l);

  // Abre overlay
  const overlay = document.getElementById('modal-overlay');
  overlay.style.display = 'flex';
  requestAnimationFrame(() => overlay.classList.add('open'));
  document.body.style.overflow = 'hidden';
}

function frameCarregado() {
  const frame = document.getElementById('modal-frame');
  const loading = document.getElementById('reader-loading');
  frame.classList.add('loaded');
  loading.classList.add('hidden');
}

function fecharModal() {
  const overlay = document.getElementById('modal-overlay');
  overlay.classList.remove('open');
  setTimeout(() => {
    overlay.style.display = 'none';
    document.getElementById('modal-frame').src = '';
    document.getElementById('modal-frame').classList.remove('loaded');
  }, 300);
  document.body.style.overflow = '';
  livroAtual = null;
}

function abrirExterno() {
  if (!livroAtual) return;
  window.open(urlExterno(livroAtual), '_blank');
}

// Fechar com ESC
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && livroAtual) fecharModal();
});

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
