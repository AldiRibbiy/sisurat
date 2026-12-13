/**
 * SiSurat Bengkuring — Static Vercel Edition (Manga Pop-Art Neo-Brutalist)
 * Lingkup Wilayah: Perumahan Bengkuring & Kelurahan Sempaja Timur, Samarinda Utara
 */

const STORAGE_KEYS = {
  USERS: "sisurat_bengkuring_users_v2",
  LETTERS: "sisurat_bengkuring_letters_v2",
  SESSION: "sisurat_bengkuring_session_v2"
};

function initSeedData() {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    const defaultUsers = [
      {
        id: 1,
        nama: "Ketua RT 14 Bengkuring",
        email: "admin@bengkuring.id",
        password: "admin123",
        rt_rw: "RT 14 / RW 04",
        alamat: "Jl. Bengkuring Raya Blok B No. 01, Sempaja Timur, Samarinda Utara",
        no_hp: "0812-5400-1414",
        role: "admin",
        created_at: "2026-11-01T08:00:00"
      },
      {
        id: 2,
        nama: "Ahmad Ribbiy Aldi",
        email: "warga@bengkuring.id",
        password: "warga123",
        rt_rw: "RT 14 / RW 04",
        alamat: "Perumahan Bengkuring Blok C No. 12, Kel. Sempaja Timur",
        no_hp: "0812-3456-7890",
        role: "warga",
        created_at: "2026-11-05T09:30:00"
      },
      {
        id: 3,
        nama: "Dzulrahim Oscar",
        email: "oscar@bengkuring.id",
        password: "warga123",
        rt_rw: "RT 18 / RW 05",
        alamat: "Jl. Padat Karya Gg. Meranti No. 07, Bengkuring",
        no_hp: "0857-9988-7766",
        role: "warga",
        created_at: "2026-11-10T14:15:00"
      }
    ];
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(defaultUsers));
  }

  if (!localStorage.getItem(STORAGE_KEYS.LETTERS)) {
    const defaultLetters = [
      {
        id: 101,
        user_id: 2,
        jenis_surat: "Surat Keterangan Domisili",
        keperluan: "Persyaratan administrasi akademik dan pembukaan rekening bank di Samarinda.",
        file_name: "ktp_kk_aldi_bengkuring.pdf",
        file_data: null,
        status: "Disetujui",
        catatan_admin: "Terverifikasi sesuai buku induk warga RT 14 Bengkuring.",
        created_at: "2026-12-08T10:15:00"
      },
      {
        id: 102,
        user_id: 2,
        jenis_surat: "Surat Pengantar",
        keperluan: "Pengantar pembuatan SKCK di Polsek Samarinda Utara.",
        file_name: "pengantar_skck_aldi.jpg",
        file_data: null,
        status: "Diproses",
        catatan_admin: "Sedang dijadwalkan penandatanganan stempel Ketua RT 14.",
        created_at: "2026-12-10T13:40:00"
      },
      {
        id: 103,
        user_id: 3,
        jenis_surat: "Surat Keterangan Usaha",
        keperluan: "Pengajuan NIB UMKM kedai kopi dan sembako di Jl. Padat Karya Bengkuring.",
        file_name: "foto_warung_bengkuring.png",
        file_data: null,
        status: "Menunggu",
        catatan_admin: "",
        created_at: "2026-12-11T16:20:00"
      }
    ];
    localStorage.setItem(STORAGE_KEYS.LETTERS, JSON.stringify(defaultLetters));
  }
}

// Helpers
function getUsers() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || "[]");
}
function saveUsers(users) {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}
function getLetters() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.LETTERS) || "[]");
}
function saveLetters(letters) {
  localStorage.setItem(STORAGE_KEYS.LETTERS, JSON.stringify(letters));
}
function getSession() {
  const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
  if (!raw) return null;
  const session = JSON.parse(raw);
  return getUsers().find(u => u.id === session.userId) || null;
}
function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
function formatTanggal(iso) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  const pad = n => String(n).padStart(2, "0");
  return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function statusBadge(st) {
  const cls = "status-" + st.toLowerCase().replace(/[^a-z]/g, "");
  return `<span class="status ${cls}">${escapeHtml(st)}</span>`;
}

// State Navigasi SPA
let currentState = {
  publicPage: "landing", // "landing" | "auth"
  route: "dashboard",    // "dashboard" | "berkas" | "ajukan" | "riwayat" | "profil" | "warga" | "detail"
  detailId: null,
  filterQ: "",
  filterStatus: "",
  wargaQ: "",
  flashMessage: null,
  flashType: "success"
};

function setFlash(msg, type = "success") {
  currentState.flashMessage = msg;
  currentState.flashType = type;
}

function consumeFlash() {
  if (!currentState.flashMessage) return "";
  const html = `<div class="${currentState.flashType === 'alert' ? 'alert' : 'success'}">${escapeHtml(currentState.flashMessage)}</div>`;
  currentState.flashMessage = null;
  return html;
}

function scrollToSection(id) {
  showLanding();
  setTimeout(() => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }, 50);
}

