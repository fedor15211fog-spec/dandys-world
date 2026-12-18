// ============ DANDY'S WORLD — CHAT v3 ============
// 42 персонажа, база 500+ реплик, одиночный и групповой чат, localStorage, прокси

const AI_CONFIG = {
  enabled: false,                    // true — включить ИИ (после настройки прокси)
  useProxy: true,                    // true — через прокси (безопасно)
  proxyUrl: 'https://dandy-proxy.ВАШ_СУБДОМЕН.workers.dev',
  provider: 'groq',
  apiKey: '',
  model: 'llama-3.1-8b-instant'
};

const STORAGE = {
  history: 'dw_chat_history_v3',
  settings: 'dw_chat_settings_v3',
  maxMessages: 80
};

// ============ ПРЕСЕТЫ ЛИЧНОСТИ ============
const PERSONALITY_PRESETS = {
  canon: {
    label: '🎮 Канон',
    temperature: 0.8,
    instruction: 'Отвечай ровно так, как этот персонаж вёл бы себя в игре. Соблюдай его характер, манеру речи и мировоззрение.'
  },
  friendly: {
    label: '💖 Дружелюбный',
    temperature: 0.9,
    instruction: 'Будь особенно тёплым, поддерживающим и ободряющим. Хвали собеседника, предлагай помощь, будь позитивным.'
  },
  dark: {
    label: '🌑 Мрачный',
    temperature: 0.7,
    instruction: 'Говори загадочно, намекай на тёмные тайны Ихора и Гарденвью, поддерживай жутковатую атмосферу. Не раскрывай секреты прямо.'
  },
  chaotic: {
    label: '🌀 Хаотичный',
    temperature: 1.2,
    instruction: 'Будь непредсказуемым, шути, иногда ломай четвёртую стену, дурачься. Странные ассоциации и неожиданные повороты приветствуются.'
  },
  roleplay: {
    label: '🎭 Ролевой',
    temperature: 0.9,
    instruction: 'Оставайся глубоко в роли. Используй *действия в звёздочках* (например: *улыбается и машет рукой*), описывай, что твой персонаж делает и чувствует.'
  }
};

const CHARACTERS = window.CHAT_CHARACTERS || {};
const CHAR_KEYS = Object.keys(CHARACTERS);

const CATEGORY_LABELS = {
  main: '⭐ Main Toons',
  common: '🎭 Common Toons',
  event: '🎉 Event Toons',
  lethal: '☠️ Lethal Toons'
};

// ============ СОСТОЯНИЕ ============
let currentKey = 'dandy';
let settings = loadSettings();
let messages = [];
let isSending = false;
let groupMembers = [];
let usedLines = {};
let lastGroupSpeaker = null;
let lastGroupReply = '';

function loadSettings() {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE.settings) || '{}');
    return {
      preset: s.preset || 'canon',
      mode: s.mode === 'group' ? 'group' : 'single',
      group: Array.isArray(s.group) ? s.group.filter(k => CHARACTERS[k]) : []
    };
  } catch {
    return { preset: 'canon', mode: 'single', group: [] };
  }
}
function saveSettings() {
  localStorage.setItem(STORAGE.settings, JSON.stringify(settings));
}
function historyKey() {
  if (settings.mode === 'group') return 'group:' + [...groupMembers].sort().join('+');
  return 'char:' + currentKey;
}
function loadHistory(key) {
  try {
    const all = JSON.parse(localStorage.getItem(STORAGE.history) || '{}');
    return all[key] || [];
  } catch { return []; }
}
function saveHistory(key, msgs) {
  try {
    const all = JSON.parse(localStorage.getItem(STORAGE.history) || '{}');
    all[key] = msgs.slice(-STORAGE.maxMessages);
    localStorage.setItem(STORAGE.history, JSON.stringify(all));
  } catch (e) { console.warn('localStorage full', e); }
}
function clearHistory(key) {
  try {
    const all = JSON.parse(localStorage.getItem(STORAGE.history) || '{}');
    delete all[key];
    localStorage.setItem(STORAGE.history, JSON.stringify(all));
  } catch {}
}

