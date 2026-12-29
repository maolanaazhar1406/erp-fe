export function applyLineFieldChange(line, field, value) {
  const next = { ...line, [field.name]: value };
  if (field.clearWhenEntered && Number(value) > 0) {
    next[field.clearWhenEntered] = 0;
  }
  return next;
}

export function hasWarehouseFilter(warehouseId) {
  return warehouseId !== '' && warehouseId !== null && warehouseId !== undefined;
}

export function filterInventoryByWarehouse(inventory = [], warehouseId = null) {
  if (!hasWarehouseFilter(warehouseId)) return inventory;
  return inventory.filter(item => String(item.warehouse_id) === String(warehouseId));
}

export function getStockForProduct(inventory = [], productId, warehouseId = null) {
  if (productId === '' || productId === null || productId === undefined) return null;
  const scoped = filterInventoryByWarehouse(inventory, warehouseId);
  return scoped.find(item => String(item.product_id) === String(productId)) || null;
}

export function getAvailableQuantity(
  lines,
  inventory,
  productId,
  currentIndex,
  quantityField = 'quantity',
  warehouseId = null,
) {
  if (productId === '' || productId === null || productId === undefined) return null;
  const stock = getStockForProduct(inventory, productId, warehouseId);
  const available = Number(stock?.available_quantity ?? stock?.quantity ?? 0);
  const reservedInOtherLines = lines.reduce((total, line, index) => {
    if (index === currentIndex || String(line.product_id) !== String(productId)) return total;
    return total + (Number(line[quantityField]) || 0);
  }, 0);
  return Math.max(0, available - reservedInOtherLines);
}

export function validateAvailableQuantities(
  lines,
  inventory,
  productField = 'product_id',
  quantityField = 'quantity',
  warehouseId = null,
) {
  const scoped = filterInventoryByWarehouse(inventory, warehouseId);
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
    const stock = scoped.find(item => String(item.product_id) === productId);
    const available = Number(stock?.available_quantity ?? stock?.quantity ?? 0);
    if (quantity > available) {
      const anyStock = stock || inventory.find(item => String(item.product_id) === productId);
      const name = anyStock?.product_name || `produk ${productId}`;
      const suffix = hasWarehouseFilter(warehouseId) ? ' di gudang yang dipilih' : '';
      return `Stok ${name}${suffix} tidak cukup. Tersedia ${available.toLocaleString('id-ID')}, diminta ${quantity.toLocaleString('id-ID')}.`;
    }
  }
  return null;
}

export function roundMoney(value) {
  return Math.round((Number(value) || 0) * 100) / 100;
}

export function findEffectiveTaxRate(taxes = [], taxId = null, orderDate = '', scope = 'both') {
  if (taxId !== '' && taxId !== null && taxId !== undefined) {
    const selected = taxes.find(t => String(t.id) === String(taxId));
    return selected || null;
  }
  const date = String(orderDate || '').slice(0, 10);
  const candidates = taxes.filter(t => {
    if (t.is_active === false || !t.is_default) return false;
    if (t.tax_type && t.tax_type !== 'both' && t.tax_type !== scope) return false;
    if (date && t.effective_from && date < String(t.effective_from).slice(0, 10)) return false;
    if (date && t.effective_to && date > String(t.effective_to).slice(0, 10)) return false;
    return true;
  });
  return candidates[0] || null;
}

export function calculateOrderTotals(lines = [], taxRate = 0, quantityField = 'quantity', priceField = 'unit_price') {
  const subtotal = roundMoney(
    lines.reduce((sum, line) => sum + (Number(line[quantityField]) || 0) * (Number(line[priceField]) || 0), 0),
  );
  const rate = Number(taxRate) || 0;
  const taxAmount = roundMoney((subtotal * rate) / 100);
  const totalAmount = roundMoney(subtotal + taxAmount);
  return { subtotal, taxRate: rate, taxAmount, totalAmount };
}

export function getEffectiveInventoryForOrder(
  inventory = [],
  existingRow = null,
  warehouseId = null,
  productField = 'product_id',
  quantityField = 'quantity',
) {
  if (!existingRow || !Array.isArray(existingRow.items) || existingRow.items.length === 0) {
    return inventory;
  }
  const status = String(existingRow.status || '').toLowerCase();
  if (status !== 'draft' && status !== 'confirmed') {
    return inventory;
  }
  const origWh = existingRow.warehouse_id;
  if (hasWarehouseFilter(warehouseId) && hasWarehouseFilter(origWh) && String(warehouseId) !== String(origWh)) {
    return inventory;
  }

  const selfReserved = new Map();
  for (const item of existingRow.items) {
    const pid = item?.[productField];
    const qty = Number(item?.[quantityField]) || 0;
    if (!pid || qty <= 0) continue;
    selfReserved.set(String(pid), (selfReserved.get(String(pid)) || 0) + qty);
  }
  if (selfReserved.size === 0) return inventory;

  return inventory.map(stock => {
    if (hasWarehouseFilter(origWh) && stock.warehouse_id !== undefined && String(stock.warehouse_id) !== String(origWh)) {
      return stock;
    }
    const addBack = selfReserved.get(String(stock.product_id)) || 0;
    if (addBack <= 0) return stock;
    const baseAvail = Number(stock.available_quantity ?? stock.quantity ?? 0);
    return {
      ...stock,
      available_quantity: baseAvail + addBack,
    };
  });
}

export function areOrderItemsUnchanged(
  existingItems = [],
  nextItems = [],
  productField = 'product_id',
  quantityField = 'quantity',
) {
  if (!Array.isArray(existingItems) || !Array.isArray(nextItems)) return false;
  if (existingItems.length !== nextItems.length) return false;

  const summarize = items => {
    const map = new Map();
    for (const item of items) {
      const pid = String(item?.[productField] ?? '');
      const qty = Number(item?.[quantityField]) || 0;
      if (!pid) continue;
      map.set(pid, (map.get(pid) || 0) + qty);
    }
    return map;
  };

  const prev = summarize(existingItems);
  const curr = summarize(nextItems);
  if (prev.size !== curr.size) return false;
  for (const [pid, qty] of prev) {
    if (curr.get(pid) !== qty) return false;
  }
  return true;
}

export function filterSelectOptions(options = [], field = {}) {
  if (typeof field.optionFilter === 'function') {
    return options.filter(field.optionFilter);
  }
  return options;
}

export function validateReturnLineQuantities(
  lines = [],
  quantityField = 'quantity_returned',
  maxField = 'max_quantity',
) {
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line?.product_id) continue;
    const qty = Number(line[quantityField]);
    if (!Number.isFinite(qty) || qty <= 0) {
      return `Qty retur pada baris ${i + 1} harus lebih besar dari 0.`;
    }
    const rawMax = line[maxField];
    if (rawMax !== '' && rawMax !== null && rawMax !== undefined) {
      const maxQty = Number(rawMax);
      if (Number.isFinite(maxQty) && qty > maxQty) {
        return `Qty retur pada baris ${i + 1} (${qty.toLocaleString('id-ID')}) tidak boleh melebihi kuantiti order (${maxQty.toLocaleString('id-ID')}).`;
      }
    }
  }
  return null;
}
