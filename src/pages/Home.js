import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpDown, Calendar, Minus, Plus, Search, ChevronRight, Bus, Ticket, ShieldCheck, Smartphone, Route, MessageCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { useT } from '../i18n';
import InstallPrompt from '../components/InstallPrompt';
import CityPicker from '../components/CityPicker';
import { routeInfo } from '../services/tzCities';

const iso = (offset = 0) => { const d = new Date(); d.setDate(d.getDate() + offset); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split('T')[0]; };

function Home() {
  const navigate = useNavigate();
  const { t } = useT();
  const { user, isAuthenticated } = useAuth();
  const [f, setF] = useState({ source: '', destination: '', travelDate: iso(0), passengers: 1 });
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
  const info = f.source && f.destination && f.source !== f.destination ? routeInfo(f.source, f.destination) : null;
  const valid = f.source && f.destination && f.source !== f.destination;
  const hour = new Date().getHours();
  const greet = hour < 12 ? t('gMorning') : hour < 17 ? t('gAfternoon') : t('gEvening');

  return (
    <div className="flex-1">
      <section className="home-hero">
        <div className="mx-auto w-full max-w-5xl px-4 pt-6 pb-24 md:pb-28">
          <p className="text-white/70 text-sm">{greet}{isAuthenticated ? `, ${user?.full_name?.split(' ')[0]}` : ''} 👋</p>
          <h1 className="text-white text-3xl md:text-4xl font-extrabold mt-1 !text-white">{t('hello')}</h1>
          <p className="text-white/70 mt-1 text-sm md:text-base">{t('helloSub')}</p>
        </div>
      </section>

      <div className="mx-auto w-full max-w-5xl px-4 -mt-16 md:-mt-20 relative z-10">
        <form onSubmit={go} className="card p-4 md:p-6 shadow-lift">
          <div className="grid md:grid-cols-[1fr_auto_1fr] gap-3 md:gap-4 md:items-end">
            <CityPicker title={t('whereFrom')} label={t('from')} value={f.source} onChange={set('source')} exclude={f.destination} />
            <button type="button" aria-label="Swap cities" onClick={() => setF((p) => ({ ...p, source: p.destination, destination: p.source }))}
              className="mx-auto md:mb-1 w-10 h-10 rounded-full border border-gray-200 bg-white shadow-soft flex items-center justify-center text-primary hover:bg-primary-50 -my-1 md:my-0 relative z-10">
              <ArrowUpDown className="w-4 h-4 md:rotate-90" />
            </button>
            <CityPicker title={t('whereTo')} label={t('to')} value={f.destination} onChange={set('destination')} exclude={f.source} from={f.source} />
          </div>

          <div className="grid sm:grid-cols-2 gap-3 md:gap-4 mt-4">
            <div>
              <label className="form-label">{t('travelDate')}</label>
              <div className="relative">
                <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-primary pointer-events-none" />
                <input type="date" className="form-input pl-11" min={iso(0)} value={f.travelDate} onChange={(e) => set('travelDate')(e.target.value)} />
              </div>
              <div className="flex gap-2 mt-2">
                {[[t('today'), 0], [t('tomorrow'), 1], [t('in2'), 2]].map(([l, o]) => (
                  <button key={l} type="button" onClick={() => set('travelDate')(iso(o))} className={`chip ${f.travelDate === iso(o) ? 'active' : ''}`}>{l}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="form-label">{t('passengers')}</label>
              <div className="flex items-center justify-between form-input !py-1.5">
                <button type="button" aria-label="Fewer" onClick={() => set('passengers')(Math.max(1, f.passengers - 1))} className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200"><Minus className="w-4 h-4" /></button>
                <span className="font-bold">{f.passengers} {f.passengers === 1 ? t('seat') : t('seats')}</span>
                <button type="button" aria-label="More" onClick={() => set('passengers')(Math.min(6, f.passengers + 1))} className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200"><Plus className="w-4 h-4" /></button>
              </div>
            </div>
          </div>

          {info && (
            <div className="mt-4 rounded-2xl bg-primary-50 border border-primary-100 p-3.5 flex items-center gap-3 animate-slideDown">
              <span className="w-10 h-10 rounded-xl bg-white text-primary flex items-center justify-center flex-none"><Route className="w-5 h-5" /></span>
              <div className="flex-1 min-w-0 text-sm">
                <p className="font-bold text-gray-900">{info.km} km · about {info.duration}</p>
                <p className="text-gray-600">Fares from <b className="text-primary">TSh {info.minFare.toLocaleString()}</b> (Standard) to <b className="text-primary">TSh {info.maxFare.toLocaleString()}</b> (Executive)</p>
              </div>
            </div>
          )}

          <button type="submit" disabled={!valid} className="btn btn-primary btn-lg w-full mt-5"><Search className="w-5 h-5" /> {t('searchBuses')}</button>
        </form>

        <section className="mt-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold">{t('popularRoutes')}</h2>
            <Link to="/routes" className="text-sm font-semibold text-primary">{t('seeAll')}</Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {routes.map((r) => (
              <button key={r.id} onClick={() => go(null, { source: r.source, destination: r.destination })} className="card p-4 text-left flex items-center gap-3 hover:shadow-lift transition active:scale-[.99]">
                <span className="w-11 h-11 rounded-2xl bg-primary-50 text-primary flex items-center justify-center flex-none"><Bus className="w-5 h-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold truncate">{r.source} → {r.destination}</span>
                  <span className="block text-xs text-gray-500 mt-0.5">{r.distance_km} km · {r.estimated_duration} · {t('fromFare')} TSh {(r.from_fare || 0).toLocaleString()}</span>
                </span>
                <ChevronRight className="w-5 h-5 text-gray-300 flex-none" />
              </button>
            ))}
          </div>
        </section>

        <div className="mt-6"><InstallPrompt /></div>

        <Link to="/support" className="card mt-6 p-4 flex items-center gap-3 hover:shadow-lift transition"><span className="w-11 h-11 rounded-2xl bg-[#25D366]/15 text-[#128C7E] flex items-center justify-center flex-none"><MessageCircle className="w-5 h-5" /></span><span className="flex-1"><span className="block font-bold">{t('needHelp')}</span><span className="block text-xs text-gray-500">{t('chatWhatsApp')}</span></span><ChevronRight className="w-5 h-5 text-gray-300" /></Link>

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
