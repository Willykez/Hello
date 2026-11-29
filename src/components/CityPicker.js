import React, { useState, useMemo, useEffect, useRef } from 'react';
import { MapPin, Search, X, ChevronDown, Check } from 'lucide-react';
import { CITIES, HUBS, routeInfo } from '../services/tzCities';

const tsh = (n) => `TSh ${n.toLocaleString()}`;

// Full-screen city chooser. When `from` is given, every row shows the distance
// and the starting fare from that city, so people can compare destinations.
function CityPicker({ label, value, onChange, exclude, from, title, placeholder = 'Choose a city' }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const t = setTimeout(() => inputRef.current?.focus(), 80);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; clearTimeout(t); window.removeEventListener('keydown', onKey); };
  }, [open]);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return CITIES.filter((c) => c.name !== exclude && (!term || c.name.toLowerCase().includes(term) || c.region.toLowerCase().includes(term)));
  }, [q, exclude]);

  const pick = (name) => { onChange(name); setOpen(false); setQ(''); };

  return (
    <div>
      <label className="form-label">{label}</label>
      <button type="button" onClick={() => setOpen(true)} className="form-input flex items-center gap-3 text-left" aria-haspopup="dialog">
        <MapPin className="w-5 h-5 text-primary flex-none" />
        <span className={`flex-1 truncate ${value ? 'font-semibold text-gray-900' : 'text-gray-400'}`}>{value || placeholder}</span>
        <ChevronDown className="w-4 h-4 text-gray-400 flex-none" />
      </button>

      {open && (
        <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)} role="dialog" aria-modal="true" aria-label={label}>
          <div className="modal !max-h-[88dvh] sm:!max-w-md flex flex-col !overflow-hidden">
            <div className="flex items-center gap-2 px-4 pt-4 pb-3">
              <h2 className="text-lg font-bold flex-1">{title || label}</h2>
              <button type="button" className="modal-close" onClick={() => setOpen(false)} aria-label="Close"><X className="w-5 h-5" /></button>
            </div>
            <div className="px-4 pb-3 relative">
              <Search className="absolute left-7 top-1/2 -translate-y-[60%] w-5 h-5 text-gray-400" />
              <input ref={inputRef} className="form-input pl-11" placeholder="Search city or region" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>

            {!q && (
              <div className="px-4 pb-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-2">Major cities</p>
                <div className="flex flex-wrap gap-2">
                  {HUBS.filter((c) => c.name !== exclude).map((c) => (
                    <button key={c.name} type="button" onClick={() => pick(c.name)} className={`chip ${value === c.name ? 'active' : ''}`}>{c.name}</button>
                  ))}
                </div>
              </div>
            )}

            <p className="px-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-gray-400">{q ? `${list.length} results` : `All towns (${list.length})`}</p>
            <ul className="flex-1 overflow-y-auto border-t border-gray-100 pb-safe">
              {list.map((c) => {
                const r = from && from !== c.name ? routeInfo(from, c.name) : null;
                return (
                  <li key={c.name}>
                    <button type="button" onClick={() => pick(c.name)} className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-primary-50 active:bg-primary-50 border-b border-gray-50">
                      <span className="w-9 h-9 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center flex-none"><MapPin className="w-4 h-4" /></span>
                      <span className="flex-1 min-w-0">
                        <span className="block font-semibold text-gray-900 truncate">{c.name}</span>
                        <span className="block text-xs text-gray-500">{c.region}{r ? ` · ${r.km} km` : ''}</span>
                      </span>
                      {r && <span className="text-right flex-none"><span className="block text-[10px] text-gray-400">from</span><span className="block text-sm font-bold text-primary">{tsh(r.minFare)}</span></span>}
                      {value === c.name && <Check className="w-5 h-5 text-primary flex-none" />}
                    </button>
                  </li>
                );
              })}
              {list.length === 0 && <li className="p-8 text-center text-sm text-gray-500">No town found for “{q}”.</li>}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

export default CityPicker;
