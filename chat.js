/* ═══════════════════════════════════════════════════════════
   HUMAN AFTER ALL — Global Survivor Chat
   Powered by Supabase Realtime

   SETUP (3 minutes):
   ──────────────────────────────────────────────────────────
   1. Go to https://supabase.com → create a free project
   2. Open SQL Editor and run:

      create table chat_messages (
        id         bigint generated always as identity primary key,
        name       text not null,
        text       text not null,
        user_id    text not null,
        created_at timestamptz default now()
      );
      alter table chat_messages enable row level security;
      create policy "Anyone can read"   on chat_messages for select using (true);
      create policy "Anyone can insert" on chat_messages for insert with check (true);

   3. Go to Project Settings → API and paste your values below:
   ═══════════════════════════════════════════════════════════ */

// ── STEP 1: PASTE YOUR SUPABASE CREDENTIALS HERE ────────────
const SUPABASE_URL  = '';   // e.g. 'https://xyzxyz.supabase.co'
const SUPABASE_ANON = '';   // Your anon/public key
// ────────────────────────────────────────────────────────────

/* ── CONFIGURATION ──────────────────────────────────────── */
const CHAT_CONFIG = {
  maxMessages: 80,     // Messages to load on start
  maxInputLen: 280,    // Max message characters
  maxNameLen:   24,    // Max callsign characters
  rateLimit:  3000,    // Minimum ms between sends
};

/* ── DOM REFS ────────────────────────────────────────────── */
const el = {
  widget:       document.getElementById('chatWidget'),
  messages:     document.getElementById('chatMessages'),
  empty:        document.getElementById('chatEmpty'),
  nameInput:    document.getElementById('chatName'),
  msgInput:     document.getElementById('chatMsgInput'),
  sendBtn:      document.getElementById('chatSendBtn'),
  statusDot:    document.getElementById('chatStatusDot'),
  statusText:   document.getElementById('chatStatusText'),
  onlineCount:  document.getElementById('chatOnlineCount'),
  setupOverlay: document.getElementById('chatSetupOverlay'),
};

/* ── GUARD: show overlay if not configured ──────────────── */
if (!SUPABASE_URL || !SUPABASE_ANON) {
  el.setupOverlay?.classList.add('visible');
  setStatus('offline', 'Supabase not configured');
} else {
  initChat();
}

/* ══════════════════════════════════════════════════════════
   INIT
══════════════════════════════════════════════════════════ */
async function initChat() {
  setStatus('connecting', 'Connecting…');

  try {
    // Load Supabase JS client from CDN (ESM)
    const { createClient } = await import(
      'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'
    );

    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON);

    // ── Restore session ──────────────────────────────────
    const userId   = getOrCreateUserId();
    const userName = getSavedName();
    if (el.nameInput) el.nameInput.value = userName;
    updateNameBadge(userName);

    // ── Load existing messages ───────────────────────────
    const { data: existing, error: loadErr } = await supabase
      .from('chat_messages')
      .select('*')
      .order('created_at', { ascending: true })
      .limit(CHAT_CONFIG.maxMessages);

    if (loadErr) throw loadErr;

    (existing || []).forEach(msg => appendMessage(msg, false));
    scrollToBottom();
    setStatus('online', 'Connected');
    enableInput();

    // ── Real-time subscription ───────────────────────────
    supabase
      .channel('chat_messages_channel')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'chat_messages' },
        payload => {
          const msg = payload.new;
          // Avoid duplicate if it's our own message echoed back
          if (document.querySelector(`[data-key="${msg.id}"]`)) return;
          appendMessage(msg, true);
        }
      )
      .subscribe(status => {
        if (status === 'SUBSCRIBED') {
          setStatus('online', 'Live');
        }
      });

    // ── Send ─────────────────────────────────────────────
    let lastSendTime = 0;

    async function sendMessage() {
      const text = el.msgInput?.value.trim();
      const name = el.nameInput?.value.trim() || 'Anonymous Survivor';

      if (!text || text.length > CHAT_CONFIG.maxInputLen) return;

      const now = Date.now();
      if (now - lastSendTime < CHAT_CONFIG.rateLimit) {
        flashInput();
        return;
      }
      lastSendTime = now;

      saveName(name);
      updateNameBadge(name);

      const payload = {
        name:    sanitize(name),
        text:    sanitize(text),
        user_id: userId,
      };

      // Optimistic UI: show message immediately
      const tempId = 'temp_' + Date.now();
      appendMessage({ ...payload, id: tempId, created_at: new Date().toISOString() }, true);

      const { error } = await supabase.from('chat_messages').insert(payload);
      if (error) {
        console.error('[Chat] Send error:', error.message);
        // Remove optimistic message on failure
        document.querySelector(`[data-key="${tempId}"]`)?.remove();
      }

      el.msgInput.value = '';
      el.msgInput.focus();
    }

    el.sendBtn?.addEventListener('click', sendMessage);
    el.msgInput?.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
    });

    el.nameInput?.addEventListener('input', () => {
      updateNameBadge(el.nameInput.value);
      saveName(el.nameInput.value);
    });

  } catch (err) {
    console.error('[Chat] Init error:', err);
    setStatus('offline', 'Connection failed — check your Supabase config');
  }
}

