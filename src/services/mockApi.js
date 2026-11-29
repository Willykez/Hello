// Frontend-only demo API. All mutations persist to localStorage so the demo
// remains usable after reloads without a backend or network connection.
import { store, busTypes, todayISO, generateSchedules, getSchedule, popularRoutes } from './mockData';

const STORAGE_KEY = 'busbooking_demo_store_v1';
const passwordResetTokens = new Map();

function hydrate() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    const data = JSON.parse(saved);
    if (Array.isArray(data.users)) store.users = data.users;
    if (Array.isArray(data.bookings)) store.bookings = data.bookings;
    if (Array.isArray(data.reviews)) store.reviews = data.reviews;
    if (Array.isArray(data.scheduleLists)) {
      store.scheduleCache = {};
      data.scheduleLists.forEach(list => {
        if (Array.isArray(list)) list.forEach(schedule => { store.scheduleCache[schedule.id] = list; });
      });
    }
    store.nextBookingId = Number(data.nextBookingId) || Math.max(0, ...store.bookings.map(b => Number(b.id) || 0)) + 1;
    store.nextReviewId = Number(data.nextReviewId) || Math.max(0, ...store.reviews.map(r => Number(r.id) || 0)) + 1;
  } catch { /* malformed demo cache: keep seed data */ }
}
function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      users: store.users, bookings: store.bookings, reviews: store.reviews,
      nextBookingId: store.nextBookingId, nextReviewId: store.nextReviewId,
      scheduleLists: Object.values(store.scheduleCache).filter((list, index, all) =>
        list?.length && all.findIndex(candidate => candidate?.[0]?.id === list[0].id) === index
      ),
    }));
  } catch { /* local storage may be unavailable or full; session still works */ }
}
hydrate();

function ok(data = {}) { return { data: { success: true, ...data } }; }
function fail(message, status = 400) { const e = new Error(message); e.response = { status, data: { success: false, message } }; throw e; }
function makeToken() { return `demo-token-${Math.random().toString(36).slice(2)}-${Date.now()}`; }
function publicUser(u) { if (!u) return null; const { password, ...rest } = u; return rest; }
function paginate(items, page = 1, limit = 10) { const total = items.length; const pages = Math.ceil(total / limit) || 0; const start = (page - 1) * limit; return { items: items.slice(start, start + limit), pagination: { page, limit, total, pages } }; }
function cacheSchedules(list) {
  if (!Array.isArray(list) || list.length === 0) return;
  list.forEach(s => { store.scheduleCache[s.id] = list; });
  const uniqueLists = Object.values(store.scheduleCache).filter((cached, index, all) =>
    cached?.length && all.findIndex(candidate => candidate?.[0]?.id === cached[0].id) === index
  );
  while (uniqueLists.length > 8) {
    const oldest = uniqueLists.shift();
    oldest.forEach(schedule => { delete store.scheduleCache[schedule.id]; });
  }
  persist();
}
function effectiveBookingStatus(booking) {
  if (booking.booking_status === 'cancelled') return 'cancelled';
  if (booking.booking_status === 'confirmed' && booking.travel_date && booking.travel_date < todayISO()) return 'completed';
  return booking.booking_status;
}
function withEffectiveStatus(booking) { return { ...booking, booking_status: effectiveBookingStatus(booking) }; }
function bookingList(q) {
  let list = store.bookings.map(withEffectiveStatus);
  if (q.status && q.status !== 'all') list = list.filter(b => b.booking_status === q.status);
  if (q.search) { const term = String(q.search).toLowerCase(); list = list.filter(b => `${b.booking_reference} ${b.source} ${b.destination} ${b.bus_name}`.toLowerCase().includes(term)); }
  return list;
}

