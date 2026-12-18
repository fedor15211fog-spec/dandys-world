// ====== PARTICLES ======
const canvas = document.getElementById('particles');
const ctx = canvas ? canvas.getContext('2d') : null;
let particles = [];

function resizeCanvas() {
  if (!canvas) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const colors = ['#ff6ec7', '#5cc0eb', '#a7d7b8', '#f6b83c', '#f24e1c', '#c9b8e8', '#ff9de2', '#1a0a2e'];

function createParticle() {
  return {
    x: Math.random() * (canvas ? canvas.width : 1000),
    y: Math.random() * (canvas ? canvas.height : 800) - (canvas ? canvas.height : 800),
    size: Math.random() * 3 + 1,
    speed: Math.random() * 1.5 + 0.5,
    color: colors[Math.floor(Math.random() * colors.length)],
    opacity: Math.random() * 0.6 + 0.2,
    drift: Math.random() * 0.5 - 0.25
  };
}

if (canvas && ctx) {
  for (let i = 0; i < 120; i++) particles.push(createParticle());
  function drawParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }
  function updateParticles() {
    particles.forEach(p => {
      p.y += p.speed;
      p.x += p.drift;
      if (p.y > canvas.height + 10) {
        p.y = -10;
        p.x = Math.random() * canvas.width;
      }
    });
  }
  function animateParticles() {
    updateParticles();
    drawParticles();
    requestAnimationFrame(animateParticles);
  }
  animateParticles();
}

// ====== RIPPLE ======
document.addEventListener('click', function(e) {
  const btn = e.target.closest('.btn, .nav-link, .btn-detail');
  if (!btn) return;
  const rect = btn.getBoundingClientRect();
  const ripple = document.createElement('span');
  ripple.classList.add('ripple');
  const size = Math.max(rect.width, rect.height);
  ripple.style.width = ripple.style.height = size + 'px';
  ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
  ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 600);
});

// ====== HELPERS ======
function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

