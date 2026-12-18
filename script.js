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

// ====== TOONS ======
const toons = [
  { name: "Dandy", emoji: "🌈", role: "Главный тун", desc: "Основатель и душа Гарденвью. Добродушный и весёлый, он всегда рад новым гостям. Но за его улыбкой скрывается куда больше, чем кажется на первый взгляд." },
  { name: "Astro", emoji: "🌙", role: "Main Toon", desc: "Сонный и застенчивый астроном Гарденвью. Любит звёзды и космос, часто извиняется и старается никого не тревожить. Его тихий голос успокаивает даже в самые тёмные времена." },
  { name: "Pebble", emoji: "🪨", role: "Main Toon", desc: "Быстрый и выносливый камешек. Отвлекает Twisted и прикрывает товарищей, а ещё обожает скорость и всегда готов прийти на помощь." },
  { name: "Shelly", emoji: "🐚", role: "Main Toon", desc: "Изучает историю и древности Гарденвью. Любопытная и начитанная, она первой замечает странности и не боится задавать неудобные вопросы." },
  { name: "Sprout", emoji: "🌱", role: "Main Toon", desc: "Заботливый росточек, который любит помогать другим. Спокойный и надёжный, он всегда оказывается рядом в нужный момент." },
  { name: "Vee", emoji: "📺", role: "Main Toon", desc: "Звезда экрана и любимица публики. Уверена в себе и обожает внимание, но под яркой оболочкой прячет собственные страхи." },
  { name: "Goob", emoji: "🧶", role: "Main Toon", desc: "Дружелюбный и немного неуклюжий. Обожает обниматься и очень привязан к друзьям, ради которых готов на всё." },
  { name: "Boxten", emoji: "📦", role: "Common", desc: "Застенчивый и милый. Немного боится шума и старается держаться в тени, но в трудную минуту неожиданно становится смелым." },
  { name: "Poppy", emoji: "🌸", role: "Common", desc: "Жизнерадостная и яркая. Любит веселиться и заряжать окружающих позитивом, даже когда вокруг всё мрачно." },
  { name: "Blot", emoji: "🖤", role: "Common", desc: "Тихий и загадочный, предпочитает держаться в стороне. Отлично сливается с темнотой и умеет оставаться незамеченным." },
  { name: "Brightney", emoji: "💡", role: "Common", desc: "Маленький источник света в коридорах Гарденвью. Яркая и смелая, она освещает путь другим и не боится темноты." },
  { name: "Brusha", emoji: "🖌️", role: "Common", desc: "Творческая натура, которая любит рисовать. Немного рассеянная, зато очень добрая и всегда рада новым идеям." },
  { name: "Connie", emoji: "🎀", role: "Common", desc: "Скромная и вежливая. Обожает красивые вещи и старается быть аккуратной во всём, что делает." },
  { name: "Cosmo", emoji: "🍪", role: "Common", desc: "Весёлый и обаятельный. Любит угощать друзей и готов делиться последним, лишь бы всем было хорошо." },
  { name: "Finn", emoji: "🎣", role: "Common", desc: "Спокойный и наблюдательный. Умеет терпеливо ждать и замечает то, что другие пропускают." },
  { name: "Flutter", emoji: "🦋", role: "Common", desc: "Лёгкая и воздушная. Порхает по коридорам, любит цветы и солнечный свет, хотя в Гарденвью его не так много." },
  { name: "Gigi", emoji: "🎲", role: "Common", desc: "Азартная и непредсказуемая. Любит игры и риск, а её решения порой удивляют даже её саму." },
  { name: "Glisten", emoji: "🪞", role: "Common", desc: "Сияющая и уверенная в себе. Обожает быть в центре внимания и следит за тем, чтобы всегда выглядеть безупречно." },
  { name: "Looey", emoji: "🎈", role: "Common", desc: "Лёгкий на подъём и очень дружелюбный. Умеет поднять настроение любому и редко унывает." },
  { name: "Razzle & Dazzle", emoji: "🎭", role: "Common", desc: "Двое в одном. Вечно спорят, но при этом неразлучны, и вместе представляют собой гораздо большее, чем каждый по отдельности." },
  { name: "Rodger", emoji: "🔍", role: "Common", desc: "Настоящий детектив Гарденвью. Умный и въедливый, он пытается разобраться в тайнах комплекса и не верит пустым словам." },
  { name: "Scraps", emoji: "🧸", role: "Common", desc: "Самодельная и немного потрёпанная, но очень обаятельная. Любит мастерить и находить применение старым вещам." },
  { name: "Shrimpo", emoji: "🦐", role: "Common", desc: "Маленький, но с характером. Часто ворчит и злится, хотя под этим скрывается ранимое сердце." },
  { name: "Teagan", emoji: "☕", role: "Common", desc: "Воспитанная и спокойная. Любит чай и уютные беседы, умеет выслушать и дать мудрый совет." },
  { name: "Tisha", emoji: "🧻", role: "Common", desc: "Аккуратная и заботливая. Следит за чистотой в Гарденвью и не выносит беспорядка." },
  { name: "Toodles", emoji: "📖", role: "Common", desc: "Немного чудаковатая и очень умная. Обожает загадки и старые книги, а ещё любит учить других тому, что знает сама." },
  { name: "Yatta", emoji: "✨", role: "Common", desc: "Энергичная и шумная. Обожает быть в центре событий и заражает всех своим энтузиазмом." },
  { name: "Rudie", emoji: "🦌", role: "Event", desc: "Праздничный и добродушный. Появляется в Гарденвью в особые дни и приносит с собой немного волшебства." },
  { name: "Ginger", emoji: "🍬", role: "Event", desc: "Сладкая и озорная. Любит угощения и праздники, а ещё обожает подшучивать над друзьями." },
  { name: "Coal", emoji: "⚫", role: "Event", desc: "Тёмный и загадочный. Кажется суровым, но на самом деле не так прост, как хочет казаться." },
  { name: "Bobette", emoji: "❄️", role: "Event", desc: "Холодная снаружи, но тёплая внутри. Любит зиму и снег, которые напоминают ей о доме." },
  { name: "Eggson", emoji: "🥚", role: "Event", desc: "Маленький и хрупкий, но очень любопытный. Постоянно ищет приключения и попадает в забавные истории." },
  { name: "Flyte", emoji: "🪁", role: "Event", desc: "Мечтательный и лёгкий. Любит смотреть на небо и верить, что однажды сможет взлететь по-настоящему." },
  { name: "Cocoa", emoji: "🍫", role: "Event", desc: "Тёплая и уютная. Любит глинтвейн и посиделки у камина, а ещё обожает угощать гостей." },
  { name: "Bassie", emoji: "🐟", role: "Event", desc: "Забавная и шустрая. Любит воду и рыбалку, а ещё умеет постоять за себя." },
  { name: "Ribecca", emoji: "🧩", role: "Event", desc: "Немного странная и очень загадочная. Любит головоломки и всё, что требует размышлений." },
  { name: "Soulvester", emoji: "👻", role: "Event", desc: "Призрачный и таинственный. Появляется в особые ночи и хранит секреты, которые лучше не тревожить." },
  { name: "Eclipse", emoji: "🌑", role: "Event", desc: "Редкий и загадочный. Символизирует затмение и всё, что скрыто в тени." },
  { name: "Gourdy", emoji: "🎃", role: "Event", desc: "Праздничный и немного жуткий. Любит осень и Хэллоуин, а ещё обожает пугать прохожих." },
  { name: "Dyle", emoji: "🦎", role: "Lethal (OA-001)", desc: "Хозяин магазинчика Dyle's Store. Харизматичный и опасный торговец, который знает гораздо больше, чем говорит." },
  { name: "Dessa", emoji: "🧪", role: "Lethal (OA-003)", desc: "Учёный (секретный персонаж) из закрытой лаборатории комплекса, проводящий опыты над ихором. Пытается понять природу Twisteds и найти способ их остановить." },
  { name: "Dioda", emoji: "⚡", role: "Lethal (OA-002)", desc: "Механический тун-эксперимент, созданный для контроля ихора. Непредсказуем и опасен, но всё ещё хранит искру жизни внутри." }
];

