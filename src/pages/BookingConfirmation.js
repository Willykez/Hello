import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, AlertCircle, Ticket as TicketIcon, Home as HomeIcon } from 'lucide-react';
import api from '../services/api';
import { useT } from '../i18n';
import Ticket from '../components/Ticket';

function BookingConfirmation() {
  const { bookingId } = useParams();
  const { t } = useT();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await api.get(`/bookings/${bookingId}`);
        if (!alive) return;
        if (res.data.success) setBooking(res.data.booking);
        else setError(res.data.message || 'Booking not found');
      } catch {
        if (alive) setError('Failed to load your ticket');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [bookingId]);

  if (loading) return <div className="loading flex-1"><div className="spinner" /></div>;

  if (error || !booking) {
    return (
      <div className="empty-state flex-1 justify-center">
        <div className="empty-state-icon"><AlertCircle className="w-8 h-8" /></div>
        <h2 className="empty-state-title">Ticket not found</h2>
        <p className="empty-state-text mb-5">{error}</p>
        <Link to="/" className="btn btn-primary">Back to home</Link>
      </div>
    );
  }

  return (
    <div className="flex-1 px-4 py-6 sm:py-10">
      <div className="max-w-xl mx-auto no-print text-center mb-6 animate-slideUp">
        <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-success-100 text-success flex items-center justify-center">
          <CheckCircle className="w-9 h-9" />
        </div>
        <h1 className="text-2xl font-extrabold">{t('confirmed')}</h1>
        <p className="text-sm text-gray-500 mt-1">Your e-ticket is ready. Save it, share it or print it.</p>
      </div>

      <Ticket booking={booking} />

      <div className="max-w-xl mx-auto no-print grid grid-cols-2 gap-2 mt-4">
        <Link to="/bookings" className="btn btn-outline"><TicketIcon className="w-4 h-4" /> My trips</Link>
        <Link to="/" className="btn btn-ghost"><HomeIcon className="w-4 h-4" /> Home</Link>
      </div>

      <ul className="max-w-xl mx-auto no-print mt-6 text-xs text-gray-500 space-y-1.5 list-disc pl-5">
        <li>Arrive at the bus stand at least 30 minutes before departure.</li>
        <li>Carry a valid ID (NIDA, passport or driving licence) that matches the ticket.</li>
        <li>Luggage rules and boarding point are set by the bus operator.</li>
      </ul>
    </div>
  );
}

export default BookingConfirmation;
