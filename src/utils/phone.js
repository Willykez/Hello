// Tanzanian phone helpers: accepts 07XXXXXXXX, 7XXXXXXXX, 255XXXXXXXXX, +255 XXX XXX XXX
export function normalizeTzPhone(input) {
  let d = String(input || '').replace(/\D/g, '');
  if (!d) return null;
  if (d.startsWith('00')) d = d.slice(2);
  if (d.length === 10 && d.startsWith('0')) d = d.slice(1);
  if (d.length === 9 && /^[67]/.test(d)) d = `255${d}`;
  return d.length === 12 && d.startsWith('255') && /^[67]/.test(d[3]) ? `+${d}` : null;
}

export function formatTzPhone(input) {
  const p = normalizeTzPhone(input);
  return p ? `+255 ${p.slice(4, 7)} ${p.slice(7, 10)} ${p.slice(10)}` : String(input || '');
}

const NETWORKS = {
  mpesa: { name: 'M-Pesa', prefixes: ['73', '74', '75', '76'], ussd: '*150*00#', color: '#e11d48' },
  tigopesa: { name: 'Tigo Pesa', prefixes: ['65', '67', '71', '77'], ussd: '*150*01#', color: '#2563eb' },
  airtel: { name: 'Airtel Money', prefixes: ['68', '69', '78', '79'], ussd: '*150*60#', color: '#dc2626' },
  halopesa: { name: 'HaloPesa', prefixes: ['61', '62'], ussd: '*150*88#', color: '#ea580c' },
};
export const NETWORK_LIST = Object.entries(NETWORKS).map(([id, n]) => ({ id, ...n }));

export function detectNetwork(input) {
  const p = normalizeTzPhone(input);
  if (!p) return null;
  const pre = p.slice(4, 6);
  const hit = NETWORK_LIST.find((n) => n.prefixes.includes(pre));
  return hit ? hit.id : null;
}