/* ══════════════════════════════════════════════════════════
   MESSAGE RENDERING
══════════════════════════════════════════════════════════ */
function appendMessage(msg, animate) {
  if (!el.messages) return;
  if (el.empty) el.empty.style.display = 'none';

  const userId = getOrCreateUserId();
  const isOwn  = msg.user_id === userId;
  const time   = msg.created_at ? formatTime(msg.created_at) : '';

  const div = document.createElement('div');
  div.className = `chat-msg${isOwn ? ' chat-msg-own' : ''}${animate ? ' chat-msg-new' : ''}`;
  div.setAttribute('data-key', msg.id || '');

  div.innerHTML = `
    <div class="chat-msg-meta">
      <span class="chat-msg-name${isOwn ? ' own' : ''}">${escapeHTML(msg.name || 'Survivor')}</span>
      ${isOwn ? '<span class="chat-msg-you">YOU</span>' : ''}
      <span class="chat-msg-time">${time}</span>
    </div>
    <div class="chat-msg-text">${escapeHTML(msg.text || '')}</div>
  `;

  el.messages.appendChild(div);

  // Trim DOM if too many messages
  const msgs = el.messages.querySelectorAll('.chat-msg');
  if (msgs.length > CHAT_CONFIG.maxMessages + 10) msgs[0].remove();

  if (animate) scrollToBottom();
}

function scrollToBottom() {
  if (el.messages) el.messages.scrollTop = el.messages.scrollHeight;
}

/* ══════════════════════════════════════════════════════════
   UI HELPERS
══════════════════════════════════════════════════════════ */
function setStatus(state, text) {
  if (el.statusDot)  el.statusDot.className = `chat-status-dot status-${state}`;
  if (el.statusText) el.statusText.textContent = text;
}

function enableInput() {
  el.msgInput?.removeAttribute('disabled');
  el.sendBtn?.removeAttribute('disabled');
  el.nameInput?.removeAttribute('disabled');
}

function updateNameBadge(name) {
  const badge = document.getElementById('chatNameBadge');
  if (badge) badge.textContent = (name || 'SURVIVOR').toUpperCase().slice(0, 12);
}

function flashInput() {
  el.msgInput?.classList.add('chat-flash');
  setTimeout(() => el.msgInput?.classList.remove('chat-flash'), 500);
}

/* ══════════════════════════════════════════════════════════
   PERSISTENCE & SECURITY
══════════════════════════════════════════════════════════ */
function getOrCreateUserId() {
  let id = localStorage.getItem('haa_chat_uid');
  if (!id) {
    id = 'u_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    localStorage.setItem('haa_chat_uid', id);
  }
  return id;
}

function getSavedName()      { return localStorage.getItem('haa_chat_name') || ''; }
function saveName(name)      { if (name) localStorage.setItem('haa_chat_name', name.slice(0, CHAT_CONFIG.maxNameLen)); }
function sanitize(str)       { return String(str).trim().slice(0, CHAT_CONFIG.maxInputLen); }
function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}
function formatTime(isoStr) {
  const d = new Date(isoStr);
  return `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`;
}
