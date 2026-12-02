/* Dorashin Userbot Cloud Dashboard Client */

const DASH_I18N = {
  en: {
    sseConnecting: 'Connecting SSE...',
    sseLive: 'Live SSE Connected',
    sseDisconnected: 'SSE Reconnecting...',
    langLabel: 'Language:',
    quotaTitle: 'Userbot Slots',
    btnNewBot: 'New Bot',
    navSectionMain: 'Control Workspace',
    tabOverview: 'Overview & Live Console',
    tabVault: 'Cookie & Token Vault',
    tabWorker: 'Worker, Proxy & Webhook',
    navSectionAuto: 'Automation Engine',
    tabRules: 'Auto-Responder & Rules',
    tabScheduler: 'Scheduled Tasks',
    tabLogs: 'Activity & Audit Logs',
    tabOwnerPanel: 'Host Owner Panel',
    activeBotLabel: 'Active Userbot',
    btnStart: 'Start',
    btnStop: 'Stop',
    btnRestart: 'Restart',
    btnVerifyCookie: 'Verify Cookie',
    emptyTitle: 'Create Your First Userbot!',
    emptyDesc: 'You are logged in with Discord! Click below to create a Userbot slot, paste your Cookie or Session into the encrypted Vault, and start automating.',
    btnCreateFirst: 'Create Userbot Now',
    ovStatus: 'Worker Status',
    ovLatency: 'Probe Latency',
    ovVault: 'Vault Credentials',
    ovRuns: 'Cycles & Triggers',
    liveConsoleTitle: 'Real-Time Worker Console (SSE)',
    quickAddCookie: 'Add Cookie',
    btnClearLogs: 'Clear',
    vaultAddTitle: 'Import Cookie / Token / Session',
    vaultAddDesc: 'Encrypted with AES-256-GCM before storage. Never returned in plaintext.',
    lblCredLabel: 'Credential Label',
    lblCredType: 'Credential Type',
    lblDomainHint: 'Domain / App Hint (Optional)',
    lblCredPayload: 'Cookie / Credential Payload',
    btnPreviewParse: 'Preview Parser',
    btnSaveVault: 'Encrypt & Save to Vault',
    vaultStoredTitle: 'Stored Credentials',
    btnVerify: 'Test',
    workerSetupTitle: 'Worker, Keep-Alive & Anti-Ban Configuration',
    lblBotName: 'Userbot Name',
    lblPlatform: 'Platform / Mode',
    lblTargetUrl: 'Keep-Alive / Probe Target URL (Optional)',
    hintTargetUrl: 'The worker periodically sends your encrypted Cookie/Token here to verify session health and run response rules.',
    lblInterval: 'Check Interval (seconds, min 15)',
    lblUserAgent: 'Custom User-Agent',
    lblRateLimit: 'Rate Limit Guard (req / min)',
    lblJitter: 'Random Jitter Delay (ms)',
    lblProxy: 'Encrypted Proxy URL (leave blank to keep)',
    lblWebhook: 'Discord Webhook Alert URL',
    btnTestWebhook: 'Test',
    lblHeaders: 'Custom Extra Headers (JSON Object)',
    togAutoRestart: 'Auto-Restart on Boot',
    togNotifyExpire: 'Alert on Cookie Expiry',
    togNotifyTrigger: 'Alert on Rule Trigger',
    btnSaveWorker: 'Save Worker Settings',
    rulesAddTitle: 'Add Automation Rule',
    lblCooldown: 'Cooldown (sec):',
    btnAddRule: '+ Add Rule',
    ruleSimTitle: 'Test Rule Simulator',
    btnSimulate: 'Simulate',
    rulesListTitle: 'Configured Rules',
    schedAddTitle: 'Create Scheduled Job',
    lblIntervalMin: 'Interval (min)',
    lblDailyTime: 'Daily Time (HH:MM)',
    btnAddSchedule: '+ Create Schedule',
    schedListTitle: 'Active Schedules',
    logsTitle: 'Userbot Audit & Execution Logs',
    modalCreateTitle: 'Create New Userbot',
    lblInitialCred: 'Initial Cookie / Token (Optional, can add later)',
    btnCancel: 'Cancel',
    btnCreateBotSubmit: 'Create Userbot'
  },
  id: {
    sseConnecting: 'Menyambungkan SSE...',
    sseLive: 'SSE Live Terhubung',
    sseDisconnected: 'Menyambung Ulang SSE...',
    langLabel: 'Bahasa:',
    quotaTitle: 'Slot Userbot',
    btnNewBot: 'Bot Baru',
    navSectionMain: 'Ruang Kontrol',
    tabOverview: 'Ringkasan & Konsol Live',
    tabVault: 'Vault Cookie & Token',
    tabWorker: 'Worker, Proxy & Webhook',
    navSectionAuto: 'Mesin Otomasi',
    tabRules: 'Auto-Responder & Rule',
    tabScheduler: 'Tugas Terjadwal',
    tabLogs: 'Log Aktivitas & Audit',
    tabOwnerPanel: 'Panel Owner Host',
    activeBotLabel: 'Userbot Aktif',
    btnStart: 'Jalankan',
    btnStop: 'Hentikan',
    btnRestart: 'Restart',
    btnVerifyCookie: 'Cek Cookie',
    emptyTitle: 'Buat Userbot Pertama Anda!',
    emptyDesc: 'Anda sudah login dengan Discord! Klik di bawah untuk membuat slot Userbot, masukkan Cookie/Session ke Vault terenkripsi, lalu jalankan otomasi.',
    btnCreateFirst: 'Buat Userbot Sekarang',
    ovStatus: 'Status Worker',
    ovLatency: 'Latensi Probe',
    ovVault: 'Kredensial Vault',
    ovRuns: 'Siklus & Pemicu',
    liveConsoleTitle: 'Konsol Worker Real-Time (SSE)',
    quickAddCookie: 'Tambah Cookie',
    btnClearLogs: 'Bersihkan',
    vaultAddTitle: 'Impor Cookie / Token / Session',
    vaultAddDesc: 'Dienkripsi AES-256-GCM sebelum disimpan. Tidak pernah ditampilkan polos lagi.',
    lblCredLabel: 'Label Kredensial',
    lblCredType: 'Tipe Kredensial',
    lblDomainHint: 'Petunjuk Domain / Aplikasi (Opsional)',
    lblCredPayload: 'Isi Cookie / Kredensial',
    btnPreviewParse: 'Pratinjau Parser',
    btnSaveVault: 'Enkripsi & Simpan ke Vault',
    vaultStoredTitle: 'Kredensial Tersimpan',
    btnVerify: 'Tes',
    workerSetupTitle: 'Konfigurasi Worker, Keep-Alive & Anti-Ban',
    lblBotName: 'Nama Userbot',
    lblPlatform: 'Platform / Mode',
    lblTargetUrl: 'URL Target Keep-Alive / Probe (Opsional)',
    hintTargetUrl: 'Worker secara berkala mengirim Cookie/Token terenkripsi ke URL ini untuk cek kesehatan sesi dan memicu rule.',
    lblInterval: 'Interval Cek (detik, min 15)',
    lblUserAgent: 'User-Agent Kustom',
    lblRateLimit: 'Batas Rate Limit (req / menit)',
    lblJitter: 'Jeda Jitter Acak (ms)',
    lblProxy: 'URL Proxy Terenkripsi (kosongkan jika tetap)',
    lblWebhook: 'URL Discord Webhook Alert',
    btnTestWebhook: 'Tes',
    lblHeaders: 'Header Tambahan Kustom (Objek JSON)',
    togAutoRestart: 'Auto-Restart saat Boot',
    togNotifyExpire: 'Peringatan Cookie Kedaluwarsa',
    togNotifyTrigger: 'Notifikasi Rule Terpicu',
    btnSaveWorker: 'Simpan Pengaturan Worker',
    rulesAddTitle: 'Tambah Rule Otomasi',
    lblCooldown: 'Jeda Cooldown (detik):',
    btnAddRule: '+ Tambah Rule',
    ruleSimTitle: 'Simulator Tes Rule',
    btnSimulate: 'Simulasikan',
    rulesListTitle: 'Daftar Rule Aktif',
    schedAddTitle: 'Buat Jadwal Otomatis',
    lblIntervalMin: 'Interval (menit)',
    lblDailyTime: 'Jam Harian (HH:MM)',
    btnAddSchedule: '+ Buat Jadwal',
    schedListTitle: 'Daftar Jadwal Aktif',
    logsTitle: 'Log Audit & Eksekusi Userbot',
    modalCreateTitle: 'Buat Userbot Baru',
    lblInitialCred: 'Cookie / Token Awal (Opsional, bisa diisi nanti)',
    btnCancel: 'Batal',
    btnCreateBotSubmit: 'Buat Userbot'
  }
};

