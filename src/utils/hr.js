// Utilitas tampilan modul HRIS/ESS yang dipakai beberapa halaman.

export function formatMinutes(totalMinutes) {
  const minutes = Math.max(0, Math.round(Number(totalMinutes) || 0));
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} menit`;
  return m === 0 ? `${h} jam` : `${h} jam ${m} menit`;
}

export function formatClock(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

export function formatDateTime(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export function formatRupiah(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '-';
  return `Rp ${n.toLocaleString('id-ID', { maximumFractionDigits: 0 })}`;
}

export function payrollRunActions(status) {
  switch (status) {
    case 'draft':
      return ['calculate'];
    case 'calculated':
      return ['calculate', 'approve'];
    case 'approved':
      return ['disburse'];
    default:
      return [];
  }
}

export function payrollStatusLabel(status) {
  return {
    draft: 'Draft',
    calculated: 'Terhitung',
    approved: 'Disetujui',
    paid: 'Dibayar (Simulasi)',
  }[status] || status || '-';
}

export function leaveStatusLabel(status) {
  return {
    pending: 'Menunggu',
    approved: 'Disetujui',
    rejected: 'Ditolak',
    cancelled: 'Dibatalkan',
  }[status] || status || '-';
}

export function timesheetStatusLabel(status) {
  return {
    draft: 'Draft',
    finalized: 'Final',
  }[status] || status || '-';
}

export function downloadTextFile(filename, content, mime = 'text/csv;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
