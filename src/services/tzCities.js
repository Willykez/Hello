// Tanzanian towns with coordinates, used for route distance, duration and fares.
// Road distance is estimated from straight-line distance; longer routes wind more, so the factor grows with distance.
const RAW = [
  // name, region, lat, lng, hub?
  ['Dar es Salaam', 'Dar es Salaam', -6.79, 39.21, 1], ['Dodoma', 'Dodoma', -6.17, 35.74, 1], ['Arusha', 'Arusha', -3.37, 36.69, 1],
  ['Mwanza', 'Mwanza', -2.52, 32.90, 1], ['Mbeya', 'Mbeya', -8.91, 33.46, 1], ['Morogoro', 'Morogoro', -6.82, 37.66, 1],
  ['Tanga', 'Tanga', -5.07, 39.10, 1], ['Moshi', 'Kilimanjaro', -3.35, 37.34, 1], ['Iringa', 'Iringa', -7.77, 35.70, 1],
  ['Songea', 'Ruvuma', -10.68, 35.65, 1], ['Kigoma', 'Kigoma', -4.88, 29.63, 1], ['Tabora', 'Tabora', -5.02, 32.80, 1],
  ['Singida', 'Singida', -4.82, 34.74], ['Musoma', 'Mara', -1.50, 33.80], ['Bukoba', 'Kagera', -1.33, 31.81],
  ['Mtwara', 'Mtwara', -10.27, 40.18], ['Lindi', 'Lindi', -9.99, 39.71], ['Shinyanga', 'Shinyanga', -3.66, 33.42],
  ['Kahama', 'Shinyanga', -3.84, 32.60], ['Njombe', 'Njombe', -9.34, 34.77], ['Sumbawanga', 'Rukwa', -7.97, 31.62],
  ['Babati', 'Manyara', -4.21, 35.75], ['Same', 'Kilimanjaro', -4.07, 37.73], ['Korogwe', 'Tanga', -5.15, 38.45],
  ['Chalinze', 'Pwani', -6.64, 38.35], ['Kibaha', 'Pwani', -6.77, 38.92], ['Bagamoyo', 'Pwani', -6.44, 38.90],
  ['Mikumi', 'Morogoro', -7.40, 37.00], ['Kilosa', 'Morogoro', -6.84, 36.99], ['Ifakara', 'Morogoro', -8.13, 36.68],
  ['Makambako', 'Njombe', -8.85, 34.82], ['Mafinga', 'Iringa', -8.35, 35.29], ['Tunduma', 'Songwe', -9.30, 32.77],
  ['Kyela', 'Mbeya', -9.58, 33.85], ['Mpanda', 'Katavi', -6.35, 31.07], ['Kasulu', 'Kigoma', -4.58, 30.10],
  ['Kibondo', 'Kigoma', -3.59, 30.71], ['Geita', 'Geita', -2.87, 32.23], ['Bunda', 'Mara', -2.05, 33.88],
  ['Tarime', 'Mara', -1.35, 34.37], ['Sengerema', 'Mwanza', -2.65, 32.64], ['Biharamulo', 'Kagera', -2.63, 31.31],
  ['Ngara', 'Kagera', -2.50, 30.66], ['Karatu', 'Arusha', -3.33, 35.67], ['Mto wa Mbu', 'Arusha', -3.35, 35.85],
  ['Namanga', 'Arusha', -2.55, 36.79], ['Manyoni', 'Singida', -5.75, 34.83], ['Nzega', 'Tabora', -4.21, 33.18],
  ['Igunga', 'Tabora', -4.28, 33.88], ['Lushoto', 'Tanga', -4.78, 38.29], ['Handeni', 'Tanga', -5.43, 38.02],
  ['Pangani', 'Tanga', -5.43, 38.97], ['Kilwa Masoko', 'Lindi', -8.91, 39.51], ['Nachingwea', 'Lindi', -10.37, 38.76],
  ['Masasi', 'Mtwara', -10.72, 38.80], ['Newala', 'Mtwara', -10.94, 39.29], ['Tunduru', 'Ruvuma', -11.11, 37.35],
  ['Mbinga', 'Ruvuma', -10.94, 35.01],
];

const CITIES = RAW.map(([name, region, lat, lng, hub]) => ({ name, region, lat, lng, hub: !!hub }))
  .sort((a, b) => a.name.localeCompare(b.name));
const BY_NAME = Object.fromEntries(CITIES.map((c) => [c.name.toLowerCase(), c]));
const CITY_NAMES = CITIES.map((c) => c.name);
const HUBS = CITIES.filter((c) => c.hub);

const find = (n) => BY_NAME[String(n || '').toLowerCase()];

function haversine(a, b) {
  const R = 6371, rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

function distanceKm(from, to) {
  const a = find(from), b = find(to);
  if (!a || !b) return 300;
  const straight = haversine(a, b);
  const factor = 1.1 + Math.min(0.25, straight / 2000);
  return Math.max(10, Math.round((straight * factor) / 5) * 5);
}

// Tapered per-km rates: short hops cost more per km, long journeys less.
const BANDS = [[100, 100], [300, 65], [Infinity, 48]]; // [up to km, TSh per km]
const MULT = { Standard: 0.8, 'Semi-Luxury': 0.9, Luxury: 1, Executive: 1.35 };

function fareFor(km, busType = 'Luxury') {
  let left = km, prev = 0, total = 2000;
  for (const [cap, rate] of BANDS) {
    const span = Math.min(left, cap - prev);
    if (span <= 0) break;
    total += span * rate; left -= span; prev = cap;
  }
  return Math.max(3000, Math.round((total * (MULT[busType] || 1)) / 500) * 500);
}

function durationMin(km) { return Math.round((km / 68) * 60 + Math.floor(km / 250) * 20 + 10); }
function fmtDuration(min) { return `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}m`; }

function routeInfo(from, to) {
  const km = distanceKm(from, to);
  const mins = durationMin(km);
  return { km, mins, duration: fmtDuration(mins), minFare: fareFor(km, 'Standard'), maxFare: fareFor(km, 'Executive'), perKm: Math.round(fareFor(km, 'Luxury') / km) };
}

module.exports = { CITIES, CITY_NAMES, HUBS, find, distanceKm, fareFor, durationMin, fmtDuration, routeInfo };