// method + URL + request body (the body is intentionally handled here; the old mock ignored it).
export async function mockRequest(method, path, body = {}) {
  method = String(method || 'get').toLowerCase();
  const [rawPath, queryString = ''] = path.split('?');
  const q = { ...Object.fromEntries(new URLSearchParams(queryString)), ...(body && typeof body === 'object' ? body : {}) };
  const seg = rawPath.split('/').filter(Boolean);
  await new Promise(resolve => setTimeout(resolve, 100));

  if (seg[0] === 'health') return ok({ status: 'ok', mock: true });

  if (seg[0] === 'auth') {
    if (seg[1] === 'login') {
      const email = String(q.email || '').trim().toLowerCase();
      let user = store.users.find(u => u.email.toLowerCase() === email);
      // Convenient demo credentials: any password accepted for seeded demo users.
      if (!user && email === 'john@example.com') user = store.users[0];
      if (!user) fail('Account not found. Try john@example.com for the demo or create an account.', 401);
      if (user.password && user.password !== q.password) fail('Incorrect password', 401);
      return ok({ token: makeToken(), user: publicUser(user) });
    }
    if (seg[1] === 'register') {
      const email = String(q.email || '').trim().toLowerCase();
      if (!email) fail('Email is required');
      if (store.users.some(u => u.email.toLowerCase() === email)) fail('Email already registered');
      const user = { id: Math.max(0, ...store.users.map(u => Number(u.id) || 0)) + 1, full_name: q.full_name || q.fullName || 'New User', email, phone: q.phone || '', created_at: todayISO(), password: q.password || '' };
      store.users.push(user); persist(); return ok({ token: makeToken(), user: publicUser(user) });
    }
    if (seg[1] === 'me') {
      const current = store.users.find(u => u.id === Number(localStorage.getItem('demoUserId'))) || store.users[0];
      return ok({ user: publicUser(current) });
    }
    if (seg[1] === 'profile' && method === 'put') {
      const user = store.users.find(u => u.id === Number(localStorage.getItem('demoUserId'))) || store.users[0];
      if (user) Object.assign(user, q, { id: user.id, email: user.email }); persist(); return ok({ user: publicUser(user) });
    }
    if (seg[1] === 'forgot-password' && method === 'post') {
      const email = String(q.email || '').trim().toLowerCase();
      const user = store.users.find(u => u.email.toLowerCase() === email);
      // Never reveal whether an account exists. Demo reset tokens are kept in-memory.
      const resetToken = user ? makeToken() : null;
      if (user && resetToken) passwordResetTokens.set(email, resetToken);
      return ok({ message: 'If an account exists for that email, a reset step is available in this demo.', resetToken });
    }
    if (seg[1] === 'password' && method === 'put') {
      const email = String(q.email || '').trim().toLowerCase();
      if (q.reset_token) {
        const user = store.users.find(u => u.email.toLowerCase() === email);
        if (!user || passwordResetTokens.get(email) !== q.reset_token) fail('Password reset session expired. Start again.', 400);
        user.password = String(q.new_password || '');
        passwordResetTokens.delete(email);
        persist();
        return ok({ message: 'Password updated (demo only)' });
      }
      const user = store.users.find(u => u.id === Number(localStorage.getItem('demoUserId')));
      if (!user) fail('Sign in to change your password', 401);
      if (user.password && user.password !== q.current_password) fail('Current password is incorrect', 400);
      user.password = String(q.new_password || '');
      persist();
      return ok({ message: 'Password updated (demo only)' });
    }
  }

  if (seg[0] === 'buses') {
    if (seg[1] === 'types') return ok({ types: busTypes });
    const list = generateSchedules(q.source || 'Dar es Salaam', q.destination || 'Arusha', q.travel_date || todayISO()); cacheSchedules(list);
    return ok({ buses: list.map(b => ({ id: b.bus_id, bus_name: b.bus_name, bus_type: b.bus_type, bus_number: b.bus_number })) });
  }
  if (seg[0] === 'routes') return ok({ routes: popularRoutes() });

  if (seg[0] === 'schedules') {
    if (seg[1] === 'search') {
      const source = q.source || 'Dar es Salaam'; const destination = q.destination || 'Arusha'; const date = q.travel_date || todayISO();
      let list = generateSchedules(source, destination, date); cacheSchedules(list);
      if (q.bus_type) { const types = String(q.bus_type).split(','); list = list.filter(s => types.includes(s.bus_type)); }
      if (q.min_price !== undefined && q.min_price !== '') list = list.filter(s => s.price >= Number(q.min_price));
      if (q.max_price !== undefined && q.max_price !== '') list = list.filter(s => s.price <= Number(q.max_price));
      if (q.departure_time) { const filter = String(q.departure_time).toLowerCase(); list = list.filter(s => filter === 'morning' ? Number(s.departure_time.slice(0,2)) < 12 : filter === 'afternoon' ? Number(s.departure_time.slice(0,2)) >= 12 && Number(s.departure_time.slice(0,2)) < 17 : filter === 'evening' ? Number(s.departure_time.slice(0,2)) >= 17 : true); }
      const sort = q.sort || q.sortBy || 'departure_time';
      list = [...list].sort((a,b) => sort === 'price_low' ? a.price-b.price : sort === 'price_high' ? b.price-a.price : sort === 'arrival_time' ? a.arrival_time.localeCompare(b.arrival_time) : a.departure_time.localeCompare(b.departure_time));
      const { items, pagination } = paginate(list, Number(q.page) || 1, Number(q.limit) || 20); return ok({ schedules: items, pagination });
    }
    if (seg[2] === 'seats') { const schedule = getSchedule(seg[1], q.source, q.destination, q.travel_date); return ok({ schedule }); }
  }

  if (seg[0] === 'bookings') {
    if (seg[1] && seg[2] === 'ticket') {
      const booking = store.bookings.find(b => String(b.id) === seg[1]); if (!booking) return ok({ ticket: null });
      return ok({ ticket: { passengerName: booking.passenger_details?.[0]?.name || 'Passenger', passengerEmail: booking.contact_email, passengerPhone: booking.contact_phone, busName: booking.bus_name, busType: booking.bus_type, busNumber: booking.bus_number, source: booking.source, destination: booking.destination, travelDate: booking.travel_date, departureTime: booking.departure_time, arrivalTime: booking.arrival_time, duration: booking.estimated_duration, seats: booking.seat_numbers, totalAmount: booking.total_amount, payment_status: 'completed', qrCode: 'DEMO-' + booking.booking_reference } });
    }
    if (seg[1] && seg[2] === 'cancel') { const b = store.bookings.find(x => String(x.id) === seg[1]); if (!b) fail('Booking not found', 404); if (effectiveBookingStatus(b) === 'completed') fail('Past trips cannot be cancelled', 400); if (b.booking_status === 'cancelled') fail('Booking is already cancelled', 400); b.booking_status = 'cancelled'; b.cancelled_at = new Date().toISOString(); persist(); return ok({ booking: withEffectiveStatus(b), message: 'Booking cancelled in demo mode' }); }
    if (seg[1] && method === 'get') { const b = store.bookings.find(x => String(x.id) === seg[1]); if (!b) fail('Booking not found', 404); return ok({ booking: withEffectiveStatus(b) }); }
    if (method === 'post' && !seg[1]) {
      const schedule = getSchedule(q.schedule_id); if (!schedule) fail('Selected trip could not be found');
      const seats = Array.isArray(q.seat_numbers) ? q.seat_numbers.map(String) : [];
      if (!seats.length) fail('Select at least one seat');
      if (new Set(seats).size !== seats.length) fail('Duplicate seats are not allowed');
      const validSeats = new Set((schedule.seatLayout?.seats || []).map(seat => String(seat.number)));
      if (seats.some(seat => !validSeats.has(seat))) fail('One or more selected seats are invalid');
      const alreadyBooked = store.bookings.filter(b => b.booking_status !== 'cancelled' && b.schedule_id === q.schedule_id).flatMap(b => b.seat_numbers || []);
      if (seats.some(s => schedule.bookedSeats.includes(String(s)) || alreadyBooked.includes(String(s)))) fail('One or more selected seats are no longer available');
      const booking = { id: store.nextBookingId++, booking_reference: 'ST' + Date.now().toString().slice(-8), booking_status: 'confirmed', created_at: new Date().toISOString(), schedule_id: q.schedule_id, bus_name: schedule.bus_name, bus_type: schedule.bus_type, bus_number: schedule.bus_number, operator_id: schedule.operator_id, source: schedule.source, destination: schedule.destination, travel_date: schedule.travel_date, departure_time: schedule.departure_time, arrival_time: schedule.arrival_time, estimated_duration: schedule.estimated_duration, price: schedule.price, seat_numbers: seats.map(String), passenger_details: q.passenger_details || [], contact_email: q.contact_email || '', contact_phone: q.contact_phone || '', pickup_point: q.pickup_point || null, dropoff_point: q.dropoff_point || null, emergency_contact: q.emergency_contact || null, payment_method: q.payment_method || 'mobile_money', gate: schedule.gate || 'G1', total_amount: (schedule.price * seats.length) + Math.round(schedule.price * seats.length * 0.05) - Math.round(schedule.price * seats.length * 0.10) };
      store.bookings.unshift(booking); persist(); return ok({ booking });
    }
    const list = bookingList(q); const { items, pagination } = paginate(list, Number(q.page) || 1, Number(q.limit) || 10); return ok({ bookings: items, pagination });
  }

  if (seg[0] === 'users') {
    if (seg[1] === 'dashboard') { const bookings = store.bookings.map(withEffectiveStatus); const upcoming = bookings.filter(b => b.booking_status === 'confirmed'); return ok({ stats: { totalBookings: bookings.length, upcomingTrips: upcoming.length, pastTrips: bookings.filter(b => b.booking_status === 'completed').length, cancelledTrips: bookings.filter(b => b.booking_status === 'cancelled').length }, upcomingBookings: upcoming }); }
    if (seg[1] === 'reviews') {
      if (seg[2] && method === 'delete') { store.reviews = store.reviews.filter(r => String(r.id) !== seg[2]); persist(); return ok({ message: 'Review removed' }); }
      if (seg[2] && method === 'put') { const r = store.reviews.find(x => String(x.id) === seg[2]); if (r) Object.assign(r, q); persist(); return ok({ review: r }); }
      if (method === 'post') { const scheduleList = generateSchedules('Dar es Salaam','Arusha',todayISO()); const bus = scheduleList.find(s => s.bus_id === q.bus_id) || scheduleList[0]; const review = { id: store.nextReviewId++, bus_id: q.bus_id || bus.bus_id, bus_name: bus.bus_name, bus_type: bus.bus_type, rating: Number(q.rating) || 5, comment: q.comment || '', created_at: new Date().toISOString() }; store.reviews.unshift(review); persist(); return ok({ review }); }
      return ok({ reviews: store.reviews });
    }
  }
  if (seg[0] === 'reviews') return ok({ reviews: store.reviews });
  fail(`Demo API: unhandled ${method} ${rawPath}`, 404);
}