function toImagePath(name) {
  return 'images/' + name.toLowerCase()
    .replace(/ & /g, '_')
    .replace(/ /g, '_')
    .replace(/'/g, '') + '.png';
}

function imageFor(item) {
  if (item.image) return item.image;
  if (item.baseName) return toImagePath(item.baseName);
  return toImagePath(String(item.name || '').replace(/^Twisted\s+/i, ''));
}

function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

// ====== DATA ======
const TOONS = window.DW_TOONS || [];
const TWISTEDS = window.DW_TWISTEDS || [];

// ====== CARD GRIDS ======
function renderCardGrid(container, items, kind) {
  if (!container) return;
  container.innerHTML = items.map((t, i) => {
    const img = imageFor(t);
    const badge = t.badge || t.role || '';
    const isTwisted = kind === 'twisted';
    return `
      <div class="toon-card ${isTwisted ? 'twisted-card' : ''}" role="button" tabindex="0" data-kind="${kind}" data-index="${i}" aria-label="${escapeHtml(t.name)} — открыть досье">
        <div class="toon-img-wrap">
          <img src="${escapeHtml(img)}" alt="${escapeHtml(t.name)}" class="toon-img ${isTwisted ? 'twisted-img' : ''}"
               onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
          <span class="toon-emoji" style="display:none;">${t.emoji || '❓'}</span>
        </div>
        <h4>${escapeHtml(t.name)}</h4>
        <div class="role">${escapeHtml(badge)}</div>
        <button class="btn-detail" type="button" data-kind="${kind}" data-index="${i}">Подробнее</button>
      </div>
    `;
  }).join('');
}

function renderToons() {
  renderCardGrid(document.getElementById('toonGrid'), TOONS, 'toon');
}

function renderTwisteds() {
  renderCardGrid(document.getElementById('twistedGrid'), TWISTEDS, 'twisted');
}

// ====== RESEARCH BOOK MODAL ======
let lastFocusedEl = null;

function ensureResearchModal() {
  let overlay = document.getElementById('researchOverlay');
  if (overlay) return overlay;

  overlay = document.createElement('div');
  overlay.id = 'researchOverlay';
  overlay.className = 'research-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'rbName');
  overlay.innerHTML = `
    <div class="research-book" id="researchBook" tabindex="-1">
      <div class="rb-ribbon" aria-hidden="true"></div>
      <button class="rb-close" id="rbClose" type="button" aria-label="Закрыть досье">×</button>
      <div class="rb-spine" aria-hidden="true"></div>

      <section class="rb-page rb-page-left">
        <div class="rb-topline">
          <span class="rb-kicker">GARDENVIEW RESEARCH ARCHIVE</span>
          <span class="rb-file" id="rbFile"></span>
        </div>
        <span class="rb-badge" id="rbBadge"></span>
        <h2 class="rb-name" id="rbName"></h2>
        <div class="rb-role" id="rbRole"></div>

        <div class="rb-section">
          <h3 class="rb-heading"><span class="rb-heading-icon">⚙</span> ABILITIES · Способности</h3>
          <p class="rb-text" id="rbAbilities"></p>
        </div>

        <div class="rb-warning" id="rbWarning" hidden>
          <h3 class="rb-heading rb-heading-danger"><span class="rb-heading-icon">⚠</span> WARNING · Предупреждение</h3>
          <p class="rb-text" id="rbWarningText"></p>
        </div>

        <div class="rb-research">
          <div class="rb-flask" aria-hidden="true">
            <div class="rb-flask-neck"></div>
            <div class="rb-flask-body">
              <div class="rb-flask-liquid" id="rbFlaskLiquid"></div>
              <div class="rb-flask-bubbles"><i></i><i></i><i></i></div>
            </div>
          </div>
          <div class="rb-research-info">
            <div class="rb-heading"><span class="rb-heading-icon">🧪</span> RESEARCH · Исследование</div>
            <div class="rb-research-bar">
              <div class="rb-research-fill" id="rbResearchFill"></div>
              <span class="rb-research-pct" id="rbResearchPct">0%</span>
            </div>
            <div class="rb-research-note" id="rbResearchNote">Досье изучено полностью</div>
          </div>
        </div>
      </section>

      <section class="rb-page rb-page-right">
        <div class="rb-art-frame" id="rbArtFrame">
          <div class="rb-sighting-bar">
            <span class="rb-rec"><i></i> SIGHTING LOG</span>
            <span class="rb-cam" id="rbCam"></span>
          </div>
          <div class="rb-sighting-screen">
            <img id="rbArt" alt="" class="rb-art">
            <span class="rb-fallback" id="rbFallback" hidden></span>
            <div class="rb-scanlines" aria-hidden="true"></div>
            <div class="rb-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
            <div class="rb-sighting-stamp" id="rbStamp">ARCHIVED</div>
            <div class="rb-sighting-time" id="rbTime"></div>
          </div>
        </div>

        <div class="rb-section rb-lore">
          <h3 class="rb-heading"><span class="rb-heading-icon">📖</span> LORE · История</h3>
          <p class="rb-text" id="rbLore"></p>
        </div>

        <div class="rb-trinket">
          <div class="rb-trinket-icon" id="rbTrinketIcon">📼</div>
          <div class="rb-trinket-body">
            <div class="rb-trinket-label">TRINKET · Тринкет за 100% исследования</div>
            <div class="rb-trinket-name" id="rbTrinketName"></div>
            <p class="rb-text" id="rbTrinketDesc"></p>
          </div>
        </div>
      </section>
    </div>
  `;
  document.body.appendChild(overlay);

  document.getElementById('rbClose').addEventListener('click', closeResearchModal);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeResearchModal(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) closeResearchModal();
  });
  return overlay;
}

