import React, { useState } from 'react';
import { MessageCircle, Phone, Mail, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';
import { useT } from '../i18n';

const WHATSAPP = '255700000000'; // demo number – replace with your real support line
const PHONE = '+255 700 000 000';
const FAQ = [
  ['How early should I arrive?', 'Be at the boarding point at least 30 minutes before departure with your ticket and a valid ID.'],
  ['Can I change or cancel my booking?', 'Open My trips, choose the booking and tap Cancel. Past trips cannot be cancelled.'],
  ['How do I pay with mobile money?', 'Enter your number, pick M-Pesa, Tigo Pesa, Airtel Money or HaloPesa and approve the prompt with your PIN. If no prompt arrives, use the USSD steps shown on the payment screen.'],
  ['How much luggage can I carry?', 'Each passenger may carry one medium bag in the hold and one small bag on board. Extra luggage may be charged by the operator.'],
  ['Can children travel?', 'Yes. Choose "Child" for the passenger. Every child needs their own seat.'],
];

function Support() {
  const { t } = useT();
  const [open, setOpen] = useState(0);
  const [f, setF] = useState({ name: '', phone: '', message: '' });
  const send = (e) => { e.preventDefault(); if (!f.name || !f.message) return; toast.success(t('sent')); setF({ name: '', phone: '', message: '' }); };

  return (
    <div className="flex-1">
      <div className="home-hero"><div className="mx-auto max-w-3xl px-4 py-6">
        <h1 className="text-2xl md:text-3xl font-extrabold !text-white">{t('supportTitle')}</h1>
        <p className="text-white/75 text-sm mt-1">{t('supportSub')}</p>
      </div></div>

      <div className="mx-auto max-w-3xl w-full px-4 py-5 space-y-5">
        <div className="grid sm:grid-cols-3 gap-3">
          <a href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Hello SafariTiketi, I need help with my booking.')}`} target="_blank" rel="noopener noreferrer" className="card p-4 flex sm:flex-col items-center sm:text-center gap-3 hover:shadow-lift transition">
            <span className="w-11 h-11 rounded-2xl bg-[#25D366]/15 text-[#128C7E] flex items-center justify-center flex-none"><MessageCircle className="w-5 h-5" /></span><span className="font-bold text-sm">WhatsApp</span></a>
          <a href={`tel:${PHONE.replace(/\s/g, '')}`} className="card p-4 flex sm:flex-col items-center sm:text-center gap-3 hover:shadow-lift transition">
            <span className="w-11 h-11 rounded-2xl bg-primary-50 text-primary flex items-center justify-center flex-none"><Phone className="w-5 h-5" /></span><span className="font-bold text-sm">{t('call')} {PHONE}</span></a>
          <a href="mailto:support@safaritiketi.example" className="card p-4 flex sm:flex-col items-center sm:text-center gap-3 hover:shadow-lift transition">
            <span className="w-11 h-11 rounded-2xl bg-accent-100 text-accent-dark flex items-center justify-center flex-none"><Mail className="w-5 h-5" /></span><span className="font-bold text-sm">Email</span></a>
        </div>

        <section>
          <h2 className="text-lg font-bold mb-3">{t('faq')}</h2>
          <div className="card divide-y divide-gray-100">
            {FAQ.map(([q, a], i) => (
              <div key={q}>
                <button className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-semibold" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                  {q}<ChevronDown className={`w-4 h-4 flex-none transition ${open === i ? 'rotate-180' : ''}`} /></button>
                {open === i && <p className="px-4 pb-4 text-sm text-gray-600 animate-slideDown">{a}</p>}
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-lg font-bold mb-3">{t('sendMessage')}</h2>
          <form onSubmit={send} className="card card-body space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <div><label className="form-label">{t('name')}</label><input className="form-input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
              <div><label className="form-label">{t('phone')}</label><input className="form-input" type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
            </div>
            <div><label className="form-label">{t('message')}</label><textarea className="form-input !min-h-[110px]" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></div>
            <button className="btn btn-primary" type="submit">{t('send')}</button>
          </form>
        </section>
      </div>
    </div>
  );
}

export default Support;
