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
    tabPresence: 'Always-Online & AFK',
    tabWorker: 'Worker, Proxy & Webhook',
    navSectionAuto: 'Automation Engine',
    tabRules: 'Auto-Responder & Rules',
    tabScheduler: 'Scheduled Tasks',
    tabLogs: 'Activity & Audit Logs',
    tabGuide: 'How to Use (Tutorial)',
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
    lblIntervalMin: 'Interval (min, e.g. 120 = 2h)',
    lblDailyTime: 'Daily Time (HH:MM)',
    lblChannelId: 'Target Discord Channel ID',
    lblAutoMsg: 'Message to Send Automatically',
    btnAddSchedule: '+ Create Schedule',
    schedListTitle: 'Active Schedules',
    logsTitle: 'Userbot Audit & Execution Logs',
    presTitle: '24/7 Discord Always-Online Presence',
    presDesc: 'Keep your Discord status online 24/7 even when your PC/phone is turned off. Works in "Online Only" mode without needing any rules or schedules!',
    lblPresStatus: 'Online Status',
    lblActType: 'Activity Type',
    lblActText: 'Status / Activity Text',
    presTip: 'Tip: Just want Always-Online? Set platform to <strong>Discord Userbot</strong>, save your Token in Vault, pick your status here, and click <strong>Start</strong>!',
    afkTitle: 'AFK Auto-Reply (DM & Mention)',
    afkDesc: 'Automatically reply when someone messages you while you\'re AFK or sleeping.',
    afkEnableLbl: 'Enable AFK',
    lblAfkMsg: 'AFK Reply Message',
    hintAfkVars: 'Variables: <code>{user}</code>, <code>{afk_reason}</code>, <code>{time}</code>',
    lblAfkCooldown: 'Cooldown (sec)',
    togAfkDm: 'Reply DMs',
    togAfkMention: 'Reply @Mention',
    standbyTitle: 'Smart Auto-Standby (Real Device Detection)',
    standbyDesc: 'Automatically pauses AFK replies & yields status when you log in from your real Phone, PC, or Web browser. Resumes 24/7 when you go offline!',
    togAutoStandby: 'Auto-Standby when online on Phone / PC',
    togStandbySched: 'Also pause Scheduled Messages while online',
    btnSavePresence: 'Save Presence & AFK Settings',
    guideTitle: 'Free Userbot Tutorial & Quick Recipes',
    guideSub: 'Everything you need to run Always-Online, AFK Auto-Reply, Periodic Messages, or Cookie Keep-Alive 24/7.',
    g1Title: '1. Always-Online Only',
    g1Body: 'Create a bot with platform <strong>Discord Userbot</strong>, paste your token in <strong>Cookie &amp; Token Vault</strong> (type: Token), set Online/Idle/DND + Custom Status in <strong>Always-Online &amp; AFK</strong>, then click <strong>Start</strong>.',
    g2Title: '2. AFK Auto-Reply',
    g2Body: 'In <strong>Always-Online &amp; AFK</strong>, turn ON <strong>Enable AFK</strong>, write your reply (supports <code>{user}</code>), set a cooldown (120s recommended), and save. Anyone who DMs or @mentions you gets an automatic reply!',
    g3Title: '3. Send Every X Hours',
    g3Body: 'Open <strong>Scheduled Tasks</strong>, choose <strong>Discord Channel Message</strong>, set interval in minutes (e.g. <code>60</code> = 1 hour, <code>120</code> = 2 hours), paste the Discord Channel ID, type your message, and click Create!',
    btnHowGetCookie: 'How to get Cookie / Token?',
    btnOpenFullTutorial: 'Open Full Step-by-Step Guide (Get Cookie, Token & Channel ID)',
    modalCreateTitle: 'Create New Userbot',
    lblInitialCred: 'Paste Token or Cookie (for 1-Click Go Online)',
    lblAutoStartNow: 'Go Always-Online immediately after creating',
    btnCancel: 'Cancel',
    btnCreateBotSubmit: 'Create Userbot',
    optNoBotsYet: 'No userbots yet...',
    waitingLogs: 'Waiting for logs...',
    emptyCreds: 'No credentials stored in Vault yet. Paste a Cookie or Token on the left!',
    optCredCookie: 'Cookie (Header / JSON / Key=Val)',
    optCredToken: 'Discord User / Bot / API Token',
    optCredSession: 'Telegram / Custom Session String',
    optCredHeaderJson: 'Custom Auth Headers (JSON)',
    optPresOnline: '🟢 Online',
    optPresIdle: '🌙 Idle',
    optPresDnd: '⛔ Do Not Disturb (DND)',
    optPresInvisible: '👻 Invisible',
    optActCustom: 'Custom Status',
    optActPlaying: 'Playing ...',
    optActListening: 'Listening to ...',
    optActWatching: 'Watching ...',
    optActStreaming: 'Streaming ...',
    optPlatDiscordUser: 'Discord Userbot / Self-Account (Always-Online / AFK / Auto-Send)',
    optPlatDiscordBot: 'Official Discord Bot — 100% Legal (Developer Portal Bot Token)',
    optPlatWebhook: 'Discord Webhook Relay — 100% Legal (No Account Token)',
    optPlatCookieWeb: 'Web Cookie Keep-Alive',
    optPlatTelegram: 'Telegram Session Userbot',
    optPlatDiscordUserShort: 'Discord Userbot (Always-Online / AFK / Auto-Send)',
    optPlatDiscordBotShort: 'Official Discord Bot — 100% Legal (Bot Token)',
    optPlatWebhookShort: 'Discord Webhook Relay — 100% Legal (No Token)',
    optNewCredToken: 'Discord User / Official Bot / API Token',
    optNewCredCookie: 'Cookie (Header / JSON)',
    optNewCredSession: 'Session String',
    optNewOnline: '🟢 Online (Always On)',
    optRuleContains: 'Contains Text',
    optRuleExact: 'Exact Match',
    optRuleRegex: 'Regex Pattern',
    optRuleStatus: 'HTTP Status Code',
    optRuleWebhook: 'Webhook Event',
    optRuleLog: 'Log Match',
    optRuleForward: 'Forward to Discord Webhook',
    optRuleReply: 'Render Reply Template',
    optRulePause: 'Auto-Pause Userbot',
    optSchedInterval: 'Interval (Every X min)',
    optSchedDaily: 'Daily (HH:MM)',
    optSchedDiscordMsg: 'Discord Channel Message (Auto-Send)',
    optSchedWebhookMsg: 'Discord Webhook Message (100% Legal)',
    optSchedKeepAlive: 'Cookie Keep-Alive Probe',
    optSchedHttp: 'Authenticated HTTP Request',
    optSchedDigest: 'Discord Status Digest',
    optLogAll: 'All Categories',
    optLogCookie: 'Cookie / Vault',
    optLogWorker: 'Worker',
    optLogRule: 'Rules',
    optLogSched: 'Scheduler',
    optLogSec: 'Security',
    optLogWebhook: 'Webhook',
    legalWebhookTip: '100% Legal & ToS-Safe: Sends straight to your Discord Channel Webhook without needing any account token!',
    lblSchedWebhookUrl: 'Discord Webhook URL (optional if saved in Worker tab)',
    lblSchedWebhookName: 'Webhook Sender Name (optional)',
    lblNewWebhookUrl: 'Discord Webhook URL (100% Legal — No Account Token Needed)',
    g4Title: '4. 100% Legal Bot & Webhook',
    g4Body: 'Want zero ban risk? Choose <strong>Official Discord Bot (100% Legal)</strong> with a Developer Portal Bot Token, OR use <strong>Discord Webhook Message</strong> in Scheduled Tasks with no token at all!',
    phCredLabel: 'Main Account Cookie',
    phDomainHint: 'e.g. discord.com or api.example.com',
    phCredPayload: 'Paste Discord Token (single or comma-separated DISCORD_USER_TOKEN=t1, t2), Official Bot Token, Cookie header, or Cookie-Editor JSON...',
    phActText: 'Always Online via Dorashin 🍡',
    phAfkMsg: 'Hey {user}, I am currently AFK ({afk_reason}). I will reply when I am back!',
    phTargetUrl: 'https://example.com/api/me',
    phRuleName: 'Rule Name (e.g. Expired Alert)',
    phRulePattern: 'Pattern (e.g. 401 or !ping)',
    phRuleTemplate: 'Response template: {bot} matched {rule} at {time}',
    phRuleSim: 'Sample text or HTTP status...',
    phSchedName: 'Job Name (e.g. Hourly Reminder)',
    phChannelId: 'e.g. 123456789012345678',
    phAutoMsg: 'Hello everyone! Automatic reminder every 2 hours.',
    phWebhookSender: 'Dorashin Auto-Post',
    phSchedTargetUrl: 'Target URL (optional)',
    phBotName: 'e.g. Dorashin User Bot',
    phNewActText: 'Always Online 24/7',
    phInitialCred: 'Paste your Discord Token, Official Bot Token, or Cookie here...'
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
    tabPresence: 'Online Terus & AFK',
    tabWorker: 'Worker, Proxy & Webhook',
    navSectionAuto: 'Mesin Otomasi',
    tabRules: 'Auto-Responder & Rule',
    tabScheduler: 'Tugas Terjadwal',
    tabLogs: 'Log Aktivitas & Audit',
    tabGuide: 'Cara Pakai (Tutorial)',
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
    lblIntervalMin: 'Interval (menit, misal 120 = 2 jam)',
    lblDailyTime: 'Jam Harian (HH:MM)',
    lblChannelId: 'ID Channel Discord Tujuan',
    lblAutoMsg: 'Pesan yang Dikirim Otomatis',
    btnAddSchedule: '+ Buat Jadwal',
    schedListTitle: 'Daftar Jadwal Aktif',
    logsTitle: 'Log Audit & Eksekusi Userbot',
    presTitle: 'Status Discord Online Terus 24/7',
    presDesc: 'Jaga status Discord kamu tetap online 24/7 meski HP atau PC mati. Bisa dipakai mode "Online Saja" tanpa perlu rule atau jadwal!',
    lblPresStatus: 'Status Online',
    lblActType: 'Tipe Aktivitas',
    lblActText: 'Teks Status / Aktivitas',
    presTip: 'Tips: Mau sekadar Online terus? Set platform ke <strong>Discord Userbot</strong>, simpan Token di Vault, pilih status di sini, lalu klik <strong>Jalankan</strong>!',
    afkTitle: 'Auto-Reply Saat AFK (DM & Mention)',
    afkDesc: 'Balas otomatis saat ada yang chat DM atau @mention kamu ketika sedang AFK atau tidur.',
    afkEnableLbl: 'Aktifkan AFK',
    lblAfkMsg: 'Pesan Balasan AFK',
    hintAfkVars: 'Variabel: <code>{user}</code>, <code>{afk_reason}</code>, <code>{time}</code>',
    lblAfkCooldown: 'Cooldown (detik)',
    togAfkDm: 'Balas DM',
    togAfkMention: 'Balas @Mention',
    standbyTitle: 'Smart Auto-Standby (Deteksi Perangkat Asli)',
    standbyDesc: 'Otomatis menjeda balasan AFK & mengalah saat Anda login asli di HP, PC, atau Web. Kembali aktif 24/7 begitu HP/PC ditutup!',
    togAutoStandby: 'Auto-Standby saat online asli di HP / PC',
    togStandbySched: 'Ikut jeda Jadwal Pesan saat sedang online asli',
    btnSavePresence: 'Simpan Pengaturan Online & AFK',
    guideTitle: 'Tutorial Userbot Gratis & Resep Cepat',
    guideSub: 'Semua panduan untuk menyalakan Online Terus 24/7, Auto-Reply AFK, Kirim Pesan Berkala, atau Cookie Keep-Alive.',
    g1Title: '1. Sekadar Online Terus',
    g1Body: 'Buat bot dengan platform <strong>Discord Userbot</strong>, tempel token di <strong>Vault Cookie &amp; Token</strong> (tipe: Token), atur Online/Idle/DND + Custom Status di <strong>Online Terus &amp; AFK</strong>, lalu klik <strong>Jalankan</strong>.',
    g2Title: '2. Auto-Reply Saat AFK',
    g2Body: 'Di menu <strong>Online Terus &amp; AFK</strong>, nyalakan <strong>Aktifkan AFK</strong>, tulis balasan (bisa pakai <code>{user}</code>), atur cooldown (disarankan 120d), lalu simpan. DM atau @mention masuk otomatis terbalas!',
    g3Title: '3. Kirim Pesan Tiap X Jam',
    g3Body: 'Buka <strong>Tugas Terjadwal</strong>, pilih <strong>Pesan Channel Discord</strong>, atur interval menit (mis. <code>60</code> = 1 jam, <code>120</code> = 2 jam), tempel ID Channel Discord, tulis pesan, lalu klik Buat Jadwal!',
    btnHowGetCookie: 'Cara ambil Cookie / Token?',
    btnOpenFullTutorial: 'Buka Panduan Lengkap Langkah demi Langkah (Cookie, Token & ID Channel)',
    modalCreateTitle: 'Buat Userbot Baru',
    lblInitialCred: 'Tempel Token atau Cookie (1-Klik Langsung Online)',
    lblAutoStartNow: 'Langsung Online 24/7 setelah dibuat',
    btnCancel: 'Batal',
    btnCreateBotSubmit: 'Buat Userbot',
    optNoBotsYet: 'Belum ada userbot...',
    waitingLogs: 'Menunggu log masuk...',
    emptyCreds: 'Belum ada kredensial di Vault. Tempel Cookie atau Token di sebelah kiri!',
    optCredCookie: 'Cookie (Header / JSON / Key=Val)',
    optCredToken: 'Token Akun Discord / Bot Resmi / API',
    optCredSession: 'Session String Telegram / Kustom',
    optCredHeaderJson: 'Header Autentikasi Kustom (JSON)',
    optPresOnline: '🟢 Online',
    optPresIdle: '🌙 Idle (Diam)',
    optPresDnd: '⛔ Jangan Ganggu (DND)',
    optPresInvisible: '👻 Tak Terlihat (Invisible)',
    optActCustom: 'Status Kustom',
    optActPlaying: 'Sedang Bermain ...',
    optActListening: 'Mendengarkan ...',
    optActWatching: 'Menonton ...',
    optActStreaming: 'Live Streaming ...',
    optPlatDiscordUser: 'Discord Userbot / Akun Pribadi (Online Terus / AFK / Auto-Kirim)',
    optPlatDiscordBot: 'Bot Discord Resmi — 100% Legal (Token Developer Portal)',
    optPlatWebhook: 'Relay Webhook Discord — 100% Legal (Tanpa Token Akun)',
    optPlatCookieWeb: 'Web Cookie Keep-Alive',
    optPlatTelegram: 'Userbot Sesi Telegram',
    optPlatDiscordUserShort: 'Discord Userbot (Online Terus / AFK / Auto-Kirim)',
    optPlatDiscordBotShort: 'Bot Discord Resmi — 100% Legal (Bot Token)',
    optPlatWebhookShort: 'Relay Webhook Discord — 100% Legal (Tanpa Token)',
    optNewCredToken: 'Token Akun Discord / Bot Resmi / API',
    optNewCredCookie: 'Cookie (Header / JSON)',
    optNewCredSession: 'Session String',
    optNewOnline: '🟢 Online (Aktif Terus)',
    optRuleContains: 'Mengandung Teks',
    optRuleExact: 'Cocok Persis',
    optRuleRegex: 'Pola Regex',
    optRuleStatus: 'Kode Status HTTP',
    optRuleWebhook: 'Event Webhook',
    optRuleLog: 'Catat ke Log',
    optRuleForward: 'Teruskan ke Discord Webhook',
    optRuleReply: 'Balas Pakai Template',
    optRulePause: 'Jeda Userbot Otomatis',
    optSchedInterval: 'Interval (Tiap X Menit)',
    optSchedDaily: 'Harian (Jam HH:MM)',
    optSchedDiscordMsg: 'Pesan Channel Discord (Kirim Otomatis)',
    optSchedWebhookMsg: 'Pesan Webhook Discord (100% Legal)',
    optSchedKeepAlive: 'Cek Keep-Alive Cookie',
    optSchedHttp: 'Request HTTP Terautentikasi',
    optSchedDigest: 'Ringkasan Status ke Discord',
    optLogAll: 'Semua Kategori',
    optLogCookie: 'Cookie / Vault',
    optLogWorker: 'Worker',
    optLogRule: 'Aturan / Rule',
    optLogSched: 'Penjadwal',
    optLogSec: 'Keamanan',
    optLogWebhook: 'Webhook',
    legalWebhookTip: '100% Legal & Aman ToS: Pesan dikirim langsung lewat Webhook Channel Discord tanpa perlu token akun sama sekali!',
    lblSchedWebhookUrl: 'URL Discord Webhook (opsional jika sudah diisi di tab Worker)',
    lblSchedWebhookName: 'Nama Pengirim Webhook (opsional)',
    lblNewWebhookUrl: 'URL Discord Webhook (100% Legal — Tanpa Token Akun)',
    g4Title: '4. Bot Resmi & Webhook (100% Legal)',
    g4Body: 'Ingin 0% risiko ban? Pilih <strong>Bot Discord Resmi (100% Legal)</strong> pakai Bot Token dari Developer Portal, ATAU pakai <strong>Pesan Webhook Discord</strong> di Tugas Terjadwal tanpa token akun sama sekali!',
    phCredLabel: 'Cookie Akun Utama',
    phDomainHint: 'misal discord.com atau api.contoh.com',
    phCredPayload: 'Tempel Token Discord (satuan atau dipisah koma DISCORD_USER_TOKEN=t1, t2), Bot Token Resmi, Header Cookie, atau JSON Cookie-Editor...',
    phActText: 'Selalu Online via Dorashin 🍡',
    phAfkMsg: 'Halo {user}, saya sedang AFK ({afk_reason}). Akan dibalas begitu saya kembali!',
    phTargetUrl: 'https://contoh.com/api/me',
    phRuleName: 'Nama Rule (misal Peringatan Kedaluwarsa)',
    phRulePattern: 'Pola (misal 401 atau !ping)',
    phRuleTemplate: 'Template balasan: {bot} cocok dengan {rule} pada {time}',
    phRuleSim: 'Contoh teks atau kode HTTP...',
    phSchedName: 'Nama Jadwal (misal Pengingat Tiap Jam)',
    phChannelId: 'misal 123456789012345678',
    phAutoMsg: 'Halo semuanya! Pengingat otomatis setiap 2 jam.',
    phWebhookSender: 'Dorashin Auto-Post',
    phSchedTargetUrl: 'URL Target (opsional)',
    phBotName: 'misal Dorashin User Bot',
    phNewActText: 'Selalu Online 24/7',
    phInitialCred: 'Tempel Token Discord, Bot Token Resmi, atau Cookie di sini...'
  }
};

