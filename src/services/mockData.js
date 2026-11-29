// Mock data + in-memory store used when the backend is unreachable.
// Tanzania-focused demo data. Remove later when a real backend is connected.

const { CITY_NAMES, routeInfo, fareFor, fmtDuration } = require('./tzCities');
const cities = CITY_NAMES;

// seatsTotal follows common Tanzanian coach configurations.
// Luxury / Semi-Luxury / Standard = 2x2 with a 5-seat back row, Executive = 2x1.
const busTypes = ['Luxury', 'Semi-Luxury', 'Standard', 'Executive'];
const SEAT_TOTALS = { Luxury: 49, 'Semi-Luxury': 57, Standard: 65, Executive: 34 };

const operators = ['Simba Express', 'Twiga Coach', 'Kilimanjaro Line', 'Serengeti Coach', 'Pwani Express'];

function pad(n) {
  return String(n).padStart(2, '0');
}

function todayISO() {
  return new Date().toISOString().split('T')[0];
}

function addDays(iso, days) {
  const d = new Date(iso);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

// Deterministic pseudo-random based on a string seed so results are stable.
function seeded(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) & 0xffffffff;
  }
  return Math.abs(h);
}

// Tanzanian coach layout: driver on the right front, passenger door on the left.
// 2x2 coaches: seats 1-2 | aisle | 3-4, and a 5-seat back row.
// Executive coaches: 2x1 with a 4-seat back row.
function makeSeatLayout(totalSeats, busType) {
  const perRow = busType === 'Executive' ? 3 : 4;
  const backRow = perRow + 1;
  const seats = [];
  const fullRows = Math.floor((totalSeats - backRow) / perRow);
  let num = 1;
  for (let row = 1; row <= fullRows; row++) {
    for (let pos = 1; pos <= perRow; pos++) {
      seats.push({ number: String(num), row, position: pos, type: 'standard', window: pos === 1 || pos === perRow });
      num++;
    }
  }
  for (let pos = 1; num <= totalSeats; pos++) {
    seats.push({ number: String(num), row: fullRows + 1, position: pos, type: 'back', window: pos === 1 || pos === backRow });
    num++;
  }
  return { seats, seatsPerRow: perRow, totalRows: fullRows + 1, layout: perRow === 3 ? '2x1' : '2x2' };
}

const KNOWN_STOPS = {
  'Dar es Salaam': ['Ubungo Bus Terminal', 'Mbezi Luis', 'Kimara Stop Over', 'Mwenge'],
  Dodoma: ['Dodoma Bus Terminal', 'Nanenane Stand', 'Kikuyu'],
  Arusha: ['Arusha Bus Terminal', 'Kijenge', 'Njiro'],
  Mwanza: ['Buzuruga Bus Terminal', 'Nyegezi', 'Igoma'],
  Mbeya: ['Mbeya Bus Terminal', 'Nane Nane', 'Uyole'],
  Morogoro: ['Msamvu Bus Terminal', 'Morogoro Town Stand'],
  Moshi: ['Moshi Bus Stand', 'Himo Junction'],
  Songea: ['Songea Bus Terminal', 'Songea Town Stand'],
};
function stopsFor(city) { return KNOWN_STOPS[city] || [`${city} Main Bus Stand`, `${city} Town Centre`]; }
function shiftTime(hhmm, deltaMin) {
  const [h, m] = hhmm.split(':').map(Number);
  const t = (((h * 60 + m + deltaMin) % 1440) + 1440) % 1440;
  return `${pad(Math.floor(t / 60))}:${pad(t % 60)}`;
}