let currentLang = 'en';
let currentUser = null;
let maxBots = 5;
let userbotsList = [];
let activeBotId = null;
let activeBotDetail = null;
let sseSource = null;
let previewTimer = null;

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(msg, isError = false) {
  const toast = document.getElementById('toast');
  const inner = document.getElementById('toastInner');
  const msgEl = document.getElementById('toastMessage');
  msgEl.textContent = msg;
  inner.className = isError
    ? 'glass-panel border-rose-500/50 rounded-2xl px-4 py-3 flex items-center gap-2.5 text-xs sm:text-sm font-bold text-rose-300'
    : 'glass-panel border-emerald-500/50 rounded-2xl px-4 py-3 flex items-center gap-2.5 text-xs sm:text-sm font-bold text-emerald-300';
  toast.classList.remove('translate-y-24', 'opacity-0');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    toast.classList.add('translate-y-24', 'opacity-0');
  }, 3400);
}

async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  if (res.status === 401) {
    window.location.replace('/login?next=/dashboard');
    throw new Error('Unauthorized');
  }
  const data = await res.json();
  if (!res.ok || data.ok === false) {
    throw new Error(data.message || data.error || `HTTP ${res.status}`);
  }
  return data;
}

function setDashboardLanguage(lang, syncServer = true) {
  currentLang = lang === 'id' ? 'id' : 'en';
  localStorage.setItem('dorashin_lang', currentLang);
  document.documentElement.lang = currentLang;

  const pairs = [
    ['dashLangEn', 'dashLangId', 'px-2.5 py-0.5 rounded-lg text-sky-400 bg-slate-800 font-bold', 'px-2.5 py-0.5 rounded-lg text-slate-400 hover:text-white font-bold'],
    ['mobileLangEn', 'mobileLangId', 'px-2 py-0.5 rounded text-sky-400 bg-slate-800', 'px-2 py-0.5 rounded text-slate-400']
  ];
  for (const [enId, idId, activeCls, idleCls] of pairs) {
    const enEl = document.getElementById(enId);
    const idEl = document.getElementById(idId);
    if (enEl && idEl) {
      enEl.className = currentLang === 'en' ? activeCls : idleCls;
      idEl.className = currentLang === 'id' ? activeCls : idleCls;
    }
  }

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (DASH_I18N[currentLang][key]) {
      el.innerHTML = DASH_I18N[currentLang][key];
    }
  });

  if (syncServer && currentUser) {
    fetch('/api/me/language', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lang: currentLang })
    }).catch(() => {});
  }
}

