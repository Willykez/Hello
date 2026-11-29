import React, { useState, useEffect, useRef } from 'react';
import { useParams, useLocation, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { AlertCircle, CreditCard, Landmark, Smartphone, Loader2, Check, Copy, ChevronDown, Lock } from 'lucide-react';
import { useT } from '../i18n';
import api from '../services/api';
import { NETWORK_LIST, detectNetwork, normalizeTzPhone, formatTzPhone } from '../utils/phone';

const BANKS = ['CRDB Bank', 'NMB Bank', 'NBC Bank', 'Stanbic Bank', 'Equity Bank', 'Exim Bank', 'DTB Tanzania', 'Azania Bank', 'Akiba Commercial Bank', 'TCB Bank', 'Other'];
const BUSINESS_NO = '888000'; // demo pay-bill number

function Payment() {
  const { scheduleId } = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useT();

  const d = location.state || {};
  const seats = d.selectedSeats || [];
  const count = d.passengers || seats.length;

  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [method, setMethod] = useState('mobile_money');
  const [phone, setPhone] = useState(d.contactPhone || '');
  const [network, setNetwork] = useState(detectNetwork(d.contactPhone));
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [bank, setBank] = useState('');
  const [state, setState] = useState('idle'); // idle | waiting | working
  const [booking, setBooking] = useState(null);
  const [ussdOpen, setUssdOpen] = useState(false);
  const [copied, setCopied] = useState('');
  const [error, setError] = useState(null);
  const timer = useRef(null);
  const created = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (seats.length === 0) { navigate(`/seats/${scheduleId}?${searchParams.toString()}`, { replace: true }); return; }
    api.get(`/schedules/${scheduleId}/seats`).then((r) => r.data.success && setSchedule(r.data.schedule)).catch(() => {}).finally(() => setLoading(false));
  }, [scheduleId]);

  const onPhone = (v) => { setPhone(v); const n = detectNetwork(v); if (n) setNetwork(n); };

  const subtotal = schedule ? schedule.price * count : 0;
  const taxes = Math.round(subtotal * 0.05);
  const discount = Math.round(subtotal * 0.1);
  const total = subtotal + taxes - discount;

  const createBooking = async () => {
    if (created.current) return created.current;
    const res = await api.post('/bookings', {
      schedule_id: scheduleId, seat_numbers: seats, contact_email: d.contactEmail || '', contact_phone: d.contactPhone || '',
      passenger_details: d.passengerDetails || [], pickup_point: d.pickupPoint, dropoff_point: d.dropoffPoint,
      emergency_contact: d.emergencyContact, payment_method: method,
    });
    if (!res.data.success) throw new Error(res.data.message || 'Payment failed. Please try again.');
    created.current = res.data.booking; setBooking(res.data.booking);
    return res.data.booking;
  };

  const finish = (b) => navigate(`/confirmation/${b.id}`);

  const startPush = async () => {
    const p = normalizeTzPhone(phone);
    if (!p) return setError(t('invalidPhone'));
    if (!network) return setError(t('chooseWallet'));
    setError(null); setState('working');
    try {
      const b = await createBooking();
      setState('waiting');
      clearTimeout(timer.current);
      timer.current = setTimeout(() => finish(b), 7000); // demo: auto-approve after 7s
    } catch (e) { setError(e.response?.data?.message || e.message); setState('idle'); }
  };

  const payOther = async () => {
    if (method === 'card') {
      if (card.number.replace(/\s/g, '').length < 15 || !/^\d{2}\/\d{2}$/.test(card.expiry) || card.cvv.length < 3 || !card.name.trim()) return setError('Please check your card details');
    }
    if (method === 'bank' && !bank) return setError('Select a bank');
    setError(null); setState('working');
    try { await new Promise((r) => setTimeout(r, 1500)); finish(await createBooking()); }
    catch (e) { setError(e.response?.data?.message || e.message); setState('idle'); }
  };

  const copy = async (text, key) => { try { await navigator.clipboard.writeText(text); setCopied(key); setTimeout(() => setCopied(''), 1800); } catch { /* ignore */ } };

  if (loading) return <div className="loading flex-1"><div className="spinner" /></div>;
  if (!schedule) return <div className="empty-state flex-1 justify-center"><div className="empty-state-icon"><AlertCircle className="w-8 h-8" /></div><h2 className="empty-state-title">Trip not found</h2><Link to="/search" className="btn btn-primary mt-3">{t('searchBuses')}</Link></div>;

  const net = NETWORK_LIST.find((n) => n.id === network);
  const ussdSteps = net ? [`${t('ussdTitle')}: ${net.ussd}`, 'Choose "Pay Bill" (Lipa kwa Simu)', `Business number: ${BUSINESS_NO}`, `${t('reference')}: ${booking?.booking_reference || '—'}`, `Amount: TSh ${total.toLocaleString()}`, 'Enter your PIN'] : [];
  const busy = state !== 'idle';

  return (
    <div className="flex-1 pb-28 md:pb-10">
      <div className="mx-auto max-w-5xl px-4 py-5 grid lg:grid-cols-[1fr_20rem] gap-5">
        <div className="space-y-4">
          {error && <div className="alert alert-error" role="alert"><AlertCircle className="w-5 h-5 flex-none" />{error}</div>}

          <div className="grid grid-cols-3 gap-2" role="tablist">
            {[['mobile_money', t('mobileMoney'), Smartphone], ['card', t('card'), CreditCard], ['bank', t('bank'), Landmark]].map(([id, label, Icon]) => (
              <button key={id} role="tab" aria-selected={method === id} disabled={busy} onClick={() => { setMethod(id); setError(null); }}
                className={`card p-3 flex flex-col items-center gap-1 text-xs font-bold transition ${method === id ? '!border-primary ring-2 ring-primary/20 text-primary' : 'text-gray-600'}`}>
                <Icon className="w-5 h-5" />{label}
              </button>
            ))}
          </div>

          {method === 'mobile_money' && (
            <div className="card card-body space-y-4">
              <div>
                <label className="form-label">{t('phone')}</label>
                <input className="form-input" type="tel" inputMode="tel" placeholder="0712 345 678" value={phone} onChange={(e) => onPhone(e.target.value)} disabled={busy} />
                {detectNetwork(phone) && <p className="form-hint">{t('numberLooks')} <b>{NETWORK_LIST.find((n) => n.id === detectNetwork(phone)).name}</b></p>}
              </div>
              <div>
                <p className="form-label">{t('chooseWallet')}</p>
                <div className="grid grid-cols-2 gap-2">
                  {NETWORK_LIST.map((n) => (
                    <button key={n.id} type="button" disabled={busy} onClick={() => setNetwork(n.id)}
                      className={`flex items-center gap-2.5 rounded-xl border-2 px-3 py-2.5 text-sm font-semibold text-left transition ${network === n.id ? 'border-primary bg-primary-50' : 'border-gray-200 bg-white'}`}>
                      <span className="w-3 h-3 rounded-full flex-none" style={{ background: n.color }} />{n.name}
                      {network === n.id && <Check className="w-4 h-4 text-primary ml-auto" />}
                    </button>
                  ))}
                </div>
              </div>

              {state === 'waiting' && (
                <div className="alert alert-info animate-slideDown" role="status">
                  <Loader2 className="w-5 h-5 flex-none animate-spin" />
                  <div className="flex-1"><p className="font-bold">{t('waiting')}</p>
                    <p className="text-xs mt-0.5">{net?.name} · {formatTzPhone(phone)}</p>
                    <div className="flex gap-2 mt-3">
                      <button className="btn btn-outline btn-sm" onClick={startPush}>{t('sendAgain')}</button>
                      <button className="btn btn-primary btn-sm" onClick={() => finish(booking)}>{t('confirmPaid')}</button>
                    </div></div>
                </div>
              )}

              {booking && (
                <div className="rounded-2xl border border-gray-200">
                  <button type="button" className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold" onClick={() => setUssdOpen(!ussdOpen)} aria-expanded={ussdOpen}>
                    {t('ussdHelp')}<ChevronDown className={`w-4 h-4 transition ${ussdOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {ussdOpen && (
                    <div className="px-4 pb-4 text-sm space-y-2 animate-slideDown">
                      <ol className="list-decimal pl-5 space-y-1 text-gray-700">{ussdSteps.map((s) => <li key={s}>{s}</li>)}</ol>
                      <div className="flex gap-2 pt-1">
                        <button className="btn btn-outline btn-sm" onClick={() => copy(booking.booking_reference, 'ref')}>{copied === 'ref' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} {copied === 'ref' ? t('copied') : t('reference')}</button>
                        <button className="btn btn-outline btn-sm" onClick={() => copy(ussdSteps.join('\n'), 'steps')}>{copied === 'steps' ? t('copied') : t('copySteps')}</button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {method === 'card' && (
            <div className="card card-body space-y-3">
              <div><label className="form-label">Card number</label><input className="form-input" inputMode="numeric" placeholder="1234 5678 9012 3456" value={card.number} onChange={(e) => setCard({ ...card, number: (e.target.value.replace(/\D/g, '').match(/.{1,4}/g) || []).join(' ').slice(0, 19) })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="form-label">MM/YY</label><input className="form-input" inputMode="numeric" placeholder="08/28" value={card.expiry} onChange={(e) => { const v = e.target.value.replace(/\D/g, '').slice(0, 4); setCard({ ...card, expiry: v.length > 2 ? `${v.slice(0, 2)}/${v.slice(2)}` : v }); }} /></div>
                <div><label className="form-label">CVV</label><input className="form-input" inputMode="numeric" placeholder="123" value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 3) })} /></div>
              </div>
              <div><label className="form-label">Name on card</label><input className="form-input" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} /></div>
            </div>
          )}

          {method === 'bank' && (
            <div className="card card-body space-y-3">
              <div><label className="form-label">{t('bank')}</label>
                <select className="form-select" value={bank} onChange={(e) => setBank(e.target.value)}><option value="">—</option>{BANKS.map((b) => <option key={b}>{b}</option>)}</select></div>
              <p className="form-hint">You will be redirected to your bank to approve the payment (demo).</p>
            </div>
          )}

          <p className="flex items-center gap-1.5 text-xs text-gray-500"><Lock className="w-3.5 h-3.5" /> Demo mode: no real money is charged.</p>
        </div>

        <aside className="hidden lg:block"><div className="card card-body sticky top-20 space-y-2 text-sm">
          <p className="font-bold">{schedule.source} → {schedule.destination}</p>
          <div className="flex justify-between text-gray-600"><span>{t('fare')} ({count})</span><span>TSh {subtotal.toLocaleString()}</span></div>
          <div className="flex justify-between text-gray-600"><span>{t('taxes')}</span><span>TSh {taxes.toLocaleString()}</span></div>
          <div className="flex justify-between text-success-dark"><span>{t('discount')}</span><span>− TSh {discount.toLocaleString()}</span></div>
          <div className="flex justify-between font-extrabold text-base border-t border-gray-100 pt-2"><span>{t('totalDue')}</span><span>TSh {total.toLocaleString()}</span></div>
          <button className="btn btn-primary w-full mt-2" disabled={busy} onClick={method === 'mobile_money' ? startPush : payOther}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : null}{t('payNow')}</button>
        </div></aside>
      </div>

      <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-white border-t border-gray-200 px-4 pt-3 pb-safe flex items-center gap-3">
        <div className="flex-1"><p className="text-[11px] text-gray-500">{t('totalDue')}</p><p className="font-extrabold text-lg">TSh {total.toLocaleString()}</p></div>
        <button className="btn btn-primary" disabled={busy} onClick={method === 'mobile_money' ? startPush : payOther}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : null}{t('payNow')}</button>
      </div>
    </div>
  );
}

export default Payment;