function toImagePath(name) {
  return 'images/' + name.toLowerCase()
    .replace(/ & /g, '_')
    .replace(/ /g, '_')
    .replace(/'/g, '') + '.png';
}

function renderToons() {
  const grid = document.getElementById('toonGrid');
  if (!grid) return;
  grid.innerHTML = toons.map((t, i) => {
    const imgPath = toImagePath(t.name);
    return `
      <div class="toon-card">
        <div class="toon-img-wrap">
          <img src="${imgPath}" alt="${t.name}" class="toon-img"
               onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
          <span class="toon-emoji" style="display:none;">${t.emoji}</span>
        </div>
        <h4>${t.name}</h4>
        <div class="role">${t.role}</div>
        <button class="btn-detail" data-index="${i}">Подробнее</button>
      </div>
    `;
  }).join('');
}

function openModal(index) {
  const t = toons[index];
  let modal = document.getElementById('toonModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'toonModal';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal">
        <button class="modal-close">&times;</button>
        <h3></h3>
        <p></p>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('.modal-close').addEventListener('click', () => modal.classList.remove('open'));
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });
  }
  modal.querySelector('h3').textContent = t.name;
  modal.querySelector('p').textContent = t.desc;
  modal.classList.add('open');
}

document.addEventListener('click', (e) => {
  if (e.target.classList.contains('btn-detail')) {
    openModal(parseInt(e.target.dataset.index));
  }
});

if (document.getElementById('toonGrid')) renderToons();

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
