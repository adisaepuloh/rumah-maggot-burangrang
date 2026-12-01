/**
 * Modul Laporan Harian, Bulanan & Export CSV / Cetak
 * Rumah Maggot Burangrang
 */
(function (global) {
  function fmt(n) {
    return Number(n || 0).toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  }

  function downloadCsv(filename, headers, rows) {
    const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const lines = [
      headers.map(escapeCell).join(','),
      ...rows.map(r => r.map(escapeCell).join(','))
    ];
    const csvText = '\uFEFF' + lines.join('\r\n');
    if (global.AndroidDB && typeof global.AndroidDB.shareText === 'function') {
      global.AndroidDB.shareText(filename, csvText);
      return;
    }
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function buildReportSummary(mode, filterValue) {
    const DB = global.RMB_DB;
    const matchFn = (dateStr) => {
      if (!dateStr) return false;
      return mode === 'daily' ? dateStr === filterValue : dateStr.startsWith(filterValue);
    };

    const waste = DB.getWaste().filter(x => matchFn(x.date));
    const feedings = DB.getFeedings().filter(x => matchFn(x.date));
    const harvests = DB.getHarvests().filter(x => matchFn(x.date));
    const kasgot = DB.getKasgot().filter(x => matchFn(x.date));

    const totalWaste = waste.reduce((s, x) => s + Number(x.weight_kg || 0), 0);
    const totalFeed = feedings.reduce((s, x) => s + Number(x.total_weight_kg || 0), 0);
    const totalHarvest = harvests.reduce((s, x) => s + Number(x.weight_kg || 0), 0);
    const totalKasgot = kasgot.reduce((s, x) => s + Number(x.weight_kg || 0), 0);

    return {
      waste,
      feedings,
      harvests,
      kasgot,
      totals: { totalWaste, totalFeed, totalHarvest, totalKasgot }
    };
  }

  function exportReportCsv(mode, filterValue) {
    const data = buildReportSummary(mode, filterValue);
    const rows = [];
    data.waste.forEach(w => rows.push([w.date, 'Sampah Organik Masuk', w.source, `${w.weight_kg}`, w.notes, w.user_name]));
    data.feedings.forEach(f => rows.push([f.date, `Pemberian Pakan (${f.session})`, `${f.feed_type} (${f.active_containers_count} wadah)`, `${f.total_weight_kg}`, f.notes, f.user_name]));
    data.harvests.forEach(h => rows.push([h.date, `Panen Maggot (${h.harvest_type})`, `${h.container_name} / ${h.cycle_code}`, `${h.weight_kg}`, h.notes, h.user_name]));
    data.kasgot.forEach(k => rows.push([k.date, `Hasil Kasgot (${k.condition})`, k.cycle_code, `${k.weight_kg}`, k.notes, k.user_name]));

    rows.sort((a, b) => b[0].localeCompare(a[0]));
    rows.push([]);
    rows.push(['RINGKASAN', 'Total Sampah Masuk (kg)', fmt(data.totals.totalWaste), '', '', '']);
    rows.push(['RINGKASAN', 'Total Pakan Diberikan (kg)', fmt(data.totals.totalFeed), '', '', '']);
    rows.push(['RINGKASAN', 'Total Panen Maggot (kg)', fmt(data.totals.totalHarvest), '', '', '']);
    rows.push(['RINGKASAN', 'Total Kasgot (kg)', fmt(data.totals.totalKasgot), '', '', '']);

    const label = mode === 'daily' ? `harian-${filterValue}` : `bulanan-${filterValue}`;
    downloadCsv(`laporan-maggot-${label}.csv`, ['Tanggal', 'Aktivitas', 'Detail / Wadah / Sumber', 'Berat (kg)', 'Catatan', 'Pengurus'], rows);
  }

  global.RMB_REPORTS = { buildReportSummary, exportReportCsv, downloadCsv, fmt };
})(window);
