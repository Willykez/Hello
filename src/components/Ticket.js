import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Bus, Share2, Printer, Copy, Check, MessageCircle } from 'lucide-react';
import { format } from 'date-fns';

const fmtDate = (d, f = 'EEE, d MMM yyyy') => { try { return format(new Date(d), f); } catch { return d; } };
const tsh = (n) => `TSh ${Number(n || 0).toLocaleString()}`;

export function ticketText(b) {
  return [
    `🚌 BUS TICKET · ${b.booking_reference}`,
    `${b.source} → ${b.destination}`,
    `${fmtDate(b.travel_date)} · Departs ${b.departure_time}`,
    `Bus: ${b.bus_name} (${b.bus_number}) · Gate ${b.gate || '-'}`,
    `Boarding: ${b.pickup_point || '-'} → ${b.dropoff_point || '-'}`,
    `Seat(s): ${(b.seat_numbers || []).join(', ')}`,
    `Passenger: ${b.passenger_details?.[0]?.name || 'Passenger'}`,
    `Fare: ${tsh(b.total_amount)}`,
    `Please arrive 30 minutes early and carry your ID.`,
  ].join('\n');
}

function Field({ label, children, className = '' }) {
  return (
    <div className={className}>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">{label}</p>
      <p className="text-sm font-bold text-gray-900 leading-snug">{children}</p>
    </div>
  );
}

export default function Ticket({ booking: b, passengerIndex = 0 }) {
  const [copied, setCopied] = useState(false);
  const text = ticketText(b);
  const seats = b.seat_numbers || [];
  const passengers = b.passenger_details || [];

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: `Ticket ${b.booking_reference}`, text });
      else await copy();
    } catch { /* user cancelled */ }
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* ignore */ }
  };
  const whatsapp = () => window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');

  return (
    <div>
      <div className="print-area ticket">
        <div className="ticket-head">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center flex-none"><Bus className="w-5 h-5" /></span>
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">{b.bus_name}</p>
                <p className="text-[11px] text-white/70">{b.bus_type} · {b.bus_number}</p>
              </div>
            </div>
            <span className="badge bg-white/20 text-white flex-none">{(b.booking_status || 'confirmed').toUpperCase()}</span>
          </div>
          <div className="flex items-center gap-3 mt-5">
            <div className="flex-1 min-w-0">
              <p className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-none truncate">{b.departure_time}</p>
              <p className="text-sm text-white/80 mt-1 truncate">{b.source}</p>
            </div>
            <div className="flex flex-col items-center text-[11px] text-white/70 flex-none">
              <span>{b.estimated_duration}</span>
              <span className="w-16 sm:w-24 h-px bg-white/50 my-1 relative"><span className="absolute -right-0.5 -top-[3px] w-1.5 h-1.5 rounded-full bg-white" /></span>
              <span>Direct</span>
            </div>
            <div className="flex-1 min-w-0 text-right">
              <p className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-none truncate">{b.arrival_time}</p>
              <p className="text-sm text-white/80 mt-1 truncate">{b.destination}</p>
            </div>
          </div>
        </div>

        <div className="ticket-tear" aria-hidden="true"><span /><i /><span /></div>

        <div className="ticket-body">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-4">
            <Field label="Date">{fmtDate(b.travel_date)}</Field>
            <Field label="Seat">{seats.join(', ') || '—'}</Field>
            <Field label="Fare">{tsh(b.total_amount)}</Field>
            <Field label="Passenger" className="col-span-2 sm:col-span-1">
              {passengers.length ? passengers.map((p) => p.name).filter(Boolean).join(', ') : 'Passenger'}
            </Field>
            <Field label="Gate">{b.gate || '—'}</Field>
            <Field label="Phone">{b.contact_phone || '—'}</Field>
            <Field label="Boarding point" className="col-span-2 sm:col-span-1">{b.pickup_point || '—'}</Field>
            <Field label="Drop-off point" className="col-span-2 sm:col-span-1">{b.dropoff_point || '—'}</Field>
          </div>

          <div className="flex items-center gap-4 mt-6 pt-5 border-t border-dashed border-gray-200">
            <div className="p-2 bg-white rounded-xl border border-gray-200 flex-none">
              <QRCodeSVG value={`${b.booking_reference}|${seats.join(',')}|${b.schedule_id || ''}`} size={96} level="M" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Booking reference</p>
              <p className="font-mono text-xl font-extrabold tracking-wider text-gray-900 break-all">{b.booking_reference}</p>
              <p className="text-xs text-gray-500 mt-1">Show this QR code to the conductor. Carry your NIDA, passport or driving licence.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="no-print grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
        <button onClick={whatsapp} className="btn btn-sm !bg-[#25D366] text-white"><MessageCircle className="w-4 h-4" /> WhatsApp</button>
        <button onClick={share} className="btn btn-sm btn-outline"><Share2 className="w-4 h-4" /> Share</button>
        <button onClick={copy} className="btn btn-sm btn-outline">{copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} {copied ? 'Copied' : 'Copy'}</button>
        <button onClick={() => window.print()} className="btn btn-sm btn-outline"><Printer className="w-4 h-4" /> Print / PDF</button>
      </div>
    </div>
  );
}
