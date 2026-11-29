// Integration-style tests for the frontend-only mock API.
// These exercise the same routes the pages call, with HTTP methods in uppercase.
const loadMock = () => require('./mockApi').mockRequest;


beforeEach(() => {
  localStorage.clear();
  jest.resetModules();
});

test('demo login succeeds and a bad password is rejected for registered users', async () => {
  const mockRequest = loadMock();
  const registration = await mockRequest('POST', '/auth/register', {
    full_name: 'Test User', email: 'test@example.com', phone: '+255712345678', password: 'secret123',
  });
  expect(registration.data.success).toBe(true);
  await expect(mockRequest('POST', '/auth/login', { email: 'test@example.com', password: 'bad' }))
    .rejects.toMatchObject({ response: { status: 401 } });
  const login = await mockRequest('POST', '/auth/login', { email: 'test@example.com', password: 'secret123' });
  expect(login.data.user.email).toBe('test@example.com');
});

test('schedule cache survives mock module reload and does not return a wrong fallback schedule', async () => {
  let mockRequest = loadMock();
  const search = await mockRequest('GET', '/schedules/search?source=Mbeya&destination=Dar%20es%20Salaam&travel_date=2026-12-02');
  const schedule = search.data.schedules[0];
  jest.resetModules();
  mockRequest = loadMock();
  const seats = await mockRequest('GET', `/schedules/${schedule.id}/seats`);
  expect(seats.data.schedule.id).toBe(schedule.id);
  const missing = await mockRequest('GET', '/schedules/not-a-real-schedule/seats');
  expect(missing.data.schedule).toBeNull();
});

test('booking create, read, cancel, and status-filtered list work', async () => {
  const mockRequest = loadMock();
  const search = await mockRequest('GET', '/schedules/search?source=Mbeya&destination=Dar%20es%20Salaam&travel_date=2026-12-02');
  const schedule = search.data.schedules[0];
  const seat = schedule.seatLayout.seats.find(item => !schedule.bookedSeats.includes(item.number)).number;
  const created = await mockRequest('POST', '/bookings', {
    schedule_id: schedule.id, seat_numbers: [seat], contact_email: 'traveler@example.com', contact_phone: '+255712345678',
    passenger_details: [{ name: 'Traveler', age: 22, gender: 'male' }],
  });
  expect(created.data.booking.seat_numbers).toEqual([seat]);
  const detail = await mockRequest('GET', `/bookings/${created.data.booking.id}`);
  expect(detail.data.booking.booking_reference).toBe(created.data.booking.booking_reference);
  const cancelled = await mockRequest('PUT', `/bookings/${created.data.booking.id}/cancel`);
  expect(cancelled.data.booking.booking_status).toBe('cancelled');
  const list = await mockRequest('GET', '/bookings?status=cancelled');
  expect(list.data.bookings).toHaveLength(1);
});

test('local password reset updates credentials', async () => {
  const mockRequest = loadMock();
  await mockRequest('POST', '/auth/register', { full_name: 'Test', email: 'reset@example.com', password: 'oldpass1' });
  const request = await mockRequest('POST', '/auth/forgot-password', { email: 'reset@example.com' });
  expect(request.data.resetToken).toBeTruthy();
  await mockRequest('PUT', '/auth/password', { email: 'reset@example.com', new_password: 'newpass2', reset_token: request.data.resetToken });
  const login = await mockRequest('POST', '/auth/login', { email: 'reset@example.com', password: 'newpass2' });
  expect(login.data.success).toBe(true);
});
