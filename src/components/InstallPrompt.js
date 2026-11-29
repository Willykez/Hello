import React, { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { useT } from '../i18n';

function InstallPrompt() {
  const { t } = useT();
  const [evt, setEvt] = useState(null);
  const [hidden, setHidden] = useState(() => { try { return localStorage.getItem('install-dismissed') === '1'; } catch { return false; } });

  useEffect(() => {
    const h = (e) => { e.preventDefault(); setEvt(e); };
    window.addEventListener('beforeinstallprompt', h);
    return () => window.removeEventListener('beforeinstallprompt', h);
  }, []);

  if (!evt || hidden) return null;
  const dismiss = () => { setHidden(true); try { localStorage.setItem('install-dismissed', '1'); } catch { /* ignore */ } };
  return (
    <div className="card p-3.5 flex items-center gap-3 no-print">
      <span className="w-10 h-10 rounded-xl bg-primary-50 text-primary flex items-center justify-center flex-none"><Download className="w-5 h-5" /></span>
      <div className="flex-1 min-w-0"><p className="text-sm font-bold">{t('install')}</p><p className="text-xs text-gray-500">{t('installSub')}</p></div>
      <button className="btn btn-primary btn-sm" onClick={async () => { evt.prompt(); await evt.userChoice; setEvt(null); }}>{t('install')}</button>
      <button className="p-1.5 rounded-full hover:bg-gray-100" onClick={dismiss} aria-label={t('notNow')}><X className="w-4 h-4" /></button>
    </div>
  );
}

export default InstallPrompt;