function toggleMobileSidebar() {
  const sidebar = document.getElementById('sidebar');
  if (sidebar.classList.contains('-translate-x-full')) openMobileSidebar();
  else closeMobileSidebar();
}

function openMobileSidebar() {
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('mobileSidebarBackdrop');
  sidebar.classList.remove('-translate-x-full');
  sidebar.classList.add('translate-x-0');
  backdrop.classList.remove('hidden');
  requestAnimationFrame(() => backdrop.classList.add('opacity-100'));
}

function closeMobileSidebar() {
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('mobileSidebarBackdrop');
  sidebar.classList.remove('translate-x-0');
  sidebar.classList.add('-translate-x-full');
  backdrop.classList.remove('opacity-100');
  setTimeout(() => backdrop.classList.add('hidden'), 250);
}

function switchTab(tabId) {
  document.querySelectorAll('.tab-content').forEach((el) => el.classList.add('hidden'));
  document.querySelectorAll('#sidebar nav button').forEach((btn) => {
    btn.classList.remove('bg-slate-800', 'text-white');
    btn.classList.add('text-slate-400');
  });
  const tab = document.getElementById(`tab-${tabId}`);
  const nav = document.getElementById(`nav-${tabId}`);
  if (tab) tab.classList.remove('hidden');
  if (nav) {
    nav.classList.add('bg-slate-800', 'text-white');
    nav.classList.remove('text-slate-400');
  }
  if (window.innerWidth < 768) closeMobileSidebar();
}

function openCreateBotModal() {
  document.getElementById('createBotModal').classList.remove('hidden');
}

function closeCreateBotModal() {
  document.getElementById('createBotModal').classList.add('hidden');
}

