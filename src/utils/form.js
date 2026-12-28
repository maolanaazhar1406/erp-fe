export function applyLineFieldChange(line, field, value) {
  const next = { ...line, [field.name]: value };
  if (field.clearWhenEntered && Number(value) > 0) {
    next[field.clearWhenEntered] = 0;
  }
  return next;
}

export function getAvailableQuantity(lines, inventory, productId, currentIndex, quantityField = 'quantity') {
  if (productId === '' || productId === null || productId === undefined) return null;
  const stock = inventory.find(item => String(item.product_id) === String(productId));
  const available = Number(stock?.available_quantity ?? stock?.quantity ?? 0);
  const reservedInOtherLines = lines.reduce((total, line, index) => {
    if (index === currentIndex || String(line.product_id) !== String(productId)) return total;
    return total + (Number(line[quantityField]) || 0);
  }, 0);
  return Math.max(0, available - reservedInOtherLines);
}

export function validateAvailableQuantities(lines, inventory, productField = 'product_id', quantityField = 'quantity') {
  const requested = new Map();
  for (const line of lines) {
    const productId = line[productField];
    const quantity = Number(line[quantityField]);
    if (!productId) continue;
    if (!Number.isFinite(quantity) || quantity <= 0) {
      return 'Qty harus lebih besar dari 0.';
    }
    requested.set(String(productId), (requested.get(String(productId)) || 0) + quantity);
  }

  for (const [productId, quantity] of requested) {
    const stock = inventory.find(item => String(item.product_id) === productId);
    const available = Number(stock?.available_quantity ?? stock?.quantity ?? 0);
    if (quantity > available) {
      const name = stock?.product_name || `produk ${productId}`;
      return `Stok ${name} tidak cukup. Tersedia ${available.toLocaleString('id-ID')}, diminta ${quantity.toLocaleString('id-ID')}.`;
    }
  }
  return null;
}