// ============ ТЕМЫ И ТРИГГЕРЫ ============
const TOPIC_RULES = [
  { topic: 'greeting', re: /(привет|здоров|хай\b|ку\b|доброе утро|добрый день|добрый вечер|прив\b|hello|hi\b)/i },
  { topic: 'ichor', re: /(ихор|ихора|ихором|ихоре|веществ|субстанц|чёрн[а-я]* жиж|черн[а-я]* жиж)/i },
  { topic: 'twisted', re: /(twisted|твистед|твистеды|твистедов|монстр|чудовищ|искаж|мутант)/i },
  { topic: 'gardenview', re: /(гарденвью|gardenview|комплекс|центр\b|архив|коридор|оранжере)/i },
  { topic: 'panic', re: /(паник|страшно|боюсь|боишься|бежать|беги|спас|помог|умира|погон|убег|опасн|прячь)/i },
  { topic: 'joke', re: /(шутк|анекдот|смешн|рассмеш|пошути|весел|прикол)/i },
  { topic: 'food', re: /(еда|поесть|голод|печень|какао|шоколад|чай\b|готов|рецепт|угощ|сладк|пирог)/i },
  { topic: 'self', re: /(кто ты|ты кто|расскажи о себе|о себе|твой характер|что умеешь|как тебя зовут|твоё имя)/i }
];

const NAME_ALIASES = {
  dandy: ['денди', 'dandy'],
  astro: ['астро', 'astro'],
  pebble: ['пеббл', 'pebble'],
  shelly: ['шелли', 'shelly'],
  sprout: ['спраут', 'sprout'],
  vee: ['ви ', 'vee', 'ви,', 'ви!'],
  goob: ['губ', 'goob'],
  boxten: ['бокстен', 'boxten'],
  poppy: ['поппи', 'poppy'],
  blot: ['блот', 'blot'],
  brightney: ['брайтни', 'brightney'],
  brusha: ['браша', 'brusha'],
  connie: ['конни', 'connie'],
  cosmo: ['космо', 'cosmo'],
  finn: ['финн', 'finn'],
  flutter: ['флаттер', 'flutter'],
  gigi: ['гиги', 'gigi'],
  glisten: ['глистен', 'glisten'],
  looey: ['луи', 'looey'],
  razzle_dazzle: ['рэззл', 'дэззл', 'razzle', 'dazzle'],
  rodger: ['роджер', 'rodger'],
  scraps: ['скрапс', 'scraps'],
  shrimpo: ['шримпо', 'shrimpo'],
  teagan: ['тиган', 'teagan'],
  tisha: ['тиша', 'tisha'],
  toodles: ['тудлз', 'toodles'],
  yatta: ['ятта', 'yatta'],
  rudie: ['руди', 'rudie'],
  ginger: ['джинджер', 'ginger'],
  coal: ['коул', 'coal'],
  bobette: ['бобетт', 'bobette'],
  eggson: ['эггсон', 'eggson'],
  flyte: ['флайт', 'flyte'],
  cocoa: ['коко', 'cocoa'],
  bassie: ['бэсси', 'bassie'],
  ribecca: ['рибекка', 'ribecca'],
  soulvester: ['соулвестр', 'soulvester'],
  eclipse: ['эклипс', 'eclipse'],
  gourdy: ['горди', 'gourdy'],
  dyle: ['дайл', 'dyle'],
  dessa: ['дэсса', 'dessa'],
  dioda: ['диода', 'dioda']
};

function detectTopic(text) {
  const lower = text.toLowerCase();
  for (const rule of TOPIC_RULES) {
    if (rule.re.test(lower)) return rule.topic;
  }
  return null;
}

function detectMention(text) {
  const lower = ' ' + text.toLowerCase() + ' ';
  for (const [key, aliases] of Object.entries(NAME_ALIASES)) {
    if (key === currentKey) continue;
    for (const a of aliases) {
      if (lower.includes(a)) return key;
    }
  }
  return null;
}

function pickLine(key, topic) {
  const c = CHARACTERS[key];
  if (!c) return '';
  const pool = (c.replies && c.replies[topic]) || null;
  if (pool && pool.length) {
    usedLines[key] = usedLines[key] || {};
    const used = usedLines[key][topic] || (usedLines[key][topic] = []);
    let available = pool.map((_, i) => i).filter(i => !used.includes(i));
    if (!available.length) {
      usedLines[key][topic] = [];
      available = pool.map((_, i) => i);
    }
    const idx = available[Math.floor(Math.random() * available.length)];
    used.push(idx);
    return pool[idx];
  }
  return '';
}