function generateSchedules(source, destination, travelDate) {
  const seed = seeded(`${source}-${destination}-${travelDate}`);
  const info = routeInfo(source, destination);
  const count = 8 + (seed % 7); // 12-16 buses so pagination is testable in demo mode
  const schedules = [];
  for (let i = 0; i < count; i++) {
    const s = seeded(`${source}${destination}${travelDate}${i}`);
    const busType = busTypes[s % busTypes.length];
    const depHour = (s % 24);
    const depMin = (s % 4) * 15;
    const durationMin = Math.max(25, info.mins + (s % 5) * 10 - 10);
    const arrTotal = depHour * 60 + depMin + durationMin;
    const arrHour = Math.floor(arrTotal / 60) % 24;
    const arrMin = arrTotal % 60;
    const totalSeats = SEAT_TOTALS[busType];
    const bookedCount = Math.min(totalSeats - 4, s % Math.floor(totalSeats * 0.7));
    const bookedSeats = [];
    for (let b = 0; bookedSeats.length < bookedCount; b++) { const n = String(1 + ((s * (b + 3) + b * 7) % totalSeats)); if (!bookedSeats.includes(n)) bookedSeats.push(n); }
    schedules.push({
      id: `SCH-${seed}-${i}`,
      bus_id: `BUS-${s % 50}`,
      bus_name: `${operators[s % operators.length]} ${busType}`,
      bus_type: busType,
      bus_number: `T${100 + (s % 899)} ${['DKB','DHE','DGL','DFS'][s % 4]}`,
      operator_id: operators[s % operators.length],
      source,
      destination,
      travel_date: travelDate,
      departure_time: `${pad(depHour)}:${pad(depMin)}`,
      arrival_time: `${pad(arrHour)}:${pad(arrMin)}`,
      estimated_duration: fmtDuration(durationMin),
      distance_km: info.km,
      price: fareFor(info.km, busType) + (s % 3) * 500,
      total_seats: totalSeats,
      available_seats: totalSeats - bookedCount,
      amenities: ['AC', 'USB Charging', 'Toilet', 'Water', 'Reclining Seats', 'WiFi'].slice(0, 2 + (s % 5)),
      pickupPoints: stopsFor(source).map((name, k) => ({ id: `p${k}`, name, time: shiftTime(`${pad(depHour)}:${pad(depMin)}`, k === 0 ? 0 : -15 * k) })),
      dropoffPoints: stopsFor(destination).map((name, k) => ({ id: `d${k}`, name, time: shiftTime(`${pad(arrHour)}:${pad(arrMin)}`, k * 15) })),
      gate: `G${1 + (s % 6)}`,
      seatLayout: makeSeatLayout(totalSeats, busType),
      bookedSeats,
    });
  }
  return schedules;
}

const store = {
  users: [
    { id: 1, full_name: 'John Doe', email: 'john@example.com', phone: '+255 712 345 678', created_at: '2024-01-01' },
    { id: 2, full_name: 'Jane Smith', email: 'jane@example.com', phone: '+255 754 123 456', created_at: '2024-02-01' },
  ],
  bookings: [],
  reviews: [],
  scheduleCache: {},
  nextBookingId: 1,
  nextReviewId: 1,
};

function getSchedule(id, source, destination, travelDate) {
  // Search every cached result set for an exact ID. Do not associate a cache
  // generated for an unknown ID with that ID, and never return the first bus
  // as a fallback: that can expose the wrong trip/seats for a stale URL.
  const cachedLists = Object.values(store.scheduleCache);
  for (const list of cachedLists) {
    if (!Array.isArray(list)) continue;
    const match = list.find(schedule => schedule?.id === id);
    if (match) return match;
  }

  // If the caller supplied search context, regenerate that route/date and only
  // return an exact match. An unknown ID remains null.
  if (source || destination || travelDate) {
    const list = generateSchedules(source || 'Dar es Salaam', destination || 'Arusha', travelDate || todayISO());
    const match = list.find(schedule => schedule.id === id);
    if (match) {
      list.forEach(schedule => { store.scheduleCache[schedule.id] = list; });
      return match;
    }
  }
  return null;
}

function popularRoutes() {
  const pairs = [['Dar es Salaam', 'Arusha', 14], ['Dar es Salaam', 'Mwanza', 9], ['Dar es Salaam', 'Dodoma', 18], ['Dar es Salaam', 'Mbeya', 8], ['Arusha', 'Moshi', 20], ['Mwanza', 'Bukoba', 5]];
  return pairs.map(([source, destination, schedule_count], i) => {
    const r = routeInfo(source, destination);
    return { id: i + 1, source, destination, distance_km: r.km, estimated_duration: r.duration, schedule_count, from_fare: r.minFare };
  });
}

module.exports = {
  cities,
  busTypes,
  operators,
  store,
  todayISO,
  addDays,
  generateSchedules,
  getSchedule,
  popularRoutes,
  makeSeatLayout,
};