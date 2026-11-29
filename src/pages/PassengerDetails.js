import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, MapPin, Phone, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useT } from '../i18n';
import api from '../services/api';
import { normalizeTzPhone } from '../utils/phone';

const Seg = ({ value, onChange, options }) => (
  <div className="grid grid-flow-col auto-cols-fr rounded-xl bg-gray-100 p-1" role="radiogroup">
    {options.map(([v, label]) => (
      <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)}
        className={`rounded-lg py-2 text-sm font-semibold transition ${value === v ? 'bg-white text-primary shadow-soft' : 'text-gray-500'}`}>{label}</button>
    ))}
  </div>
);

function PassengerDetails() {
  const { scheduleId } = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useT();

  const selectedSeats = location.state?.selectedSeats || [];
  const passengersCount = location.state?.passengers || selectedSeats.length;
  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [contact, setContact] = useState({ phone: user?.phone || '', email: user?.email || '' });
  const [points, setPoints] = useState({ pickup: '', dropoff: '' });
  const [emergency, setEmergency] = useState({ name: '', phone: '' });
  const [pax, setPax] = useState(() => selectedSeats.map((seat, i) => {
    const [first = '', ...rest] = (i === 0 && user?.full_name ? user.full_name : '').split(' ');
    return { seatNumber: seat, firstName: first, lastName: rest.join(' '), ageGroup: 'adult', gender: 'male' };
  }));

  useEffect(() => {
    if (selectedSeats.length === 0) { navigate(`/seats/${scheduleId}?${searchParams.toString()}`, { replace: true }); return; }
    api.get(`/schedules/${scheduleId}/seats`).then((r) => {
      if (r.data.success) {
        const s = r.data.schedule; setSchedule(s);
        setPoints({ pickup: s.pickupPoints?.[0]?.name || '', dropoff: s.dropoffPoints?.[0]?.name || '' });
      }
    }).catch(() => {}).finally(() => setLoading(false));
  }, [scheduleId]);

  const upd = (i, k, v) => setPax((p) => p.map((x, j) => (j === i ? { ...x, [k]: v } : x)));

  const submit = (e) => {
    e.preventDefault();
    const phone = normalizeTzPhone(contact.phone);
    if (!phone) return setError(t('invalidPhone'));
    if (contact.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) return setError('Please enter a valid email address');
    for (let i = 0; i < pax.length; i++) if (!pax[i].firstName.trim() || !pax[i].lastName.trim()) return setError(`${t('passenger')} ${i + 1}: ${t('firstName')} / ${t('lastName')}`);
    if (emergency.phone && !normalizeTzPhone(emergency.phone)) return setError(`${t('emergency')}: ${t('invalidPhone')}`);
    setError(null);
    navigate(`/payment/${scheduleId}?${searchParams.toString()}`, {
      state: {
        selectedSeats, passengers: passengersCount, contactEmail: contact.email, contactPhone: phone,
        passengerDetails: pax.map((p) => ({ ...p, name: `${p.firstName.trim()} ${p.lastName.trim()}` })),
        pickupPoint: points.pickup, dropoffPoint: points.dropoff,
        emergencyContact: emergency.name || emergency.phone ? { name: emergency.name.trim(), phone: normalizeTzPhone(emergency.phone) || '' } : null,
      },
    });
  };

  if (loading) return <div className="loading flex-1"><div className="spinner" /></div>;
  if (!schedule) return (
    <div className="empty-state flex-1 justify-center"><div className="empty-state-icon"><AlertCircle className="w-8 h-8" /></div>
      <h2 className="empty-state-title">Trip not found</h2><Link to="/search" className="btn btn-primary mt-3">{t('searchBuses')}</Link></div>
  );

  const total = schedule.price * selectedSeats.length;

  return (
    <form onSubmit={submit} className="flex-1 pb-28 md:pb-10">
      <div className="mx-auto max-w-5xl px-4 py-5 grid lg:grid-cols-[1fr_20rem] gap-5">
        <div className="space-y-4">
          <div className="card p-4">
            <p className="font-bold">{schedule.source} → {schedule.destination}</p>
            <p className="text-xs text-gray-500 mt-0.5">{schedule.bus_name} · {schedule.bus_type} · {schedule.departure_time} · {t('seats')} {selectedSeats.join(', ')}</p>
          </div>

          {error && <div className="alert alert-error" role="alert"><AlertCircle className="w-5 h-5 flex-none" />{error}</div>}

          <div className="card card-body space-y-4">
            <h2 className="font-bold flex items-center gap-2"><MapPin className="w-4 h-4 text-primary" /> {t('boarding')} / {t('dropoff')}</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <div><label className="form-label">{t('boarding')}</label>
                <select className="form-select" value={points.pickup} onChange={(e) => setPoints({ ...points, pickup: e.target.value })}>
                  {schedule.pickupPoints.map((p) => <option key={p.id} value={p.name}>{p.name} · {p.time}</option>)}
                </select></div>
              <div><label className="form-label">{t('dropoff')}</label>
                <select className="form-select" value={points.dropoff} onChange={(e) => setPoints({ ...points, dropoff: e.target.value })}>
                  {schedule.dropoffPoints.map((p) => <option key={p.id} value={p.name}>{p.name} · {p.time}</option>)}
                </select></div>
            </div>
          </div>

          {pax.map((p, i) => (
            <div key={p.seatNumber} className="card card-body space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold">{t('passenger')} {i + 1}</h2>
                <span className="badge badge-primary">{t('seat')} {p.seatNumber}</span>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div><label className="form-label">{t('firstName')}</label><input className="form-input" autoComplete="given-name" value={p.firstName} onChange={(e) => upd(i, 'firstName', e.target.value)} /></div>
                <div><label className="form-label">{t('lastName')}</label><input className="form-input" autoComplete="family-name" value={p.lastName} onChange={(e) => upd(i, 'lastName', e.target.value)} /></div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div><label className="form-label">{t('ageGroup')}</label><Seg value={p.ageGroup} onChange={(v) => upd(i, 'ageGroup', v)} options={[['adult', t('adult')], ['child', t('child')]]} /></div>
                <div><label className="form-label">{t('gender')}</label><Seg value={p.gender} onChange={(v) => upd(i, 'gender', v)} options={[['male', t('male')], ['female', t('female')]]} /></div>
              </div>
            </div>
          ))}

          <div className="card card-body space-y-4">
            <h2 className="font-bold flex items-center gap-2"><Phone className="w-4 h-4 text-primary" /> {t('phone')}</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <div><label className="form-label">{t('phone')}</label><input className="form-input" type="tel" inputMode="tel" autoComplete="tel" placeholder="0712 345 678" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} /></div>
              <div><label className="form-label">{t('emailOptional')}</label><input className="form-input" type="email" autoComplete="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} /></div>
            </div>
          </div>

          <div className="card card-body space-y-4">
            <h2 className="font-bold flex items-center gap-2"><ShieldAlert className="w-4 h-4 text-primary" /> {t('emergency')} <span className="badge badge-gray">{t('optional')}</span></h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <div><label className="form-label">{t('contactName')}</label><input className="form-input" value={emergency.name} onChange={(e) => setEmergency({ ...emergency, name: e.target.value })} /></div>
              <div><label className="form-label">{t('phone')}</label><input className="form-input" type="tel" inputMode="tel" placeholder="0754 123 456" value={emergency.phone} onChange={(e) => setEmergency({ ...emergency, phone: e.target.value })} /></div>
            </div>
          </div>
        </div>

        <aside className="hidden lg:block"><div className="card card-body sticky top-20 space-y-2 text-sm">
          <p className="font-bold">{t('total')}</p>
          <div className="flex justify-between text-gray-600"><span>{selectedSeats.length} × TSh {schedule.price.toLocaleString()}</span><span>TSh {total.toLocaleString()}</span></div>
          <button className="btn btn-primary w-full mt-2" type="submit">{t('continuePay')} <ArrowRight className="w-4 h-4" /></button>
        </div></aside>
      </div>

      <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-white border-t border-gray-200 px-4 pt-3 pb-safe flex items-center gap-3">
        <div className="flex-1"><p className="text-[11px] text-gray-500">{t('total')}</p><p className="font-extrabold text-lg">TSh {total.toLocaleString()}</p></div>
        <button className="btn btn-primary" type="submit">{t('continuePay')} <ArrowRight className="w-4 h-4" /></button>
      </div>
    </form>
  );
}

export default PassengerDetails;
