// Mock data + in-memory store used when the backend is unreachable.
// Tanzania-focused demo data. Remove later when a real backend is connected.

const cities = [
  'Dar es Salaam', 'Dodoma', 'Arusha', 'Mwanza', 'Mbeya', 'Morogoro', 'Tanga',
  'Moshi', 'Iringa', 'Songea', 'Kigoma', 'Tabora', 'Singida', 'Musoma',
  'Bukoba', 'Mtwara', 'Lindi', 'Shinyanga', 'Kahama', 'Njombe', 'Sumbawanga', 'Babati',
];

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

function generateSchedules(source, destination, travelDate) {
  const seed = seeded(`${source}-${destination}-${travelDate}`);
  const count = 12 + (seed % 5); // 12-16 buses so pagination is testable in demo mode
  const schedules = [];
  for (let i = 0; i < count; i++) {
    const s = seeded(`${source}${destination}${travelDate}${i}`);
    const busType = busTypes[s % busTypes.length];
    const depHour = (s % 24);
    const depMin = (s % 4) * 15;
    const durationMin = 180 + (s % 300);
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
      estimated_duration: `${Math.floor(durationMin / 60)}h ${durationMin % 60}m`,
      price: 12000 + (s % 38) * 1000,
      total_seats: totalSeats,
      available_seats: totalSeats - bookedCount,
      amenities: ['AC', 'USB Charging', 'Toilet', 'Water', 'Reclining Seats', 'WiFi'].slice(0, 2 + (s % 5)),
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
  return [
    { id: 1, source: 'Dar es Salaam', destination: 'Arusha', distance_km: 630, estimated_duration: '9h 00m', schedule_count: 14 },
    { id: 2, source: 'Dar es Salaam', destination: 'Mwanza', distance_km: 1150, estimated_duration: '16h 00m', schedule_count: 9 },
    { id: 3, source: 'Dar es Salaam', destination: 'Dodoma', distance_km: 450, estimated_duration: '6h 30m', schedule_count: 18 },
    { id: 4, source: 'Dar es Salaam', destination: 'Mbeya', distance_km: 830, estimated_duration: '12h 00m', schedule_count: 8 },
    { id: 5, source: 'Arusha', destination: 'Moshi', distance_km: 80, estimated_duration: '1h 30m', schedule_count: 20 },
    { id: 6, source: 'Mwanza', destination: 'Bukoba', distance_km: 350, estimated_duration: '9h 00m', schedule_count: 5 },
  ];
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