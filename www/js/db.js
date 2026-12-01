/**
 * Data Layer — Rumah Maggot Burangrang
 * Mendukung Native Android SQLite (via window.AndroidDB) dan fallback Browser LocalStorage.
 */
(function (global) {
  const STORAGE_KEY = 'rmb_offline_db_v1';

  function todayStr(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function nowStr() {
    const d = new Date();
    return `${todayStr(0)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
  }

  function isAndroidNative() {
    return typeof global.AndroidDB !== 'undefined' && global.AndroidDB !== null;
  }

  // --- SQLite Native Bridge Helpers ---
  function sqlQuery(sql, params = []) {
    const raw = global.AndroidDB.query(sql, JSON.stringify(params));
    const parsed = JSON.parse(raw);
    if (parsed.error) throw new Error(parsed.error);
    return parsed.rows || [];
  }

  function sqlExec(sql, params = []) {
    const raw = global.AndroidDB.execute(sql, JSON.stringify(params));
    const parsed = JSON.parse(raw);
    if (parsed.error) throw new Error(parsed.error);
    return parsed;
  }

  // --- Fallback Relational Store (Browser Preview) ---
  function createSeedData() {
    return {
      counters: {
        users: 2,
        racks: 2,
        containers: 6,
        cycles: 5,
        cycle_logs: 6,
        organic_waste: 7,
        feedings: 7,
        harvests: 4,
        kasgot: 3
      },
      users: [
        { id: 1, username: 'admin', password: 'admin123', full_name: 'Adi Saepuloh (Admin)', role: 'admin', created_at: nowStr() },
        { id: 2, username: 'pengurus', password: 'maggot123', full_name: 'Pengurus Lapangan', role: 'pengurus', created_at: nowStr() }
      ],
      racks: [
        { id: 1, code: 'RAK-A', name: 'Rak A (Utama)', description: 'Rak budidaya sisi timur (3 wadah)', created_at: nowStr() },
        { id: 2, code: 'RAK-B', name: 'Rak B (Pembesaran)', description: 'Rak budidaya sisi barat (3 wadah)', created_at: nowStr() }
      ],
      containers: [
        { id: 1, rack_id: 1, code: 'W-A1', name: 'Wadah A1', capacity_kg: 15, notes: 'Biopond kayu 100x80 cm', created_at: nowStr() },
        { id: 2, rack_id: 1, code: 'W-A2', name: 'Wadah A2', capacity_kg: 15, notes: 'Biopond kayu 100x80 cm', created_at: nowStr() },
        { id: 3, rack_id: 1, code: 'W-A3', name: 'Wadah A3', capacity_kg: 15, notes: 'Biopond kayu 100x80 cm', created_at: nowStr() },
        { id: 4, rack_id: 2, code: 'W-B1', name: 'Wadah B1', capacity_kg: 20, notes: 'Biopond plastik besar', created_at: nowStr() },
        { id: 5, rack_id: 2, code: 'W-B2', name: 'Wadah B2', capacity_kg: 20, notes: 'Biopond plastik besar', created_at: nowStr() },
        { id: 6, rack_id: 2, code: 'W-B3', name: 'Wadah B3', capacity_kg: 20, notes: 'Biopond plastik besar', created_at: nowStr() }
      ],
      cycles: [
        { id: 1, container_id: 1, cycle_code: 'SIK-A1-01', start_date: todayStr(-18), end_date: todayStr(-2), egg_weight_g: 15, stage: 'Selesai', status: 'selesai', notes: 'Siklus selesai panen total', user_id: 1, created_at: nowStr(), updated_at: nowStr() },
        { id: 2, container_id: 2, cycle_code: 'SIK-A2-01', start_date: todayStr(-15), end_date: null, egg_weight_g: 15, stage: 'Panen Parsial', status: 'aktif', notes: 'Sudah panen tahap 1, masih lanjut pembesaran', user_id: 1, created_at: nowStr(), updated_at: nowStr() },
        { id: 3, container_id: 3, cycle_code: 'SIK-A3-01', start_date: todayStr(-14), end_date: null, egg_weight_g: 12, stage: 'Siap Panen', status: 'aktif', notes: 'Larva besar merata siap panen', user_id: 2, created_at: nowStr(), updated_at: nowStr() },
        { id: 4, container_id: 4, cycle_code: 'SIK-B1-01', start_date: todayStr(-8), end_date: null, egg_weight_g: 20, stage: 'Pembesaran', status: 'aktif', notes: 'Nafsu makan tinggi', user_id: 2, created_at: nowStr(), updated_at: nowStr() },
        { id: 5, container_id: 5, cycle_code: 'SIK-B2-01', start_date: todayStr(-3), end_date: null, egg_weight_g: 18, stage: 'Penetasan', status: 'aktif', notes: 'Baby larva baru tebar', user_id: 1, created_at: nowStr(), updated_at: nowStr() }
      ],
      cycle_logs: [
        { id: 1, cycle_id: 1, log_date: todayStr(-18), stage: 'Penetasan', notes: 'Tebar bibit 15g', user_id: 1, created_at: nowStr() },
        { id: 2, cycle_id: 1, log_date: todayStr(-2), stage: 'Selesai', notes: 'Panen total selesai', user_id: 1, created_at: nowStr() },
        { id: 3, cycle_id: 2, log_date: todayStr(-15), stage: 'Penetasan', notes: 'Mulai siklus wadah A2', user_id: 1, created_at: nowStr() },
        { id: 4, cycle_id: 2, log_date: todayStr(-1), stage: 'Panen Parsial', notes: 'Panen tahap 1 sebanyak 3.2 kg', user_id: 2, created_at: nowStr() },
        { id: 5, cycle_id: 3, log_date: todayStr(-14), stage: 'Penetasan', notes: 'Mulai siklus wadah A3', user_id: 2, created_at: nowStr() },
        { id: 6, cycle_id: 3, log_date: todayStr(0), stage: 'Siap Panen', notes: 'Umur 14 hari siap panen', user_id: 2, created_at: nowStr() }
      ],
      organic_waste: [
        { id: 1, date: todayStr(-6), weight_kg: 38.5, source: 'Sisa Sayuran Pasar', notes: 'Kiriman pasar pagi', user_id: 1, created_at: nowStr() },
        { id: 2, date: todayStr(-5), weight_kg: 32.0, source: 'Sisa Makanan', notes: 'Katering sekitar Burangrang', user_id: 2, created_at: nowStr() },
        { id: 3, date: todayStr(-4), weight_kg: 41.0, source: 'Buah Busuk', notes: 'Toko buah', user_id: 2, created_at: nowStr() },
        { id: 4, date: todayStr(-3), weight_kg: 35.0, source: 'Sisa Sayuran Pasar', notes: 'Pasar pagi', user_id: 1, created_at: nowStr() },
        { id: 5, date: todayStr(-2), weight_kg: 44.5, source: 'Sisa Makanan', notes: 'Rumah tangga RW 04', user_id: 2, created_at: nowStr() },
        { id: 6, date: todayStr(-1), weight_kg: 40.0, source: 'Sisa Sayuran Pasar', notes: 'Sayur & kulit buah', user_id: 1, created_at: nowStr() },
        { id: 7, date: todayStr(0), weight_kg: 42.0, source: 'Sisa Sayuran Pasar', notes: 'Penerimaan pagi ini', user_id: 1, created_at: nowStr() }
      ],
      feedings: [
        { id: 1, date: todayStr(-6), session: 'Harian', total_weight_kg: 28.0, active_containers_count: 4, feed_type: 'Sampah Organik Terolah', notes: 'Diberikan merata ke 4 wadah aktif', user_id: 1, created_at: nowStr() },
        { id: 2, date: todayStr(-5), session: 'Harian', total_weight_kg: 30.5, active_containers_count: 4, feed_type: 'Sampah Organik Terolah', notes: 'Kondisi pakan cukup lembap', user_id: 2, created_at: nowStr() },
        { id: 3, date: todayStr(-4), session: 'Harian', total_weight_kg: 31.0, active_containers_count: 4, feed_type: 'Campuran Sayur & Buah', notes: 'Penimbangan sebelum tebar', user_id: 2, created_at: nowStr() },
        { id: 4, date: todayStr(-3), session: 'Harian', total_weight_kg: 34.0, active_containers_count: 5, feed_type: 'Sampah Organik Terolah', notes: 'Wadah B2 mulai siklus baru', user_id: 1, created_at: nowStr() },
        { id: 5, date: todayStr(-2), session: 'Harian', total_weight_kg: 29.0, active_containers_count: 4, feed_type: 'Sampah Organik Terolah', notes: 'Wadah A1 panen total', user_id: 2, created_at: nowStr() },
        { id: 6, date: todayStr(-1), session: 'Harian', total_weight_kg: 32.5, active_containers_count: 4, feed_type: 'Campuran Sayur & Makanan', notes: 'Pemberian sore bersamaan', user_id: 1, created_at: nowStr() },
        { id: 7, date: todayStr(0), session: 'Pagi', total_weight_kg: 18.0, active_containers_count: 4, feed_type: 'Sampah Organik Terolah', notes: 'Pemberian pakan sesi pagi', user_id: 1, created_at: nowStr() }
      ],
      harvests: [
        { id: 1, date: todayStr(-4), cycle_id: 1, weight_kg: 4.2, harvest_type: 'Parsial', quality: 'Maggot Segar', notes: 'Panen tahap 1 Wadah A1', user_id: 1, created_at: nowStr() },
        { id: 2, date: todayStr(-2), cycle_id: 1, weight_kg: 5.6, harvest_type: 'Total', quality: 'Maggot Segar', notes: 'Panen akhir & tutup siklus A1', user_id: 1, created_at: nowStr() },
        { id: 3, date: todayStr(-1), cycle_id: 2, weight_kg: 3.2, harvest_type: 'Parsial', quality: 'Maggot Segar', notes: 'Panen tahap 1 Wadah A2', user_id: 2, created_at: nowStr() },
        { id: 4, date: todayStr(0), cycle_id: 3, weight_kg: 4.5, harvest_type: 'Parsial', quality: 'Prepupae', notes: 'Sebagian dipisah untuk bibit/indukan', user_id: 2, created_at: nowStr() }
      ],
      kasgot: [
        { id: 1, date: todayStr(-2), cycle_id: 1, weight_kg: 14.0, condition: 'Ayak/Kering', notes: 'Kasgot hasil panen total Wadah A1', user_id: 1, created_at: nowStr() },
        { id: 2, date: todayStr(-1), cycle_id: 2, weight_kg: 8.5, condition: 'Basah', notes: 'Residu wadah A2 saat pengurangan media', user_id: 2, created_at: nowStr() },
        { id: 3, date: todayStr(0), cycle_id: null, weight_kg: 12.0, condition: 'Siap Kemas', notes: 'Kasgot sudah diayak & siap pakai pupuk', user_id: 1, created_at: nowStr() }
      ]
    };
  }

  function loadStore() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw);
  }

  function saveStore(store) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  }

  function nextId(store, table) {
    store.counters[table] = (store.counters[table] || 0) + 1;
    return store.counters[table];
  }

  // --- Public API ---
  const DB = {
    todayStr,
    getStorageMode() {
      return isAndroidNative() ? 'Native Android SQLite (Offline)' : 'Browser LocalStorage (Preview Offline)';
    },

    // AUTH
    login(username, password) {
      const u = (username || '').trim();
      if (isAndroidNative()) {
        const rows = sqlQuery('SELECT id, username, full_name, role FROM users WHERE username = ? AND password = ? LIMIT 1', [u, password]);
        return rows.length ? rows[0] : null;
      }
      const store = loadStore();
      const found = store.users.find(x => x.username.toLowerCase() === u.toLowerCase() && x.password === password);
      if (!found) return null;
      return { id: found.id, username: found.username, full_name: found.full_name, role: found.role };
    },

    getUsers() {
      if (isAndroidNative()) {
        return sqlQuery('SELECT id, username, full_name, role, created_at FROM users ORDER BY id ASC');
      }
      return loadStore().users.map(({ password, ...rest }) => rest);
    },

    saveUser(data) {
      const uname = (data.username || '').trim();
      const fname = (data.full_name || '').trim();
      if (!uname || !fname) throw new Error('Username dan nama lengkap wajib diisi.');
      if (isAndroidNative()) {
        if (data.id) {
          if (data.password) {
            sqlExec('UPDATE users SET username=?, full_name=?, role=?, password=? WHERE id=?', [uname, fname, data.role || 'pengurus', data.password, data.id]);
          } else {
            sqlExec('UPDATE users SET username=?, full_name=?, role=? WHERE id=?', [uname, fname, data.role || 'pengurus', data.id]);
          }
          return data.id;
        } else {
          if (!data.password) throw new Error('Kata sandi wajib diisi untuk pengguna baru.');
          const res = sqlExec('INSERT INTO users (username, password, full_name, role, created_at) VALUES (?, ?, ?, ?, ?)', [uname, data.password, fname, data.role || 'pengurus', nowStr()]);
          return res.lastInsertId;
        }
      }
      const store = loadStore();
      const dup = store.users.find(x => x.username.toLowerCase() === uname.toLowerCase() && x.id !== Number(data.id));
      if (dup) throw new Error('Username sudah digunakan.');
      if (data.id) {
        const idx = store.users.findIndex(x => x.id === Number(data.id));
        if (idx === -1) throw new Error('Pengguna tidak ditemukan.');
        store.users[idx].username = uname;
        store.users[idx].full_name = fname;
        store.users[idx].role = data.role || 'pengurus';
        if (data.password) store.users[idx].password = data.password;
        saveStore(store);
        return store.users[idx].id;
      } else {
        if (!data.password) throw new Error('Kata sandi wajib diisi.');
        const id = nextId(store, 'users');
        store.users.push({ id, username: uname, password: data.password, full_name: fname, role: data.role || 'pengurus', created_at: nowStr() });
        saveStore(store);
        return id;
      }
    },

    deleteUser(id, currentUserId) {
      if (Number(id) === Number(currentUserId)) throw new Error('Tidak bisa menghapus akun yang sedang login.');
      if (isAndroidNative()) {
        sqlExec('DELETE FROM users WHERE id=?', [id]);
        return;
      }
      const store = loadStore();
      store.users = store.users.filter(x => x.id !== Number(id));
      saveStore(store);
    },

    // RACKS
    getRacks() {
      if (isAndroidNative()) {
        return sqlQuery('SELECT * FROM racks ORDER BY code ASC');
      }
      return [...loadStore().racks].sort((a, b) => a.code.localeCompare(b.code));
    },

    saveRack(data) {
      const code = (data.code || '').trim().toUpperCase();
      const name = (data.name || '').trim();
      if (!code || !name) throw new Error('Kode rak dan nama rak wajib diisi.');
      if (isAndroidNative()) {
        if (data.id) {
          sqlExec('UPDATE racks SET code=?, name=?, description=? WHERE id=?', [code, name, data.description || '', data.id]);
          return data.id;
        }
        return sqlExec('INSERT INTO racks (code, name, description, created_at) VALUES (?, ?, ?, ?)', [code, name, data.description || '', nowStr()]).lastInsertId;
      }
      const store = loadStore();
      const dup = store.racks.find(x => x.code.toUpperCase() === code && x.id !== Number(data.id));
      if (dup) throw new Error('Kode rak sudah terdaftar.');
      if (data.id) {
        const item = store.racks.find(x => x.id === Number(data.id));
        if (!item) throw new Error('Rak tidak ditemukan.');
        item.code = code;
        item.name = name;
        item.description = data.description || '';
        saveStore(store);
        return item.id;
      }
      const id = nextId(store, 'racks');
      store.racks.push({ id, code, name, description: data.description || '', created_at: nowStr() });
      saveStore(store);
      return id;
    },

    deleteRack(id) {
      if (isAndroidNative()) {
        const cnt = sqlQuery('SELECT COUNT(*) AS c FROM containers WHERE rack_id=?', [id])[0]?.c || 0;
        if (cnt > 0) throw new Error('Rak masih memiliki wadah. Hapus wadah terkait terlebih dahulu.');
        sqlExec('DELETE FROM racks WHERE id=?', [id]);
        return;
      }
      const store = loadStore();
      if (store.containers.some(c => c.rack_id === Number(id))) {
        throw new Error('Rak masih memiliki wadah. Hapus wadah terkait terlebih dahulu.');
      }
      store.racks = store.racks.filter(r => r.id !== Number(id));
      saveStore(store);
    },

    // CONTAINERS
    getContainers() {
      if (isAndroidNative()) {
        return sqlQuery(`
          SELECT c.*, r.code AS rack_code, r.name AS rack_name
          FROM containers c
          JOIN racks r ON r.id = c.rack_id
          ORDER BY r.code ASC, c.code ASC
        `);
      }
      const store = loadStore();
      const rackMap = Object.fromEntries(store.racks.map(r => [r.id, r]));
      return store.containers.map(c => ({
        ...c,
        rack_code: rackMap[c.rack_id]?.code || '-',
        rack_name: rackMap[c.rack_id]?.name || '-'
      })).sort((a, b) => a.code.localeCompare(b.code));
    },

    saveContainer(data) {
      const rackId = Number(data.rack_id);
      const code = (data.code || '').trim().toUpperCase();
      const name = (data.name || '').trim();
      const cap = Number(data.capacity_kg) || 15;
      if (!rackId || !code || !name) throw new Error('Rak, kode wadah, dan nama wadah wajib diisi.');
      if (isAndroidNative()) {
        if (data.id) {
          sqlExec('UPDATE containers SET rack_id=?, code=?, name=?, capacity_kg=?, notes=? WHERE id=?', [rackId, code, name, cap, data.notes || '', data.id]);
          return data.id;
        }
        return sqlExec('INSERT INTO containers (rack_id, code, name, capacity_kg, notes, created_at) VALUES (?, ?, ?, ?, ?, ?)', [rackId, code, name, cap, data.notes || '', nowStr()]).lastInsertId;
      }
      const store = loadStore();
      const dup = store.containers.find(x => x.code.toUpperCase() === code && x.id !== Number(data.id));
      if (dup) throw new Error('Kode wadah sudah digunakan.');
      if (data.id) {
        const item = store.containers.find(x => x.id === Number(data.id));
        if (!item) throw new Error('Wadah tidak ditemukan.');
        item.rack_id = rackId;
        item.code = code;
        item.name = name;
        item.capacity_kg = cap;
        item.notes = data.notes || '';
        saveStore(store);
        return item.id;
      }
      const id = nextId(store, 'containers');
      store.containers.push({ id, rack_id: rackId, code, name, capacity_kg: cap, notes: data.notes || '', created_at: nowStr() });
      saveStore(store);
      return id;
    },

    deleteContainer(id) {
      if (isAndroidNative()) {
        const cnt = sqlQuery('SELECT COUNT(*) AS c FROM cycles WHERE container_id=?', [id])[0]?.c || 0;
        if (cnt > 0) throw new Error('Wadah memiliki riwayat siklus budidaya dan tidak dapat dihapus.');
        sqlExec('DELETE FROM containers WHERE id=?', [id]);
        return;
      }
      const store = loadStore();
      if (store.cycles.some(c => c.container_id === Number(id))) {
        throw new Error('Wadah memiliki riwayat siklus budidaya dan tidak dapat dihapus.');
      }
      store.containers = store.containers.filter(c => c.id !== Number(id));
      saveStore(store);
    },

    // CYCLES
    getCycles(filterStatus = 'all') {
      if (isAndroidNative()) {
        const where = filterStatus === 'all' ? '' : 'WHERE cy.status = ?';
        const params = filterStatus === 'all' ? [] : [filterStatus];
        return sqlQuery(`
          SELECT cy.*, c.code AS container_code, c.name AS container_name, r.code AS rack_code, r.name AS rack_name,
                 COALESCE((SELECT SUM(h.weight_kg) FROM harvests h WHERE h.cycle_id = cy.id), 0) AS total_harvest_kg,
                 COALESCE((SELECT COUNT(*) FROM harvests h WHERE h.cycle_id = cy.id), 0) AS harvest_count
          FROM cycles cy
          JOIN containers c ON c.id = cy.container_id
          JOIN racks r ON r.id = c.rack_id
          ${where}
          ORDER BY CASE WHEN cy.status='aktif' THEN 0 ELSE 1 END, cy.start_date DESC, cy.id DESC
        `, params);
      }
      const store = loadStore();
      const contMap = Object.fromEntries(store.containers.map(c => [c.id, c]));
      const rackMap = Object.fromEntries(store.racks.map(r => [r.id, r]));
      return store.cycles
        .filter(cy => filterStatus === 'all' || cy.status === filterStatus)
        .map(cy => {
          const c = contMap[cy.container_id] || {};
          const r = rackMap[c.rack_id] || {};
          const cyHarvests = store.harvests.filter(h => h.cycle_id === cy.id);
          return {
            ...cy,
            container_code: c.code || '-',
            container_name: c.name || '-',
            rack_code: r.code || '-',
            rack_name: r.name || '-',
            total_harvest_kg: cyHarvests.reduce((s, h) => s + Number(h.weight_kg || 0), 0),
            harvest_count: cyHarvests.length
          };
        })
        .sort((a, b) => {
          if (a.status !== b.status) return a.status === 'aktif' ? -1 : 1;
          return b.start_date.localeCompare(a.start_date) || b.id - a.id;
        });
    },

    startCycle(data, userId) {
      const containerId = Number(data.container_id);
      const startDate = data.start_date || todayStr(0);
      const eggWeight = Number(data.egg_weight_g) || 0;
      const stage = data.stage || 'Penetasan';
      const code = (data.cycle_code || '').trim().toUpperCase();
      if (!containerId || !code || !startDate) throw new Error('Wadah, kode siklus, dan tanggal mulai wajib diisi.');

      if (isAndroidNative()) {
        const active = sqlQuery("SELECT id FROM cycles WHERE container_id=? AND status='aktif'", [containerId]);
        if (active.length) throw new Error('Wadah ini masih memiliki siklus aktif. Selesaikan siklus aktif terlebih dahulu.');
        const res = sqlExec(
          "INSERT INTO cycles (container_id, cycle_code, start_date, egg_weight_g, stage, status, notes, user_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'aktif', ?, ?, ?, ?)",
          [containerId, code, startDate, eggWeight, stage, data.notes || '', userId || null, nowStr(), nowStr()]
        );
        sqlExec(
          'INSERT INTO cycle_logs (cycle_id, log_date, stage, notes, user_id, created_at) VALUES (?, ?, ?, ?, ?, ?)',
          [res.lastInsertId, startDate, stage, data.notes || 'Mulai siklus budidaya', userId || null, nowStr()]
        );
        return res.lastInsertId;
      }

      const store = loadStore();
      if (store.cycles.some(cy => cy.container_id === containerId && cy.status === 'aktif')) {
        throw new Error('Wadah ini masih memiliki siklus aktif. Selesaikan siklus aktif terlebih dahulu.');
      }
      if (store.cycles.some(cy => cy.cycle_code.toUpperCase() === code)) {
        throw new Error('Kode siklus sudah ada.');
      }
      const id = nextId(store, 'cycles');
      store.cycles.push({
        id,
        container_id: containerId,
        cycle_code: code,
        start_date: startDate,
        end_date: null,
        egg_weight_g: eggWeight,
        stage,
        status: 'aktif',
        notes: data.notes || '',
        user_id: userId || null,
        created_at: nowStr(),
        updated_at: nowStr()
      });
      const logId = nextId(store, 'cycle_logs');
      store.cycle_logs.push({
        id: logId,
        cycle_id: id,
        log_date: startDate,
        stage,
        notes: data.notes || 'Mulai siklus budidaya',
        user_id: userId || null,
        created_at: nowStr()
      });
      saveStore(store);
      return id;
    },

    updateCycleProgress(cycleId, stage, logDate, notes, closeCycle, userId) {
      const status = closeCycle || stage === 'Selesai' ? 'selesai' : 'aktif';
      const endDate = status === 'selesai' ? (logDate || todayStr(0)) : null;
      if (isAndroidNative()) {
        sqlExec(
          'UPDATE cycles SET stage=?, status=?, end_date=COALESCE(?, end_date), notes=?, updated_at=? WHERE id=?',
          [stage, status, endDate, notes || '', nowStr(), cycleId]
        );
        sqlExec(
          'INSERT INTO cycle_logs (cycle_id, log_date, stage, notes, user_id, created_at) VALUES (?, ?, ?, ?, ?, ?)',
          [cycleId, logDate || todayStr(0), stage, notes || '', userId || null, nowStr()]
        );
        return;
      }
      const store = loadStore();
      const cy = store.cycles.find(x => x.id === Number(cycleId));
      if (!cy) throw new Error('Siklus tidak ditemukan.');
      cy.stage = stage;
      cy.status = status;
      if (endDate) cy.end_date = endDate;
      if (notes) cy.notes = notes;
      cy.updated_at = nowStr();
      store.cycle_logs.push({
        id: nextId(store, 'cycle_logs'),
        cycle_id: cy.id,
        log_date: logDate || todayStr(0),
        stage,
        notes: notes || `Update perkembangan: ${stage}`,
        user_id: userId || null,
        created_at: nowStr()
      });
      saveStore(store);
    },

    getCycleLogs(cycleId) {
      if (isAndroidNative()) {
        return sqlQuery('SELECT * FROM cycle_logs WHERE cycle_id=? ORDER BY log_date DESC, id DESC', [cycleId]);
      }
      return loadStore().cycle_logs
        .filter(l => l.cycle_id === Number(cycleId))
        .sort((a, b) => b.log_date.localeCompare(a.log_date) || b.id - a.id);
    },

    deleteCycle(id) {
      if (isAndroidNative()) {
        const cnt = sqlQuery('SELECT COUNT(*) AS c FROM harvests WHERE cycle_id=?', [id])[0]?.c || 0;
        if (cnt > 0) throw new Error('Siklus sudah memiliki data panen. Hapus data panen terkait terlebih dahulu.');
        sqlExec('DELETE FROM cycle_logs WHERE cycle_id=?', [id]);
        sqlExec('DELETE FROM cycles WHERE id=?', [id]);
        return;
      }
      const store = loadStore();
      if (store.harvests.some(h => h.cycle_id === Number(id))) {
        throw new Error('Siklus sudah memiliki data panen. Hapus data panen terkait terlebih dahulu.');
      }
      store.cycle_logs = store.cycle_logs.filter(l => l.cycle_id !== Number(id));
      store.cycles = store.cycles.filter(c => c.id !== Number(id));
      saveStore(store);
    },

    // ORGANIC WASTE
    getWaste() {
      if (isAndroidNative()) {
        return sqlQuery(`
          SELECT w.*, COALESCE(u.full_name, '-') AS user_name
          FROM organic_waste w LEFT JOIN users u ON u.id = w.user_id
          ORDER BY w.date DESC, w.id DESC
        `);
      }
      const store = loadStore();
      const userMap = Object.fromEntries(store.users.map(u => [u.id, u.full_name]));
      return store.organic_waste
        .map(w => ({ ...w, user_name: userMap[w.user_id] || '-' }))
        .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
    },

    saveWaste(data, userId) {
      const weight = Number(data.weight_kg);
      if (!data.date || !(weight > 0)) throw new Error('Tanggal dan berat sampah (lebih dari 0 kg) wajib diisi.');
      if (isAndroidNative()) {
        if (data.id) {
          sqlExec('UPDATE organic_waste SET date=?, weight_kg=?, source=?, notes=? WHERE id=?', [data.date, weight, data.source || 'Lainnya', data.notes || '', data.id]);
          return data.id;
        }
        return sqlExec('INSERT INTO organic_waste (date, weight_kg, source, notes, user_id, created_at) VALUES (?, ?, ?, ?, ?, ?)', [data.date, weight, data.source || 'Lainnya', data.notes || '', userId || null, nowStr()]).lastInsertId;
      }
      const store = loadStore();
      if (data.id) {
        const item = store.organic_waste.find(x => x.id === Number(data.id));
        if (!item) throw new Error('Data tidak ditemukan.');
        item.date = data.date;
        item.weight_kg = weight;
        item.source = data.source || 'Lainnya';
        item.notes = data.notes || '';
        saveStore(store);
        return item.id;
      }
      const id = nextId(store, 'organic_waste');
      store.organic_waste.push({ id, date: data.date, weight_kg: weight, source: data.source || 'Lainnya', notes: data.notes || '', user_id: userId || null, created_at: nowStr() });
      saveStore(store);
      return id;
    },

    deleteWaste(id) {
      if (isAndroidNative()) {
        sqlExec('DELETE FROM organic_waste WHERE id=?', [id]);
        return;
      }
      const store = loadStore();
      store.organic_waste = store.organic_waste.filter(x => x.id !== Number(id));
      saveStore(store);
    },

    // FEEDINGS
    getFeedings() {
      if (isAndroidNative()) {
        return sqlQuery(`
          SELECT f.*, COALESCE(u.full_name, '-') AS user_name
          FROM feedings f LEFT JOIN users u ON u.id = f.user_id
          ORDER BY f.date DESC, f.id DESC
        `);
      }
      const store = loadStore();
      const userMap = Object.fromEntries(store.users.map(u => [u.id, u.full_name]));
      return store.feedings
        .map(f => ({ ...f, user_name: userMap[f.user_id] || '-' }))
        .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
    },

    saveFeeding(data, userId) {
      const totalWeight = Number(data.total_weight_kg);
      const count = Number(data.active_containers_count) || 0;
      if (!data.date || !(totalWeight > 0)) throw new Error('Tanggal dan total berat pakan (lebih dari 0 kg) wajib diisi.');
      if (isAndroidNative()) {
        if (data.id) {
          sqlExec('UPDATE feedings SET date=?, session=?, total_weight_kg=?, active_containers_count=?, feed_type=?, notes=? WHERE id=?', [data.date, data.session || 'Harian', totalWeight, count, data.feed_type || '', data.notes || '', data.id]);
          return data.id;
        }
        return sqlExec('INSERT INTO feedings (date, session, total_weight_kg, active_containers_count, feed_type, notes, user_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [data.date, data.session || 'Harian', totalWeight, count, data.feed_type || '', data.notes || '', userId || null, nowStr()]).lastInsertId;
      }
      const store = loadStore();
      if (data.id) {
        const item = store.feedings.find(x => x.id === Number(data.id));
        if (!item) throw new Error('Data pakan tidak ditemukan.');
        item.date = data.date;
        item.session = data.session || 'Harian';
        item.total_weight_kg = totalWeight;
        item.active_containers_count = count;
        item.feed_type = data.feed_type || '';
        item.notes = data.notes || '';
        saveStore(store);
        return item.id;
      }
      const id = nextId(store, 'feedings');
      store.feedings.push({
        id,
        date: data.date,
        session: data.session || 'Harian',
        total_weight_kg: totalWeight,
        active_containers_count: count,
        feed_type: data.feed_type || '',
        notes: data.notes || '',
        user_id: userId || null,
        created_at: nowStr()
      });
      saveStore(store);
      return id;
    },

    deleteFeeding(id) {
      if (isAndroidNative()) {
        sqlExec('DELETE FROM feedings WHERE id=?', [id]);
        return;
      }
      const store = loadStore();
      store.feedings = store.feedings.filter(x => x.id !== Number(id));
      saveStore(store);
    },

    // HARVESTS
    getHarvests() {
      if (isAndroidNative()) {
        return sqlQuery(`
          SELECT h.*, cy.cycle_code, c.code AS container_code, c.name AS container_name, r.name AS rack_name,
                 COALESCE(u.full_name, '-') AS user_name
          FROM harvests h
          JOIN cycles cy ON cy.id = h.cycle_id
          JOIN containers c ON c.id = cy.container_id
          JOIN racks r ON r.id = c.rack_id
          LEFT JOIN users u ON u.id = h.user_id
          ORDER BY h.date DESC, h.id DESC
        `);
      }
      const store = loadStore();
      const cyMap = Object.fromEntries(store.cycles.map(cy => [cy.id, cy]));
      const contMap = Object.fromEntries(store.containers.map(c => [c.id, c]));
      const rackMap = Object.fromEntries(store.racks.map(r => [r.id, r]));
      const userMap = Object.fromEntries(store.users.map(u => [u.id, u.full_name]));
      return store.harvests
        .map(h => {
          const cy = cyMap[h.cycle_id] || {};
          const c = contMap[cy.container_id] || {};
          const r = rackMap[c.rack_id] || {};
          return {
            ...h,
            cycle_code: cy.cycle_code || '-',
            container_code: c.code || '-',
            container_name: c.name || '-',
            rack_name: r.name || '-',
            user_name: userMap[h.user_id] || '-'
          };
        })
        .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
    },

    saveHarvest(data, userId) {
      const cycleId = Number(data.cycle_id);
      const weight = Number(data.weight_kg);
      const hType = data.harvest_type || 'Parsial';
      if (!data.date || !cycleId || !(weight > 0)) {
        throw new Error('Tanggal, siklus/wadah, dan berat panen (lebih dari 0 kg) wajib diisi.');
      }
      if (isAndroidNative()) {
        let id = data.id;
        if (id) {
          sqlExec('UPDATE harvests SET date=?, cycle_id=?, weight_kg=?, harvest_type=?, quality=?, notes=? WHERE id=?', [data.date, cycleId, weight, hType, data.quality || 'Maggot Segar', data.notes || '', id]);
        } else {
          id = sqlExec('INSERT INTO harvests (date, cycle_id, weight_kg, harvest_type, quality, notes, user_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [data.date, cycleId, weight, hType, data.quality || 'Maggot Segar', data.notes || '', userId || null, nowStr()]).lastInsertId;
          const nextStage = hType === 'Total' ? 'Selesai' : 'Panen Parsial';
          this.updateCycleProgress(cycleId, nextStage, data.date, `Panen ${hType} ${weight} kg`, hType === 'Total', userId);
        }
        return id;
      }
      const store = loadStore();
      if (data.id) {
        const item = store.harvests.find(x => x.id === Number(data.id));
        if (!item) throw new Error('Data panen tidak ditemukan.');
        item.date = data.date;
        item.cycle_id = cycleId;
        item.weight_kg = weight;
        item.harvest_type = hType;
        item.quality = data.quality || 'Maggot Segar';
        item.notes = data.notes || '';
        saveStore(store);
        return item.id;
      }
      const id = nextId(store, 'harvests');
      store.harvests.push({
        id,
        date: data.date,
        cycle_id: cycleId,
        weight_kg: weight,
        harvest_type: hType,
        quality: data.quality || 'Maggot Segar',
        notes: data.notes || '',
        user_id: userId || null,
        created_at: nowStr()
      });
      saveStore(store);
      const nextStage = hType === 'Total' ? 'Selesai' : 'Panen Parsial';
      this.updateCycleProgress(cycleId, nextStage, data.date, `Panen ${hType} ${weight} kg`, hType === 'Total', userId);
      return id;
    },

    deleteHarvest(id) {
      if (isAndroidNative()) {
        sqlExec('DELETE FROM harvests WHERE id=?', [id]);
        return;
      }
      const store = loadStore();
      store.harvests = store.harvests.filter(x => x.id !== Number(id));
      saveStore(store);
    },

    // KASGOT
    getKasgot() {
      if (isAndroidNative()) {
        return sqlQuery(`
          SELECT k.*, COALESCE(cy.cycle_code, 'Umum / Gabungan') AS cycle_code,
                 COALESCE(c.name, '-') AS container_name,
                 COALESCE(u.full_name, '-') AS user_name
          FROM kasgot k
          LEFT JOIN cycles cy ON cy.id = k.cycle_id
          LEFT JOIN containers c ON c.id = cy.container_id
          LEFT JOIN users u ON u.id = k.user_id
          ORDER BY k.date DESC, k.id DESC
        `);
      }
      const store = loadStore();
      const cyMap = Object.fromEntries(store.cycles.map(cy => [cy.id, cy]));
      const contMap = Object.fromEntries(store.containers.map(c => [c.id, c]));
      const userMap = Object.fromEntries(store.users.map(u => [u.id, u.full_name]));
      return store.kasgot
        .map(k => {
          const cy = k.cycle_id ? cyMap[k.cycle_id] : null;
          const c = cy ? contMap[cy.container_id] : null;
          return {
            ...k,
            cycle_code: cy ? cy.cycle_code : 'Umum / Gabungan',
            container_name: c ? c.name : '-',
            user_name: userMap[k.user_id] || '-'
          };
        })
        .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
    },

    saveKasgot(data, userId) {
      const weight = Number(data.weight_kg);
      const cyId = data.cycle_id ? Number(data.cycle_id) : null;
      if (!data.date || !(weight > 0)) throw new Error('Tanggal dan berat kasgot (lebih dari 0 kg) wajib diisi.');
      if (isAndroidNative()) {
        if (data.id) {
          sqlExec('UPDATE kasgot SET date=?, cycle_id=?, weight_kg=?, condition=?, notes=? WHERE id=?', [data.date, cyId, weight, data.condition || 'Basah', data.notes || '', data.id]);
          return data.id;
        }
        return sqlExec('INSERT INTO kasgot (date, cycle_id, weight_kg, condition, notes, user_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)', [data.date, cyId, weight, data.condition || 'Basah', data.notes || '', userId || null, nowStr()]).lastInsertId;
      }
      const store = loadStore();
      if (data.id) {
        const item = store.kasgot.find(x => x.id === Number(data.id));
        if (!item) throw new Error('Data kasgot tidak ditemukan.');
        item.date = data.date;
        item.cycle_id = cyId;
        item.weight_kg = weight;
        item.condition = data.condition || 'Basah';
        item.notes = data.notes || '';
        saveStore(store);
        return item.id;
      }
      const id = nextId(store, 'kasgot');
      store.kasgot.push({ id, date: data.date, cycle_id: cyId, weight_kg: weight, condition: data.condition || 'Basah', notes: data.notes || '', user_id: userId || null, created_at: nowStr() });
      saveStore(store);
      return id;
    },

    deleteKasgot(id) {
      if (isAndroidNative()) {
        sqlExec('DELETE FROM kasgot WHERE id=?', [id]);
        return;
      }
      const store = loadStore();
      store.kasgot = store.kasgot.filter(x => x.id !== Number(id));
      saveStore(store);
    },

    // BACKUP / RESET
    exportBackupJson() {
      const payload = {
        exported_at: nowStr(),
        app: 'Rumah Maggot Burangrang',
        racks: this.getRacks(),
        containers: this.getContainers().map(({ rack_code, rack_name, ...rest }) => rest),
        cycles: this.getCycles('all').map(({ container_code, container_name, rack_code, rack_name, total_harvest_kg, harvest_count, ...rest }) => rest),
        organic_waste: this.getWaste().map(({ user_name, ...rest }) => rest),
        feedings: this.getFeedings().map(({ user_name, ...rest }) => rest),
        harvests: this.getHarvests().map(({ cycle_code, container_code, container_name, rack_name, user_name, ...rest }) => rest),
        kasgot: this.getKasgot().map(({ cycle_code, container_name, user_name, ...rest }) => rest)
      };
      return JSON.stringify(payload, null, 2);
    },

    resetDemoData() {
      if (isAndroidNative()) {
        const res = JSON.parse(global.AndroidDB.resetDemoData());
        if (res.error) throw new Error(res.error);
        return;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(createSeedData()));
    },

    clearTransactionsOnly() {
      if (isAndroidNative()) {
        sqlExec('DELETE FROM harvests');
        sqlExec('DELETE FROM kasgot');
        sqlExec('DELETE FROM feedings');
        sqlExec('DELETE FROM organic_waste');
        sqlExec('DELETE FROM cycle_logs');
        sqlExec('DELETE FROM cycles');
        return;
      }
      const store = loadStore();
      store.harvests = [];
      store.kasgot = [];
      store.feedings = [];
      store.organic_waste = [];
      store.cycle_logs = [];
      store.cycles = [];
      saveStore(store);
    }
  };

  global.RMB_DB = DB;
})(window);
