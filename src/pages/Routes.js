import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight, Clock, Route as RouteIcon } from 'lucide-react';
import { useT } from '../i18n';
import CityPicker from '../components/CityPicker';
import { CITIES, routeInfo } from '../services/tzCities';

const tomorrow = () => { const d = new Date(); d.setDate(d.getDate() + 1); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split('T')[0]; };

function Routes() {
  const { t } = useT();
  const navigate = useNavigate();
  const [from, setFrom] = useState('Dar es Salaam');
  const [q, setQ] = useState('');

  const rows = useMemo(() => CITIES
    .filter((c) => c.name !== from && (!q || c.name.toLowerCase().includes(q.toLowerCase()) || c.region.toLowerCase().includes(q.toLowerCase())))
    .map((c) => ({ city: c, info: routeInfo(from, c.name) }))
    .sort((a, b) => a.info.km - b.info.km), [from, q]);

  const book = (to) => navigate(`/search?${new URLSearchParams({ source: from, destination: to, travelDate: tomorrow(), passengers: 1 })}`);

  return (
    <div className="flex-1">
      <div className="home-hero"><div className="mx-auto max-w-5xl px-4 py-6">
        <h1 className="text-2xl md:text-3xl font-extrabold !text-white">{t('routesTitle')}</h1>
        <p className="text-white/75 text-sm mt-1">{t('routesSub')}</p>
      </div></div>

      <div className="mx-auto max-w-5xl w-full px-4 py-5">
        <div className="grid sm:grid-cols-2 gap-3 mb-5">
          <CityPicker title={t('whereFrom')} label={t('from')} value={from} onChange={setFrom} />
          <div><label className="form-label">{t('searchTown')}</label>
            <div className="relative"><Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input className="form-input pl-11" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Arusha, Mbeya…" /></div></div>
        </div>

        <ul className="grid md:grid-cols-2 gap-3 pb-4">
          {rows.map(({ city, info }) => (
            <li key={city.name} className="card p-4 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className="font-bold truncate">{from} <ArrowRight className="inline w-3.5 h-3.5 text-gray-400" /> {city.name}</p>
                <p className="text-xs text-gray-500 mt-0.5 flex flex-wrap gap-x-3"><span className="inline-flex items-center gap-1"><RouteIcon className="w-3 h-3" />{info.km} km</span><span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" />{info.duration}</span><span>{city.region}</span></p>
                <p className="text-sm mt-1.5"><span className="text-gray-500">{t('fromFare')}</span> <b className="text-primary">TSh {info.minFare.toLocaleString()}</b> <span className="text-gray-400">– {info.maxFare.toLocaleString()}</span></p>
              </div>
              <button className="btn btn-primary btn-sm flex-none" onClick={() => book(city.name)}>{t('bookRoute')}</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default Routes;
