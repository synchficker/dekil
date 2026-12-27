// Validator JSON Schema sederhana (subset), murni — berjalan di Node dan di browser.
const tipe = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : Number.isInteger(v) ? 'integer' : typeof v);
const cocok = (v, t) => (Array.isArray(t) ? t : [t]).some((x) => x === tipe(v) || (x === 'number' && typeof v === 'number') || (x === 'integer' && tipe(v) === 'integer'));

export function cek(v, s, path = '$', out = []) {
  if (s.enum && !s.enum.includes(v)) out.push(`${path}: harus salah satu dari ${s.enum.join(', ')}`);
  if (s.type && !cocok(v, s.type)) { out.push(`${path}: tipe harus ${[].concat(s.type).join('/')}`); return out; }
  if (typeof v === 'string') {
    if (s.minLength != null && v.length < s.minLength) out.push(`${path}: minimal ${s.minLength} karakter`);
    if (s.maxLength != null && v.length > s.maxLength) out.push(`${path}: maksimal ${s.maxLength} karakter`);
    if (s.pattern && !new RegExp(s.pattern).test(v)) out.push(`${path}: format tidak sesuai`);
  }
  if (typeof v === 'number' && s.minimum != null && v < s.minimum) out.push(`${path}: minimal ${s.minimum}`);
  if (Array.isArray(v)) {
    if (s.maxItems != null && v.length > s.maxItems) out.push(`${path}: maksimal ${s.maxItems} item`);
    if (s.items) v.forEach((x, i) => cek(x, s.items, `${path}[${i}]`, out));
  } else if (v && typeof v === 'object') {
    (s.required || []).forEach((k) => { if (!(k in v)) out.push(`${path}.${k}: wajib diisi`); });
    for (const k of Object.keys(v)) {
      if (k.startsWith('_')) continue;
      if (s.properties && s.properties[k]) cek(v[k], s.properties[k], `${path}.${k}`, out);
      else if (s.additionalProperties === false && s.properties) out.push(`${path}.${k}: kolom tidak dikenal`);
    }
  }
  return out;
}