function scriptedReply(text, key) {
  key = key || currentKey;
  const c = CHARACTERS[key];
  if (!c) return '…';

  const topic = detectTopic(text);
  const mention = detectMention(text);

  if (mention && Math.random() < 0.75) {
    const line = pickLine(key, 'others');
    if (line) return line;
  }
  if (topic) {
    const line = pickLine(key, topic);
    if (line) return line;
  }
  if (c.fallback && c.fallback.length) {
    return c.fallback[Math.floor(Math.random() * c.fallback.length)];
  }
  return '…';
}

function groupReaction(key, otherKey, otherText) {
  const c = CHARACTERS[key];
  const other = CHARACTERS[otherKey];
  const otherName = other ? other.name : 'друг';
  if (c && c.group && c.group.length) {
    const tpl = c.group[Math.floor(Math.random() * c.group.length)];
    return tpl.replace(/\{name\}/g, otherName);
  }
  return scriptedReply(otherText, key);
}

// ============ UI ============
function buildChatWidget() {
  if (document.getElementById('chatWidget')) return;
  if (!CHAR_KEYS.length) return;

  const widget = document.createElement('div');
  widget.id = 'chatWidget';
  widget.innerHTML = `
    <button id="chatToggle" class="chat-toggle" aria-label="Открыть чат">💬</button>
    <div id="chatPanel" class="chat-panel">
      <div class="chat-header">
        <select id="chatCharacterSelect" class="chat-select"></select>
        <div id="chatGroupTitle" class="chat-group-badge" hidden>Групповой чат</div>
        <button id="chatClose" class="chat-close" type="button" aria-label="Закрыть чат">×</button>
      </div>

      <div class="chat-mode-tabs" role="tablist">
        <button class="chat-mode-btn" id="modeSingle" type="button" role="tab">👤 Один на один</button>
        <button class="chat-mode-btn" id="modeGroup" type="button" role="tab">👥 Групповой чат</button>
      </div>

      <div class="chat-group-panel" id="chatGroupPanel">
        <div class="chat-group-hint">Выбери 2+ персонажа — они будут отвечать по очереди:</div>
        <div class="chat-group-chips" id="chatGroupChips"></div>
        <div class="chat-group-list" id="chatGroupList"></div>
        <div class="chat-group-actions">
          <button type="button" id="groupSelectAll">Выбрать всех</button>
          <button type="button" id="groupClearAll">Сбросить</button>
          <button type="button" class="primary" id="groupApply">Создать чат</button>
        </div>
      </div>

      <div class="chat-toolbar">
        <select id="chatPresetSelect" class="chat-preset-select"></select>
        <button id="chatClear" class="chat-clear-btn" type="button">Очистить</button>
      </div>
      <div id="chatMessages" class="chat-messages"></div>
      <div class="chat-input-row">
        <input id="chatInput" class="chat-input" type="text" placeholder="Напиши сообщение..." autocomplete="off">
        <button id="chatSend" class="chat-send" type="button" aria-label="Отправить">➤</button>
      </div>
      <div class="chat-status" id="chatStatus">Скриптовый режим</div>
    </div>
  `;
  document.body.appendChild(widget);

  const select = document.getElementById('chatCharacterSelect');
  const groups = {};
  Object.entries(CATEGORY_LABELS).forEach(([cat, label]) => {
    const og = document.createElement('optgroup');
    og.label = label;
    groups[cat] = og;
  });
  Object.entries(CHARACTERS).forEach(([key, c]) => {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = `${c.emoji} ${c.name}`;
    (groups[c.category] || groups.common).appendChild(opt);
  });
  Object.values(groups).forEach(g => select.appendChild(g));
  select.value = currentKey;

  const presetSelect = document.getElementById('chatPresetSelect');
  Object.entries(PERSONALITY_PRESETS).forEach(([key, p]) => {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = p.label;
    presetSelect.appendChild(opt);
  });
  presetSelect.value = settings.preset;

  if (settings.group.length >= 2) groupMembers = [...settings.group];
  buildGroupPicker();

  document.getElementById('chatToggle').addEventListener('click', () => {
    const panel = document.getElementById('chatPanel');
    panel.classList.toggle('open');
    if (panel.classList.contains('open')) {
      document.getElementById('chatInput').focus();
      updateStatus();
    }
  });
  document.getElementById('chatClose').addEventListener('click', () => {
    document.getElementById('chatPanel').classList.remove('open');
  });

  select.addEventListener('change', (e) => {
    currentKey = e.target.value;
    if (settings.mode === 'single') loadConversation();
  });

  presetSelect.addEventListener('change', (e) => {
    settings.preset = e.target.value;
    saveSettings();
  });

  document.getElementById('modeSingle').addEventListener('click', () => switchMode('single'));
  document.getElementById('modeGroup').addEventListener('click', () => switchMode('group'));

  document.getElementById('chatClear').addEventListener('click', () => {
    clearHistory(historyKey());
    messages = [];
    document.getElementById('chatMessages').innerHTML = '';
    startConversation();
  });

  document.getElementById('chatSend').addEventListener('click', sendMessage);
  document.getElementById('chatInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage();
  });

  if (settings.mode === 'group' && settings.group.length >= 2) {
    groupMembers = [...settings.group];
  } else if (settings.mode === 'group') {
    settings.mode = 'single';
  }
  applyModeUI();
  loadConversation();
  updateStatus();
}