function showLanding() {
  currentState.publicPage = "landing";
  renderApp();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showAuth(isRegister = false) {
  currentState.publicPage = "auth";
  renderApp();
  setRegisterMode(isRegister);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setRegisterMode(isReg) {
  const formLogin = document.getElementById("form-login");
  const formRegister = document.getElementById("form-register");
  const switchText = document.getElementById("auth-switch-text");
  document.getElementById("auth-alert").classList.add("hidden");
  document.getElementById("auth-success").classList.add("hidden");

  if (isReg) {
    formLogin.classList.add("hidden");
    formRegister.classList.remove("hidden");
    document.getElementById("auth-kicker").textContent = "WARGA BENGKURING BARU";
    document.getElementById("auth-bubble").textContent = "DAFTAR!";
    document.getElementById("auth-title").textContent = "DAFTAR WARGA";
    document.getElementById("auth-subtitle").textContent = "Registrasi akun warga wilayah Bengkuring & Sempaja Timur";
    switchText.innerHTML = `Sudah punya akun? <a href="#" id="btn-to-login" style="color:var(--pop-crimson);font-weight:800;">Login</a>`;
    document.getElementById("btn-to-login").onclick = e => { e.preventDefault(); setRegisterMode(false); };
  } else {
    formRegister.classList.add("hidden");
    formLogin.classList.remove("hidden");
    document.getElementById("auth-kicker").textContent = "WILAYAH BENGKURING";
    document.getElementById("auth-bubble").textContent = "MASUK!";
    document.getElementById("auth-title").textContent = "SISURAT BENGKURING";
    document.getElementById("auth-subtitle").textContent = "Portal administrasi surat warga RT/RW Bengkuring";
    switchText.innerHTML = `Belum punya akun? <a href="#" id="btn-to-register" style="color:var(--pop-crimson);font-weight:800;">Daftar warga</a>`;
    document.getElementById("btn-to-register").onclick = e => { e.preventDefault(); setRegisterMode(true); };
  }
}

function setupAuthListeners() {
  const formLogin = document.getElementById("form-login");
  const formRegister = document.getElementById("form-register");

  document.getElementById("btn-to-register").onclick = e => { e.preventDefault(); setRegisterMode(true); };

  formLogin.onsubmit = e => {
    e.preventDefault();
    const email = document.getElementById("login-email").value.trim().toLowerCase();
    const pass = document.getElementById("login-password").value;
    const found = getUsers().find(u => u.email.toLowerCase() === email && u.password === pass);
    if (!found) {
      const alertEl = document.getElementById("auth-alert");
      alertEl.textContent = "Email atau password salah.";
      alertEl.classList.remove("hidden");
      return;
    }
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify({ userId: found.id }));
    currentState.route = "dashboard";
    renderApp();
  };

  formRegister.onsubmit = e => {
    e.preventDefault();
    const nama = document.getElementById("reg-nama").value.trim();
    const email = document.getElementById("reg-email").value.trim().toLowerCase();
    const rt = document.getElementById("reg-rt").value.trim();
    const blok = document.getElementById("reg-blok").value.trim();
    const password = document.getElementById("reg-password").value;
    const users = getUsers();

    if (users.some(u => u.email.toLowerCase() === email)) {
      const alertEl = document.getElementById("auth-alert");
      alertEl.textContent = "Email sudah terdaftar.";
      alertEl.classList.remove("hidden");
      return;
    }

    const nextId = users.reduce((max, u) => Math.max(max, u.id), 0) + 1;
    users.push({
      id: nextId,
      nama,
      email,
      password,
      rt_rw: rt || "RT Bengkuring",
      alamat: blok ? `${blok}, Kel. Sempaja Timur (Bengkuring)` : "Wilayah Bengkuring, Kel. Sempaja Timur",
      no_hp: "",
      role: "warga",
      created_at: new Date().toISOString()
    });
    saveUsers(users);
    formRegister.reset();
    setRegisterMode(false);
    const succEl = document.getElementById("auth-success");
    succEl.textContent = "Pendaftaran warga Bengkuring berhasil! Silakan login.";
    succEl.classList.remove("hidden");
  };
}

function quickLogin(email, pass) {
  document.getElementById("login-email").value = email;
  document.getElementById("login-password").value = pass;
  document.getElementById("form-login").dispatchEvent(new Event("submit"));
}

function logout() {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
  currentState.publicPage = "landing";
  renderApp();
}

function navigate(route, params = {}) {
  Object.assign(currentState, params, { route });
  window.scrollTo({ top: 0, behavior: "smooth" });
  renderApp();
}

// Render Shell & Navigation
function renderApp() {
  const user = getSession();
  const publicTopbar = document.getElementById("public-topbar");
  const landingView = document.getElementById("view-landing");
  const authView = document.getElementById("view-auth");
  const appShell = document.getElementById("app-shell");

  if (!user) {
    appShell.classList.add("hidden");
    publicTopbar.classList.remove("hidden");
    if (currentState.publicPage === "auth") {
      landingView.classList.add("hidden");
      authView.classList.remove("hidden");
    } else {
      authView.classList.add("hidden");
      landingView.classList.remove("hidden");
    }
    return;
  }

  publicTopbar.classList.add("hidden");
  landingView.classList.add("hidden");
  authView.classList.add("hidden");
  appShell.classList.remove("hidden");

  const isAdmin = user.role === "admin";
  document.getElementById("header-initial").textContent = (user.nama || "W").trim().charAt(0).toUpperCase();
  document.getElementById("header-role-badge").textContent = isAdmin ? "PENGURUS RT/RW" : (user.rt_rw || "WARGA");

  // Top Nav (Berkas & Riwayat dipisahkan dengan jelas!)
  const topnav = document.getElementById("topnav-links");
  if (isAdmin) {
    topnav.innerHTML = `
      <button type="button" class="${['dashboard','detail'].includes(currentState.route) ? 'active' : ''}" onclick="navigate('dashboard')">Beranda</button>
      <button type="button" class="${currentState.route === 'warga' ? 'active' : ''}" onclick="navigate('warga')">Data Warga</button>
    `;
  } else {
    topnav.innerHTML = `
      <button type="button" class="${['dashboard','detail'].includes(currentState.route) ? 'active' : ''}" onclick="navigate('dashboard')">Beranda</button>
      <button type="button" class="${currentState.route === 'berkas' ? 'active' : ''}" onclick="navigate('berkas')">Berkas</button>
      <button type="button" class="${currentState.route === 'ajukan' ? 'active' : ''}" onclick="navigate('ajukan')">+ Ajukan</button>
      <button type="button" class="${currentState.route === 'riwayat' ? 'active' : ''}" onclick="navigate('riwayat')">Riwayat</button>
      <button type="button" class="${currentState.route === 'profil' ? 'active' : ''}" onclick="navigate('profil')">Akun</button>
    `;
  }

  // Fixed Bottom Manga Navigation Bar (5 Tab Distinct: Beranda | Berkas | Ajukan | Riwayat | Akun)
  const bottomNav = document.getElementById("bottom-nav-bar");
  if (isAdmin) {
    bottomNav.innerHTML = `
      <button type="button" class="bottom-nav-item ${currentState.route === 'dashboard' && !currentState.filterStatus ? 'active' : ''}" onclick="navigate('dashboard', {filterStatus: ''})">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        <span>Beranda</span>
      </button>
      <button type="button" class="bottom-nav-item ${currentState.route === 'warga' ? 'active' : ''}" onclick="navigate('warga')">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
        <span>Warga</span>
      </button>
      <button type="button" class="bottom-nav-center" onclick="navigate('dashboard')">
        <span class="bottom-center-circle">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
        </span>
        <span>Verifikasi</span>
      </button>
      <button type="button" class="bottom-nav-item ${currentState.filterStatus === 'Menunggu' ? 'active' : ''}" onclick="navigate('dashboard', {filterStatus: 'Menunggu'})">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        <span>Antrean</span>
      </button>
      <button type="button" class="bottom-nav-item" onclick="logout()">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        <span>Keluar</span>
      </button>
    `;
  } else {
    bottomNav.innerHTML = `
      <button type="button" class="bottom-nav-item ${currentState.route === 'dashboard' ? 'active' : ''}" onclick="navigate('dashboard')">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        <span>Beranda</span>
      </button>
      <button type="button" class="bottom-nav-item ${currentState.route === 'berkas' ? 'active' : ''}" onclick="navigate('berkas')">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
        <span>Berkas</span>
      </button>
      <button type="button" class="bottom-nav-center" onclick="navigate('ajukan')">
        <span class="bottom-center-circle">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        </span>
        <span>Ajukan</span>
      </button>
      <button type="button" class="bottom-nav-item ${currentState.route === 'riwayat' ? 'active' : ''}" onclick="navigate('riwayat')">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        <span>Riwayat</span>
      </button>
      <button type="button" class="bottom-nav-item ${currentState.route === 'profil' ? 'active' : ''}" onclick="navigate('profil')">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        <span>Akun</span>
      </button>
    `;
  }

  const main = document.getElementById("main-content");
  if (currentState.route === "berkas" && !isAdmin) renderBerkas(main, user);
  else if (currentState.route === "ajukan" && !isAdmin) renderAjukan(main, user);
  else if (currentState.route === "riwayat" && !isAdmin) renderRiwayat(main, user);
  else if (currentState.route === "profil" && !isAdmin) renderProfil(main, user);
  else if (currentState.route === "warga" && isAdmin) renderWarga(main, user);
  else if (currentState.route === "detail") renderDetail(main, user, currentState.detailId);
  else renderDashboard(main, user);
}

// View: Dashboard
function renderDashboard(container, user) {
  const isAdmin = user.role === "admin";
  const allLetters = getLetters().sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  const users = getUsers();
  const scopedLetters = isAdmin ? allLetters : allLetters.filter(l => l.user_id === user.id);

  const total = scopedLetters.length;
  const menunggu = scopedLetters.filter(l => l.status === "Menunggu").length;
  const proses = scopedLetters.filter(l => l.status === "Diproses").length;
  const setuju = scopedLetters.filter(l => l.status === "Disetujui").length;

  const pctSetuju = total > 0 ? Math.round((setuju / total) * 100) : 0;
  const pctMenunggu = total > 0 ? Math.round((menunggu / total) * 100) : 0;
  const pctProses = total > 0 ? Math.round((proses / total) * 100) : 0;

  let filtered = scopedLetters;
  if (isAdmin) {
    if (currentState.filterQ) {
      const q = currentState.filterQ.toLowerCase();
      filtered = filtered.filter(l => {
        const w = users.find(u => u.id === l.user_id);
        return (w && (w.nama.toLowerCase().includes(q) || (w.rt_rw || "").toLowerCase().includes(q))) ||
               l.jenis_surat.toLowerCase().includes(q) ||
               l.keperluan.toLowerCase().includes(q);
      });
    }
    if (currentState.filterStatus) {
      filtered = filtered.filter(l => l.status === currentState.filterStatus);
    }
  }

  const todayLabel = new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  container.innerHTML = `
    ${consumeFlash()}
    <div style="margin-bottom:14px;">
      <span class="muted" style="font-weight:700;font-size:0.82rem;">${escapeHtml(todayLabel)} • Wilayah Bengkuring</span>
      <h1>HALO, ${escapeHtml(user.nama.toUpperCase())}</h1>
    </div>

    <section class="manga-hero-card speed-lines">
      <div class="hero-top-row">
        <div>
          <div class="hero-kicker">${isAdmin ? "TOTAL PENGAJUAN WARGA BENGKURING" : "TOTAL SURAT DIAJUKAN"}</div>
          <div class="hero-number">${String(total).padStart(2, "0")} SURAT</div>
        </div>
        <div class="speech-bubble">${menunggu > 0 ? menunggu + " ANTREAN!" : "AMAN!"}</div>
      </div>

      <div style="display:flex;justify-content:space-between;font-size:0.84rem;font-weight:700;">
        <span>${setuju} surat telah disetujui</span>
        <span>Tingkat Selesai: ${pctSetuju}%</span>
      </div>

      <div class="manga-progress-track">
        <div class="manga-progress-fill fill-crimson" style="width:${Math.max(pctSetuju, total > 0 ? 12 : 0)}%;"></div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;">
        <span style="font-weight:700;font-size:0.88rem;">Kel. Sempaja Timur • Samarinda Utara</span>
        <span class="manga-display" style="font-size:1.05rem;">${escapeHtml(user.rt_rw || "RT/RW BENGKURING")}</span>
      </div>
    </section>

    <section class="quick-actions-row">
      ${isAdmin ? `
        <button type="button" class="quick-action-item" onclick="navigate('dashboard', {filterStatus: 'Menunggu'})">
          <div class="manga-btn-circle">!</div>
          <span class="quick-action-label">ANTREAN</span>
        </button>
        <button type="button" class="quick-action-item" onclick="document.getElementById('daftar-surat').scrollIntoView({behavior:'smooth'})">
          <div class="manga-btn-circle crimson">✓</div>
          <span class="quick-action-label">VERIFIKASI</span>
        </button>
        <button type="button" class="quick-action-item" onclick="navigate('warga')">
          <div class="manga-btn-circle">👥</div>
          <span class="quick-action-label">WARGA</span>
          <span class="katakana-sfx" style="position:absolute;top:-10px;right:-14px;font-size:1.15rem;">ドン!</span>
        </button>
        <button type="button" class="quick-action-item" onclick="navigate('dashboard', {filterStatus: 'Disetujui'})">
          <div class="manga-btn-circle">📄</div>
          <span class="quick-action-label">SELESAI</span>
        </button>
      ` : `
        <button type="button" class="quick-action-item" onclick="navigate('ajukan')">
          <div class="manga-btn-circle crimson">+</div>
          <span class="quick-action-label">AJUKAN</span>
        </button>
        <button type="button" class="quick-action-item" onclick="navigate('berkas')">
          <div class="manga-btn-circle">📁</div>
          <span class="quick-action-label">BERKAS</span>
        </button>
        <button type="button" class="quick-action-item" onclick="navigate('riwayat')">
          <div class="manga-btn-circle">📋</div>
          <span class="quick-action-label">RIWAYAT</span>
          <span class="katakana-sfx" style="position:absolute;top:-10px;right:-14px;font-size:1.15rem;">ドン!</span>
        </button>
        <button type="button" class="quick-action-item" onclick="navigate('profil')">
          <div class="manga-btn-circle">👤</div>
          <span class="quick-action-label">PROFIL</span>
        </button>
      `}
    </section>

    <div style="display:flex;justify-content:space-between;align-items:center;">
      <h2 style="margin:0;">RINGKASAN STATUS</h2>
      <span style="color:var(--pop-crimson);font-weight:800;font-size:0.86rem;">Bengkuring</span>
    </div>

    <section class="stats-stack" style="margin-top:12px;">
      <div class="kantong-card">
        <div class="kantong-icon">∑</div>
        <div class="kantong-body">
          <div class="kantong-top">
            <span class="kantong-title">Total Berkas</span>
            <span class="kantong-val">${total}</span>
          </div>
          <div class="muted" style="font-size:0.8rem;">semua pengajuan tercatat</div>
          <div class="manga-progress-track" style="height:10px;margin:8px 0 0;">
            <div class="manga-progress-fill fill-ink" style="width:${total > 0 ? 100 : 0}%;"></div>
          </div>
        </div>
      </div>

      <div class="kantong-card">
        <div class="kantong-icon halftone-dots">⏳</div>
        <div class="kantong-body">
          <div class="kantong-top">
            <span class="kantong-title">Menunggu</span>
            <span class="kantong-val">${menunggu}</span>
          </div>
          <div class="muted" style="font-size:0.8rem;">dari ${total} total pengajuan</div>
          <div class="manga-progress-track" style="height:10px;margin:8px 0 0;">
            <div class="manga-progress-fill fill-halftone" style="width:${pctMenunggu}%;"></div>
          </div>
        </div>
      </div>

      <div class="kantong-card">
        <div class="kantong-icon crimson">⚡</div>
        <div class="kantong-body">
          <div class="kantong-top">
            <span class="kantong-title">Diproses</span>
            <span class="kantong-val">${proses}</span>
          </div>
          <div class="muted" style="font-size:0.8rem;">sedang diverifikasi RT/RW</div>
          <div class="manga-progress-track" style="height:10px;margin:8px 0 0;">
            <div class="manga-progress-fill fill-crimson" style="width:${pctProses}%;"></div>
          </div>
        </div>
      </div>

      <div class="kantong-card">
        <div class="kantong-icon">✓</div>
        <div class="kantong-body">
          <div class="kantong-top">
            <span class="kantong-title">Disetujui</span>
            <span class="kantong-val">${setuju}</span>
          </div>
          <div class="muted" style="font-size:0.8rem;">siap dicetak menjadi PDF</div>
          <div class="manga-progress-track" style="height:10px;margin:8px 0 0;">
            <div class="manga-progress-fill fill-striped" style="width:${pctSetuju}%;"></div>
          </div>
        </div>
      </div>
    </section>

    <div id="daftar-surat" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-top:26px;">
      <h2 style="margin:0;">${isAdmin ? "DAFTAR PENGAJUAN MASUK" : "PENGAJUAN TERBARU ANDA"}</h2>
      ${isAdmin ? `
        <form class="filter" id="admin-filter-form">
          <input id="filter-q" placeholder="Cari nama / RT / surat..." value="${escapeHtml(currentState.filterQ)}">
          <select id="filter-status">
            <option value="">Semua status</option>
            ${["Menunggu", "Diproses", "Disetujui", "Ditolak"].map(s => `<option value="${s}" ${currentState.filterStatus === s ? "selected" : ""}>${s}</option>`).join("")}
          </select>
          <button type="submit" class="btn btn-sm">Filter</button>
          ${(currentState.filterQ || currentState.filterStatus) ? `<button type="button" class="btn light btn-sm" onclick="navigate('dashboard', {filterQ:'', filterStatus:''})">Reset</button>` : ""}
        </form>
      ` : ""}
    </div>

    ${filtered.length === 0 ? `
      <div class="manga-card center" style="margin-top:14px;padding:36px 20px;">
        <p class="muted" style="font-weight:700;margin-bottom:14px;">Belum ada data pengajuan surat.</p>
        ${!isAdmin ? `<button type="button" class="btn" onclick="navigate('ajukan')">+ Ajukan Surat Pertama</button>` : ""}
      </div>
    ` : `
      <div class="letter-list">
        ${filtered.map(r => {
          const warga = users.find(u => u.id === r.user_id);
          return `
            <article class="letter-card">
              <div>
                <div class="letter-card-head">
                  <span class="id-tag">#${String(r.id).padStart(4, "0")}</span>
                  ${statusBadge(r.status)}
                </div>
                <div class="letter-title">${escapeHtml(r.jenis_surat)}</div>
                <p class="letter-desc">${escapeHtml(r.keperluan)}</p>
              </div>
              <div class="letter-footer">
                <div style="font-size:0.8rem;font-weight:700;">
                  ${isAdmin ? `<div>Warga: ${escapeHtml(warga ? warga.nama : "Warga")} (${escapeHtml(warga?.rt_rw || "Bengkuring")})</div>` : ""}
                  <div class="muted" style="font-size:0.78rem;">${formatTanggal(r.created_at)}</div>
                </div>
                <div style="display:flex;gap:8px;">
                  <button type="button" class="btn light btn-sm" onclick="navigate('detail', {detailId: ${r.id}})">Detail</button>
                  ${r.status === "Disetujui" ? `<button type="button" class="btn btn-sm" onclick="openPrintModal(${r.id})">Cetak PDF</button>` : ""}
                </div>
              </div>
            </article>
          `;
        }).join("")}
      </div>
    `}
  `;

  if (isAdmin) {
    const filterForm = document.getElementById("admin-filter-form");
    if (filterForm) {
      filterForm.onsubmit = e => {
        e.preventDefault();
        navigate("dashboard", {
          filterQ: document.getElementById("filter-q").value.trim(),
          filterStatus: document.getElementById("filter-status").value
        });
      };
    }
  }
}

// View: Berkas (Halaman Khusus Dokumen & Surat Disetujui Siap Cetak)
function renderBerkas(container, user) {
  const myLetters = getLetters().filter(l => l.user_id === user.id);
  const approvedLetters = myLetters.filter(l => l.status === "Disetujui");
  const uploadedFiles = myLetters.filter(l => l.file_name);

  container.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;">
      <div>
        <h1>ARSIP BERKAS & DOKUMEN</h1>
        <p class="muted" style="margin:0;font-weight:700;">Surat resmi yang telah disetujui RT/RW Bengkuring & lampiran persyaratan Anda.</p>
      </div>
      <button type="button" class="btn" onclick="navigate('ajukan')">+ Ajukan Surat</button>
    </div>

    <h2>1. SURAT RESMI SIAP CETAK (DISETUJUI)</h2>
    ${approvedLetters.length === 0 ? `
      <div class="manga-card center" style="padding:28px 20px;">
        <p class="muted" style="font-weight:700;margin:0;">Belum ada surat yang disetujui untuk dicetak.</p>
      </div>
    ` : `
      <div class="letter-list">
        ${approvedLetters.map(r => `
          <article class="letter-card">
            <div>
              <div class="letter-card-head">
                <span class="id-tag">#${String(r.id).padStart(4, "0")}</span>
                ${statusBadge(r.status)}
              </div>
              <div class="letter-title">${escapeHtml(r.jenis_surat)}</div>
              <p class="letter-desc">${escapeHtml(r.keperluan)}</p>
            </div>
            <div class="letter-footer">
              <span class="muted" style="font-size:0.78rem;font-weight:700;">Terbit: ${formatTanggal(r.created_at)}</span>
              <button type="button" class="btn btn-sm" onclick="openPrintModal(${r.id})">Cetak / Unduh PDF</button>
            </div>
          </article>
        `).join("")}
      </div>
    `}

    <h2 style="margin-top:32px;">2. LAMPIRAN PERSYARATAN TERUNGGAH</h2>
    ${uploadedFiles.length === 0 ? `
      <div class="manga-card center" style="padding:28px 20px;">
        <p class="muted" style="font-weight:700;margin:0;">Belum ada lampiran KTP/KK yang diunggah.</p>
      </div>
    ` : `
      <div class="stats-stack">
        ${uploadedFiles.map(r => `
          <div class="kantong-card">
            <div class="kantong-icon halftone-dots">📎</div>
            <div class="kantong-body">
              <div class="kantong-top">
                <span class="kantong-title">${escapeHtml(r.file_name)}</span>
                <span class="id-tag">#${String(r.id).padStart(4, "0")}</span>
              </div>
              <div class="muted" style="font-size:0.8rem;margin:4px 0 8px;">Untuk: ${escapeHtml(r.jenis_surat)}</div>
              ${r.file_data
                ? `<a class="btn light btn-sm" href="${r.file_data}" download="${escapeHtml(r.file_name)}">Unduh Lampiran</a>`
                : `<span class="role-badge">Tersimpan di Arsip Pengajuan</span>`
              }
            </div>
          </div>
        `).join("")}
      </div>
    `}
  `;
}

// View: Ajukan Surat (Warga)
function renderAjukan(container, user) {
  container.innerHTML = `
    <div style="display:flex;align-items:center;gap:14px;">
      <h1>AJUKAN SURAT BENGKURING</h1>
      <span class="katakana-sfx" style="font-size:1.25rem;">バシッ!</span>
    </div>
    <p class="muted" style="font-weight:700;">Lengkapi formulir pengajuan surat pengantar wilayah RT/RW Bengkuring (${escapeHtml(user.rt_rw || "Kel. Sempaja Timur")}).</p>
    <div id="ajukan-alert" class="alert hidden"></div>
    <form class="manga-card form-grid" id="form-ajukan">
      <label>Jenis Surat Pengantar
        <select id="ajukan-jenis" required>
          <option value="">-- Pilih jenis surat --</option>
          <option>Surat Pengantar</option>
          <option>Surat Keterangan Domisili</option>
          <option>Surat Keterangan Usaha</option>
          <option>Surat Keterangan Tidak Mampu</option>
        </select>
      </label>
      <label>Keperluan Pengajuan
        <textarea id="ajukan-keperluan" rows="4" placeholder="Contoh: Pengantar pembuatan SKCK di Polsek Samarinda Utara atau pembukaan rekening bank..." required></textarea>
      </label>
      <label>Upload Dokumen Persyaratan (KTP / KK dalam PDF, JPG, PNG — Maks. 2 MB)
        <input type="file" id="ajukan-file" accept=".pdf,.jpg,.jpeg,.png">
      </label>
      <div class="action-row">
        <button type="submit" class="btn">Kirim Pengajuan</button>
        <button type="button" class="btn light" onclick="navigate('dashboard')">Batal</button>
      </div>
    </form>
  `;

  document.getElementById("form-ajukan").onsubmit = e => {
    e.preventDefault();
    const jenis = document.getElementById("ajukan-jenis").value.trim();
    const keperluan = document.getElementById("ajukan-keperluan").value.trim();
    const fileInput = document.getElementById("ajukan-file");
    const alertEl = document.getElementById("ajukan-alert");

    if (!jenis || !keperluan) {
      alertEl.textContent = "Jenis surat dan keperluan wajib diisi.";
      alertEl.classList.remove("hidden");
      return;
    }

    const saveRecord = (fileName, fileData) => {
      const letters = getLetters();
      const nextId = letters.reduce((max, l) => Math.max(max, l.id), 100) + 1;
      letters.push({
        id: nextId,
        user_id: user.id,
        jenis_surat: jenis,
        keperluan,
        file_name: fileName,
        file_data: fileData,
        status: "Menunggu",
        catatan_admin: "",
        created_at: new Date().toISOString()
      });
      saveLetters(letters);
      setFlash("Pengajuan surat berhasil dikirim ke pengurus RT/RW Bengkuring!");
      navigate("riwayat");
    };

    if (fileInput.files && fileInput.files[0]) {
      const file = fileInput.files[0];
      if (file.size > 2 * 1024 * 1024) {
        alertEl.textContent = "Ukuran file maksimal 2 MB.";
        alertEl.classList.remove("hidden");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => saveRecord(file.name, reader.result);
      reader.readAsDataURL(file);
    } else {
      saveRecord(null, null);
    }
  };
}

// View: Riwayat Pengajuan (Khusus Log & Status Semua Pengajuan)
function renderRiwayat(container, user) {
  const letters = getLetters()
    .filter(l => l.user_id === user.id)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  container.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;">
      <div>
        <h1>RIWAYAT PENGAJUAN</h1>
        <p class="muted" style="margin:0;font-weight:700;">Log kronologis seluruh permohonan surat dan catatan verifikasi pengurus.</p>
      </div>
      <button type="button" class="btn" onclick="navigate('ajukan')">+ Ajukan Surat Baru</button>
    </div>
    ${consumeFlash()}
    ${letters.length === 0 ? `
      <div class="manga-card center" style="padding:36px 20px;">
        <p class="muted" style="font-weight:700;">Belum ada riwayat pengajuan surat.</p>
      </div>
    ` : `
      <div class="letter-list">
        ${letters.map(r => `
          <article class="letter-card">
            <div>
              <div class="letter-card-head">
                <span class="id-tag">#${String(r.id).padStart(4, "0")}</span>
                ${statusBadge(r.status)}
              </div>
              <div class="letter-title">${escapeHtml(r.jenis_surat)}</div>
              <p class="letter-desc">${escapeHtml(r.keperluan)}</p>
              ${r.catatan_admin ? `<div class="notice" style="padding:8px 12px;margin:10px 0 0;font-size:0.82rem;"><b>Catatan RT/RW:</b> ${escapeHtml(r.catatan_admin)}</div>` : ""}
            </div>
            <div class="letter-footer">
              <span class="muted" style="font-size:0.78rem;font-weight:700;">${formatTanggal(r.created_at)}</span>
              <div style="display:flex;gap:8px;">
                <button type="button" class="btn light btn-sm" onclick="navigate('detail', {detailId: ${r.id}})">Tracking</button>
                ${r.status === "Disetujui" ? `<button type="button" class="btn btn-sm" onclick="openPrintModal(${r.id})">Cetak PDF</button>` : ""}
              </div>
            </div>
          </article>
        `).join("")}
      </div>
    `}
  `;
}

// View: Detail & Verifikasi Admin
function renderDetail(container, user, letterId) {
  const isAdmin = user.role === "admin";
  const letters = getLetters();
  const letter = letters.find(l => l.id === letterId && (isAdmin || l.user_id === user.id));

  if (!letter) {
    container.innerHTML = `<div class="alert">Pengajuan tidak ditemukan.</div>`;
    return;
  }

  const warga = getUsers().find(u => u.id === letter.user_id) || { nama: "Warga", rt_rw: "Bengkuring", alamat: "-" };

  container.innerHTML = `
    <h1>TRACKING #${String(letter.id).padStart(4, "0")}</h1>
    ${consumeFlash()}
    <div id="detail-alert" class="alert hidden"></div>

    <div class="manga-card">
      <div class="detail-grid">
        <div><span class="muted">Nama Warga</span><b>${escapeHtml(warga.nama)}</b></div>
        <div><span class="muted">Wilayah RT/RW</span><b>${escapeHtml(warga.rt_rw || "Bengkuring")}</b></div>
        <div><span class="muted">Jenis Surat</span><b>${escapeHtml(letter.jenis_surat)}</b></div>
        <div><span class="muted">Status Saat Ini</span>${statusBadge(letter.status)}</div>
        <div><span class="muted">Tanggal Pengajuan</span><b>${formatTanggal(letter.created_at)}</b></div>
        <div><span class="muted">Alamat Domisili</span><b>${escapeHtml(warga.alamat || "-")}</b></div>
      </div>

      <h3>KEPERLUAN</h3>
      <p style="font-weight:600;word-break:break-word;">${escapeHtml(letter.keperluan)}</p>

      ${letter.file_name ? `
        <div class="action-row">
          ${letter.file_data
            ? `<a class="btn light" href="${letter.file_data}" download="${escapeHtml(letter.file_name)}">Unduh Persyaratan (${escapeHtml(letter.file_name)})</a>`
            : `<span class="role-badge">Lampiran: ${escapeHtml(letter.file_name)}</span>`
          }
        </div>
      ` : ""}

      ${letter.catatan_admin ? `
        <div class="notice"><b>Catatan Pengurus RT/RW Bengkuring:</b><br>${escapeHtml(letter.catatan_admin)}</div>
      ` : ""}

      <div class="action-row">
        ${letter.status === "Disetujui" ? `<button type="button" class="btn" onclick="openPrintModal(${letter.id})">Cetak Surat / Simpan PDF</button>` : ""}
        <button type="button" class="btn light" onclick="navigate('dashboard')">Kembali</button>
      </div>
    </div>

    ${isAdmin ? `
      <h2>VERIFIKASI & PERBARUI STATUS</h2>
      <form class="manga-card form-grid" id="form-verifikasi">
        <label>Status Pengajuan
          <select id="verif-status">
            ${["Menunggu", "Diproses", "Disetujui", "Ditolak"].map(s => `<option value="${s}" ${letter.status === s ? "selected" : ""}>${s}</option>`).join("")}
          </select>
        </label>
        <label>Catatan Admin (Wajib diisi jika ditolak)
          <textarea id="verif-catatan" rows="3">${escapeHtml(letter.catatan_admin || "")}</textarea>
        </label>
        <button type="submit" class="btn">Simpan Status</button>
      </form>
    ` : ""}
  `;

  if (isAdmin) {
    document.getElementById("form-verifikasi").onsubmit = e => {
      e.preventDefault();
      const newStatus = document.getElementById("verif-status").value;
      const newCatatan = document.getElementById("verif-catatan").value.trim();
      if (newStatus === "Ditolak" && !newCatatan) {
        const alertEl = document.getElementById("detail-alert");
        alertEl.textContent = "Catatan admin wajib diisi jika pengajuan ditolak.";
        alertEl.classList.remove("hidden");
        return;
      }
      letter.status = newStatus;
      letter.catatan_admin = newCatatan;
      saveLetters(letters);
      setFlash("Status pengajuan berhasil diperbarui.");
      renderDetail(container, user, letterId);
    };
  }
}

// View: Profil Warga
function renderProfil(container, user) {
  container.innerHTML = `
    <h1>PROFIL WARGA BENGKURING</h1>
    ${consumeFlash()}
    <div id="profil-alert" class="alert hidden"></div>
    <form class="manga-card form-grid" id="form-profil">
      <label>Nama Lengkap
        <input id="prof-nama" value="${escapeHtml(user.nama)}" required>
      </label>
      <div class="form-row-2">
        <label>Email Terdaftar
          <input value="${escapeHtml(user.email)}" disabled>
        </label>
        <label>Nomor RT / RW
          <input id="prof-rtrw" value="${escapeHtml(user.rt_rw || "")}" placeholder="Contoh: RT 14 / RW 04">
        </label>
      </div>
      <label>Alamat Lengkap (Perumahan Bengkuring / Kel. Sempaja Timur)
        <textarea id="prof-alamat" rows="3" placeholder="Contoh: Perumahan Bengkuring Blok C No. 12, Kel. Sempaja Timur, Samarinda Utara">${escapeHtml(user.alamat || "")}</textarea>
      </label>
      <label>Nomor HP / WhatsApp
        <input id="prof-hp" value="${escapeHtml(user.no_hp || "")}" placeholder="0812-xxxx-xxxx">
      </label>
      <button type="submit" class="btn">Simpan Profil</button>
    </form>
  `;

  document.getElementById("form-profil").onsubmit = e => {
    e.preventDefault();
    const nama = document.getElementById("prof-nama").value.trim();
    if (!nama) {
      const alertEl = document.getElementById("profil-alert");
      alertEl.textContent = "Nama tidak boleh kosong.";
      alertEl.classList.remove("hidden");
      return;
    }
    const users = getUsers();
    const idx = users.findIndex(u => u.id === user.id);
    if (idx !== -1) {
      users[idx].nama = nama;
      users[idx].rt_rw = document.getElementById("prof-rtrw").value.trim();
      users[idx].alamat = document.getElementById("prof-alamat").value.trim();
      users[idx].no_hp = document.getElementById("prof-hp").value.trim();
      saveUsers(users);
      setFlash("Profil warga Bengkuring berhasil diperbarui.");
      renderApp();
    }
  };
}

// View: Manajemen Data Warga (Admin)
function renderWarga(container, adminUser) {
  const q = currentState.wargaQ.toLowerCase();
  const wargaList = getUsers().filter(u =>
    u.role === "warga" &&
    (!q || u.nama.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || (u.rt_rw || "").toLowerCase().includes(q))
  );

  container.innerHTML = `
    <h1>DATA WARGA WILAYAH BENGKURING</h1>
    ${consumeFlash()}
    <form class="filter" id="form-cari-warga">
      <input id="warga-q" value="${escapeHtml(currentState.wargaQ)}" placeholder="Cari nama, email, atau RT...">
      <button type="submit" class="btn">Cari</button>
      ${currentState.wargaQ ? `<button type="button" class="btn light" onclick="navigate('warga', {wargaQ:''})">Reset</button>` : ""}
    </form>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Nama</th>
            <th>RT / RW</th>
            <th>Alamat Bengkuring</th>
            <th>No. HP</th>
            <th>Tanggal Daftar</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          ${wargaList.length === 0 ? `<tr><td colspan="6" class="center muted">Data warga tidak ditemukan.</td></tr>` : wargaList.map(w => `
            <tr>
              <td><b>${escapeHtml(w.nama)}</b><br><span class="muted" style="font-size:0.78rem;">${escapeHtml(w.email)}</span></td>
              <td><span class="role-badge">${escapeHtml(w.rt_rw || "-")}</span></td>
              <td>${escapeHtml(w.alamat || "-")}</td>
              <td>${escapeHtml(w.no_hp || "-")}</td>
              <td>${formatTanggal(w.created_at).split(" ")[0]}</td>
              <td><button type="button" class="btn btn-sm" onclick="hapusWarga(${w.id})">Hapus</button></td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;

  document.getElementById("form-cari-warga").onsubmit = e => {
    e.preventDefault();
    navigate("warga", { wargaQ: document.getElementById("warga-q").value.trim() });
  };
}

function hapusWarga(wargaId) {
  if (!confirm("Hapus data warga ini? Semua pengajuan surat miliknya juga akan terhapus.")) return;
  saveUsers(getUsers().filter(u => u.id !== wargaId));
  saveLetters(getLetters().filter(l => l.user_id !== wargaId));
  setFlash("Data warga berhasil dihapus.");
  renderApp();
}

// Modal Cetak PDF (Kop Surat Resmi Bengkuring - Kelurahan Sempaja Timur, Samarinda Utara)
function openPrintModal(letterId) {
  const letter = getLetters().find(l => l.id === letterId && l.status === "Disetujui");
  if (!letter) return;
  const warga = getUsers().find(u => u.id === letter.user_id) || { nama: "Warga", rt_rw: "RT 14 / RW 04", alamat: "Perumahan Bengkuring" };
  const now = new Date();
  const bulan = String(now.getMonth() + 1).padStart(2, "0");
  const tahun = now.getFullYear();
  const tglCetak = `${String(now.getDate()).padStart(2, "0")}-${bulan}-${tahun}`;

  const modal = document.getElementById("print-modal");
  const sheet = document.getElementById("print-sheet-content");

  sheet.innerHTML = `
    <div class="no-print" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;gap:10px;">
      <button type="button" class="btn" onclick="window.print()">Cetak / Simpan sebagai PDF</button>
      <button type="button" class="btn light" onclick="closePrintModal()">Tutup</button>
    </div>
    <div class="print-sheet-header">
      <b>PEMERINTAH KOTA SAMARINDA</b><br>
      <b>KECAMATAN SAMARINDA UTARA — KELURAHAN SEMPAJA TIMUR</b><br>
      <b>PENGURUS ${escapeHtml((warga.rt_rw || "RT / RW").toUpperCase())} WILAYAH BENGKURING</b><br>
      Sekretariat: Kawasan Perumahan Bengkuring, Kel. Sempaja Timur, Samarinda
      <div class="print-double-line"></div>
      <h3 style="font-family:'Times New Roman',serif;font-style:normal;margin:0;text-decoration:underline;">${escapeHtml(letter.jenis_surat.toUpperCase())}</h3>
      <p style="margin:4px 0 0;">Nomor: ${String(letter.id).padStart(3, "0")}/BKG-ST/${bulan}/${tahun}</p>
    </div>
    <div class="print-sheet-body">
      <p>Yang bertanda tangan di bawah ini Pengurus ${escapeHtml(warga.rt_rw || "RT/RW")} Wilayah Bengkuring, Kelurahan Sempaja Timur, Kecamatan Samarinda Utara, menerangkan bahwa:</p>
      <table style="min-width:auto;border:none;margin:10px 0;">
        <tr><td style="border:none;padding:4px 12px 4px 0;width:150px;">Nama Lengkap</td><td style="border:none;padding:4px 0;">: <b>${escapeHtml(warga.nama)}</b></td></tr>
        <tr><td style="border:none;padding:4px 12px 4px 0;">Wilayah RT/RW</td><td style="border:none;padding:4px 0;">: ${escapeHtml(warga.rt_rw || "RT/RW Bengkuring")}</td></tr>
        <tr><td style="border:none;padding:4px 12px 4px 0;">Alamat Domisili</td><td style="border:none;padding:4px 0;">: ${escapeHtml(warga.alamat || "Kawasan Perumahan Bengkuring, Kel. Sempaja Timur")}</td></tr>
      </table>
      <p>Adalah benar warga yang berdomisili di lingkungan kami dan mengajukan <b>${escapeHtml(letter.jenis_surat)}</b> untuk keperluan:</p>
      <p style="padding:10px 14px;border-left:3px solid #111;"><i>"${escapeHtml(letter.keperluan)}"</i></p>
      <p>Demikian surat pengantar/keterangan ini dibuat untuk dapat dipergunakan sebagaimana mestinya di wilayah Kelurahan Sempaja Timur dan instansi terkait.</p>
    </div>
    <div class="print-sheet-sign">
      <p>Samarinda, ${tglCetak}</p>
      <p>Ketua ${escapeHtml(warga.rt_rw || "RT/RW")} Bengkuring</p><br><br><br>
      <b>(........................................)</b>
    </div>
  `;

  modal.classList.remove("hidden");
}

function closePrintModal() {
  document.getElementById("print-modal").classList.add("hidden");
}

// Bootstrap
initSeedData();
setupAuthListeners();
renderApp();
