import React from 'react';
import { useLocation } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useT } from '../i18n';

const STEPS = [['/search', 'stTrips'], ['/seats/', 'stSeats'], ['/passengers/', 'stDetails'], ['/payment/', 'stPay'], ['/confirmation/', 'stTicket']];

function Stepper() {
  const { pathname } = useLocation();
  const { t } = useT();
  const current = STEPS.findIndex(([p]) => pathname.startsWith(p));
  if (current < 0) return null;
  return (
    <nav className="stepper no-print" aria-label="Booking progress">
      <ol className="mx-auto max-w-2xl flex items-center px-4 py-3">
        {STEPS.map(([, key], i) => {
          const done = i < current, now = i === current;
          return (
            <li key={key} className="flex items-center flex-1 last:flex-none" aria-current={now ? 'step' : undefined}>
              <span className={`step-dot ${done ? 'done' : now ? 'now' : ''}`}>{done ? <Check className="w-3.5 h-3.5" /> : i + 1}</span>
              <span className={`ml-1.5 text-xs font-semibold ${now ? 'text-primary' : 'text-gray-400'} ${now ? '' : 'hidden sm:inline'}`}>{t(key)}</span>
              {i < STEPS.length - 1 && <span className={`flex-1 h-0.5 mx-2 rounded ${done ? 'bg-primary' : 'bg-gray-200'}`} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default Stepper;