function buildGroupPicker() {
  const list = document.getElementById('chatGroupList');
  if (!list) return;
  list.innerHTML = Object.entries(CHARACTERS).map(([key, c]) => `
    <label class="chat-pick" data-key="${key}">
      <input type="checkbox" value="${key}" ${groupMembers.includes(key) ? 'checked' : ''}>
      <span>${c.emoji} ${escapeHtml(c.name)}</span>
    </label>
  `).join('');

  list.addEventListener('change', (e) => {
    const input = e.target.closest('input[type="checkbox"]');
    if (!input) return;
    const key = input.value;
    if (input.checked) {
      if (!groupMembers.includes(key)) groupMembers.push(key);
    } else {
      groupMembers = groupMembers.filter(k => k !== key);
    }
    input.closest('.chat-pick').classList.toggle('checked', input.checked);
    renderGroupChips();
  });

  document.getElementById('groupSelectAll').addEventListener('click', () => {
    groupMembers = [...CHAR_KEYS];
    syncGroupCheckboxes();
    renderGroupChips();
  });
  document.getElementById('groupClearAll').addEventListener('click', () => {
    groupMembers = [];
    syncGroupCheckboxes();
    renderGroupChips();
  });
  document.getElementById('groupApply').addEventListener('click', () => {
    if (groupMembers.length < 2) {
      setStatus('⚠️ Выбери минимум 2 персонажа', '#f6b83c', true);
      return;
    }
    settings.group = [...groupMembers];
    settings.mode = 'group';
    saveSettings();
    applyModeUI();
    loadConversation();
    updateStatus();
  });

  renderGroupChips();
}

function syncGroupCheckboxes() {
  document.querySelectorAll('#chatGroupList input[type="checkbox"]').forEach(cb => {
    cb.checked = groupMembers.includes(cb.value);
    cb.closest('.chat-pick').classList.toggle('checked', cb.checked);
  });
}

function renderGroupChips() {
  const chips = document.getElementById('chatGroupChips');
  if (!chips) return;
  chips.innerHTML = groupMembers.map(k => {
    const c = CHARACTERS[k];
    return `<span class="chat-chip">${c.emoji} ${escapeHtml(c.name)}<button type="button" data-remove="${k}" aria-label="Убрать ${escapeHtml(c.name)}">×</button></span>`;
  }).join('') || '<span class="chat-chip" style="opacity:.6">Пока никого не выбрано</span>';

  chips.querySelectorAll('[data-remove]').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.remove;
      groupMembers = groupMembers.filter(x => x !== k);
      syncGroupCheckboxes();
      renderGroupChips();
    });
  });
}