function openResearchModal(kind, index) {
  const list = kind === 'twisted' ? TWISTEDS : TOONS;
  const item = list[index];
  if (!item) return;

  const overlay = ensureResearchModal();
  const isTwisted = kind === 'twisted';
  const num = String(index + 1).padStart(2, '0');
  const hash = hashString(item.id || item.name || String(index));
  const cam = 'CAM-0' + (1 + (hash % 9));
  const mins = String(10 + (hash % 40)).padStart(2, '0');
  const secs = String(hash % 60).padStart(2, '0');
  const hour = String(20 + (hash % 4)).padStart(2, '0');
  const pct = typeof item.research === 'number' ? item.research : 100;

  overlay.dataset.kind = kind;
  overlay.querySelector('.rb-file').textContent = `${isTwisted ? 'T' : 'A'}-${num} // ${item.rarity || ''}`;

  const badge = document.getElementById('rbBadge');
  badge.textContent = item.badge || item.rarity || '';
  badge.className = 'rb-badge ' + (isTwisted ? 'rb-badge-danger' : 'rb-badge-toon');

  document.getElementById('rbName').textContent = item.name;
  document.getElementById('rbRole').textContent = isTwisted
    ? `Скорость: ${item.speed || '—'} · Механика: ${item.mechanic || '—'}`
    : `${item.rarity || 'Toon'} · Обитатель Гарденвью`;

  document.getElementById('rbAbilities').textContent = item.abilities || '';
  document.getElementById('rbLore').textContent = item.lore || '';

  const warnBox = document.getElementById('rbWarning');
  if (isTwisted && item.warning) {
    warnBox.hidden = false;
    document.getElementById('rbWarningText').textContent = item.warning;
  } else {
    warnBox.hidden = true;
  }

  // Sighting frame
  const frame = document.getElementById('rbArtFrame');
  frame.classList.toggle('is-twisted', isTwisted);
  const art = document.getElementById('rbArt');
  const fallback = document.getElementById('rbFallback');
  art.alt = item.name + (isTwisted ? ' — кадр наблюдения' : ' — архивный рендер');
  art.style.display = '';
  fallback.hidden = true;
  art.onerror = () => { art.style.display = 'none'; fallback.hidden = false; fallback.textContent = item.emoji || '❓'; };
  art.src = imageFor(item);
  document.getElementById('rbFallback').textContent = item.emoji || '❓';
  document.getElementById('rbCam').textContent = `${cam} // ${String(hour)}:${mins}:${secs}`;
  document.getElementById('rbStamp').textContent = isTwisted ? 'SUBJECT UNSTABLE' : 'ARCHIVE FILE';
  document.getElementById('rbTime').textContent = isTwisted ? `ЗАПИСЬ ${num} · ГАРДЕНВЬЮ` : `КАДР ${num} · ГАРДЕНВЬЮ`;

  // Trinket
  const trinket = item.trinket || {};
  document.getElementById('rbTrinketIcon').textContent = trinket.emoji || '🎁';
  document.getElementById('rbTrinketName').textContent = trinket.name || 'Тринкет исследователя';
  document.getElementById('rbTrinketDesc').textContent = trinket.desc || '';

  // Research flask
  const fill = document.getElementById('rbResearchFill');
  const liquid = document.getElementById('rbFlaskLiquid');
  const pctEl = document.getElementById('rbResearchPct');
  fill.style.width = '0%';
  pctEl.textContent = '0%';
  liquid.style.height = '0%';
  requestAnimationFrame(() => {
    fill.style.width = pct + '%';
    liquid.style.height = Math.max(12, pct) + '%';
    animateCounter(pctEl, 0, pct, 700);
  });
  document.getElementById('rbResearchNote').textContent = pct >= 100
    ? 'Досье изучено полностью — тринкет получен'
    : 'Досье изучено не полностью';

  lastFocusedEl = document.activeElement;
  document.body.classList.add('modal-open');
  overlay.classList.add('open');
  document.getElementById('researchBook').focus({ preventScroll: true });
}

function animateCounter(el, from, to, duration) {
  const start = performance.now();
  function tick(now) {
    const p = Math.min(1, (now - start) / duration);
    const ease = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(from + (to - from) * ease) + '%';
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function closeResearchModal() {
  const overlay = document.getElementById('researchOverlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  document.body.classList.remove('modal-open');
  if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
    lastFocusedEl.focus({ preventScroll: true });
  }
}

// Card click delegation (grids + keyboard)
document.addEventListener('click', (e) => {
  const trigger = e.target.closest('.btn-detail, .toon-card');
  if (!trigger) return;
  const holder = trigger.closest('.toon-card') || trigger;
  const kind = trigger.dataset.kind || holder.dataset.kind;
  const index = parseInt(trigger.dataset.index || holder.dataset.index, 10);
  if (!kind || Number.isNaN(index)) return;
  openResearchModal(kind, index);
});

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const card = e.target.closest && e.target.closest('.toon-card');
  if (!card || e.target.closest('.btn-detail')) return;
  e.preventDefault();
  const kind = card.dataset.kind;
  const index = parseInt(card.dataset.index, 10);
  if (kind && !Number.isNaN(index)) openResearchModal(kind, index);
});

if (document.getElementById('toonGrid')) renderToons();
if (document.getElementById('twistedGrid')) renderTwisteds();

// ====== TIMELINE ======
const timelineDots = document.querySelectorAll('.timeline-dot');
timelineDots.forEach(dot => {
  dot.addEventListener('click', () => {
    const targetId = dot.dataset.target;
    document.querySelectorAll('.timeline-content').forEach(c => c.classList.remove('active'));
    document.querySelectorAll('.timeline-dot').forEach(d => d.classList.remove('active'));
    const content = document.getElementById(targetId);
    if (content) content.classList.add('active');
    dot.classList.add('active');
  });
});
