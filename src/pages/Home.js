import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, ArrowUpDown, Calendar, Minus, Plus, Search, ChevronRight, Bus, Ticket, ShieldCheck, Smartphone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const CITIES = ['Dar es Salaam', 'Dodoma', 'Arusha', 'Mwanza', 'Mbeya', 'Morogoro', 'Tanga', 'Moshi', 'Iringa', 'Songea', 'Kigoma', 'Tabora', 'Singida', 'Musoma', 'Bukoba', 'Mtwara', 'Lindi', 'Shinyanga', 'Kahama', 'Njombe', 'Sumbawanga', 'Babati'];
const iso = (offset = 0) => { const d = new Date(); d.setDate(d.getDate() + offset); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split('T')[0]; };

function CityField({ label, value, onChange, active, setActive, field }) {
  const matches = active === field && value ? CITIES.filter((c) => c.toLowerCase().includes(value.toLowerCase()) && c !== value).slice(0, 5) : [];
  return (
    <div className="relative">
      <label className="form-label">{label}</label>
      <div className="relative">
        <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-primary pointer-events-none" />
        <input className="form-input pl-11" value={value} placeholder="e.g. Dar es Salaam" autoComplete="off"
          onChange={(e) => onChange(e.target.value)} onFocus={() => setActive(field)} onBlur={() => setTimeout(() => setActive(null), 150)} />
      </div>
      {matches.length > 0 && (
        <ul className="absolute left-0 right-0 top-full mt-1 z-20 bg-white rounded-xl border border-gray-100 shadow-lift overflow-hidden">
          {matches.map((c) => (
            <li key={c}><button type="button" onMouseDown={() => onChange(c)} className="w-full text-left px-4 py-3 text-sm hover:bg-primary-50 flex items-center gap-2"><MapPin className="w-4 h-4 text-gray-400" />{c}</button></li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Home() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [f, setF] = useState({ source: '', destination: '', travelDate: iso(0), passengers: 1 });
  const [active, setActive] = useState(null);
  const [routes, setRoutes] = useState([]);

  useEffect(() => {
    api.get('/routes/popular').then((r) => { if (r.data.success) setRoutes(r.data.routes.slice(0, 6)); }).catch(() => {});
  }, []);

  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }));
  const go = (e, override) => {
    e?.preventDefault();
    const q = { ...f, ...override };
    if (!q.source || !q.destination || !q.travelDate) return;
    navigate(`/search?${new URLSearchParams({ source: q.source, destination: q.destination, travelDate: q.travelDate, passengers: q.passengers })}`);
  };
  const valid = f.source && f.destination && f.source !== f.destination;
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Habari za asubuhi' : hour < 17 ? 'Habari za mchana' : 'Habari za jioni';

  return (
    <div className="flex-1">
      <section className="home-hero">
        <div className="mx-auto w-full max-w-5xl px-4 pt-6 pb-24 md:pb-28">
          <p className="text-white/70 text-sm">{greet}{isAuthenticated ? `, ${user?.full_name?.split(' ')[0]}` : ''} 👋</p>
          <h1 className="text-white text-3xl md:text-4xl font-extrabold mt-1 !text-white">Where to next in Tanzania?</h1>
          <p className="text-white/70 mt-1 text-sm md:text-base">Book coach tickets and pick your seat in seconds.</p>
        </div>
      </section>

      <div className="mx-auto w-full max-w-5xl px-4 -mt-16 md:-mt-20 relative z-10">
        <form onSubmit={go} className="card p-4 md:p-6 shadow-lift">
          <div className="grid md:grid-cols-[1fr_auto_1fr] gap-3 md:gap-4 md:items-end">
            <CityField label="From" field="source" value={f.source} onChange={set('source')} active={active} setActive={setActive} />
            <button type="button" aria-label="Swap cities" onClick={() => setF((p) => ({ ...p, source: p.destination, destination: p.source }))}
              className="mx-auto md:mb-1 w-10 h-10 rounded-full border border-gray-200 bg-white shadow-soft flex items-center justify-center text-primary hover:bg-primary-50 -my-1 md:my-0 relative z-10">
              <ArrowUpDown className="w-4 h-4 md:rotate-90" />
            </button>
            <CityField label="To" field="destination" value={f.destination} onChange={set('destination')} active={active} setActive={setActive} />
          </div>

          <div className="grid sm:grid-cols-2 gap-3 md:gap-4 mt-4">
            <div>
              <label className="form-label">Travel date</label>
              <div className="relative">
                <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-primary pointer-events-none" />
                <input type="date" className="form-input pl-11" min={iso(0)} value={f.travelDate} onChange={(e) => set('travelDate')(e.target.value)} />
              </div>
              <div className="flex gap-2 mt-2">
                {[['Today', 0], ['Tomorrow', 1], ['In 2 days', 2]].map(([l, o]) => (
                  <button key={l} type="button" onClick={() => set('travelDate')(iso(o))} className={`chip ${f.travelDate === iso(o) ? 'active' : ''}`}>{l}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="form-label">Passengers</label>
              <div className="flex items-center justify-between form-input !py-1.5">
                <button type="button" aria-label="Fewer" onClick={() => set('passengers')(Math.max(1, f.passengers - 1))} className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200"><Minus className="w-4 h-4" /></button>
                <span className="font-bold">{f.passengers} {f.passengers === 1 ? 'seat' : 'seats'}</span>
                <button type="button" aria-label="More" onClick={() => set('passengers')(Math.min(6, f.passengers + 1))} className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200"><Plus className="w-4 h-4" /></button>
              </div>
            </div>
          </div>

          <button type="submit" disabled={!valid} className="btn btn-primary btn-lg w-full mt-5"><Search className="w-5 h-5" /> Search buses</button>
        </form>

        <section className="mt-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold">Popular routes</h2>
            <Link to="/search" className="text-sm font-semibold text-primary">See all</Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {routes.map((r) => (
              <button key={r.id} onClick={() => go(null, { source: r.source, destination: r.destination })} className="card p-4 text-left flex items-center gap-3 hover:shadow-lift transition active:scale-[.99]">
                <span className="w-11 h-11 rounded-2xl bg-primary-50 text-primary flex items-center justify-center flex-none"><Bus className="w-5 h-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold truncate">{r.source} → {r.destination}</span>
                  <span className="block text-xs text-gray-500 mt-0.5">{r.distance_km} km · {r.estimated_duration} · {r.schedule_count} buses daily</span>
                </span>
                <ChevronRight className="w-5 h-5 text-gray-300 flex-none" />
              </button>
            ))}
          </div>
        </section>

        <section className="mt-8 mb-8 grid grid-cols-3 gap-3">
          {[[Ticket, 'E-ticket', 'QR code, no printing'], [Smartphone, 'Mobile money', 'M-Pesa, Mixx, Airtel'], [ShieldCheck, 'Choose seat', 'See the real coach layout']].map(([Icon, t, d]) => (
            <div key={t} className="card p-3 sm:p-4 text-center">
              <Icon className="w-6 h-6 text-primary mx-auto mb-1.5" />
              <p className="text-xs sm:text-sm font-bold">{t}</p>
              <p className="text-[11px] text-gray-500 mt-0.5 hidden sm:block">{d}</p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}

export default Home;