function switchMode(mode) {
  if (mode === 'group' && groupMembers.length < 2 && settings.group.length >= 2) {
    groupMembers = [...settings.group];
    syncGroupCheckboxes();
    renderGroupChips();
  }
  if (mode === 'group' && groupMembers.length < 2) {
    settings.mode = 'group';
    applyModeUI();
    setStatus('👥 Выбери минимум 2 персонажа и нажми «Создать чат»', '#f6b83c', true);
    return;
  }
  settings.mode = mode;
  if (mode === 'group') settings.group = [...groupMembers];
  saveSettings();
  applyModeUI();
  loadConversation();
  updateStatus();
}

function applyModeUI() {
  const isGroup = settings.mode === 'group';
  document.getElementById('modeSingle').classList.toggle('active', !isGroup);
  document.getElementById('modeGroup').classList.toggle('active', isGroup);
  document.getElementById('modeGroup').classList.toggle('danger', isGroup);
  document.getElementById('chatGroupPanel').classList.toggle('open', isGroup);
  document.getElementById('chatCharacterSelect').hidden = isGroup;
  const title = document.getElementById('chatGroupTitle');
  title.hidden = !isGroup;
  title.textContent = isGroup
    ? `👥 ${groupMembers.length} участник${groupMembers.length > 1 && groupMembers.length < 5 ? 'а' : 'ов'}`
    : '';
  document.getElementById('chatInput').placeholder = isGroup
    ? 'Напиши всем сразу...'
    : 'Напиши сообщение...';
}

function loadConversation() {
  const box = document.getElementById('chatMessages');
  if (!box) return;
  box.innerHTML = '';
  messages = [];
  const key = historyKey();
  const stored = loadHistory(key);

  if (stored.length) {
    messages = stored.map(m => ({ ...m }));
    messages.forEach(m => renderStoredMessage(m));
    scrollMessages();
    return;
  }
  startConversation();
}

function startConversation() {
  if (settings.mode === 'group' && groupMembers.length >= 2) {
    const starters = shuffle([...groupMembers]).slice(0, Math.min(3, groupMembers.length));
    starters.forEach((k, i) => {
      const c = CHARACTERS[k];
      setTimeout(() => {
        const text = i === 0 ? c.greeting : pickLine(k, 'greeting') || c.greeting;
        addMessage('bot', text, k);
        messages.push({ role: 'assistant', content: text, character: k });
        saveHistory(historyKey(), messages);
      }, 220 * i);
    });
    return;
  }
  const c = CHARACTERS[currentKey];
  if (!c) return;
  addMessage('bot', c.greeting, currentKey);
  messages.push({ role: 'assistant', content: c.greeting, character: currentKey });
  saveHistory(historyKey(), messages);
}

function renderStoredMessage(m) {
  if (m.role === 'assistant') {
    addMessage('bot', m.content, m.character || (settings.mode === 'group' ? groupMembers[0] : currentKey), false);
  } else {
    addMessage('user', m.content, null, false);
  }
}

function updateStatus() {
  const el = document.getElementById('chatStatus');
  if (!el) return;
  const mode = settings.mode === 'group'
    ? `👥 Групповой чат · ${groupMembers.length}`
    : '👤 Один на один';
  if (!AI_CONFIG.enabled) {
    setStatus(`📜 Скриптовый режим · ${mode}`, '#a7d7b8');
  } else if (AI_CONFIG.useProxy && AI_CONFIG.proxyUrl.includes('ВАШ_СУБДОМЕН')) {
    setStatus(`⚠️ Прокси не настроен — скриптовый режим · ${mode}`, '#f6b83c');
  } else if (AI_CONFIG.useProxy) {
    setStatus(`🤖 ИИ через прокси · ${mode}`, '#5cc0eb');
  } else {
    setStatus(`🤖 ИИ (прямой ключ) · ${mode}`, '#ff6ec7');
  }
}

function setStatus(text, color, temporary) {
  const el = document.getElementById('chatStatus');
  if (!el) return;
  el.textContent = text;
  el.style.color = color;
  if (temporary) {
    clearTimeout(setStatus._t);
    setStatus._t = setTimeout(updateStatus, 2600);
  }
}

function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

