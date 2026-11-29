// Mock data + in-memory store used when the backend is unreachable.
// This lets the entire front-end run standalone (no backend required).

const cities = [
  'Bangalore', 'Chennai', 'Hyderabad', 'Mumbai', 'Pune', 'Delhi', 'Jaipur',
  'Kolkata', 'Bhubaneswar', 'Ahmedabad', 'Surat', 'Coimbatore', 'Vijayawada',
  'Kochi', 'Mysore', 'Goa', 'Nagpur', 'Indore', 'Lucknow', 'Bhopal',
];

const busTypes = ['AC Sleeper', 'AC Seater', 'Non-AC Sleeper', 'AC Semi-Sleeper'];

const operators = ['Orange Travels', 'GreenLine', 'BlueBird', 'SkyLine', 'Royal Cruiser'];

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

function makeSeatLayout(totalSeats) {
  const seats = [];
  let num = 1;
  for (let row = 1; num <= totalSeats; row++) {
    for (let pos = 1; pos <= 4 && num <= totalSeats; pos++) {
      seats.push({ number: String(num), row, position: pos, type: 'lower' });
      num++;
    }
  }
  return { seats, seatsPerRow: 4, totalRows: Math.ceil(totalSeats / 4) };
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
    const totalSeats = 24 + (s % 20);
    const bookedCount = s % (totalSeats - 4);
    const bookedSeats = [];
    for (let b = 1; b <= bookedCount; b++) bookedSeats.push(String(b));
    schedules.push({
      id: `SCH-${seed}-${i}`,
      bus_id: `BUS-${s % 50}`,
      bus_name: `${operators[s % operators.length]} ${busType}`,
      bus_type: busType,
      bus_number: `KA${10 + (s % 89)} AB ${1000 + (s % 8999)}`,
      operator_id: operators[s % operators.length],
      source,
      destination,
      travel_date: travelDate,
      departure_time: `${pad(depHour)}:${pad(depMin)}`,
      arrival_time: `${pad(arrHour)}:${pad(arrMin)}`,
      estimated_duration: `${Math.floor(durationMin / 60)}h ${durationMin % 60}m`,
      price: 499 + (s % 1500),
      total_seats: totalSeats,
      available_seats: totalSeats - bookedCount,
      amenities: ['WiFi', 'Charging Port', 'Blanket', 'Water Bottle', 'Reading Light'].slice(0, 2 + (s % 4)),
      seatLayout: makeSeatLayout(totalSeats),
      bookedSeats,
    });
  }
  return schedules;
}

const store = {
  users: [
    { id: 1, full_name: 'John Doe', email: 'john@example.com', phone: '+91 98765 43210', created_at: '2024-01-01' },
    { id: 2, full_name: 'Jane Smith', email: 'jane@example.com', phone: '+91 91234 56780', created_at: '2024-02-01' },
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
    const list = generateSchedules(source || 'Bangalore', destination || 'Chennai', travelDate || todayISO());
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
    { id: 1, source: 'Bangalore', destination: 'Chennai', distance_km: 350, estimated_duration: '6h 30m', schedule_count: 12 },
    { id: 2, source: 'Mumbai', destination: 'Pune', distance_km: 150, estimated_duration: '3h 15m', schedule_count: 18 },
    { id: 3, source: 'Delhi', destination: 'Jaipur', distance_km: 280, estimated_duration: '5h 00m', schedule_count: 9 },
    { id: 4, source: 'Hyderabad', destination: 'Vijayawada', distance_km: 275, estimated_duration: '5h 30m', schedule_count: 8 },
    { id: 5, source: 'Kolkata', destination: 'Bhubaneswar', distance_km: 440, estimated_duration: '8h 00m', schedule_count: 7 },
    { id: 6, source: 'Chennai', destination: 'Bangalore', distance_km: 350, estimated_duration: '6h 30m', schedule_count: 11 },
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