async function submitCreateBot() {
  const name = document.getElementById('newBotName').value.trim();
  const platform = document.getElementById('newBotPlatform').value;
  const targetUrl = document.getElementById('newBotTargetUrl').value.trim();
  const credType = document.getElementById('newBotCredType').value;
  const rawPayload = document.getElementById('newBotCredPayload').value.trim();

  if (name.length < 2) {
    showToast('Userbot name must be at least 2 characters.', true);
    return;
  }

  try {
    const payload = { name, platform, targetUrl };
    if (rawPayload) {
      payload.credential = { label: 'Primary Credential', credType, rawPayload };
    }
    const data = await apiFetch('/api/userbots', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    closeCreateBotModal();
    document.getElementById('newBotName').value = '';
    document.getElementById('newBotTargetUrl').value = '';
    document.getElementById('newBotCredPayload').value = '';
    showToast(`Userbot "${data.userbot.name}" created!`);
    await loadUserbots(data.userbot.id);
  } catch (err) {
    showToast(err.message, true);
  }
}

async function loadUserbots(preferBotId = null) {
  const data = await apiFetch('/api/userbots');
  userbotsList = data.userbots || [];
  maxBots = data.maxBots || 5;
  document.getElementById('quotaDisplay').textContent = `${userbotsList.length} / ${maxBots}`;

  const sel = document.getElementById('userbotSelector');
  if (userbotsList.length === 0) {
    sel.innerHTML = '<option value="">No userbots created</option>';
    document.getElementById('emptyBotState').classList.remove('hidden');
    document.getElementById('workspaceContent').classList.add('hidden');
    document.getElementById('botLifecycleActions').classList.add('hidden');
    activeBotId = null;
    activeBotDetail = null;
    return;
  }

  document.getElementById('emptyBotState').classList.add('hidden');
  document.getElementById('workspaceContent').classList.remove('hidden');
  document.getElementById('botLifecycleActions').classList.remove('hidden');

  sel.innerHTML = userbotsList
    .map((b) => `<option value="${esc(b.id)}">${esc(b.name)} (${esc(b.status.toUpperCase())})</option>`)
    .join('');

  const targetId =
    (preferBotId && userbotsList.some((b) => b.id === preferBotId) && preferBotId) ||
    (activeBotId && userbotsList.some((b) => b.id === activeBotId) && activeBotId) ||
    userbotsList[0].id;

  sel.value = targetId;
  await selectUserbot(targetId);
}

async function selectUserbot(botId) {
  if (!botId) return;
  activeBotId = botId;
  const data = await apiFetch(`/api/userbots/${encodeURIComponent(botId)}`);
  activeBotDetail = data;
  renderActiveBot();
}

function renderActiveBot() {
  if (!activeBotDetail || !activeBotDetail.userbot) return;
  const bot = activeBotDetail.userbot;

  // Badges
  const statusBadge = document.getElementById('activeBotStatusBadge');
  statusBadge.textContent = bot.status.toUpperCase();
  const statusColors = {
    running: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    stopped: 'bg-slate-800 text-slate-300 border-slate-700',
    error: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
    validating: 'bg-amber-500/20 text-amber-300 border-amber-500/40'
  };
  statusBadge.className = `text-[10px] px-2 py-0.5 rounded-full font-bold border ${statusColors[bot.status] || statusColors.stopped}`;
  document.getElementById('activeBotPlatformBadge').textContent = bot.platform;

  // Overview stats
  document.getElementById('ovStatusVal').textContent = bot.status;
  document.getElementById('ovUptimeVal').textContent = bot.uptime_started_at
    ? `Since ${new Date(bot.uptime_started_at).toLocaleTimeString()}`
    : 'Offline';
  document.getElementById('ovLatencyVal').textContent =
    bot.heartbeat_latency_ms !== null ? `${bot.heartbeat_latency_ms} ms` : '- ms';
  document.getElementById('ovHttpVal').textContent =
    bot.last_http_status !== null ? `HTTP: ${bot.last_http_status}` : 'HTTP: -';
  document.getElementById('ovCredsVal').textContent = String(bot.credentials_count || 0);
  document.getElementById('ovCredPreview').textContent = bot.primary_credential_preview || 'None';
  document.getElementById('ovRunsVal').textContent = `${bot.total_runs} / ${bot.total_triggers}`;
  document.getElementById('ovLastCheckVal').textContent = bot.last_check_at
    ? new Date(bot.last_check_at).toLocaleTimeString()
    : 'Never';

  // Populate Worker Config Form
  document.getElementById('cfgName').value = bot.name || '';
  document.getElementById('cfgPlatform').value = bot.platform || 'cookie_web';
  document.getElementById('cfgTargetUrl').value = bot.target_url || '';
  document.getElementById('cfgInterval').value = bot.check_interval_sec || 60;
  document.getElementById('cfgUserAgent').value = bot.user_agent || '';
  document.getElementById('cfgRateLimit').value = bot.rate_limit_per_min || 20;
  document.getElementById('cfgJitter').value = bot.jitter_ms ?? 500;
  document.getElementById('cfgProxy').value = '';
  document.getElementById('cfgProxyCurrent').textContent = bot.proxy_masked
    ? `Current: ${bot.proxy_masked}`
    : 'No proxy configured';
  document.getElementById('cfgWebhook').value = bot.webhook_url || '';
  document.getElementById('cfgHeaders').value = bot.custom_headers_json || '{}';
  document.getElementById('cfgAutoRestart').checked = bot.auto_restart === 1;
  document.getElementById('cfgNotifyExpire').checked = bot.notify_on_expire === 1;
  document.getElementById('cfgNotifyTrigger').checked = bot.notify_on_trigger === 1;

  renderCredentialsList();
  renderRulesList();
  renderSchedulesList();
  renderLogs();
}

function renderCredentialsList() {
  const container = document.getElementById('credentialsList');
  const creds = activeBotDetail?.credentials || [];
  if (creds.length === 0) {
    container.innerHTML = '<div class="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 text-xs text-slate-400">No credentials stored in Vault yet. Paste a Cookie or Token on the left!</div>';
    return;
  }

  container.innerHTML = creds
    .map((c) => {
      const badgeCls = c.is_valid
        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
        : 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      const keysHtml = (c.cookie_keys || [])
        .slice(0, 6)
        .map((k) => `<span class="px-2 py-0.5 rounded-md bg-slate-800 text-sky-300 font-mono text-[10px]">${esc(k)}</span>`)
        .join('');
      return `
        <div class="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="text-xs font-extrabold text-white">${esc(c.label)}</div>
              <div class="text-[10px] text-slate-400 font-mono">${esc(c.cred_type)} • ${c.cookie_count} key(s)</div>
            </div>
            <div class="flex items-center gap-1.5">
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeCls}">${c.is_valid ? 'VALID' : 'EXPIRED'}</span>
              <button onclick="deleteCredential('${esc(c.id)}')" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>
          <div class="p-2 rounded-xl bg-slate-950 font-mono text-[11px] text-amber-200 truncate">${esc(c.masked_preview)}</div>
          <div class="flex flex-wrap gap-1">${keysHtml}</div>
        </div>
      `;
    })
    .join('');
  if (window.lucide) lucide.createIcons();
}

function debouncedPreviewCredential() {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(previewCredential, 350);
}

async function previewCredential() {
  const rawPayload = document.getElementById('credPayloadInput').value;
  const credType = document.getElementById('credTypeInput').value;
  const box = document.getElementById('credPreviewBox');
  if (!rawPayload.trim()) {
    box.classList.add('hidden');
    return;
  }
  try {
    const data = await apiFetch('/api/vault/preview', {
      method: 'POST',
      body: JSON.stringify({ rawPayload, credType })
    });
    const p = data.preview;
    box.classList.remove('hidden');
    document.getElementById('credPreviewFormat').textContent = `Detected: ${p.formatDetected}`;
    document.getElementById('credPreviewCount').textContent = `${p.cookieCount} key(s)`;
    document.getElementById('credPreviewMask').textContent = `Masked: ${p.maskedPreview}`;
    document.getElementById('credPreviewKeys').innerHTML = (p.keys || [])
      .slice(0, 12)
      .map((k) => `<span class="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 text-sky-300 font-mono text-[10px]">${esc(k)}</span>`)
      .join('');
  } catch {
    box.classList.add('hidden');
  }
}

async function saveCredentialToVault() {
  if (!activeBotId) return;
  const label = document.getElementById('credLabelInput').value.trim() || 'Primary Credential';
  const credType = document.getElementById('credTypeInput').value;
  const domainHint = document.getElementById('credDomainInput').value.trim();
  const rawPayload = document.getElementById('credPayloadInput').value;

  if (!rawPayload.trim()) {
    showToast('Paste your cookie or credential first.', true);
    return;
  }

  try {
    const data = await apiFetch(`/api/userbots/${encodeURIComponent(activeBotId)}/credentials`, {
      method: 'POST',
      body: JSON.stringify({ label, credType, domainHint, rawPayload })
    });
    document.getElementById('credPayloadInput').value = '';
    document.getElementById('credPreviewBox').classList.add('hidden');
    activeBotDetail.credentials = data.credentials;
    showToast('Credential encrypted & saved to Vault!');
    await selectUserbot(activeBotId);
  } catch (err) {
    showToast(err.message, true);
  }
}

async function deleteCredential(credId) {
  if (!activeBotId) return;
  try {
    const data = await apiFetch(`/api/userbots/${encodeURIComponent(activeBotId)}/credentials/${encodeURIComponent(credId)}`, {
      method: 'DELETE'
    });
    activeBotDetail.credentials = data.credentials;
    showToast('Credential removed from Vault.');
    await selectUserbot(activeBotId);
  } catch (err) {
    showToast(err.message, true);
  }
}

async function saveWorkerConfig() {
  if (!activeBotId) return;
  const proxyRaw = document.getElementById('cfgProxy').value.trim();
  const payload = {
    name: document.getElementById('cfgName').value.trim(),
    platform: document.getElementById('cfgPlatform').value,
    targetUrl: document.getElementById('cfgTargetUrl').value.trim(),
    checkIntervalSec: Number(document.getElementById('cfgInterval').value) || 60,
    userAgent: document.getElementById('cfgUserAgent').value.trim(),
    rateLimitPerMin: Number(document.getElementById('cfgRateLimit').value) || 20,
    jitterMs: Number(document.getElementById('cfgJitter').value) || 0,
    webhookUrl: document.getElementById('cfgWebhook').value.trim() || null,
    customHeadersJson: document.getElementById('cfgHeaders').value.trim() || '{}',
    autoRestart: document.getElementById('cfgAutoRestart').checked,
    notifyOnExpire: document.getElementById('cfgNotifyExpire').checked,
    notifyOnTrigger: document.getElementById('cfgNotifyTrigger').checked
  };
  if (proxyRaw) payload.proxyUrl = proxyRaw;

  try {
    await apiFetch(`/api/userbots/${encodeURIComponent(activeBotId)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload)
    });
    showToast('Worker settings saved!');
    await loadUserbots(activeBotId);
  } catch (err) {
    showToast(err.message, true);
  }
}

async function botAction(action) {
  if (!activeBotId) return;
  try {
    const data = await apiFetch(`/api/userbots/${encodeURIComponent(activeBotId)}/${action}`, {
      method: 'POST',
      body: '{}'
    });
    showToast(`Userbot ${action} executed!`);
    if (data.bot) {
      await loadUserbots(activeBotId);
    }
  } catch (err) {
    showToast(err.message, true);
  }
}

async function verifyCookieNow() {
  if (!activeBotId) return;
  try {
    const data = await apiFetch(`/api/userbots/${encodeURIComponent(activeBotId)}/verify`, {
      method: 'POST',
      body: '{}'
    });
    showToast(data.result.message, !data.result.ok);
    await selectUserbot(activeBotId);
  } catch (err) {
    showToast(err.message, true);
  }
}

async function testBotWebhook() {
  if (!activeBotId) return;
  try {
    const data = await apiFetch(`/api/userbots/${encodeURIComponent(activeBotId)}/test-webhook`, {
      method: 'POST',
      body: '{}'
    });
    showToast(data.message, !data.ok);
  } catch (err) {
    showToast(err.message, true);
  }
}

async function deleteCurrentBot() {
  if (!activeBotId) return;
  if (!confirm('Delete this userbot and all its encrypted cookies permanently?')) return;
  try {
    await apiFetch(`/api/userbots/${encodeURIComponent(activeBotId)}`, { method: 'DELETE' });
    showToast('Userbot deleted.');
    activeBotId = null;
    await loadUserbots();
  } catch (err) {
    showToast(err.message, true);
  }
}

/* ---------- RULES ---------- */
function renderRulesList() {
  const container = document.getElementById('rulesList');
  const rules = activeBotDetail?.rules || [];
  if (rules.length === 0) {
    container.innerHTML = '<div class="text-xs text-slate-500 p-4 rounded-2xl bg-slate-900/60">No automation rules yet.</div>';
    return;
  }
  container.innerHTML = rules
    .map((r) => `
      <div class="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <span class="text-xs font-extrabold text-white">${esc(r.name)}</span>
            <span class="px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 font-mono text-[10px]">${esc(r.trigger_type)}</span>
            <span class="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 font-mono text-[10px]">${esc(r.action_type)}</span>
          </div>
          <div class="text-[11px] font-mono text-slate-400 mt-1 truncate">Pattern: ${esc(r.pattern)} • Hits: ${r.hit_count}</div>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button onclick="toggleRule('${esc(r.id)}', ${r.enabled ? 'false' : 'true'})"
            class="px-2.5 py-1 rounded-lg text-[11px] font-bold ${r.enabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'}">
            ${r.enabled ? 'ON' : 'OFF'}
          </button>
          <button onclick="deleteRule('${esc(r.id)}')" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-400">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
          </button>
        </div>
      </div>
    `)
    .join('');
  if (window.lucide) lucide.createIcons();
}

async function createRule() {
  if (!activeBotId) return;
  try {
    const data = await apiFetch(`/api/userbots/${encodeURIComponent(activeBotId)}/rules`, {
      method: 'POST',
      body: JSON.stringify({
        name: document.getElementById('ruleName').value.trim(),
        triggerType: document.getElementById('ruleTriggerType').value,
        actionType: document.getElementById('ruleActionType').value,
        pattern: document.getElementById('rulePattern').value.trim(),
        responseTemplate: document.getElementById('ruleTemplate').value.trim(),
        cooldownSec: Number(document.getElementById('ruleCooldown').value) || 15
      })
    });
    activeBotDetail.rules = data.rules;
    document.getElementById('ruleName').value = '';
    document.getElementById('rulePattern').value = '';
    renderRulesList();
    showToast('Rule added!');
  } catch (err) {
    showToast(err.message, true);
  }
}

async function toggleRule(ruleId, enabled) {
  if (!activeBotId) return;
  const data = await apiFetch(`/api/userbots/${encodeURIComponent(activeBotId)}/rules/${encodeURIComponent(ruleId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ enabled })
  });
  activeBotDetail.rules = data.rules;
  renderRulesList();
}

async function deleteRule(ruleId) {
  if (!activeBotId) return;
  const data = await apiFetch(`/api/userbots/${encodeURIComponent(activeBotId)}/rules/${encodeURIComponent(ruleId)}`, {
    method: 'DELETE'
  });
  activeBotDetail.rules = data.rules;
  renderRulesList();
}

async function simulateRules() {
  if (!activeBotId) return;
  const sampleInput = document.getElementById('ruleSimInput').value;
  const num = Number(sampleInput);
  try {
    const data = await apiFetch(`/api/userbots/${encodeURIComponent(activeBotId)}/rules/test`, {
      method: 'POST',
      body: JSON.stringify({
        sampleInput,
        httpStatus: !Number.isNaN(num) && sampleInput.trim() !== '' ? num : undefined
      })
    });
    const resEl = document.getElementById('ruleSimResult');
    if (data.matchedCount === 0) {
      resEl.textContent = 'No rules matched.';
    } else {
      resEl.textContent = `Matched ${data.matchedCount}: ` + data.matches.map((m) => `${m.ruleName} -> "${m.rendered}"`).join(' | ');
    }
    await selectUserbot(activeBotId);
  } catch (err) {
    showToast(err.message, true);
  }
}

/* ---------- SCHEDULES ---------- */
function renderSchedulesList() {
  const container = document.getElementById('schedulesList');
  const list = activeBotDetail?.schedules || [];
  if (list.length === 0) {
    container.innerHTML = '<div class="text-xs text-slate-500 p-4 rounded-2xl bg-slate-900/60">No scheduled jobs yet.</div>';
    return;
  }
  container.innerHTML = list
    .map((s) => `
      <div class="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <span class="text-xs font-extrabold text-white">${esc(s.name)}</span>
            <span class="px-2 py-0.5 rounded bg-pink-500/15 text-pink-300 font-mono text-[10px]">${esc(s.schedule_type === 'interval' ? `${s.interval_minutes}m` : s.daily_time_hhmm)}</span>
            <span class="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[10px]">${esc(s.action_type)}</span>
          </div>
          <div class="text-[11px] font-mono text-slate-400 mt-1">Runs: ${s.run_count} • Last: ${esc(s.last_status || '-')}</div>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button onclick="runScheduleNow('${esc(s.id)}')" class="px-2.5 py-1 rounded-lg bg-sky-500/20 text-sky-300 text-[11px] font-bold">Run Now</button>
          <button onclick="toggleSchedule('${esc(s.id)}', ${s.enabled ? 'false' : 'true'})"
            class="px-2.5 py-1 rounded-lg text-[11px] font-bold ${s.enabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'}">
            ${s.enabled ? 'ON' : 'OFF'}
          </button>
          <button onclick="deleteSchedule('${esc(s.id)}')" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-400">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
          </button>
        </div>
      </div>
    `)
    .join('');
  if (window.lucide) lucide.createIcons();
}

async function createSchedule() {
  if (!activeBotId) return;
  try {
    const data = await apiFetch(`/api/userbots/${encodeURIComponent(activeBotId)}/schedules`, {
      method: 'POST',
      body: JSON.stringify({
        name: document.getElementById('schedName').value.trim(),
        scheduleType: document.getElementById('schedType').value,
        actionType: document.getElementById('schedAction').value,
        intervalMinutes: Number(document.getElementById('schedIntervalMin').value) || 30,
        dailyTimeHhmm: document.getElementById('schedDailyTime').value || '09:00',
        httpMethod: document.getElementById('schedMethod').value,
        targetUrl: document.getElementById('schedTargetUrl').value.trim(),
        payloadJson: document.getElementById('schedPayload').value.trim()
      })
    });
    activeBotDetail.schedules = data.schedules;
    document.getElementById('schedName').value = '';
    renderSchedulesList();
    showToast('Scheduled job created!');
  } catch (err) {
    showToast(err.message, true);
  }
}

async function runScheduleNow(schedId) {
  if (!activeBotId) return;
  try {
    const data = await apiFetch(`/api/userbots/${encodeURIComponent(activeBotId)}/schedules/${encodeURIComponent(schedId)}/run`, {
      method: 'POST',
      body: '{}'
    });
    activeBotDetail.schedules = data.schedules;
    renderSchedulesList();
    showToast(`Schedule executed: ${data.result.statusText}`, !data.result.ok);
  } catch (err) {
    showToast(err.message, true);
  }
}

async function toggleSchedule(schedId, enabled) {
  if (!activeBotId) return;
  const data = await apiFetch(`/api/userbots/${encodeURIComponent(activeBotId)}/schedules/${encodeURIComponent(schedId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ enabled })
  });
  activeBotDetail.schedules = data.schedules;
  renderSchedulesList();
}

async function deleteSchedule(schedId) {
  if (!activeBotId) return;
  const data = await apiFetch(`/api/userbots/${encodeURIComponent(activeBotId)}/schedules/${encodeURIComponent(schedId)}`, {
    method: 'DELETE'
  });
  activeBotDetail.schedules = data.schedules;
  renderSchedulesList();
}

/* ---------- LOGS & SSE ---------- */
function formatLogLine(l) {
  const colors = {
    success: 'text-emerald-400',
    warn: 'text-amber-300',
    error: 'text-rose-400',
    info: 'text-sky-300'
  };
  const time = new Date(l.created_at).toLocaleTimeString();
  return `<div class="flex items-start gap-2 border-b border-slate-900 pb-1">
    <span class="text-slate-500 shrink-0">[${time}]</span>
    <span class="uppercase font-bold shrink-0 ${colors[l.level] || 'text-slate-300'}">[${esc(l.category)}]</span>
    <span class="text-slate-200 break-all">${esc(l.message)}</span>
  </div>`;
}

function renderLogs() {
  const logs = activeBotDetail?.logs || [];
  const consoleEl = document.getElementById('liveConsoleBody');
  if (logs.length === 0) {
    consoleEl.innerHTML = '<div class="text-slate-500">No logs recorded yet.</div>';
  } else {
    consoleEl.innerHTML = logs.slice(0, 60).map(formatLogLine).join('');
  }
  renderFullLogs();
}

function renderFullLogs() {
  const filter = document.getElementById('logFilterCat')?.value || 'all';
  const logs = (activeBotDetail?.logs || []).filter((l) => filter === 'all' || l.category === filter);
  const fullEl = document.getElementById('fullLogsList');
  if (!fullEl) return;
  if (logs.length === 0) {
    fullEl.innerHTML = '<div class="text-xs text-slate-500 p-4">No matching logs.</div>';
    return;
  }
  fullEl.innerHTML = `<div class="font-mono text-xs space-y-1.5">${logs.map(formatLogLine).join('')}</div>`;
}

async function clearBotLogs() {
  if (!activeBotId) return;
  await apiFetch(`/api/userbots/${encodeURIComponent(activeBotId)}/logs`, { method: 'DELETE' });
  activeBotDetail.logs = [];
  renderLogs();
  showToast('Logs cleared.');
}

function connectSSE() {
  if (sseSource) sseSource.close();
  sseSource = new EventSource('/api/events');

  sseSource.onopen = () => {
    document.getElementById('sseStatusDot').className = 'w-2 h-2 rounded-full bg-emerald-400 animate-pulse';
    document.getElementById('sseStatusText').textContent = DASH_I18N[currentLang].sseLive;
  };

  sseSource.onmessage = (evt) => {
    try {
      const msg = JSON.parse(evt.data);
      if (msg.type === 'bot_log' && msg.userbotId === activeBotId && msg.payload?.log) {
        activeBotDetail.logs = [msg.payload.log, ...(activeBotDetail.logs || [])].slice(0, 150);
        renderLogs();
      } else if (msg.type === 'bot_status' && msg.payload?.bot) {
        const updated = msg.payload.bot;
        userbotsList = userbotsList.map((b) => (b.id === updated.id ? updated : b));
        if (updated.id === activeBotId && activeBotDetail) {
          activeBotDetail.userbot = updated;
          renderActiveBot();
        }
      }
    } catch {}
  };

  sseSource.onerror = () => {
    document.getElementById('sseStatusDot').className = 'w-2 h-2 rounded-full bg-amber-400';
    document.getElementById('sseStatusText').textContent = DASH_I18N[currentLang].sseDisconnected;
  };
}

window.addEventListener('DOMContentLoaded', async () => {
  const savedLang = localStorage.getItem('dorashin_lang') || 'en';
  setDashboardLanguage(savedLang, false);

  try {
    const authRes = await fetch('/api/auth/me');
    const auth = await authRes.json();
    if (!auth.authenticated || !auth.user) {
      window.location.replace('/login?next=/dashboard');
      return;
    }

    currentUser = auth.user;
    document.getElementById('sessionUserName').textContent =
      auth.user.globalName || auth.user.username;
    document.getElementById('sessionUserId').textContent = `ID: ${auth.user.discordId}`;
    document.getElementById('sessionUserAvatar').src = auth.user.avatarUrl || '/assets/avatar.jpg';

    if (auth.isOwner) {
      document.getElementById('ownerPanelNavLink').classList.remove('hidden');
    }

    await loadUserbots();
    connectSSE();
  } catch {
    window.location.replace('/login?next=/dashboard');
    return;
  }

  if (window.lucide) lucide.createIcons();
});