function addMessage(who, text, charKey, animate = true) {
  const box = document.getElementById('chatMessages');
  if (!box) return;
  const div = document.createElement('div');
  const isGroup = settings.mode === 'group';
  const c = CHARACTERS[charKey || currentKey] || { emoji: '💬', name: 'Неизвестный' };

  if (who === 'bot') {
    if (isGroup) {
      const variants = ['', 'alt-a', 'alt-b', 'alt-c'];
      const v = variants[hashName(c.name) % variants.length];
      div.className = `chat-msg chat-msg-bot chat-msg-group ${v}`.trim();
      div.innerHTML = `
        <div class="chat-msg-head"><span class="chat-avatar">${c.emoji}</span><span>${escapeHtml(c.name)}</span></div>
        <div class="chat-msg-body"><span class="chat-text">${escapeHtml(text)}</span></div>
      `;
    } else {
      div.className = 'chat-msg chat-msg-bot';
      div.innerHTML = `<span class="chat-avatar">${c.emoji}</span><span class="chat-text">${escapeHtml(text)}</span>`;
    }
  } else {
    div.className = 'chat-msg chat-msg-user';
    div.innerHTML = `<span class="chat-text">${escapeHtml(text)}</span>`;
  }
  if (!animate) div.style.animation = 'none';
  box.appendChild(div);
  scrollMessages();
}

function hashName(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function scrollMessages() {
  const box = document.getElementById('chatMessages');
  if (box) box.scrollTop = box.scrollHeight;
}

async function sendMessage() {
  if (isSending) return;
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text) return;

  if (settings.mode === 'group' && groupMembers.length < 2) {
    setStatus('⚠️ Выбери минимум 2 персонажа для группового чата', '#f6b83c', true);
    return;
  }

  input.value = '';
  addMessage('user', text);
  messages.push({ role: 'user', content: text });
  saveHistory(historyKey(), messages);

  isSending = true;
  try {
    if (settings.mode === 'group') {
      await sendGroupReplies(text);
    } else {
      await sendSingleReply(text);
    }
  } finally {
    isSending = false;
    removeAllTyping();
  }
}

async function sendSingleReply(text) {
  addTypingIndicator(currentKey);
  let reply;
  if (canUseAI()) {
    reply = await askAI(text, currentKey);
  } else {
    await sleep(420 + Math.random() * 700);
    reply = scriptedReply(text, currentKey);
  }
  removeTypingIndicator(currentKey);
  addMessage('bot', reply, currentKey);
  messages.push({ role: 'assistant', content: reply, character: currentKey });
  saveHistory(historyKey(), messages);
}

async function sendGroupReplies(text) {
  const participants = [...groupMembers];
  const shuffled = shuffle(participants);
  const maxResponders = Math.min(3, participants.length);
  const count = 2 + (participants.length > 3 && Math.random() < 0.45 ? 1 : 0);
  const responders = shuffled.slice(0, Math.min(count, maxResponders));

  let previousText = text;
  let previousSpeaker = null;

  for (let i = 0; i < responders.length; i++) {
    const key = responders[i];
    const reactingToBot = i > 0 && previousSpeaker && Math.random() < 0.55;

    addTypingIndicator(key);
    await sleep(500 + Math.random() * 900);
    removeTypingIndicator(key);

    let reply;
    if (reactingToBot) {
      reply = groupReaction(key, previousSpeaker, previousText);
    } else if (i === 0 && canUseAI()) {
      reply = await askAI(text, key);
    } else {
      reply = scriptedReply(text, key);
    }

    addMessage('bot', reply, key);
    messages.push({ role: 'assistant', content: reply, character: key });
    saveHistory(historyKey(), messages);

    previousText = reply;
    previousSpeaker = key;
    lastGroupSpeaker = key;
    lastGroupReply = reply;

    // Иногда третий участник встревает с короткой репликой
    if (i === 0 && participants.length > 2 && Math.random() < 0.3) {
      const extraKey = shuffled.find(k => !responders.slice(0, i + 1).includes(k));
      if (extraKey) {
        addTypingIndicator(extraKey);
        await sleep(350 + Math.random() * 600);
        removeTypingIndicator(extraKey);
        const extra = groupReaction(extraKey, key, reply);
        addMessage('bot', extra, extraKey);
        messages.push({ role: 'assistant', content: extra, character: extraKey });
        saveHistory(historyKey(), messages);
      }
    }
  }
}