function uiText(en, id) {
  return currentLang === 'id' ? id : en;
}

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

  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (DASH_I18N[currentLang][key]) {
      el.setAttribute('placeholder', DASH_I18N[currentLang][key]);
    }
  });

  const sseText = document.getElementById('sseStatusText');
  if (sseText && (!sseSource || sseSource.readyState === 0)) {
    sseText.textContent = DASH_I18N[currentLang].sseConnecting;
  } else if (sseText && sseSource && sseSource.readyState === 1) {
    sseText.textContent = DASH_I18N[currentLang].sseLive;
  }

  if (activeBotDetail) {
    renderActiveBot();
  }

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
  if (tabId === 'guide') {
    document.getElementById('workspaceContent').classList.remove('hidden');
    document.getElementById('emptyBotState').classList.add('hidden');
  } else if (userbotsList.length === 0) {
    document.getElementById('workspaceContent').classList.add('hidden');
    document.getElementById('emptyBotState').classList.remove('hidden');
  }
  if (window.innerWidth < 768) closeMobileSidebar();
}

function onNewBotPlatformChange() {
  const platform = document.getElementById('newBotPlatform')?.value || 'discord_user';
  const webhookBox = document.getElementById('newBotWebhookBox');
  const credBox = document.getElementById('newBotCredBox');
  const standbyRow = document.getElementById('newBotStandbyRow');
  const credTypeEl = document.getElementById('newBotCredType');

  if (platform === 'custom_webhook') {
    webhookBox?.classList.remove('hidden');
    credBox?.classList.add('hidden');
    standbyRow?.classList.add('hidden');
  } else if (platform === 'discord_bot') {
    webhookBox?.classList.add('hidden');
    credBox?.classList.remove('hidden');
    standbyRow?.classList.add('hidden');
    if (credTypeEl) credTypeEl.value = 'token';
  } else {
    webhookBox?.classList.add('hidden');
    credBox?.classList.remove('hidden');
    standbyRow?.classList.toggle('hidden', platform !== 'discord_user');
    if (credTypeEl && platform === 'cookie_web') credTypeEl.value = 'cookie';
    else if (credTypeEl && platform === 'discord_user') credTypeEl.value = 'token';
  }
}

