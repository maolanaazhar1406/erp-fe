import { useEffect, useRef, useState, useCallback } from 'react';
import {
  Alert, Box, Button, Checkbox, CircularProgress, Dialog, DialogActions, DialogContent, FormHelperText,
  DialogTitle, Divider, FormControl, FormControlLabel, IconButton, InputLabel, MenuItem,
  Paper, Select, Stack, TextField, Tooltip, Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { CloseOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { api, errMsg } from '../api/client';
import { resources } from '../config/resources';
import {
  applyLineFieldChange,
  areOrderItemsUnchanged,
  calculateOrderTotals,
  filterSelectOptions,
  findEffectiveTaxRate,
  getAvailableQuantity,
  getEffectiveInventoryForOrder,
  getStockForProduct,
  hasWarehouseFilter,
  validateAvailableQuantities,
  validateReturnLineQuantities,
} from '../utils/form';

const flatten = (fs, out = []) => {
  fs.forEach(f => { out.push(f); if (f.fields) flatten(f.fields, out); });
  return out;
};

const formatCurrencyInput = (value) => {
  if (value === '' || value === null || value === undefined) return '';
  const raw = String(value).replace(/[^0-9,.-]/g, '').replace(/(?!^)-/g, '');
  if (raw === '' || raw === '-' || raw === ',' || raw === '.') return raw;
  const normalized = raw.replace(/\./g, '').replace(',', '.');
  const num = Number(normalized);
  if (!Number.isFinite(num)) return '';
  const parts = Math.abs(num).toFixed(2).split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const sign = num < 0 ? '-' : '';
  return sign + parts[0] + ',' + parts[1];
};

const parseCurrencyInput = (text) => {
  if (text === '' || text === null || text === undefined) return '';
  const cleaned = String(text).replace(/[^0-9,.-]/g, '');
  if (cleaned === '' || cleaned === '-' || cleaned === ',') return cleaned;
  const normalized = cleaned.replace(/\./g, '').replace(',', '.');
  const num = Number(normalized);
  return Number.isFinite(num) ? num : '';
};

const emptyLine = f => Object.fromEntries(f.fields.map(sf => [sf.name, sf.default ?? '']));

function initialValues(fields, row) {
  return Object.fromEntries(fields.map(f => {
    if (f.type === 'lines') {
      const items = row?.[f.name];
      return [f.name, items?.length
        ? items.map(it => Object.fromEntries(f.fields.map(sf => [sf.name, it[sf.name] ?? ''])))
        : Array.from({ length: f.minRows ?? 1 }, () => emptyLine(f))];
    }
    if (f.type === 'permissions') return [f.name, row?.permissions?.map(p => p.id) ?? []];
    if (f.type === 'checkbox') return [f.name, row?.[f.name] ?? f.default ?? false];
    const val = row?.[f.name];
    return [f.name, val ?? f.default ?? ''];
  }));
}

const toPayload = (f, val) => {
  if (f.type === 'number') return val === '' ? null : Number(val);
  if (f.type === 'checkbox') return Boolean(val);
  if (f.type === 'lines') return val.map(line => Object.fromEntries(f.fields.map(sf => [sf.name, toPayload(sf, line[sf.name])])));
  if (f.type === 'select') return val === '' ? null : (isNaN(val) ? val : Number(val));
  return val;
};

function CurrencyField({ f, value, onChange }) {
  const [focused, setFocused] = useState(false);
  const [text, setText] = useState('');
  const warnObj = f.warning && typeof f.warning === 'object' ? f.warning : (f.warning ? { text: f.warning, error: true } : null);
  const display = focused ? text : (value === '' || value === null || value === undefined ? '' : formatCurrencyInput(value));

  return (
    <TextField
      fullWidth
      size="small"
      label={`${f.label}${f.readOnly && !f.locked ? ' (otomatis)' : ''}`}
      required={f.required}
      disabled={!!f.disabled}
      value={display}
      onFocus={() => {
        setFocused(true);
        setText(value === '' || value === null || value === undefined ? '' : String(value).replace('.', ','));
      }}
      onBlur={() => {
        setFocused(false);
        const parsed = parseCurrencyInput(text);
        onChange?.(parsed === '' ? '' : parsed);
      }}
      onChange={f.readOnly || f.disabled ? undefined : e => {
        const next = e.target.value;
        setText(next);
        const parsed = parseCurrencyInput(next);
        onChange?.(parsed === '' ? '' : parsed);
      }}
      InputLabelProps={{ shrink: true }}
      inputProps={{ inputMode: 'decimal', readOnly: !!f.readOnly }}
      helperText={warnObj?.text || f.hint || ' '}
      error={!!warnObj?.error}
      FormHelperTextProps={{ sx: { minHeight: 20, mt: 0.5, color: warnObj && !warnObj.error ? 'success.main' : undefined } }}
      InputProps={{
        startAdornment: <Typography variant="body2" color="text.secondary" sx={{ mr: 0.75 }}>Rp</Typography>,
      }}
      sx={f.readOnly ? { '& .MuiInputBase-root': { bgcolor: 'action.hover', cursor: 'not-allowed' } } : undefined}
    />
  );
}

function FieldInput({ f, value, parentValue, warehouseId = null, onChange, opts, loading = false, row = null }) {
  if (f.type === 'permissions') {
    const list = opts.permissions || [];
    const toggle = id => onChange(value.includes(id) ? value.filter(x => x !== id) : [...value, id]);

    if (opts.permError) return <Alert severity="error">{opts.permError}</Alert>;
    if (!opts.permLoaded) return <Typography variant="body2" color="text.secondary">Memuat permission...</Typography>;
    if (!list.length) return <Typography variant="body2" color="text.secondary">Belum ada permission.</Typography>;

    return (
      <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 1.5, maxHeight: 240, overflowY: 'auto' }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 0.5 }}>
          {list.map(p => (
            <FormControlLabel
              key={p.id}
              control={
                <Checkbox
                  size="small"
                  checked={value.includes(p.id)}
                  onChange={() => toggle(p.id)}
                />
              }
              label={<Typography variant="body2">{p.name}</Typography>}
            />
          ))}
        </Box>
      </Paper>
    );
  }

  if (f.type === 'select') {
    const ref = f.refBy && parentValue ? f.refBy[parentValue] : null;
    const refKey = `ref:${parentValue}`;
    let list = [];
    let placeholder = '-- pilih --';

    if (f.refBy) {
      if (!ref) placeholder = 'Pilih jenis dulu';
      else if (!opts[refKey]) placeholder = 'Memuat...';
      else {
        list = filterSelectOptions(opts[refKey], ref).map(o => ({ value: o.id, label: ref.label(o) }));
        if (list.length === 0 && ref.emptyText) placeholder = ref.emptyText;
      }
    } else if (f.options) {
      list = f.options.map(o => (typeof o === 'object' && o !== null ? o : { value: o, label: o }));
    } else {
      list = filterSelectOptions(opts[f.optionsFrom] || [], f).map(o => {
        const baseLabel = typeof f.optionLabel === 'function' ? f.optionLabel(o) : o[f.optionLabel || 'name'];
        const extra = [];
        if (f.stockFrom) {
          if (f.stockWarehouseField && !hasWarehouseFilter(warehouseId)) {
            extra.push('pilih gudang dulu');
          } else {
            const stock = getStockForProduct(
              opts[f.stockFrom] || [],
              o.id,
              f.stockWarehouseField ? warehouseId : null,
            );
            extra.push(`tersedia ${Number(stock?.available_quantity ?? stock?.quantity ?? 0).toLocaleString('id-ID')}`);
          }
        }
        return {
          value: o.id,
          label: [baseLabel, ...extra].join(' · '),
        };
      });
    }

    if (value !== '' && value !== null && value !== undefined && !list.some(o => String(o.value) === String(value))) {
      const fallback = typeof f.editLabel === 'function' ? f.editLabel(row || {}) : '';
      list = [...list, { value, label: fallback || `#${value}` }];
    }

    return (
      <FormControl fullWidth size="small" required={f.required} disabled={!!f.readOnly || !!f.disabled || (!!f.refBy && !ref)}>
        <InputLabel shrink>{f.label}{loading ? ' ...' : ''}</InputLabel>
        <Select
          displayEmpty
          label={`${f.label}${loading ? ' ...' : ''}`}
          value={value ?? ''}
          onChange={e => onChange(e.target.value)}
        >
          <MenuItem value="">
            <Typography variant="body2" color="text.secondary">{placeholder}</Typography>
          </MenuItem>
          {list.map(o => (
            <MenuItem key={o.value} value={o.value}>
              {o.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    );
  }

  if (f.type === 'checkbox') {
    return (
      <FormControlLabel
        control={
          <Checkbox
            size="small"
            checked={Boolean(value)}
            disabled={!!f.disabled || !!f.readOnly}
            onChange={e => onChange(e.target.checked)}
          />
        }
        label={<Typography variant="body2">{f.label}</Typography>}
      />
    );
  }

  if (f.type === 'textarea') {
    return (
      <TextField
        fullWidth
        size="small"
        multiline
        rows={2}
        label={f.label}
        required={f.required}
        disabled={!!f.disabled || !!f.readOnly}
        value={value ?? ''}
        onChange={e => onChange(e.target.value)}
        InputLabelProps={{ shrink: true }}
      />
    );
  }

  if (f.type === 'currency') {
    const display = value === '' || value === null || value === undefined ? '' : formatCurrencyInput(value);
    const warnObj = f.warning && typeof f.warning === 'object' ? f.warning : (f.warning ? { text: f.warning, error: true } : null);
    return (
      <TextField
        fullWidth
        size="small"
        label={`${f.label}${f.readOnly && !f.locked ? ' (otomatis)' : ''}`}
        required={f.required}
        disabled={!!f.disabled}
        value={display}
        onChange={f.readOnly || f.disabled ? undefined : e => onChange(parseCurrencyInput(e.target.value))}
        InputLabelProps={{ shrink: true }}
        inputProps={{ inputMode: 'decimal', readOnly: !!f.readOnly }}
        helperText={warnObj?.text || f.hint || ' '}
        error={!!warnObj?.error}
        FormHelperTextProps={{ sx: { minHeight: 20, mt: 0.5, color: warnObj && !warnObj.error ? 'success.main' : undefined } }}
        InputProps={{
          startAdornment: <Typography variant="body2" color="text.secondary" sx={{ mr: 0.75 }}>Rp</Typography>,
        }}
        sx={f.readOnly ? { '& .MuiInputBase-root': { bgcolor: 'action.hover', cursor: 'not-allowed' } } : undefined}
      />
    );
  }

  return (
    <TextField
      fullWidth
      size="small"
      type={f.type || 'text'}
      label={`${f.label}${f.readOnly && !f.locked ? ' (otomatis)' : ''}`}
      required={f.required}
      disabled={!!f.disabled}
      value={value ?? ''}
      onChange={f.readOnly || f.disabled ? undefined : e => onChange(e.target.value)}
      InputLabelProps={{ shrink: true }}
      inputProps={{
        step: f.type === 'number' ? 'any' : undefined,
        min: f.type === 'number' && !f.allowNegative ? 0 : undefined,
        max: f.type === 'number' ? f.max : undefined,
        readOnly: !!f.readOnly,
      }}
      helperText={f.warning || f.hint || undefined}
      error={!!f.warning}
      sx={f.readOnly ? { '& .MuiInputBase-root': { bgcolor: 'action.hover', cursor: 'not-allowed' } } : undefined}
    />
  );
}

export default function FormModal({ r, row, onClose, onSaved }) {
  const isEdit = !!row;
  const fields = r.fields.filter(f => !f.only || f.only === (isEdit ? 'edit' : 'create'));
  const [detailRow, setDetailRow] = useState(row);
  const [v, setV] = useState(() => initialValues(fields, row));
  const [opts, setOpts] = useState({});
  const [saving, setSaving] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [filling, setFilling] = useState('');
  const [lineLoading, setLineLoading] = useState({});
  const [err, setErr] = useState('');
  const fillReq = useRef(0);

  // Bila dibuka dari halaman list, row belum memuat lines (mis. items PO/SO) -> ambil detailnya dulu
  useEffect(() => {
    const lineField = fields.find(f => f.type === 'lines');
    if (!isEdit || !r.detail || !row?.id || !lineField || Array.isArray(row[lineField.name])) return;
    let cancelled = false;
    setLoadingDetail(true);
    api.get(`${r.path}/${row.id}`)
      .then(({ data }) => {
        if (cancelled || !data?.data) return;
        setDetailRow(data.data);
        setV(initialValues(fields, data.data));
      })
      .catch(e => { if (!cancelled) setErr(errMsg(e)); })
      .finally(() => { if (!cancelled) setLoadingDetail(false); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const loadStock = async resourceKey => {
      try {
        const all = [];
        for (let page = 1; ; page++) {
          const { data } = await api.get(resources[resourceKey].path, {
            params: { page, per_page: 100 },
          });
          const chunk = data.data || [];
          all.push(...chunk);
          if (!data.meta || all.length >= data.meta.total || chunk.length === 0) break;
        }
        setOpts(o => ({ ...o, [resourceKey]: all, [`${resourceKey}:loaded`]: true }));
      } catch (e) {
        setOpts(o => ({
          ...o,
          [`${resourceKey}:loaded`]: true,
          [`${resourceKey}:error`]: errMsg(e),
        }));
      }
    };

    const loadPermissions = async f => {
      try {
        const { data } = await api.get(resources.roles.path, { params: { per_page: 100 } });
        const roles = data.data || [];
        const details = await Promise.all(
          roles.map(role =>
            api.get(`${resources.roles.path}/${role.id}`)
              .then(res => res.data.data)
              .catch(() => null)
          )
        );
        const map = new Map();
        details.forEach(d => d?.permissions?.forEach(p => map.set(p.id, p)));
        const all = [...map.values()].sort((a, b) => a.id - b.id);
        setOpts(o => ({ ...o, permissions: all, permLoaded: true, permError: '' }));

        if (isEdit) {
          const current = details.find(d => d?.id === row.id);
          if (current?.permissions) {
            setV(s => ({ ...s, [f.name]: current.permissions.map(p => p.id) }));
          }
        }
      } catch (e) {
        setOpts(o => ({ ...o, permLoaded: true, permError: errMsg(e) }));
      }
    };

    const loadedResources = new Set();
    flatten(fields).forEach(f => {
      if (f.optionsFrom) {
        if (!loadedResources.has(f.optionsFrom)) {
          loadedResources.add(f.optionsFrom);
          api.get(resources[f.optionsFrom].path, { params: { per_page: 100 } })
            .then(({ data }) => setOpts(o => ({ ...o, [f.optionsFrom]: data.data || [] })))
            .catch(() => {});
        }
      }
      if (f.stockFrom && f.stockFrom !== f.optionsFrom) {
        if (!loadedResources.has(f.stockFrom)) {
          loadedResources.add(f.stockFrom);
          loadStock(f.stockFrom);
        }
      }
      if (f.type === 'permissions') loadPermissions(f);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const parentTypes = flatten(fields)
    .filter(f => f.refBy)
    .map(f => v[f.dependsOn] || '')
    .join('|');

  useEffect(() => {
    flatten(fields).forEach(f => {
      if (!f.refBy) return;
      const type = v[f.dependsOn];
      const ref = type && f.refBy[type];
      if (!ref) return;
      const key = `ref:${type}`;
      api.get(resources[ref.resource].path, { params: { per_page: 100 } })
        .then(({ data }) => setOpts(o => ({ ...o, [key]: data.data || [] })))
        .catch(() => setOpts(o => ({ ...o, [key]: [] })));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parentTypes]);

  const fillLines = async (f, val) => {
    const { path, target, map, mapFields } = f.onSelect;
    const reqId = ++fillReq.current;
    setFilling(f.name);
    try {
      const { data } = await api.get(`${path}/${val}`);
      if (reqId !== fillReq.current) return;
      const doc = data.data || {};
      const lines = map(doc);
      const extraFields = typeof mapFields === 'function' ? mapFields(doc) : {};
      const targetField = fields.find(x => x.name === target);
      setV(s => ({ ...s, ...extraFields, [target]: lines.length ? lines : [emptyLine(targetField)] }));
    } catch (e) {
      if (reqId === fillReq.current) setErr(errMsg(e));
    } finally {
      if (reqId === fillReq.current) setFilling('');
    }
  };

  const setField = (name, val) => {
    setV(s => {
      const next = { ...s, [name]: val };
      flatten(fields).forEach(f => { if (f.dependsOn === name) next[f.name] = ''; });
      const field = fields.find(x => x.name === name);
      if (field?.refBy && val !== '') {
        const type = s[field.dependsOn];
        const ref = type && field.refBy[type];
        const selected = (opts[`ref:${type}`] || []).find(o => String(o.id) === String(val));
        if (ref?.autoFill && selected) {
          Object.assign(next, ref.autoFill(selected));
        }
      }
      return next;
    });
    const f = fields.find(x => x.name === name);
    if (f?.onSelect && val !== '') fillLines(f, val);
  };

  const setLineField = useCallback((lineName, sf, i, val) => {
    setV(s => ({
      ...s,
      [lineName]: s[lineName].map((line, idx) =>
        idx === i ? applyLineFieldChange(line, sf, val) : line
      ),
    }));
    if (!sf.onLineSelect || val === '') return;
    const key = `${lineName}.${i}`;
    setLineLoading(prev => ({ ...prev, [key]: true }));
    api.get(`${sf.onLineSelect.path}/${val}`)
      .then(({ data }) => {
        const filled = sf.onLineSelect.fill(data.data || {});
        setV(s => ({
          ...s,
          [lineName]: s[lineName].map((ln, idx) =>
            idx === i ? { ...ln, ...filled } : ln
          ),
        }));
      })
      .catch(() => {})
      .finally(() => setLineLoading(prev => { const n = { ...prev }; delete n[key]; return n; }));
  }, []);

  const addLine = f => setV(s => ({ ...s, [f.name]: [...s[f.name], emptyLine(f)] }));
  const delLine = (name, i) => setV(s => ({ ...s, [name]: s[name].filter((_, idx) => idx !== i) }));

  const submit = async e => {
    e.preventDefault();
    setErr('');
    const payload = Object.fromEntries(fields.map(f => [f.name, toPayload(f, v[f.name])]));

    const stockLines = fields.find(f =>
      f.type === 'lines' && f.fields.some(field => field.availableFor)
    );
    if (stockLines) {
      const quantityField = stockLines.fields.find(field => field.availableFor);
      const warehouseId = quantityField.stockWarehouseField
        ? payload[quantityField.stockWarehouseField]
        : null;
      const itemsUnchanged = isEdit &&
        (!quantityField.stockWarehouseField || String(warehouseId ?? '') === String(detailRow?.warehouse_id ?? '')) &&
        areOrderItemsUnchanged(detailRow?.items, payload[stockLines.name], quantityField.availableFor, quantityField.name);

      if (!itemsUnchanged) {
        if (quantityField.stockWarehouseField && !hasWarehouseFilter(warehouseId)) {
          setErr('Pilih gudang terlebih dahulu untuk memeriksa stok tersedia.');
          return;
        }
        if (!opts[`${quantityField.stockFrom}:loaded`]) {
          setErr('Sedang memuat stok tersedia. Coba simpan kembali sebentar lagi.');
          return;
        }
        if (opts[`${quantityField.stockFrom}:error`]) {
          setErr(`Stok tidak dapat dimuat: ${opts[`${quantityField.stockFrom}:error`]}`);
          return;
        }
        const effectiveStock = getEffectiveInventoryForOrder(
          opts[quantityField.stockFrom] || [],
          detailRow,
          warehouseId,
          quantityField.availableFor,
          quantityField.name,
        );
        const stockProblem = validateAvailableQuantities(
          payload[stockLines.name],
          effectiveStock,
          quantityField.availableFor,
          quantityField.name,
          warehouseId,
        );
        if (stockProblem) {
          setErr(stockProblem);
          return;
        }
      }
    }

    // Validate payment/refund amount against remaining bill.
    for (const f of fields) {
      if (f.maxFromRef && typeof f.remainingOf === 'function') {
        const refId = v[f.maxFromRef];
        const refOptions = opts[f.maxFromRef] || [];
        const selected = refOptions.find(o => String(o.id) === String(refId));
        if (selected) {
          const maxValue = f.remainingOf(selected);
          const amount = Number(payload[f.name]);
          if (!Number.isFinite(amount) || amount <= 0) {
            setErr(`${f.label} harus lebih dari 0.`);
            return;
          }
          if (amount > maxValue) {
            setErr(`${f.label} melebihi sisa tagihan. Maksimal Rp ${Number(maxValue).toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.`);
            return;
          }
        }
      }
    }

    const returnLines = fields.find(f =>
      f.type === 'lines' && f.fields.some(field => field.maxFrom)
    );
    if (returnLines) {
      const qtyField = returnLines.fields.find(field => field.maxFrom);
      const returnProblem = validateReturnLineQuantities(
        v[returnLines.name],
        qtyField.name,
        qtyField.maxFrom,
      );
      if (returnProblem) {
        setErr(returnProblem);
        return;
      }
    }

    const problem = r.validate?.(payload);
    if (problem) {
      setErr(problem);
      return;
    }

    setSaving(true);
    try {
      if (isEdit) await api.put(`${r.path}/${row.id}`, payload);
      else await api.post(r.path, payload);
      onSaved();
    } catch (ex) {
      setErr(errMsg(ex));
      setSaving(false);
    }
  };

  const toneColor = tone => (tone === 'ok' ? 'success' : tone === 'bad' ? 'error' : 'info');

  return (
    <Dialog open onClose={onClose} maxWidth="md" fullWidth>
      <form onSubmit={submit}>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>{isEdit ? 'Edit' : 'Tambah'} {r.title}</span>
          <IconButton size="small" onClick={onClose} aria-label="Tutup">
            <CloseOutlined />
          </IconButton>
        </DialogTitle>
        <Divider />

        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 2.5 }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
              gap: 2,
            }}
          >
            {fields.filter(f => f.type !== 'lines').map(f => {
              const lockedField = Boolean(isEdit && f.lockOnEdit);
              let warning = f.warning;
              let maxValue = f.max;
              if (f.maxFromRef && typeof f.remainingOf === 'function') {
                const refId = v[f.maxFromRef];
                const refOptions = opts[f.maxFromRef] || [];
                const selected = refOptions.find(o => String(o.id) === String(refId));
                if (selected) {
                  maxValue = f.remainingOf(selected);
                  const amount = Number(v[f.name]);
                  const maxFmt = `Rp ${Number(maxValue).toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
                  if (v[f.name] !== '' && Number.isFinite(amount)) {
                    if (amount <= 0) warning = { text: 'Nominal harus lebih dari 0.', error: true };
                    else if (amount > maxValue) warning = { text: `Nominal melebihi sisa tagihan (maks. ${maxFmt}).`, error: true };
                    else warning = { text: `Sisa tagihan: ${maxFmt}`, error: false };
                  } else {
                    warning = { text: `Sisa tagihan: ${maxFmt}`, error: false };
                  }
                }
              }
              return (
              <Box
                key={f.name}
                sx={f.type === 'permissions' || f.type === 'textarea' ? { gridColumn: '1 / -1' } : undefined}
              >
                {f.type === 'permissions' && (
                  <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                    {f.label}{f.required ? ' *' : ''}
                  </Typography>
                )}
                <FieldInput
                  f={{
                    ...f,
                    readOnly: !!f.readOnly || lockedField,
                    disabled: !!f.disabled || lockedField,
                    locked: lockedField,
                    warning,
                    max: maxValue,
                  }}
                  value={v[f.name]}
                  parentValue={f.dependsOn ? v[f.dependsOn] : undefined}
                  opts={opts}
                  loading={filling === f.name}
                  row={detailRow}
                  onChange={val => setField(f.name, val)}
                />
              </Box>
              );
            })}
          </Box>

          {fields.filter(f => f.type === 'lines').map(f => {
            const lockedLines = Boolean(isEdit && f.lockOnEdit);
            return (
            <Paper key={f.name} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
              <Stack spacing={1.5}>
                <Box>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography variant="subtitle1">{f.label}</Typography>
                    {loadingDetail && <CircularProgress size={14} />}
                  </Stack>
                  {lockedLines && (
                    <Typography variant="caption" color="text.secondary">
                      {f.lockOnEditHint || 'Produk sudah mengikat dan tidak dapat diganti saat edit; kuantiti dan harga tetap dapat disesuaikan.'}
                    </Typography>
                  )}
                  {f.helpText && (
                    <Typography variant="caption" color="text.secondary">
                      {f.helpText}
                    </Typography>
                  )}
                </Box>

                {v[f.name].map((ln, i) => {
                  const isOpeningBalance = f.rowLayout === 'opening-balance';
                  const isLoading = lineLoading[`${f.name}.${i}`];
                  return (
                    <Paper
                      key={i}
                      variant="outlined"
                      sx={{
                        p: 1.5,
                        borderRadius: 1.5,
                        bgcolor: theme => alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.04 : 0.02),
                      }}
                    >
                      {isOpeningBalance && (
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.25 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                            Akun {i + 1}
                          </Typography>
                          <Tooltip title={v[f.name].length <= f.minRows ? 'Saldo awal membutuhkan minimal dua akun' : 'Hapus akun'}>
                            <span>
                              <IconButton
                                size="small"
                                color="error"
                                disabled={v[f.name].length <= f.minRows}
                                onClick={() => delLine(f.name, i)}
                                aria-label={`Hapus akun ${i + 1}`}
                              >
                                <DeleteOutlined />
                              </IconButton>
                            </span>
                          </Tooltip>
                        </Stack>
                      )}

                      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} alignItems={{ sm: 'center' }}>
                        <Box
                          sx={{
                            flex: 1,
                            display: 'grid',
                            gridTemplateColumns: {
                              xs: '1fr',
                              sm: isOpeningBalance
                                ? 'minmax(200px, 2fr) 1fr 1fr'
                                : `repeat(${f.fields.filter(sf => !sf.hidden).length}, minmax(120px, 1fr))`,
                            },
                            gap: 1.25,
                            opacity: isLoading ? 0.6 : 1,
                          }}
                        >
                            {f.fields.filter(sf => !sf.hidden).map(sf => {
                              const warehouseId = sf.stockWarehouseField ? v[sf.stockWarehouseField] : null;
                              const waitingWarehouse = Boolean(sf.stockWarehouseField && !hasWarehouseFilter(warehouseId));
                              const effectiveStock = sf.stockFrom
                                ? getEffectiveInventoryForOrder(
                                  opts[sf.stockFrom] || [],
                                  detailRow,
                                  warehouseId,
                                  sf.availableFor || 'product_id',
                                  sf.name,
                                )
                                : [];
                              const itemsUnchanged = Boolean(
                                isEdit &&
                                sf.availableFor &&
                                (!sf.stockWarehouseField || String(warehouseId ?? '') === String(detailRow?.warehouse_id ?? '')) &&
                                areOrderItemsUnchanged(detailRow?.items, v[f.name], sf.availableFor, sf.name),
                              );
                              const available = sf.availableFor && !waitingWarehouse
                                ? getAvailableQuantity(
                                  v[f.name],
                                  effectiveStock,
                                  ln[sf.availableFor],
                                  i,
                                  sf.name,
                                  warehouseId,
                                )
                                : null;
                              const lockField = Boolean(lockedLines && (sf.lockOnEdit || sf.name === 'product_id'));
                              const maxFromLimit = sf.maxFrom && ln[sf.maxFrom] !== '' && ln[sf.maxFrom] !== undefined && ln[sf.maxFrom] !== null
                                ? Number(ln[sf.maxFrom])
                                : null;
                              const effectiveMax = maxFromLimit !== null && Number.isFinite(maxFromLimit)
                                ? maxFromLimit
                                : (itemsUnchanged ? undefined : (available ?? undefined));
                              return (
                                <Box key={sf.name}>
                                  <FieldInput
                                    f={{
                                      ...sf,
                                      readOnly: !!sf.readOnly || lockField,
                                      disabled: lockField,
                                      locked: lockField,
                                      max: effectiveMax,
                                    }}
                                    value={ln[sf.name]}
                                    warehouseId={warehouseId}
                                    opts={sf.stockFrom ? { ...opts, [sf.stockFrom]: effectiveStock } : opts}
                                    onChange={val => setLineField(f.name, sf, i, val)}
                                  />
                                  {sf.maxFrom && maxFromLimit !== null && Number.isFinite(maxFromLimit) && (
                                    <FormHelperText>
                                      Maksimal retur sesuai order: {maxFromLimit.toLocaleString('id-ID')}
                                    </FormHelperText>
                                  )}
                                  {sf.availableFor && waitingWarehouse && ln[sf.availableFor] && (
                                    <FormHelperText>
                                      Pilih gudang terlebih dahulu untuk melihat stok tersedia.
                                    </FormHelperText>
                                  )}
                                  {sf.availableFor && available !== null && (
                                    <FormHelperText>
                                      {sf.stockWarehouseField
                                        ? `Stok tersedia di gudang untuk baris ini: ${available.toLocaleString('id-ID')}`
                                        : `Stok tersedia untuk baris ini: ${available.toLocaleString('id-ID')}`}
                                    </FormHelperText>
                                  )}
                                </Box>
                              );
                            })}
                        </Box>

                        {!isOpeningBalance && !lockedLines && (
                          <Tooltip title={`Hapus baris ${i + 1}`}>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => delLine(f.name, i)}
                              aria-label={`Hapus baris ${i + 1}`}
                            >
                              <DeleteOutlined />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Stack>
                    </Paper>
                  );
                })}

                {f.footer && (() => {
                  const info = f.footer(v[f.name]);
                  return (
                    <Alert severity={toneColor(info.tone)} variant="outlined" sx={{ py: 0.25 }}>
                      {info.text}
                    </Alert>
                  );
                })()}

                {!lockedLines && (
                  <Box>
                    <Button
                      type="button"
                      variant="outlined"
                      size="small"
                      startIcon={<PlusOutlined />}
                      onClick={() => addLine(f)}
                    >
                      Tambah baris
                    </Button>
                  </Box>
                )}
              </Stack>
            </Paper>
            );
          })}

          {err && <Alert severity="error">{err}</Alert>}

          {r.orderSummary && (() => {
            const cfg = r.orderSummary;
            const selectedTax = findEffectiveTaxRate(
              opts[cfg.taxesFrom] || [],
              v[cfg.taxField],
              v[cfg.dateField],
              cfg.scope,
            );
            const totals = calculateOrderTotals(v[cfg.linesField] || [], selectedTax?.rate ?? 0);
            const rp = n => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;
            return (
              <Paper variant="outlined" sx={{ p: 1.75, borderRadius: 1.5, bgcolor: 'background.default' }}>
                <Stack spacing={0.5}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" color="text.secondary">Subtotal</Typography>
                    <Typography variant="body2">{rp(totals.subtotal)}</Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" color="text.secondary">
                      Pajak {selectedTax ? `(${selectedTax.name} • ${selectedTax.rate}%)` : '(0%)'}
                    </Typography>
                    <Typography variant="body2">{rp(totals.taxAmount)}</Typography>
                  </Stack>
                  <Divider sx={{ my: 0.5 }} />
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="subtitle1" fontWeight={700}>Estimasi Total</Typography>
                    <Typography variant="subtitle1" fontWeight={700} color="primary.main">
                      {rp(totals.totalAmount)}
                    </Typography>
                  </Stack>
                </Stack>
              </Paper>
            );
          })()}
        </DialogContent>

        <Divider />
        <DialogActions>
          <Button type="button" variant="outlined" color="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={saving}
            startIcon={saving ? <CircularProgress size={14} color="inherit" /> : null}
          >
            {saving ? 'Menyimpan...' : 'Simpan'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