function canUseAI() {
  return AI_CONFIG.enabled &&
    ((AI_CONFIG.useProxy && AI_CONFIG.proxyUrl && !AI_CONFIG.proxyUrl.includes('ВАШ_СУБДОМЕН')) ||
      (!AI_CONFIG.useProxy && AI_CONFIG.apiKey && AI_CONFIG.apiKey.length > 10));
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function addTypingIndicator(charKey) {
  const box = document.getElementById('chatMessages');
  if (!box) return;
  removeTypingIndicator(charKey);
  const c = CHARACTERS[charKey] || { emoji: '💬', name: '...' };
  const div = document.createElement('div');
  div.id = 'typing-' + charKey;
  div.className = 'chat-msg chat-msg-bot chat-typing';
  if (settings.mode === 'group') {
    div.innerHTML = `<span class="chat-avatar">${c.emoji}</span><span class="chat-text"><span class="typing-name">${escapeHtml(c.name)}</span>печатает<span class="dots">...</span></span>`;
  } else {
    div.innerHTML = '<span class="chat-text">печатает<span class="dots">...</span></span>';
  }
  box.appendChild(div);
  scrollMessages();
}
function removeTypingIndicator(charKey) {
  const el = document.getElementById('typing-' + charKey);
  if (el) el.remove();
}
function removeAllTyping() {
  document.querySelectorAll('.chat-typing').forEach(el => el.remove());
}

function getSystemPrompt(key) {
  const c = CHARACTERS[key || currentKey];
  const preset = PERSONALITY_PRESETS[settings.preset] || PERSONALITY_PRESETS.canon;
  const inGroup = settings.mode === 'group';
  return `Ты — ${c.name} из игры "Dandy's World" (Мир Денди, Roblox).

Характер: ${c.personality}

${preset.instruction}

${inGroup ? 'Ты сейчас в групповом чате с другими тунами и человеком. Реагируй на реплики живо, можешь обращаться к другим по именам, но не говори за них.' : ''}

Правила ответа:
- Отвечай ТОЛЬКО на русском
- Оставайся в роли всегда, никогда не упоминай, что ты ИИ
- Отвечай 1-3 предложениями, коротко и живо
- Будь игривым, соответствуй энергии персонажа
- Можешь использовать эмодзи`;
}

async function askAI(userText, key) {
  const sysPrompt = getSystemPrompt(key);
  const history = messages.slice(-10).map(m => ({
    role: m.role === 'assistant' ? 'assistant' : 'user',
    content: m.content
  }));

  const body = {
    model: AI_CONFIG.model,
    messages: [
      { role: 'system', content: sysPrompt },
      ...history
    ],
    temperature: (PERSONALITY_PRESETS[settings.preset] || PERSONALITY_PRESETS.canon).temperature,
    max_tokens: 200
  };

  try {
    let url, headers;
    if (AI_CONFIG.useProxy) {
      url = AI_CONFIG.proxyUrl;
      headers = { 'Content-Type': 'application/json' };
    } else if (AI_CONFIG.provider === 'groq') {
      url = 'https://api.groq.com/openai/v1/chat/completions';
      headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${AI_CONFIG.apiKey}` };
    } else if (AI_CONFIG.provider === 'openai') {
      url = 'https://api.openai.com/v1/chat/completions';
      headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${AI_CONFIG.apiKey}` };
    } else {
      return scriptedReply(userText, key);
    }

    const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
    if (!res.ok) {
      const errText = await res.text();
      console.error('API error:', res.status, errText);
      return scriptedReply(userText, key) + ` (ИИ недоступен: ${res.status}. Отвечаю скриптом.)`;
    }
    const data = await res.json();
    if (data.error) {
      console.error('API error body:', data.error);
      return scriptedReply(userText, key) + ' (ошибка ИИ, отвечаю скриптом)';
    }
    return data.choices?.[0]?.message?.content?.trim() || scriptedReply(userText, key);
  } catch (err) {
    console.error('AI request failed:', err);
    return scriptedReply(userText, key) + ' (сеть недоступна, отвечаю скриптом)';
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', buildChatWidget);
} else {
  buildChatWidget();
}