function openCreateBotModal() {
  document.getElementById('createBotModal').classList.remove('hidden');
  onNewBotPlatformChange();
}

function closeCreateBotModal() {
  document.getElementById('createBotModal').classList.add('hidden');
}

async function submitCreateBot() {
  const name = document.getElementById('newBotName').value.trim();
  const platform = document.getElementById('newBotPlatform').value;
  const targetUrl = document.getElementById('newBotTargetUrl').value.trim();
  const webhookUrl = document.getElementById('newBotWebhookUrl')?.value.trim() || '';
  const credType = document.getElementById('newBotCredType').value;
  const rawPayload = document.getElementById('newBotCredPayload').value.trim();
  const presenceStatus = document.getElementById('newBotPresStatus')?.value || 'online';
  const presenceActivityText = document.getElementById('newBotPresText')?.value.trim() || '';
  const autoStart = Boolean(document.getElementById('newBotAutoStart')?.checked);
  const autoStandbyOnRealDevice =
    platform === 'discord_user' && document.getElementById('newBotAutoStandby')?.checked !== false;

  if (name.length < 2) {
    showToast(uiText('Userbot name must be at least 2 characters.', 'Nama userbot minimal 2 karakter.'), true);
    return;
  }

  if (platform === 'custom_webhook' && !webhookUrl) {
    showToast(
      uiText('Please paste your Discord Webhook URL first.', 'Tempel URL Discord Webhook Anda terlebih dahulu.'),
      true
    );
    return;
  }

  try {
    const payload = {
      name,
      platform,
      targetUrl,
      webhookUrl: webhookUrl || undefined,
      presenceStatus,
      presenceActivityType: 4,
      presenceActivityText,
      autoStandbyOnRealDevice,
      autoStart: autoStart && (Boolean(rawPayload) || (platform === 'custom_webhook' && Boolean(webhookUrl)))
    };
    if (rawPayload && platform !== 'custom_webhook') {
      payload.credential = { label: 'Primary Credential', credType, rawPayload };
    }
    const data = await apiFetch('/api/userbots', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    closeCreateBotModal();
    document.getElementById('newBotName').value = 'Dorashin User Bot';
    document.getElementById('newBotTargetUrl').value = '';
    document.getElementById('newBotCredPayload').value = '';
    if (document.getElementById('newBotWebhookUrl')) document.getElementById('newBotWebhookUrl').value = '';
    showToast(
      payload.autoStart
        ? uiText(`"${data.userbot.name}" created & going online 24/7!`, `"${data.userbot.name}" dibuat & langsung online 24/7!`)
        : uiText(`Userbot "${data.userbot.name}" created!`, `Userbot "${data.userbot.name}" berhasil dibuat!`)
    );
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
    sel.innerHTML = `<option value="">${esc(uiText('No userbots created', 'Belum ada userbot'))}</option>`;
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
  const isStandby = bot.status === 'running' && bot.standby_active;
  statusBadge.textContent = isStandby
    ? `STANDBY (${(bot.active_real_devices || ['REAL DEVICE']).join(', ')})`
    : bot.status.toUpperCase();
  const statusColors = {
    running: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    standby: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
    stopped: 'bg-slate-800 text-slate-300 border-slate-700',
    error: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
    validating: 'bg-amber-500/20 text-amber-300 border-amber-500/40'
  };
  statusBadge.className = `text-[10px] px-2 py-0.5 rounded-full font-bold border ${isStandby ? statusColors.standby : (statusColors[bot.status] || statusColors.stopped)}`;
  document.getElementById('activeBotPlatformBadge').textContent = bot.platform;

  // Overview stats
  document.getElementById('ovStatusVal').textContent = bot.status;
  document.getElementById('ovUptimeVal').textContent = bot.uptime_started_at
    ? `${uiText('Since', 'Sejak')} ${new Date(bot.uptime_started_at).toLocaleTimeString()}`
    : 'Offline';
  document.getElementById('ovLatencyVal').textContent =
    bot.heartbeat_latency_ms !== null ? `${bot.heartbeat_latency_ms} ms` : '- ms';
  document.getElementById('ovHttpVal').textContent =
    bot.last_http_status !== null ? `HTTP: ${bot.last_http_status}` : 'HTTP: -';
  document.getElementById('ovCredsVal').textContent = String(bot.credentials_count || 0);
  document.getElementById('ovCredPreview').textContent = bot.primary_credential_preview || uiText('None', 'Kosong');
  document.getElementById('ovRunsVal').textContent = `${bot.total_runs} / ${bot.total_triggers}`;
  document.getElementById('ovLastCheckVal').textContent = bot.last_check_at
    ? new Date(bot.last_check_at).toLocaleTimeString()
    : uiText('Never', 'Belum pernah');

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
    ? `${uiText('Current:', 'Aktif:')} ${bot.proxy_masked}`
    : uiText('No proxy configured', 'Belum ada proxy terpasang');
  document.getElementById('cfgWebhook').value = bot.webhook_url || '';
  document.getElementById('cfgHeaders').value = bot.custom_headers_json || '{}';
  document.getElementById('cfgAutoRestart').checked = bot.auto_restart === 1;
  document.getElementById('cfgNotifyExpire').checked = bot.notify_on_expire === 1;
  document.getElementById('cfgNotifyTrigger').checked = bot.notify_on_trigger === 1;

  // Populate Presence & AFK Form
  document.getElementById('presStatus').value = bot.presence_status || 'online';
  document.getElementById('presActType').value = String(bot.presence_activity_type ?? 4);
  document.getElementById('presActText').value = bot.presence_activity_text || '';
  document.getElementById('afkEnabled').checked = bot.afk_enabled === 1;
  document.getElementById('afkMessage').value = bot.afk_message || '';
  document.getElementById('afkCooldown').value = bot.afk_cooldown_sec || 120;
  document.getElementById('afkReplyDm').checked = bot.afk_reply_dm !== 0;
  document.getElementById('afkReplyMention').checked = bot.afk_reply_mention !== 0;
  document.getElementById('presAutoStandby').checked = bot.auto_standby_on_real_device !== 0;
  document.getElementById('presStandbySchedules').checked = bot.standby_pause_schedules === 1;

  const sbBadge = document.getElementById('standbyLiveBadge');
  if (sbBadge) {
    if (bot.status !== 'running') {
      sbBadge.textContent = 'OFFLINE';
      sbBadge.className = 'px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700 text-[10px] font-bold shrink-0';
    } else if (bot.standby_active) {
      sbBadge.textContent = `STANDBY (${(bot.active_real_devices || [uiText('REAL DEVICE', 'PERANGKAT ASLI')]).join(', ')})`;
      sbBadge.className = 'px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/40 text-[10px] font-bold shrink-0';
    } else {
      sbBadge.textContent = uiText('ACTIVE 24/7', 'AKTIF 24/7');
      sbBadge.className = 'px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold shrink-0';
    }
  }

  renderCredentialsList();
  renderRulesList();
  renderSchedulesList();
  renderLogs();
}

function renderCredentialsList() {
  const container = document.getElementById('credentialsList');
  const creds = activeBotDetail?.credentials || [];
  if (creds.length === 0) {
    container.innerHTML = `<div class="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 text-xs text-slate-400">${esc(uiText('No credentials stored in Vault yet. Paste a Cookie or Token on the left!', 'Belum ada kredensial di Vault. Tempel Cookie atau Token di sebelah kiri!'))}</div>`;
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
    document.getElementById('credPreviewFormat').textContent = `${uiText('Detected:', 'Terdeteksi:')} ${p.formatDetected}`;
    document.getElementById('credPreviewCount').textContent = `${p.cookieCount} ${uiText('key(s)', 'kunci')}`;
    document.getElementById('credPreviewMask').textContent = `${uiText('Masked:', 'Disamarkan:')} ${p.maskedPreview}`;
    document.getElementById('credPreviewKeys').innerHTML = (p.keys || [])
      .slice(0, 12)
      .map((k) => `<span class="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 text-sky-300 font-mono text-[10px]">${esc(k)}</span>`)
      .join('');

    const warnEl = document.getElementById('credPreviewWarn');
    if (warnEl) {
      if (p.warning === 'DISCORD_COOKIE_NOT_AUTH') {
        warnEl.classList.remove('hidden');
        warnEl.innerHTML = currentLang === 'id'
          ? '⚠️ Cookie Discord (<code>_cfuvid</code>, <code>__dcfduid</code>, <code>__sdcfduid</code>, <code>dbind</code>) TIDAK bisa dipakai untuk login Discord! Untuk Discord Always-Online / AFK / Auto-Send, ganti Tipe ke <strong>Discord / API Token</strong> lalu ambil <code>authorization</code> Token di <code>F12 → Network → /api → Request Headers</code>. (<a href="/tutorial#sec-token" target="_blank" class="underline text-sky-300">Lihat Tutorial</a>)'
          : '⚠️ Discord cookies (<code>_cfuvid</code>, <code>__dcfduid</code>, <code>__sdcfduid</code>, <code>dbind</code>) do NOT log in to Discord! For Discord Always-Online / AFK / Auto-Send, switch Credential Type to <strong>API / Discord / Bearer Token</strong> and paste your <code>authorization</code> Token from <code>F12 → Network → /api → Request Headers</code>. (<a href="/tutorial#sec-token" target="_blank" class="underline text-sky-300">Read Tutorial</a>)';
      } else {
        warnEl.classList.add('hidden');
        warnEl.innerHTML = '';
      }
    }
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
    showToast(uiText('Paste your cookie or credential first.', 'Tempel cookie atau token Anda terlebih dahulu.'), true);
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
    showToast(uiText('Credential encrypted & saved to Vault!', 'Kredensial berhasil dienkripsi & disimpan ke Vault!'));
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
    showToast(uiText('Credential removed from Vault.', 'Kredensial dihapus dari Vault.'));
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
    showToast(uiText('Worker settings saved!', 'Pengaturan worker disimpan!'));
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
    const actLabels = {
      start: uiText('started', 'dijalankan'),
      stop: uiText('stopped', 'dihentikan'),
      restart: uiText('restarted', 'direstart')
    };
    showToast(uiText(`Userbot ${action} executed!`, `Userbot berhasil ${actLabels[action] || action}!`));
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
  if (!confirm(uiText('Delete this userbot and all its encrypted cookies permanently?', 'Hapus userbot ini beserta semua cookie terenkripsinya secara permanen?'))) return;
  try {
    await apiFetch(`/api/userbots/${encodeURIComponent(activeBotId)}`, { method: 'DELETE' });
    showToast(uiText('Userbot deleted.', 'Userbot berhasil dihapus.'));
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
    container.innerHTML = `<div class="text-xs text-slate-500 p-4 rounded-2xl bg-slate-900/60">${esc(uiText('No automation rules yet.', 'Belum ada rule otomasi.'))}</div>`;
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
    showToast(uiText('Rule added!', 'Rule berhasil ditambahkan!'));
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
      resEl.textContent = uiText('No rules matched.', 'Tidak ada rule yang cocok.');
    } else {
      resEl.textContent = `${uiText('Matched', 'Cocok')} ${data.matchedCount}: ` + data.matches.map((m) => `${m.ruleName} -> "${m.rendered}"`).join(' | ');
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
    container.innerHTML = `<div class="text-xs text-slate-500 p-4 rounded-2xl bg-slate-900/60">${esc(uiText('No scheduled jobs yet.', 'Belum ada jadwal otomatis.'))}</div>`;
    return;
  }
  container.innerHTML = list
    .map((s) => `
      <div class="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-xs font-extrabold text-white">${esc(s.name)}</span>
            <span class="px-2 py-0.5 rounded bg-pink-500/15 text-pink-300 font-mono text-[10px]">${esc(s.schedule_type === 'interval' ? `${s.interval_minutes}m` : s.daily_time_hhmm)}</span>
            <span class="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[10px]">${esc(s.action_type)}</span>
          </div>
          <div class="text-[11px] font-mono text-slate-400 mt-1">${esc(uiText('Runs:', 'Eksekusi:'))} ${s.run_count} • ${esc(uiText('Last:', 'Terakhir:'))} ${esc(s.last_status || '-')}</div>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button onclick="runScheduleNow('${esc(s.id)}')" class="px-2.5 py-1 rounded-lg bg-sky-500/20 text-sky-300 text-[11px] font-bold">${esc(uiText('Run Now', 'Kirim Sekarang'))}</button>
          <button onclick="toggleSchedule('${esc(s.id)}', ${s.enabled ? 'false' : 'true'})"
            class="px-2.5 py-1 rounded-lg text-[11px] font-bold ${s.enabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'}">
            ${s.enabled ? uiText('ON', 'AKTIF') : uiText('OFF', 'MATI')}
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

async function savePresenceAndAfk() {
  if (!activeBotId) return;
  try {
    await apiFetch(`/api/userbots/${encodeURIComponent(activeBotId)}`, {
      method: 'PATCH',
      body: JSON.stringify({
        presenceStatus: document.getElementById('presStatus').value,
        presenceActivityType: Number(document.getElementById('presActType').value),
        presenceActivityText: document.getElementById('presActText').value.trim(),
        afkEnabled: document.getElementById('afkEnabled').checked,
        afkMessage: document.getElementById('afkMessage').value.trim(),
        afkCooldownSec: Number(document.getElementById('afkCooldown').value) || 120,
        afkReplyDm: document.getElementById('afkReplyDm').checked,
        afkReplyMention: document.getElementById('afkReplyMention').checked,
        autoStandbyOnRealDevice: document.getElementById('presAutoStandby').checked,
        standbyPauseSchedules: document.getElementById('presStandbySchedules').checked
      })
    });
    showToast(uiText('Presence & AFK settings saved!', 'Pengaturan Online & AFK disimpan!'));
    await loadUserbots(activeBotId);
  } catch (err) {
    showToast(err.message, true);
  }
}

function onSchedActionChange() {
  const action = document.getElementById('schedAction').value;
  const dcBox = document.getElementById('schedDiscordFields');
  const whBox = document.getElementById('schedWebhookFields');
  const httpBox = document.getElementById('schedHttpFields');

  dcBox?.classList.add('hidden');
  whBox?.classList.add('hidden');
  httpBox?.classList.add('hidden');

  if (action === 'discord_channel_message') {
    dcBox?.classList.remove('hidden');
  } else if (action === 'discord_webhook_message') {
    whBox?.classList.remove('hidden');
  } else {
    httpBox?.classList.remove('hidden');
  }
}

async function createSchedule() {
  if (!activeBotId) return;
  const actionType = document.getElementById('schedAction').value;
  let targetUrl = document.getElementById('schedTargetUrl').value.trim();
  let payloadJson = document.getElementById('schedPayload').value.trim();

  if (actionType === 'discord_channel_message') {
    const channelId = document.getElementById('schedChannelId').value.trim();
    const content = document.getElementById('schedDiscordMsg').value.trim();
    if (!channelId || !content) {
      showToast(uiText('Channel ID and Message text are required.', 'ID Channel dan isi pesan wajib diisi.'), true);
      return;
    }
    targetUrl = channelId;
    payloadJson = JSON.stringify({ channelId, content });
  } else if (actionType === 'discord_webhook_message') {
    const webhookUrl = document.getElementById('schedWebhookUrl')?.value.trim() || '';
    const username = document.getElementById('schedWebhookName')?.value.trim() || '';
    const content = document.getElementById('schedWebhookMsg')?.value.trim() || '';
    if (!content) {
      showToast(uiText('Webhook message text is required.', 'Isi pesan webhook wajib diisi.'), true);
      return;
    }
    targetUrl = webhookUrl;
    payloadJson = JSON.stringify({ webhookUrl, username, content });
  }

  try {
    const data = await apiFetch(`/api/userbots/${encodeURIComponent(activeBotId)}/schedules`, {
      method: 'POST',
      body: JSON.stringify({
        name: document.getElementById('schedName').value.trim(),
        scheduleType: document.getElementById('schedType').value,
        actionType,
        intervalMinutes: Number(document.getElementById('schedIntervalMin').value) || 120,
        dailyTimeHhmm: document.getElementById('schedDailyTime').value || '09:00',
        httpMethod: document.getElementById('schedMethod').value,
        targetUrl,
        payloadJson
      })
    });
    activeBotDetail.schedules = data.schedules;
    document.getElementById('schedName').value = '';
    if (document.getElementById('schedDiscordMsg')) document.getElementById('schedDiscordMsg').value = '';
    if (document.getElementById('schedWebhookMsg')) document.getElementById('schedWebhookMsg').value = '';
    renderSchedulesList();
    showToast(uiText('Scheduled job created!', 'Jadwal otomatis berhasil dibuat!'));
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
    showToast(`${uiText('Schedule executed:', 'Jadwal dijalankan:')} ${data.result.statusText}`, !data.result.ok);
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
    consoleEl.innerHTML = `<div class="text-slate-500">${esc(uiText('No logs recorded yet.', 'Belum ada catatan log.'))}</div>`;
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
    fullEl.innerHTML = `<div class="text-xs text-slate-500 p-4">${esc(uiText('No matching logs.', 'Tidak ada log yang cocok.'))}</div>`;
    return;
  }
  fullEl.innerHTML = `<div class="font-mono text-xs space-y-1.5">${logs.map(formatLogLine).join('')}</div>`;
}

async function clearBotLogs() {
  if (!activeBotId) return;
  await apiFetch(`/api/userbots/${encodeURIComponent(activeBotId)}/logs`, { method: 'DELETE' });
  activeBotDetail.logs = [];
  renderLogs();
  showToast(uiText('Logs cleared.', 'Log berhasil dibersihkan.'));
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

/* ---------- CUSTOM ANIME UI/UX DROPDOWN ENGINE ---------- */
let activeDoraPortal = null;
let activeDoraTrigger = null;
let activeDoraSelect = null;

function getOptionBadgeHtml(opt) {
  const val = opt.value || '';
  const txt = opt.textContent || '';
  if (val === 'discord_bot' || val === 'custom_webhook' || val === 'discord_webhook_message') {
    return '<span class="px-1.5 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[9px] font-black uppercase tracking-wide shrink-0">100% LEGAL</span>';
  }
  if (/\(RUNNING\)/i.test(txt)) {
    return '<span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>';
  }
  if (/\(ERROR\)/i.test(txt)) {
    return '<span class="w-2 h-2 rounded-full bg-rose-400 shrink-0"></span>';
  }
  if (/\(STOPPED\)/i.test(txt)) {
    return '<span class="w-2 h-2 rounded-full bg-slate-500 shrink-0"></span>';
  }
  return '';
}

function closeDoraSelectMenu() {
  if (activeDoraPortal) {
    const oldPortal = activeDoraPortal;
    oldPortal.classList.remove('is-open');
    setTimeout(() => oldPortal.remove(), 170);
    activeDoraPortal = null;
  }
  if (activeDoraTrigger) {
    activeDoraTrigger.setAttribute('aria-expanded', 'false');
    activeDoraTrigger = null;
  }
  activeDoraSelect = null;
}

function syncDoraSelectTrigger(sel) {
  const btn = sel._doraTrigger;
  if (!btn) return;
  const opt = sel.options[sel.selectedIndex] || sel.options[0];
  const labelEl = btn.querySelector('[data-dora-label]');
  const badgeEl = btn.querySelector('[data-dora-badge]');
  if (labelEl) {
    labelEl.textContent = opt ? opt.textContent.trim() : '-';
  }
  if (badgeEl) {
    badgeEl.innerHTML = opt ? getOptionBadgeHtml(opt) : '';
  }
}

function openDoraSelectMenu(sel, btn) {
  const wasSame = activeDoraSelect === sel && activeDoraPortal;
  closeDoraSelectMenu();
  if (wasSame) return;

  activeDoraSelect = sel;
  activeDoraTrigger = btn;
  btn.setAttribute('aria-expanded', 'true');

  const portal = document.createElement('div');
  portal.className = 'dora-select-portal';
  portal.setAttribute('role', 'listbox');

  const options = Array.from(sel.options);
  const showSearch = options.length > 6;

  if (showSearch) {
    const searchWrap = document.createElement('div');
    searchWrap.className = 'p-1.5 border-b border-slate-800 mb-1';
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.placeholder = uiText('Search option...', 'Cari pilihan...');
    inp.className = 'w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-400';
    inp.addEventListener('click', (e) => e.stopPropagation());
    inp.addEventListener('input', () => renderList(inp.value.trim().toLowerCase()));
    searchWrap.appendChild(inp);
    portal.appendChild(searchWrap);
    setTimeout(() => inp.focus(), 20);
  }

  const listEl = document.createElement('div');
  listEl.className = 'dora-select-list custom-scrollbar';
  portal.appendChild(listEl);

  function renderList(filterText = '') {
    listEl.innerHTML = '';
    const filtered = options.filter((o) => !filterText || o.textContent.toLowerCase().includes(filterText));
    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'px-3 py-2 text-[11px] text-slate-500 text-center';
      empty.textContent = uiText('No match found', 'Tidak ditemukan');
      listEl.appendChild(empty);
      return;
    }

    filtered.forEach((opt) => {
      const isSelected = sel.value === opt.value;
      const item = document.createElement('button');
      item.type = 'button';
      item.role = 'option';
      item.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      item.className = `dora-select-opt${isSelected ? ' is-selected' : ''}`;

      const badgeHtml = getOptionBadgeHtml(opt);
      const checkSvg = isSelected
        ? '<svg class="w-3.5 h-3.5 text-sky-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
        : '';

      item.innerHTML = `
        <span class="flex items-center gap-2 min-w-0 flex-1">
          ${badgeHtml && !badgeHtml.includes('100% LEGAL') ? badgeHtml : ''}
          <span class="truncate">${esc(opt.textContent.trim())}</span>
        </span>
        <span class="flex items-center gap-1.5 shrink-0">
          ${badgeHtml && badgeHtml.includes('100% LEGAL') ? badgeHtml : ''}
          ${checkSvg}
        </span>
      `;

      item.addEventListener('click', (e) => {
        e.stopPropagation();
        const changed = sel.value !== opt.value;
        sel.value = opt.value;
        syncDoraSelectTrigger(sel);
        closeDoraSelectMenu();
        if (changed) {
          sel.dispatchEvent(new Event('change', { bubbles: true }));
        }
      });

      listEl.appendChild(item);
    });
  }

  renderList();
  document.body.appendChild(portal);
  activeDoraPortal = portal;

  const rect = btn.getBoundingClientRect();
  const minW = Math.max(rect.width, 200);
  const maxW = Math.min(Math.max(minW, rect.width), window.innerWidth - 16);
  portal.style.minWidth = `${minW}px`;
  portal.style.maxWidth = `${maxW}px`;

  const portalHeight = Math.min(portal.scrollHeight || 240, 310);
  const spaceBelow = window.innerHeight - rect.bottom - 10;
  const spaceAbove = rect.top - 10;
  const openUpward = spaceBelow < Math.min(portalHeight, 190) && spaceAbove > spaceBelow;

  let left = rect.left;
  if (left + maxW > window.innerWidth - 8) {
    left = Math.max(8, window.innerWidth - maxW - 8);
  }
  portal.style.left = `${left}px`;

  if (openUpward) {
    portal.classList.add('is-up');
    portal.style.top = `${Math.max(8, rect.top - portalHeight - 6)}px`;
  } else {
    portal.style.top = `${rect.bottom + 6}px`;
  }

  requestAnimationFrame(() => {
    portal.classList.add('is-open');
    const selectedItem = listEl.querySelector('.is-selected');
    if (selectedItem) selectedItem.scrollIntoView({ block: 'nearest' });
  });
}

function upgradeSelectElement(sel) {
  if (!sel || sel.dataset.doraUpgraded === '1') return;
  sel.dataset.doraUpgraded = '1';

  const wrap = document.createElement('div');
  const selClasses = (sel.className || '').split(/\s+/);
  const layoutClasses = selClasses.filter((c) =>
    /^(col-span-|max-w-|w-full|w-\d|flex-1|shrink-0|sm:max-w-|md:col-span-)/.test(c)
  );
  const isInlineCompact = sel.id === 'logFilterCat' || sel.id === 'schedMethod';
  const extraSizeCls =
    sel.id === 'userbotSelector'
      ? 'min-w-[210px] sm:min-w-[260px]'
      : isInlineCompact && !layoutClasses.some((c) => c.startsWith('w-'))
      ? '!w-auto min-w-[140px]'
      : '';
  wrap.className = `dora-select-wrap ${layoutClasses.join(' ')} ${extraSizeCls}`.trim();

  sel.parentNode.insertBefore(wrap, sel);
  sel.className = 'sr-only';
  sel.tabIndex = -1;
  wrap.appendChild(sel);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'dora-select-btn';
  btn.setAttribute('aria-haspopup', 'listbox');
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = `
    <span class="flex items-center gap-2 min-w-0 flex-1">
      <span data-dora-badge class="flex items-center shrink-0"></span>
      <span data-dora-label class="truncate"></span>
    </span>
    <svg class="dora-select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
  `;

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    openDoraSelectMenu(sel, btn);
  });

  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
      e.preventDefault();
      openDoraSelectMenu(sel, btn);
    } else if (e.key === 'Escape') {
      closeDoraSelectMenu();
    }
  });

  wrap.appendChild(btn);
  sel._doraTrigger = btn;

  const nativeDescriptor = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
  if (nativeDescriptor) {
    Object.defineProperty(sel, 'value', {
      configurable: true,
      get() {
        return nativeDescriptor.get.call(this);
      },
      set(val) {
        nativeDescriptor.set.call(this, val);
        syncDoraSelectTrigger(this);
      }
    });
  }

  sel.addEventListener('change', () => syncDoraSelectTrigger(sel));

  const obs = new MutationObserver(() => syncDoraSelectTrigger(sel));
  obs.observe(sel, { childList: true, characterData: true, subtree: true });

  syncDoraSelectTrigger(sel);
}

function initCustomDropdowns() {
  document.querySelectorAll('select').forEach(upgradeSelectElement);

  if (!window.__doraDropdownBound) {
    window.__doraDropdownBound = true;
    document.addEventListener('click', (e) => {
      if (
        activeDoraPortal &&
        !(e.target instanceof Node && activeDoraPortal.contains(e.target)) &&
        !(e.target instanceof Node && activeDoraTrigger?.contains(e.target))
      ) {
        closeDoraSelectMenu();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && activeDoraPortal) {
        closeDoraSelectMenu();
      }
    });
    window.addEventListener('resize', closeDoraSelectMenu);
    window.addEventListener(
      'scroll',
      (e) => {
        if (activeDoraPortal && !(e.target instanceof Node && activeDoraPortal.contains(e.target))) {
          closeDoraSelectMenu();
        }
      },
      true
    );
  }
}

window.addEventListener('DOMContentLoaded', async () => {
  initCustomDropdowns();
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
