/**
 * Aplikasi Monitoring Produksi Budidaya Maggot
 * Rumah Maggot Burangrang
 */
(function () {
  const DB = window.RMB_DB;
  const CHARTS = window.RMB_CHARTS;
  const REPORTS = window.RMB_REPORTS;
  const SESSION_KEY = 'rmb_current_user_v1';

  let currentUser = null;
  let currentPage = 'dashboard';

  const PAGE_TITLES = {
    dashboard: 'Dashboard',
    waste: 'Data Sampah Organik',
    feeding: 'Data Pakan Harian',
    cycles: 'Siklus Budidaya',
    harvest: 'Data Panen Maggot',
    kasgot: 'Data Kasgot',
    charts: 'Grafik Produksi',
    reports: 'Laporan & Export',
    racks: 'Rak & Wadah',
    settings: 'Pengaturan & Backup'
  };

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function fmt(n) {
    return REPORTS.fmt(n);
  }

  function daysBetween(startStr, endStr) {
    const a = new Date(startStr + 'T00:00:00');
    const b = new Date((endStr || DB.todayStr(0)) + 'T00:00:00');
    return Math.max(0, Math.round((b - a) / 86400000));
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  function openModal(title, html, onReady) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = html;
    document.getElementById('modal-overlay').classList.remove('hidden');
    if (onReady) onReady();
  }

  function closeModal() {
    document.getElementById('modal-overlay').classList.add('hidden');
    document.getElementById('modal-body').innerHTML = '';
  }

  function stageBadge(stage) {
    const map = {
      'Penetasan': 'badge-blue',
      'Pembesaran': 'badge-amber',
      'Siap Panen': 'badge-green',
      'Panen Parsial': 'badge-purple',
      'Selesai': 'badge-gray'
    };
    return `<span class="badge ${map[stage] || 'badge-gray'}">${esc(stage)}</span>`;
  }

  // --- AUTH & NAVIGATION ---
  function initAuth() {
    document.getElementById('storage-mode-badge').textContent = `Mode Penyimpanan: ${DB.getStorageMode()}`;
    const saved = sessionStorage.getItem(SESSION_KEY);
    if (saved) {
      try {
        currentUser = JSON.parse(saved);
        enterApp();
      } catch (_) {
        sessionStorage.removeItem(SESSION_KEY);
      }
    }

    document.getElementById('login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const u = document.getElementById('login-username').value;
      const p = document.getElementById('login-password').value;
      const errEl = document.getElementById('login-error');
      const user = DB.login(u, p);
      if (!user) {
        errEl.textContent = 'Username atau kata sandi salah.';
        errEl.classList.remove('hidden');
        return;
      }
      errEl.classList.add('hidden');
      currentUser = user;
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
      enterApp();
      showToast(`Selamat datang, ${user.full_name}`);
    });

    document.getElementById('btn-logout').addEventListener('click', () => {
      currentUser = null;
      sessionStorage.removeItem(SESSION_KEY);
      closeDrawer();
      document.getElementById('app-shell').classList.add('hidden');
      document.getElementById('login-screen').classList.remove('hidden');
      document.getElementById('login-password').value = '';
    });
  }

  function enterApp() {
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('app-shell').classList.remove('hidden');
    document.getElementById('user-pill').textContent = currentUser.username;
    document.getElementById('drawer-user-name').textContent = currentUser.full_name;
    document.getElementById('drawer-user-role').textContent = `Role: ${currentUser.role}`;
    navigateTo('dashboard');
  }

  function openDrawer() {
    document.getElementById('nav-drawer').classList.add('open');
    document.getElementById('drawer-backdrop').classList.remove('hidden');
  }

  function closeDrawer() {
    document.getElementById('nav-drawer').classList.remove('open');
    document.getElementById('drawer-backdrop').classList.add('hidden');
  }

  function navigateTo(page) {
    currentPage = page;
    document.getElementById('topbar-title').textContent = PAGE_TITLES[page] || 'Rumah Maggot';
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.page === page);
    });
    document.querySelectorAll('.bottom-nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.page === page);
    });
    closeDrawer();
    renderCurrentPage();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function renderCurrentPage() {
    const main = document.getElementById('main-content');
    switch (currentPage) {
      case 'dashboard': renderDashboard(main); break;
      case 'waste': renderWastePage(main); break;
      case 'feeding': renderFeedingPage(main); break;
      case 'cycles': renderCyclesPage(main); break;
      case 'harvest': renderHarvestPage(main); break;
      case 'kasgot': renderKasgotPage(main); break;
      case 'charts': renderChartsPage(main); break;
      case 'reports': renderReportsPage(main); break;
      case 'racks': renderRacksPage(main); break;
      case 'settings': renderSettingsPage(main); break;
      default: renderDashboard(main);
    }
  }

  // --- 1. DASHBOARD ---
  function renderDashboard(main) {
    const today = DB.todayStr(0);
    const monthPrefix = today.slice(0, 7);
    const waste = DB.getWaste();
    const feedings = DB.getFeedings();
    const harvests = DB.getHarvests();
    const kasgot = DB.getKasgot();
    const activeCycles = DB.getCycles('aktif');
    const containers = DB.getContainers();

    const todayWaste = waste.filter(x => x.date === today).reduce((s, x) => s + Number(x.weight_kg), 0);
    const monthWaste = waste.filter(x => x.date.startsWith(monthPrefix)).reduce((s, x) => s + Number(x.weight_kg), 0);
    const todayFeed = feedings.filter(x => x.date === today).reduce((s, x) => s + Number(x.total_weight_kg), 0);
    const monthFeed = feedings.filter(x => x.date.startsWith(monthPrefix)).reduce((s, x) => s + Number(x.total_weight_kg), 0);
    const monthHarvest = harvests.filter(x => x.date.startsWith(monthPrefix)).reduce((s, x) => s + Number(x.weight_kg), 0);
    const monthKasgot = kasgot.filter(x => x.date.startsWith(monthPrefix)).reduce((s, x) => s + Number(x.weight_kg), 0);

    const readyHarvestCycles = activeCycles.filter(cy => cy.stage === 'Siap Panen' || cy.stage === 'Panen Parsial' || daysBetween(cy.start_date, today) >= 14);

    main.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Sampah Masuk</div>
          <div class="kpi-value">${fmt(todayWaste)} kg</div>
          <div class="kpi-sub">Hari ini • Bulan ini: ${fmt(monthWaste)} kg</div>
        </div>
        <div class="kpi-card amber">
          <div class="kpi-label">Pakan Harian</div>
          <div class="kpi-value">${fmt(todayFeed)} kg</div>
          <div class="kpi-sub">Hari ini • Bulan ini: ${fmt(monthFeed)} kg</div>
        </div>
        <div class="kpi-card blue">
          <div class="kpi-label">Panen Maggot</div>
          <div class="kpi-value">${fmt(monthHarvest)} kg</div>
          <div class="kpi-sub">Total bulan ini (${harvests.filter(x => x.date.startsWith(monthPrefix)).length}x panen)</div>
        </div>
        <div class="kpi-card purple">
          <div class="kpi-label">Hasil Kasgot</div>
          <div class="kpi-value">${fmt(monthKasgot)} kg</div>
          <div class="kpi-sub">Siklus aktif: ${activeCycles.length}/${containers.length} wadah</div>
        </div>
      </div>

      ${todayFeed === 0 ? `<div class="alert alert-warning">⚠️ <strong>Pengingat Harian:</strong> Pemberian pakan hari ini (${today}) belum dicatat.</div>` : `<div class="alert alert-success">✅ Pakan hari ini sudah tercatat sebanyak <strong>${fmt(todayFeed)} kg</strong> untuk ${activeCycles.length} wadah aktif.</div>`}

      <div class="card">
        <div class="card-header">
          <div class="card-title">Catat Cepat Hari Ini</div>
        </div>
        <div class="quick-actions">
          <button class="quick-btn" id="qa-waste"><span class="q-icon">♻️</span>Sampah Masuk</button>
          <button class="quick-btn" id="qa-feed"><span class="q-icon">🥣</span>Pakan Harian</button>
          <button class="quick-btn" id="qa-harvest"><span class="q-icon">🧺</span>Catat Panen</button>
          <button class="quick-btn" id="qa-kasgot"><span class="q-icon">🌱</span>Catat Kasgot</button>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">Tren 7 Hari Terakhir (kg)</div>
          <button class="btn btn-sm btn-outline" id="btn-see-charts">Detail Grafik</button>
        </div>
        <div id="dash-chart"></div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">Monitoring Siklus Aktif (${activeCycles.length})</div>
          <button class="btn btn-sm btn-outline" id="btn-see-cycles">Kelola</button>
        </div>
        ${readyHarvestCycles.length ? `<div class="alert alert-info" style="margin-bottom:10px;">🔔 <strong>${readyHarvestCycles.length} wadah</strong> memasuki fase siap panen / panen parsial (&ge; 14 hari).</div>` : ''}
        <div class="item-list">
          ${activeCycles.length ? activeCycles.map(cy => `
            <div class="list-card">
              <div class="list-card-top">
                <div>
                  <div class="list-card-title">${esc(cy.container_name)} <span class="list-card-meta">(${esc(cy.rack_name)})</span></div>
                  <div class="list-card-meta">Kode: ${esc(cy.cycle_code)} • Umur: <strong>${daysBetween(cy.start_date, today)} hari</strong> • Panen: ${fmt(cy.total_harvest_kg)} kg</div>
                </div>
                ${stageBadge(cy.stage)}
              </div>
            </div>
          `).join('') : '<div class="empty-state">Belum ada siklus budidaya aktif.</div>'}
        </div>
      </div>
    `;

    document.getElementById('qa-waste').onclick = () => openWasteModal();
    document.getElementById('qa-feed').onclick = () => openFeedingModal();
    document.getElementById('qa-harvest').onclick = () => openHarvestModal();
    document.getElementById('qa-kasgot').onclick = () => openKasgotModal();
    document.getElementById('btn-see-charts').onclick = () => navigateTo('charts');
    document.getElementById('btn-see-cycles').onclick = () => navigateTo('cycles');

    renderDailyChart(document.getElementById('dash-chart'), 7);
  }

  // --- 2. DATA SAMPAH ORGANIK ---
  function renderWastePage(main) {
    const items = DB.getWaste();
    const totalAll = items.reduce((s, x) => s + Number(x.weight_kg), 0);
    main.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Data Sampah Organik Masuk</div>
            <div class="helper-text">Total tercatat: <strong>${fmt(totalAll)} kg</strong> (${items.length} catatan)</div>
          </div>
          <button class="btn btn-primary" id="btn-add-waste">+ Catat Sampah</button>
        </div>
        <div class="item-list">
          ${items.length ? items.map(w => `
            <div class="list-card">
              <div class="list-card-top">
                <div>
                  <div class="list-card-title">${fmt(w.weight_kg)} kg — ${esc(w.source)}</div>
                  <div class="list-card-meta">Tanggal: ${esc(w.date)} • Oleh: ${esc(w.user_name)}</div>
                  ${w.notes ? `<div class="list-card-meta">${esc(w.notes)}</div>` : ''}
                </div>
                <span class="badge badge-green">Masuk</span>
              </div>
              <div class="list-card-actions">
                <button class="btn btn-sm btn-outline" data-edit-waste="${w.id}">Edit</button>
                <button class="btn btn-sm btn-outline-danger" data-del-waste="${w.id}">Hapus</button>
              </div>
            </div>
          `).join('') : '<div class="empty-state">Belum ada data sampah organik masuk.</div>'}
        </div>
      </div>
    `;

    document.getElementById('btn-add-waste').onclick = () => openWasteModal();
    main.querySelectorAll('[data-edit-waste]').forEach(b => {
      b.onclick = () => openWasteModal(items.find(x => x.id === Number(b.dataset.editWaste)));
    });
    main.querySelectorAll('[data-del-waste]').forEach(b => {
      b.onclick = () => {
        if (confirm('Hapus catatan sampah masuk ini?')) {
          DB.deleteWaste(Number(b.dataset.delWaste));
          showToast('Data sampah dihapus.');
          renderCurrentPage();
        }
      };
    });
  }

  function openWasteModal(item = null) {
    const sources = ['Sisa Sayuran Pasar', 'Sisa Makanan', 'Buah Busuk', 'Limbah Dapur', 'Lainnya'];
    openModal(item ? 'Edit Sampah Masuk' : 'Catat Sampah Organik Masuk', `
      <form id="waste-form" class="form-stack">
        <div class="form-row form-row-2">
          <div class="form-group">
            <label>Tanggal</label>
            <input type="date" id="w-date" value="${esc(item?.date || DB.todayStr(0))}" required />
          </div>
          <div class="form-group">
            <label>Berat Sampah (kg)</label>
            <input type="number" step="0.1" min="0.1" id="w-weight" value="${esc(item?.weight_kg || '')}" placeholder="cth: 35.5" required />
          </div>
        </div>
        <div class="form-group">
          <label>Sumber / Jenis Sampah</label>
          <select id="w-source">
            ${sources.map(s => `<option value="${esc(s)}" ${item?.source === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>Catatan (Opsional)</label>
          <textarea id="w-notes" rows="2" placeholder="Contoh: Kiriman pasar pagi">${esc(item?.notes || '')}</textarea>
        </div>
        <button type="submit" class="btn btn-primary btn-block btn-lg">Simpan Data Sampah</button>
      </form>
    `, () => {
      document.getElementById('waste-form').onsubmit = (e) => {
        e.preventDefault();
        try {
          DB.saveWaste({
            id: item?.id,
            date: document.getElementById('w-date').value,
            weight_kg: document.getElementById('w-weight').value,
            source: document.getElementById('w-source').value,
            notes: document.getElementById('w-notes').value
          }, currentUser.id);
          closeModal();
          showToast('Data sampah organik disimpan.');
          renderCurrentPage();
        } catch (err) {
          alert(err.message);
        }
      };
    });
  }

  // --- 3. DATA PAKAN HARIAN ---
  function renderFeedingPage(main) {
    const items = DB.getFeedings();
    const totalFeed = items.reduce((s, x) => s + Number(x.total_weight_kg), 0);
    main.innerHTML = `
      <div class="alert alert-info">
        ℹ️ <strong>Sesuai Operasional Rumah Maggot Burangrang:</strong> Pemberian pakan dicatat berdasarkan <strong>total berat pakan (kg)</strong> yang ditimbang sebelum diberikan bersamaan ke seluruh wadah aktif.
      </div>
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Riwayat Pemberian Pakan</div>
            <div class="helper-text">Total pakan tercatat: <strong>${fmt(totalFeed)} kg</strong></div>
          </div>
          <button class="btn btn-primary" id="btn-add-feed">+ Catat Pakan</button>
        </div>
        <div class="item-list">
          ${items.length ? items.map(f => {
            const avg = f.active_containers_count > 0 ? (f.total_weight_kg / f.active_containers_count).toFixed(2) : null;
            return `
            <div class="list-card">
              <div class="list-card-top">
                <div>
                  <div class="list-card-title">${fmt(f.total_weight_kg)} kg — Sesi ${esc(f.session)}</div>
                  <div class="list-card-meta">Tanggal: ${esc(f.date)} • Wadah aktif: ${f.active_containers_count} wadah ${avg ? `(~${avg} kg/wadah)` : ''}</div>
                  <div class="list-card-meta">Jenis: ${esc(f.feed_type || '-')} • Oleh: ${esc(f.user_name)}</div>
                  ${f.notes ? `<div class="list-card-meta">${esc(f.notes)}</div>` : ''}
                </div>
                <span class="badge badge-amber">Pakan</span>
              </div>
              <div class="list-card-actions">
                <button class="btn btn-sm btn-outline" data-edit-feed="${f.id}">Edit</button>
                <button class="btn btn-sm btn-outline-danger" data-del-feed="${f.id}">Hapus</button>
              </div>
            </div>`;
          }).join('') : '<div class="empty-state">Belum ada catatan pemberian pakan.</div>'}
        </div>
      </div>
    `;

    document.getElementById('btn-add-feed').onclick = () => openFeedingModal();
    main.querySelectorAll('[data-edit-feed]').forEach(b => {
      b.onclick = () => openFeedingModal(items.find(x => x.id === Number(b.dataset.editFeed)));
    });
    main.querySelectorAll('[data-del-feed]').forEach(b => {
      b.onclick = () => {
        if (confirm('Hapus catatan pakan ini?')) {
          DB.deleteFeeding(Number(b.dataset.delFeed));
          showToast('Data pakan dihapus.');
          renderCurrentPage();
        }
      };
    });
  }

  function openFeedingModal(item = null) {
    const activeCount = DB.getCycles('aktif').length;
    const sessions = ['Harian', 'Pagi', 'Sore'];
    openModal(item ? 'Edit Pemberian Pakan' : 'Catat Pakan Harian', `
      <form id="feed-form" class="form-stack">
        <div class="form-row form-row-2">
          <div class="form-group">
            <label>Tanggal</label>
            <input type="date" id="f-date" value="${esc(item?.date || DB.todayStr(0))}" required />
          </div>
          <div class="form-group">
            <label>Sesi Pemberian</label>
            <select id="f-session">
              ${sessions.map(s => `<option value="${s}" ${item?.session === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-row form-row-2">
          <div class="form-group">
            <label>Total Berat Pakan (kg)</label>
            <input type="number" step="0.1" min="0.1" id="f-weight" value="${esc(item?.total_weight_kg || '')}" placeholder="cth: 30" required />
            <span class="helper-text">Total berat pakan seluruh wadah</span>
          </div>
          <div class="form-group">
            <label>Jumlah Wadah Aktif</label>
            <input type="number" min="0" id="f-count" value="${esc(item ? item.active_containers_count : activeCount)}" required />
            <span class="helper-text">Terdeteksi ${activeCount} siklus aktif</span>
          </div>
        </div>
        <div class="form-group">
          <label>Jenis / Olahan Pakan</label>
          <input type="text" id="f-type" value="${esc(item?.feed_type || 'Sampah Organik Terolah')}" placeholder="cth: Campuran Sayur & Buah" />
        </div>
        <div class="form-group">
          <label>Catatan (Opsional)</label>
          <textarea id="f-notes" rows="2" placeholder="Keterangan pemberian pakan">${esc(item?.notes || '')}</textarea>
        </div>
        <button type="submit" class="btn btn-primary btn-block btn-lg">Simpan Data Pakan</button>
      </form>
    `, () => {
      document.getElementById('feed-form').onsubmit = (e) => {
        e.preventDefault();
        try {
          DB.saveFeeding({
            id: item?.id,
            date: document.getElementById('f-date').value,
            session: document.getElementById('f-session').value,
            total_weight_kg: document.getElementById('f-weight').value,
            active_containers_count: document.getElementById('f-count').value,
            feed_type: document.getElementById('f-type').value,
            notes: document.getElementById('f-notes').value
          }, currentUser.id);
          closeModal();
          showToast('Data pakan harian disimpan.');
          renderCurrentPage();
        } catch (err) {
          alert(err.message);
        }
      };
    });
  }

  // --- 4. SIKLUS BUDIDAYA ---
  let cycleTab = 'aktif';
  function renderCyclesPage(main) {
    const cycles = DB.getCycles(cycleTab);
    const today = DB.todayStr(0);
    main.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div class="card-title">Siklus Budidaya per Wadah</div>
          <button class="btn btn-primary" id="btn-start-cycle">+ Mulai Siklus</button>
        </div>
        <div class="tabs" style="margin-bottom:12px;">
          <button class="tab-btn ${cycleTab === 'aktif' ? 'active' : ''}" data-ctab="aktif">Aktif</button>
          <button class="tab-btn ${cycleTab === 'selesai' ? 'active' : ''}" data-ctab="selesai">Selesai</button>
          <button class="tab-btn ${cycleTab === 'all' ? 'active' : ''}" data-ctab="all">Semua</button>
        </div>
        <div class="item-list">
          ${cycles.length ? cycles.map(cy => `
            <div class="list-card">
              <div class="list-card-top">
                <div>
                  <div class="list-card-title">${esc(cy.cycle_code)} — ${esc(cy.container_name)}</div>
                  <div class="list-card-meta">${esc(cy.rack_name)} • Mulai: ${esc(cy.start_date)} ${cy.end_date ? `• Selesai: ${esc(cy.end_date)}` : ''}</div>
                  <div class="list-card-meta">Umur: <strong>${daysBetween(cy.start_date, cy.end_date || today)} hari</strong> • Bibit: ${cy.egg_weight_g || 0} g • Total Panen: <strong>${fmt(cy.total_harvest_kg)} kg</strong> (${cy.harvest_count}x)</div>
                  ${cy.notes ? `<div class="list-card-meta">${esc(cy.notes)}</div>` : ''}
                </div>
                ${stageBadge(cy.stage)}
              </div>
              <div class="list-card-actions">
                ${cy.status === 'aktif' ? `<button class="btn btn-sm btn-primary" data-prog-cycle="${cy.id}">Update Perkembangan</button>` : ''}
                <button class="btn btn-sm btn-outline" data-log-cycle="${cy.id}">Riwayat Log</button>
                <button class="btn btn-sm btn-outline-danger" data-del-cycle="${cy.id}">Hapus</button>
              </div>
            </div>
          `).join('') : '<div class="empty-state">Tidak ada data siklus pada tab ini.</div>'}
        </div>
      </div>
    `;

    main.querySelectorAll('[data-ctab]').forEach(btn => {
      btn.onclick = () => {
        cycleTab = btn.dataset.ctab;
        renderCyclesPage(main);
      };
    });
    document.getElementById('btn-start-cycle').onclick = () => openStartCycleModal();
    main.querySelectorAll('[data-prog-cycle]').forEach(b => {
      b.onclick = () => openCycleProgressModal(cycles.find(x => x.id === Number(b.dataset.progCycle)));
    });
    main.querySelectorAll('[data-log-cycle]').forEach(b => {
      b.onclick = () => openCycleLogsModal(cycles.find(x => x.id === Number(b.dataset.logCycle)));
    });
    main.querySelectorAll('[data-del-cycle]').forEach(b => {
      b.onclick = () => {
        if (confirm('Hapus siklus ini?')) {
          try {
            DB.deleteCycle(Number(b.dataset.delCycle));
            showToast('Siklus dihapus.');
            renderCurrentPage();
          } catch (err) {
            alert(err.message);
          }
        }
      };
    });
  }

  function openStartCycleModal() {
    const containers = DB.getContainers();
    const activeIds = new Set(DB.getCycles('aktif').map(c => c.container_id));
    const available = containers.filter(c => !activeIds.has(c.id));
    if (!available.length) {
      alert('Semua wadah saat ini sudah memiliki siklus aktif. Tambahkan wadah baru di menu Rak & Wadah atau selesaikan salah satu siklus.');
      return;
    }
    const defaultCode = `SIK-${available[0].code.replace(/^W-/, '')}-${String(Math.floor(Math.random() * 90) + 10)}`;
    openModal('Mulai Siklus Budidaya Baru', `
      <form id="cycle-start-form" class="form-stack">
        <div class="form-group">
          <label>Pilih Wadah (yang kosong/tersedia)</label>
          <select id="cy-container" required>
            ${available.map(c => `<option value="${c.id}" data-code="${esc(c.code)}">${esc(c.name)} (${esc(c.rack_name)})</option>`).join('')}
          </select>
        </div>
        <div class="form-row form-row-2">
          <div class="form-group">
            <label>Kode Siklus</label>
            <input type="text" id="cy-code" value="${esc(defaultCode)}" required />
          </div>
          <div class="form-group">
            <label>Tanggal Mulai</label>
            <input type="date" id="cy-start" value="${DB.todayStr(0)}" required />
          </div>
        </div>
        <div class="form-row form-row-2">
          <div class="form-group">
            <label>Berat Bibit / Telur (gram)</label>
            <input type="number" step="0.5" min="0" id="cy-egg" value="15" />
          </div>
          <div class="form-group">
            <label>Fase Awal</label>
            <select id="cy-stage">
              <option value="Penetasan">Penetasan / Baby Larva</option>
              <option value="Pembesaran">Pembesaran</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label>Catatan Awal</label>
          <textarea id="cy-notes" rows="2" placeholder="Catatan tebar bibit / media awal"></textarea>
        </div>
        <button type="submit" class="btn btn-primary btn-block btn-lg">Mulai Siklus</button>
      </form>
    `, () => {
      document.getElementById('cycle-start-form').onsubmit = (e) => {
        e.preventDefault();
        try {
          DB.startCycle({
            container_id: document.getElementById('cy-container').value,
            cycle_code: document.getElementById('cy-code').value,
            start_date: document.getElementById('cy-start').value,
            egg_weight_g: document.getElementById('cy-egg').value,
            stage: document.getElementById('cy-stage').value,
            notes: document.getElementById('cy-notes').value
          }, currentUser.id);
          closeModal();
          showToast('Siklus budidaya baru dimulai.');
          renderCurrentPage();
        } catch (err) {
          alert(err.message);
        }
      };
    });
  }

  function openCycleProgressModal(cy) {
    const stages = ['Penetasan', 'Pembesaran', 'Siap Panen', 'Panen Parsial', 'Selesai'];
    openModal(`Update Siklus ${cy.cycle_code}`, `
      <form id="cy-prog-form" class="form-stack">
        <div class="alert alert-info">Wadah: <strong>${esc(cy.container_name)}</strong> (${esc(cy.rack_name)})</div>
        <div class="form-row form-row-2">
          <div class="form-group">
            <label>Tanggal Catat</label>
            <input type="date" id="cp-date" value="${DB.todayStr(0)}" required />
          </div>
          <div class="form-group">
            <label>Fase Perkembangan</label>
            <select id="cp-stage">
              ${stages.map(s => `<option value="${s}" ${cy.stage === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-group">
          <label>Catatan Perkembangan</label>
          <textarea id="cp-notes" rows="3" placeholder="Misal: Ukuran larva seragam, siap panen besok" required></textarea>
        </div>
        <button type="submit" class="btn btn-primary btn-block btn-lg">Simpan Perkembangan</button>
      </form>
    `, () => {
      document.getElementById('cy-prog-form').onsubmit = (e) => {
        e.preventDefault();
        const st = document.getElementById('cp-stage').value;
        DB.updateCycleProgress(cy.id, st, document.getElementById('cp-date').value, document.getElementById('cp-notes').value, st === 'Selesai', currentUser.id);
        closeModal();
        showToast('Perkembangan siklus diperbarui.');
        renderCurrentPage();
      };
    });
  }

  function openCycleLogsModal(cy) {
    const logs = DB.getCycleLogs(cy.id);
    openModal(`Riwayat Siklus ${cy.cycle_code}`, `
      <div class="item-list">
        ${logs.length ? logs.map(l => `
          <div class="list-card">
            <div class="list-card-top">
              <div>
                <div class="list-card-title">${esc(l.log_date)}</div>
                <div class="list-card-meta">${esc(l.notes)}</div>
              </div>
              ${stageBadge(l.stage)}
            </div>
          </div>
        `).join('') : '<div class="empty-state">Belum ada log perkembangan.</div>'}
      </div>
    `);
  }

  // --- 5. DATA PANEN MAGGOT ---
  function renderHarvestPage(main) {
    const items = DB.getHarvests();
    const total = items.reduce((s, x) => s + Number(x.weight_kg), 0);
    main.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Data Panen Maggot</div>
            <div class="helper-text">Total panen tercatat: <strong>${fmt(total)} kg</strong> (${items.length} kali panen)</div>
          </div>
          <button class="btn btn-primary" id="btn-add-harvest">+ Catat Panen</button>
        </div>
        <div class="item-list">
          ${items.length ? items.map(h => `
            <div class="list-card">
              <div class="list-card-top">
                <div>
                  <div class="list-card-title">${fmt(h.weight_kg)} kg — ${esc(h.container_name)} (${esc(h.cycle_code)})</div>
                  <div class="list-card-meta">Tanggal: ${esc(h.date)} • ${esc(h.rack_name)} • Kualitas: ${esc(h.quality)}</div>
                  <div class="list-card-meta">Dicatat oleh: ${esc(h.user_name)} ${h.notes ? `• ${esc(h.notes)}` : ''}</div>
                </div>
                <span class="badge ${h.harvest_type === 'Total' ? 'badge-green' : 'badge-purple'}">${esc(h.harvest_type)}</span>
              </div>
              <div class="list-card-actions">
                <button class="btn btn-sm btn-outline" data-edit-harv="${h.id}">Edit</button>
                <button class="btn btn-sm btn-outline-danger" data-del-harv="${h.id}">Hapus</button>
              </div>
            </div>
          `).join('') : '<div class="empty-state">Belum ada data panen maggot.</div>'}
        </div>
      </div>
    `;

    document.getElementById('btn-add-harvest').onclick = () => openHarvestModal();
    main.querySelectorAll('[data-edit-harv]').forEach(b => {
      b.onclick = () => openHarvestModal(items.find(x => x.id === Number(b.dataset.editHarv)));
    });
    main.querySelectorAll('[data-del-harv]').forEach(b => {
      b.onclick = () => {
        if (confirm('Hapus catatan panen ini?')) {
          DB.deleteHarvest(Number(b.dataset.delHarv));
          showToast('Data panen dihapus.');
          renderCurrentPage();
        }
      };
    });
  }

  function openHarvestModal(item = null) {
    const cycles = item ? DB.getCycles('all') : DB.getCycles('aktif');
    if (!cycles.length) {
      alert('Belum ada siklus budidaya aktif. Mulai siklus budidaya terlebih dahulu.');
      return;
    }
    const qualities = ['Maggot Segar', 'Prepupae', 'Maggot Kering', 'Lainnya'];
    openModal(item ? 'Edit Panen Maggot' : 'Catat Panen Maggot', `
      <form id="harv-form" class="form-stack">
        <div class="form-group">
          <label>Wadah &amp; Siklus Budidaya</label>
          <select id="h-cycle" required>
            ${cycles.map(c => `<option value="${c.id}" ${item?.cycle_id === c.id ? 'selected' : ''}>${esc(c.container_name)} — ${esc(c.cycle_code)} (${esc(c.stage)})</option>`).join('')}
          </select>
        </div>
        <div class="form-row form-row-2">
          <div class="form-group">
            <label>Tanggal Panen</label>
            <input type="date" id="h-date" value="${esc(item?.date || DB.todayStr(0))}" required />
          </div>
          <div class="form-group">
            <label>Berat Hasil Panen (kg)</label>
            <input type="number" step="0.1" min="0.1" id="h-weight" value="${esc(item?.weight_kg || '')}" placeholder="cth: 4.5" required />
          </div>
        </div>
        <div class="form-row form-row-2">
          <div class="form-group">
            <label>Jenis Panen</label>
            <select id="h-type">
              <option value="Parsial" ${item?.harvest_type === 'Parsial' ? 'selected' : ''}>Panen Parsial (bertahap)</option>
              <option value="Total" ${item?.harvest_type === 'Total' ? 'selected' : ''}>Panen Total (tutup siklus)</option>
            </select>
          </div>
          <div class="form-group">
            <label>Kualitas / Produk</label>
            <select id="h-quality">
              ${qualities.map(q => `<option value="${q}" ${item?.quality === q ? 'selected' : ''}>${q}</option>`).join('')}
            </select>
          </div>
        </div>
        ${!item ? '<div class="helper-text">💡 Memilih <strong>Panen Total</strong> otomatis menandai siklus sebagai Selesai.</div>' : ''}
        <div class="form-group">
          <label>Catatan (Opsional)</label>
          <textarea id="h-notes" rows="2" placeholder="Contoh: Panen tahap 1 untuk pakan lele">${esc(item?.notes || '')}</textarea>
        </div>
        <button type="submit" class="btn btn-primary btn-block btn-lg">Simpan Data Panen</button>
      </form>
    `, () => {
      document.getElementById('harv-form').onsubmit = (e) => {
        e.preventDefault();
        try {
          DB.saveHarvest({
            id: item?.id,
            cycle_id: document.getElementById('h-cycle').value,
            date: document.getElementById('h-date').value,
            weight_kg: document.getElementById('h-weight').value,
            harvest_type: document.getElementById('h-type').value,
            quality: document.getElementById('h-quality').value,
            notes: document.getElementById('h-notes').value
          }, currentUser.id);
          closeModal();
          showToast('Data panen maggot disimpan.');
          renderCurrentPage();
        } catch (err) {
          alert(err.message);
        }
      };
    });
  }

  // --- 6. DATA KASGOT ---
  function renderKasgotPage(main) {
    const items = DB.getKasgot();
    const total = items.reduce((s, x) => s + Number(x.weight_kg), 0);
    main.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Data Produksi Kasgot</div>
            <div class="helper-text">Total kasgot (pupuk organik residu): <strong>${fmt(total)} kg</strong></div>
          </div>
          <button class="btn btn-primary" id="btn-add-kasgot">+ Catat Kasgot</button>
        </div>
        <div class="item-list">
          ${items.length ? items.map(k => `
            <div class="list-card">
              <div class="list-card-top">
                <div>
                  <div class="list-card-title">${fmt(k.weight_kg)} kg — ${esc(k.condition)}</div>
                  <div class="list-card-meta">Tanggal: ${esc(k.date)} • Sumber Siklus: ${esc(k.cycle_code)} ${k.container_name !== '-' ? `(${esc(k.container_name)})` : ''}</div>
                  ${k.notes ? `<div class="list-card-meta">${esc(k.notes)}</div>` : ''}
                </div>
                <span class="badge badge-green">Kasgot</span>
              </div>
              <div class="list-card-actions">
                <button class="btn btn-sm btn-outline" data-edit-kasgot="${k.id}">Edit</button>
                <button class="btn btn-sm btn-outline-danger" data-del-kasgot="${k.id}">Hapus</button>
              </div>
            </div>
          `).join('') : '<div class="empty-state">Belum ada data produksi kasgot.</div>'}
        </div>
      </div>
    `;

    document.getElementById('btn-add-kasgot').onclick = () => openKasgotModal();
    main.querySelectorAll('[data-edit-kasgot]').forEach(b => {
      b.onclick = () => openKasgotModal(items.find(x => x.id === Number(b.dataset.editKasgot)));
    });
    main.querySelectorAll('[data-del-kasgot]').forEach(b => {
      b.onclick = () => {
        if (confirm('Hapus data kasgot ini?')) {
          DB.deleteKasgot(Number(b.dataset.delKasgot));
          showToast('Data kasgot dihapus.');
          renderCurrentPage();
        }
      };
    });
  }

  function openKasgotModal(item = null) {
    const cycles = DB.getCycles('all');
    const conditions = ['Basah', 'Ayak/Kering', 'Siap Kemas'];
    openModal(item ? 'Edit Data Kasgot' : 'Catat Hasil Kasgot', `
      <form id="kasgot-form" class="form-stack">
        <div class="form-row form-row-2">
          <div class="form-group">
            <label>Tanggal</label>
            <input type="date" id="k-date" value="${esc(item?.date || DB.todayStr(0))}" required />
          </div>
          <div class="form-group">
            <label>Berat Kasgot (kg)</label>
            <input type="number" step="0.1" min="0.1" id="k-weight" value="${esc(item?.weight_kg || '')}" placeholder="cth: 12" required />
          </div>
        </div>
        <div class="form-row form-row-2">
          <div class="form-group">
            <label>Kondisi Kasgot</label>
            <select id="k-cond">
              ${conditions.map(c => `<option value="${c}" ${item?.condition === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Terkait Siklus (Opsional)</label>
            <select id="k-cycle">
              <option value="">Umum / Gabungan</option>
              ${cycles.map(c => `<option value="${c.id}" ${item?.cycle_id === c.id ? 'selected' : ''}>${esc(c.cycle_code)} (${esc(c.container_name)})</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-group">
          <label>Catatan (Opsional)</label>
          <textarea id="k-notes" rows="2" placeholder="Keterangan hasil kasgot">${esc(item?.notes || '')}</textarea>
        </div>
        <button type="submit" class="btn btn-primary btn-block btn-lg">Simpan Data Kasgot</button>
      </form>
    `, () => {
      document.getElementById('kasgot-form').onsubmit = (e) => {
        e.preventDefault();
        try {
          DB.saveKasgot({
            id: item?.id,
            date: document.getElementById('k-date').value,
            weight_kg: document.getElementById('k-weight').value,
            condition: document.getElementById('k-cond').value,
            cycle_id: document.getElementById('k-cycle').value || null,
            notes: document.getElementById('k-notes').value
          }, currentUser.id);
          closeModal();
          showToast('Data kasgot disimpan.');
          renderCurrentPage();
        } catch (err) {
          alert(err.message);
        }
      };
    });
  }

  // --- 7. GRAFIK PRODUKSI ---
  let chartMode = 'daily14';
  function renderDailyChart(el, numDays) {
    const waste = DB.getWaste();
    const feed = DB.getFeedings();
    const harv = DB.getHarvests();
    const labels = [];
    const wasteVals = [];
    const feedVals = [];
    const harvVals = [];

    for (let i = -(numDays - 1); i <= 0; i++) {
      const d = DB.todayStr(i);
      labels.push(d.slice(5)); // MM-DD
      wasteVals.push(waste.filter(x => x.date === d).reduce((s, x) => s + Number(x.weight_kg), 0));
      feedVals.push(feed.filter(x => x.date === d).reduce((s, x) => s + Number(x.total_weight_kg), 0));
      harvVals.push(harv.filter(x => x.date === d).reduce((s, x) => s + Number(x.weight_kg), 0));
    }

    CHARTS.renderGroupedBarChart(el, labels, [
      { label: 'Sampah Masuk', color: '#15803d', values: wasteVals },
      { label: 'Pakan Harian', color: '#d97706', values: feedVals },
      { label: 'Panen Maggot', color: '#0284c7', values: harvVals }
    ]);
  }

  function renderChartsPage(main) {
    const waste = DB.getWaste();
    const feed = DB.getFeedings();
    const harv = DB.getHarvests();
    const kasgot = DB.getKasgot();

    const totalWaste = waste.reduce((s, x) => s + Number(x.weight_kg), 0);
    const totalFeed = feed.reduce((s, x) => s + Number(x.total_weight_kg), 0);
    const totalHarv = harv.reduce((s, x) => s + Number(x.weight_kg), 0);
    const totalKasgot = kasgot.reduce((s, x) => s + Number(x.weight_kg), 0);
    const fcr = totalHarv > 0 ? (totalFeed / totalHarv).toFixed(2) : '-';

    main.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Total Sampah</div>
          <div class="kpi-value">${fmt(totalWaste)} kg</div>
          <div class="kpi-sub">Akumulasi</div>
        </div>
        <div class="kpi-card amber">
          <div class="kpi-label">Total Pakan</div>
          <div class="kpi-value">${fmt(totalFeed)} kg</div>
          <div class="kpi-sub">Akumulasi</div>
        </div>
        <div class="kpi-card blue">
          <div class="kpi-label">Total Panen</div>
          <div class="kpi-value">${fmt(totalHarv)} kg</div>
          <div class="kpi-sub">Rasio Pakan/Panen: ${fcr}</div>
        </div>
        <div class="kpi-card purple">
          <div class="kpi-label">Total Kasgot</div>
          <div class="kpi-value">${fmt(totalKasgot)} kg</div>
          <div class="kpi-sub">Pupuk residu</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">Visualisasi Perkembangan Produksi</div>
        </div>
        <div class="tabs" style="margin-bottom:12px;">
          <button class="tab-btn ${chartMode === 'daily7' ? 'active' : ''}" data-cmode="daily7">7 Hari</button>
          <button class="tab-btn ${chartMode === 'daily14' ? 'active' : ''}" data-cmode="daily14">14 Hari</button>
          <button class="tab-btn ${chartMode === 'monthly' ? 'active' : ''}" data-cmode="monthly">Bulanan</button>
        </div>
        <div id="chart-main"></div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">Output Panen Maggot vs Kasgot</div>
        </div>
        <div id="chart-output"></div>
      </div>
    `;

    main.querySelectorAll('[data-cmode]').forEach(btn => {
      btn.onclick = () => {
        chartMode = btn.dataset.cmode;
        renderChartsPage(main);
      };
    });

    if (chartMode === 'daily7') renderDailyChart(document.getElementById('chart-main'), 7);
    else if (chartMode === 'daily14') renderDailyChart(document.getElementById('chart-main'), 14);
    else renderMonthlyChart(document.getElementById('chart-main'));

    renderOutputChart(document.getElementById('chart-output'));
  }

  function renderMonthlyChart(el) {
    const waste = DB.getWaste();
    const feed = DB.getFeedings();
    const harv = DB.getHarvests();
    const now = new Date();
    const labels = [];
    const wVals = [];
    const fVals = [];
    const hVals = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      labels.push(ym);
      wVals.push(waste.filter(x => x.date.startsWith(ym)).reduce((s, x) => s + Number(x.weight_kg), 0));
      fVals.push(feed.filter(x => x.date.startsWith(ym)).reduce((s, x) => s + Number(x.total_weight_kg), 0));
      hVals.push(harv.filter(x => x.date.startsWith(ym)).reduce((s, x) => s + Number(x.weight_kg), 0));
    }
    CHARTS.renderGroupedBarChart(el, labels, [
      { label: 'Sampah Masuk', color: '#15803d', values: wVals },
      { label: 'Pakan', color: '#d97706', values: fVals },
      { label: 'Panen Maggot', color: '#0284c7', values: hVals }
    ]);
  }

  function renderOutputChart(el) {
    const harv = DB.getHarvests();
    const kasgot = DB.getKasgot();
    const labels = [];
    const hVals = [];
    const kVals = [];
    for (let i = -6; i <= 0; i++) {
      const d = DB.todayStr(i);
      labels.push(d.slice(5));
      hVals.push(harv.filter(x => x.date === d).reduce((s, x) => s + Number(x.weight_kg), 0));
      kVals.push(kasgot.filter(x => x.date === d).reduce((s, x) => s + Number(x.weight_kg), 0));
    }
    CHARTS.renderGroupedBarChart(el, labels, [
      { label: 'Panen Maggot', color: '#0284c7', values: hVals },
      { label: 'Kasgot', color: '#7c3aed', values: kVals }
    ]);
  }

  // --- 8. LAPORAN ---
  let reportMode = 'monthly';
  let reportDay = DB.todayStr(0);
  let reportMonth = DB.todayStr(0).slice(0, 7);

  function renderReportsPage(main) {
    const filterVal = reportMode === 'daily' ? reportDay : reportMonth;
    const data = REPORTS.buildReportSummary(reportMode, filterVal);

    const combinedRows = [
      ...data.waste.map(w => ({ date: w.date, act: 'Sampah Masuk', detail: w.source, kg: w.weight_kg, notes: w.notes })),
      ...data.feedings.map(f => ({ date: f.date, act: `Pakan (${f.session})`, detail: `${f.active_containers_count} wadah`, kg: f.total_weight_kg, notes: f.notes })),
      ...data.harvests.map(h => ({ date: h.date, act: `Panen (${h.harvest_type})`, detail: `${h.container_name} / ${h.cycle_code}`, kg: h.weight_kg, notes: h.notes })),
      ...data.kasgot.map(k => ({ date: k.date, act: `Kasgot (${k.condition})`, detail: k.cycle_code, kg: k.weight_kg, notes: k.notes }))
    ].sort((a, b) => b.date.localeCompare(a.date));

    main.innerHTML = `
      <div class="print-header">
        <h2>LAPORAN PRODUKSI BUDIDAYA MAGGOT</h2>
        <p>Rumah Maggot Burangrang • Periode: ${reportMode === 'daily' ? `Harian (${filterVal})` : `Bulanan (${filterVal})`}</p>
      </div>

      <div class="card no-print">
        <div class="card-header">
          <div class="card-title">Filter Laporan</div>
        </div>
        <div class="tabs" style="margin-bottom:12px;">
          <button class="tab-btn ${reportMode === 'daily' ? 'active' : ''}" data-rmode="daily">Laporan Harian</button>
          <button class="tab-btn ${reportMode === 'monthly' ? 'active' : ''}" data-rmode="monthly">Laporan Bulanan</button>
        </div>
        <div class="form-row form-row-2">
          <div class="form-group">
            <label>${reportMode === 'daily' ? 'Pilih Tanggal' : 'Pilih Bulan'}</label>
            ${reportMode === 'daily'
              ? `<input type="date" id="rep-date" value="${esc(reportDay)}" />`
              : `<input type="month" id="rep-month" value="${esc(reportMonth)}" />`}
          </div>
          <div class="form-group" style="justify-content:flex-end; flex-direction:row; align-items:flex-end; gap:8px;">
            <button class="btn btn-primary" id="btn-export-csv">Export CSV (Excel)</button>
            <button class="btn btn-outline" id="btn-print-rep">Cetak / PDF</button>
          </div>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-label">Sampah Masuk</div><div class="kpi-value">${fmt(data.totals.totalWaste)} kg</div></div>
        <div class="kpi-card amber"><div class="kpi-label">Pakan Maggot</div><div class="kpi-value">${fmt(data.totals.totalFeed)} kg</div></div>
        <div class="kpi-card blue"><div class="kpi-label">Panen Maggot</div><div class="kpi-value">${fmt(data.totals.totalHarvest)} kg</div></div>
        <div class="kpi-card purple"><div class="kpi-label">Kasgot</div><div class="kpi-value">${fmt(data.totals.totalKasgot)} kg</div></div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">Rincian Aktivitas (${combinedRows.length} baris)</div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Aktivitas</th>
                <th>Detail / Wadah</th>
                <th>Berat</th>
                <th>Catatan</th>
              </tr>
            </thead>
            <tbody>
              ${combinedRows.length ? combinedRows.map(r => `
                <tr>
                  <td>${esc(r.date)}</td>
                  <td><strong>${esc(r.act)}</strong></td>
                  <td>${esc(r.detail)}</td>
                  <td>${fmt(r.kg)} kg</td>
                  <td>${esc(r.notes || '-')}</td>
                </tr>
              `).join('') : '<tr><td colspan="5" style="text-align:center;color:#64748b;">Tidak ada transaksi pada periode ini.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;

    main.querySelectorAll('[data-rmode]').forEach(btn => {
      btn.onclick = () => {
        reportMode = btn.dataset.rmode;
        renderReportsPage(main);
      };
    });
    const dEl = document.getElementById('rep-date');
    if (dEl) dEl.onchange = () => { reportDay = dEl.value; renderReportsPage(main); };
    const mEl = document.getElementById('rep-month');
    if (mEl) mEl.onchange = () => { reportMonth = mEl.value; renderReportsPage(main); };

    document.getElementById('btn-export-csv').onclick = () => {
      REPORTS.exportReportCsv(reportMode, filterVal);
      showToast('File CSV laporan diekspor.');
    };
    document.getElementById('btn-print-rep').onclick = () => {
      if (window.AndroidDB && typeof window.AndroidDB.printPage === 'function') {
        window.AndroidDB.printPage();
      } else {
        window.print();
      }
    };
  }

  // --- 9. MASTER RAK & WADAH ---
  function renderRacksPage(main) {
    const racks = DB.getRacks();
    const containers = DB.getContainers();
    main.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div class="card-title">Master Rak Budidaya (${racks.length})</div>
          <button class="btn btn-primary btn-sm" id="btn-add-rack">+ Tambah Rak</button>
        </div>
        <div class="item-list">
          ${racks.map(r => `
            <div class="list-card">
              <div class="list-card-top">
                <div>
                  <div class="list-card-title">${esc(r.code)} — ${esc(r.name)}</div>
                  <div class="list-card-meta">${esc(r.description || '-')}</div>
                </div>
                <span class="badge badge-blue">${containers.filter(c => c.rack_id === r.id).length} wadah</span>
              </div>
              <div class="list-card-actions">
                <button class="btn btn-sm btn-outline" data-edit-rack="${r.id}">Edit</button>
                <button class="btn btn-sm btn-outline-danger" data-del-rack="${r.id}">Hapus</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">Master Wadah / Biopond (${containers.length})</div>
          <button class="btn btn-primary btn-sm" id="btn-add-cont">+ Tambah Wadah</button>
        </div>
        <div class="item-list">
          ${containers.map(c => `
            <div class="list-card">
              <div class="list-card-top">
                <div>
                  <div class="list-card-title">${esc(c.code)} — ${esc(c.name)}</div>
                  <div class="list-card-meta">${esc(c.rack_name)} • Kapasitas: ${c.capacity_kg} kg</div>
                  ${c.notes ? `<div class="list-card-meta">${esc(c.notes)}</div>` : ''}
                </div>
              </div>
              <div class="list-card-actions">
                <button class="btn btn-sm btn-outline" data-edit-cont="${c.id}">Edit</button>
                <button class="btn btn-sm btn-outline-danger" data-del-cont="${c.id}">Hapus</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    document.getElementById('btn-add-rack').onclick = () => openRackModal();
    main.querySelectorAll('[data-edit-rack]').forEach(b => b.onclick = () => openRackModal(racks.find(x => x.id === Number(b.dataset.editRack))));
    main.querySelectorAll('[data-del-rack]').forEach(b => b.onclick = () => {
      if (confirm('Hapus rak ini?')) {
        try { DB.deleteRack(Number(b.dataset.delRack)); showToast('Rak dihapus.'); renderCurrentPage(); }
        catch (err) { alert(err.message); }
      }
    });

    document.getElementById('btn-add-cont').onclick = () => openContainerModal();
    main.querySelectorAll('[data-edit-cont]').forEach(b => b.onclick = () => openContainerModal(containers.find(x => x.id === Number(b.dataset.editCont))));
    main.querySelectorAll('[data-del-cont]').forEach(b => b.onclick = () => {
      if (confirm('Hapus wadah ini?')) {
        try { DB.deleteContainer(Number(b.dataset.delCont)); showToast('Wadah dihapus.'); renderCurrentPage(); }
        catch (err) { alert(err.message); }
      }
    });
  }

  function openRackModal(item = null) {
    openModal(item ? 'Edit Rak' : 'Tambah Rak Baru', `
      <form id="rack-form" class="form-stack">
        <div class="form-row form-row-2">
          <div class="form-group"><label>Kode Rak</label><input type="text" id="rk-code" value="${esc(item?.code || '')}" placeholder="cth: RAK-C" required /></div>
          <div class="form-group"><label>Nama Rak</label><input type="text" id="rk-name" value="${esc(item?.name || '')}" placeholder="cth: Rak C" required /></div>
        </div>
        <div class="form-group"><label>Keterangan</label><input type="text" id="rk-desc" value="${esc(item?.description || '')}" placeholder="Lokasi / deskripsi" /></div>
        <button type="submit" class="btn btn-primary btn-block btn-lg">Simpan Rak</button>
      </form>
    `, () => {
      document.getElementById('rack-form').onsubmit = (e) => {
        e.preventDefault();
        try {
          DB.saveRack({ id: item?.id, code: document.getElementById('rk-code').value, name: document.getElementById('rk-name').value, description: document.getElementById('rk-desc').value });
          closeModal(); showToast('Rak disimpan.'); renderCurrentPage();
        } catch (err) { alert(err.message); }
      };
    });
  }

  function openContainerModal(item = null) {
    const racks = DB.getRacks();
    if (!racks.length) { alert('Tambahkan rak terlebih dahulu.'); return; }
    openModal(item ? 'Edit Wadah' : 'Tambah Wadah Baru', `
      <form id="cont-form" class="form-stack">
        <div class="form-group">
          <label>Rak</label>
          <select id="cn-rack">${racks.map(r => `<option value="${r.id}" ${item?.rack_id === r.id ? 'selected' : ''}>${esc(r.name)} (${esc(r.code)})</option>`).join('')}</select>
        </div>
        <div class="form-row form-row-2">
          <div class="form-group"><label>Kode Wadah</label><input type="text" id="cn-code" value="${esc(item?.code || '')}" placeholder="cth: W-C1" required /></div>
          <div class="form-group"><label>Nama Wadah</label><input type="text" id="cn-name" value="${esc(item?.name || '')}" placeholder="cth: Wadah C1" required /></div>
        </div>
        <div class="form-group"><label>Kapasitas (kg)</label><input type="number" id="cn-cap" value="${esc(item?.capacity_kg || 15)}" /></div>
        <div class="form-group"><label>Catatan</label><input type="text" id="cn-notes" value="${esc(item?.notes || '')}" placeholder="Ukuran / material wadah" /></div>
        <button type="submit" class="btn btn-primary btn-block btn-lg">Simpan Wadah</button>
      </form>
    `, () => {
      document.getElementById('cont-form').onsubmit = (e) => {
        e.preventDefault();
        try {
          DB.saveContainer({ id: item?.id, rack_id: document.getElementById('cn-rack').value, code: document.getElementById('cn-code').value, name: document.getElementById('cn-name').value, capacity_kg: document.getElementById('cn-cap').value, notes: document.getElementById('cn-notes').value });
          closeModal(); showToast('Wadah disimpan.'); renderCurrentPage();
        } catch (err) { alert(err.message); }
      };
    });
  }

  // --- 10. PENGATURAN & BACKUP ---
  function renderSettingsPage(main) {
    const users = DB.getUsers();
    const isAdmin = currentUser.role === 'admin';
    main.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div class="card-title">Status Basis Data Lokal</div>
        </div>
        <div class="alert alert-info">
          <strong>Engine:</strong> ${esc(DB.getStorageMode())}<br/>
          Semua data tersimpan secara offline langsung di perangkat.
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:12px;">
          <button class="btn btn-primary" id="btn-backup-json">Export Backup JSON</button>
          <button class="btn btn-outline" id="btn-reset-demo">Reset ke Data Demo</button>
          <button class="btn btn-outline-danger" id="btn-clear-tx">Kosongkan Transaksi (Mulai Bersih)</button>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">Akun Pengurus (${users.length})</div>
          ${isAdmin ? '<button class="btn btn-primary btn-sm" id="btn-add-user">+ Tambah Pengurus</button>' : ''}
        </div>
        <div class="item-list">
          ${users.map(u => `
            <div class="list-card">
              <div class="list-card-top">
                <div>
                  <div class="list-card-title">${esc(u.full_name)}</div>
                  <div class="list-card-meta">Username: <code>${esc(u.username)}</code> • Role: ${esc(u.role)}</div>
                </div>
                ${u.id === currentUser.id ? '<span class="badge badge-green">Aktif</span>' : ''}
              </div>
              ${isAdmin ? `
                <div class="list-card-actions">
                  <button class="btn btn-sm btn-outline" data-edit-user="${u.id}">Edit</button>
                  ${u.id !== currentUser.id ? `<button class="btn btn-sm btn-outline-danger" data-del-user="${u.id}">Hapus</button>` : ''}
                </div>
              ` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    `;

    document.getElementById('btn-backup-json').onclick = () => {
      const json = DB.exportBackupJson();
      const fname = `backup-rumah-maggot-${DB.todayStr(0)}.json`;
      if (window.AndroidDB && typeof window.AndroidDB.shareText === 'function') {
        window.AndroidDB.shareText(fname, json);
        showToast('Backup JSON siap dibagikan/disimpan.');
        return;
      }
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fname;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Backup JSON diunduh.');
    };

    document.getElementById('btn-reset-demo').onclick = () => {
      if (confirm('Kembalikan seluruh data ke data contoh (demo)?')) {
        DB.resetDemoData();
        showToast('Data demo dipulihkan.');
        renderCurrentPage();
      }
    };

    document.getElementById('btn-clear-tx').onclick = () => {
      if (confirm('Kosongkan semua data transaksi (sampah, pakan, siklus, panen, kasgot) agar siap input data lapangan asli? Master Rak & Wadah tetap tersimpan.')) {
        DB.clearTransactionsOnly();
        showToast('Data transaksi dikosongkan.');
        renderCurrentPage();
      }
    };

    if (isAdmin) {
      document.getElementById('btn-add-user').onclick = () => openUserModal();
      main.querySelectorAll('[data-edit-user]').forEach(b => b.onclick = () => openUserModal(users.find(x => x.id === Number(b.dataset.editUser))));
      main.querySelectorAll('[data-del-user]').forEach(b => b.onclick = () => {
        if (confirm('Hapus akun pengurus ini?')) {
          try { DB.deleteUser(Number(b.dataset.delUser), currentUser.id); showToast('Pengguna dihapus.'); renderCurrentPage(); }
          catch (err) { alert(err.message); }
        }
      });
    }
  }

  function openUserModal(item = null) {
    openModal(item ? 'Edit Pengurus' : 'Tambah Pengurus', `
      <form id="user-form" class="form-stack">
        <div class="form-group"><label>Nama Lengkap</label><input type="text" id="u-name" value="${esc(item?.full_name || '')}" required /></div>
        <div class="form-row form-row-2">
          <div class="form-group"><label>Username</label><input type="text" id="u-uname" value="${esc(item?.username || '')}" required /></div>
          <div class="form-group">
            <label>Role</label>
            <select id="u-role">
              <option value="pengurus" ${item?.role === 'pengurus' ? 'selected' : ''}>Pengurus</option>
              <option value="admin" ${item?.role === 'admin' ? 'selected' : ''}>Admin</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label>Kata Sandi ${item ? '(kosongkan jika tidak diubah)' : ''}</label>
          <input type="password" id="u-pass" ${item ? '' : 'required'} />
        </div>
        <button type="submit" class="btn btn-primary btn-block btn-lg">Simpan Akun</button>
      </form>
    `, () => {
      document.getElementById('user-form').onsubmit = (e) => {
        e.preventDefault();
        try {
          DB.saveUser({
            id: item?.id,
            full_name: document.getElementById('u-name').value,
            username: document.getElementById('u-uname').value,
            role: document.getElementById('u-role').value,
            password: document.getElementById('u-pass').value
          });
          closeModal(); showToast('Akun pengurus disimpan.'); renderCurrentPage();
        } catch (err) { alert(err.message); }
      };
    });
  }

  // --- BOOTSTRAP ---
  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('btn-menu').onclick = openDrawer;
    document.getElementById('btn-close-drawer').onclick = closeDrawer;
    document.getElementById('drawer-backdrop').onclick = closeDrawer;
    document.getElementById('modal-close').onclick = closeModal;
    document.getElementById('modal-overlay').onclick = (e) => {
      if (e.target.id === 'modal-overlay') closeModal();
    };

    document.querySelectorAll('[data-page]').forEach(btn => {
      btn.addEventListener('click', () => navigateTo(btn.dataset.page));
    });

    initAuth();
  });
})();
