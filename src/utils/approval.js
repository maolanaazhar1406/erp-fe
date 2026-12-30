export const TERMINAL_STATUSES = new Set(['approved', 'rejected', 'received', 'delivered', 'cancelled']);

export const STATUS_LABELS = {
  draft: 'Draft',
  pending: 'Menunggu persetujuan',
  confirmed: 'Confirmed',
  approved: 'Disetujui',
  received: 'Diterima',
  delivered: 'Terkirim',
  cancelled: 'Dibatalkan',
  rejected: 'Ditolak',
  paid: 'Lunas',
};

export const statusLabel = status => STATUS_LABELS[status] || status || '-';

export const isTerminalStatus = status => TERMINAL_STATUSES.has(status);

export const statusChangeDialog = (current, next, title) => {
  const doc = title || 'Dokumen';
  if (next === 'approved') {
    return {
      title: 'Setujui dokumen?',
      message: `${doc}: status "${current}" akan diubah menjadi "approved". Tindakan ini dapat memengaruhi stok, jurnal, atau pembayaran dan tidak dapat dibatalkan.`,
      confirmText: 'Setujui',
    };
  }
  if (next === 'rejected') {
    return {
      title: 'Tolak retur?',
      message: `${doc}: status "${current}" akan diubah menjadi "rejected". Kuantitas retur akan dikembalikan ke pesanan.`,
      confirmText: 'Tolak',
      danger: true,
    };
  }
  return {
    title: 'Ubah status?',
    message: `${doc}: "${current}" → "${next}".`,
    confirmText: 'Ubah status',
  };
};
