// Fungsi murni (tanpa node:fs) yang dipakai bersama oleh build, penjaga CI, dan Panel Admin di browser.
export const slugify = (t) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, ' ').trim().split(' ').slice(0, 9).join('-');
export const JENIS_K = { berita: 'b', video: 'v', foto: 'f', opini: 'b', kolom: 'b', gagasan: 'b' };
