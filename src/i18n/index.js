import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';

const en = {
  home: 'Home', routes: 'Routes', support: 'Support', myTrips: 'My trips', account: 'Account', reviews: 'Reviews', dashboard: 'Dashboard',
  signIn: 'Sign in', join: 'Join', signOut: 'Sign out',
  hello: 'Where to next in Tanzania?', helloSub: 'Book coach tickets and pick your seat in seconds.',
  gMorning: 'Habari za asubuhi', gAfternoon: 'Habari za mchana', gEvening: 'Habari za jioni',
  from: 'From', to: 'To', travelDate: 'Travel date', passengers: 'Passengers', seat: 'seat', seats: 'seats',
  today: 'Today', tomorrow: 'Tomorrow', in2: 'In 2 days', searchBuses: 'Search buses', popularRoutes: 'Popular routes', seeAll: 'See all',
  fromFare: 'from', buses: 'buses daily', needHelp: 'Need help?', chatWhatsApp: 'Chat with us on WhatsApp',
  stTrips: 'Trips', stSeats: 'Seats', stDetails: 'Details', stPay: 'Pay', stTicket: 'Ticket',
  passengerDetails: 'Passenger details', firstName: 'First name', lastName: 'Last name', ageGroup: 'Age group', adult: 'Adult', child: 'Child',
  gender: 'Gender', male: 'Male', female: 'Female', phone: 'Phone number', email: 'Email', emailOptional: 'Email (optional)',
  boarding: 'Boarding point', dropoff: 'Drop-off point', emergency: 'Emergency contact', optional: 'Optional', contactName: 'Contact name',
  continuePay: 'Continue to payment', total: 'Total', fare: 'Fare', taxes: 'Taxes & fees', discount: 'Discount', totalDue: 'Total due',
  payment: 'Payment', mobileMoney: 'Mobile money', card: 'Card', bank: 'Bank transfer', chooseWallet: 'Choose the wallet that will receive the payment prompt',
  payNow: 'Pay now', sendAgain: 'Send again', waiting: 'Check your phone and enter your PIN to approve', confirmPaid: "I've paid",
  ussdTitle: 'Pay by dialing USSD', ussdHelp: 'No prompt? Pay with USSD', reference: 'Account / reference', copy: 'Copy', copied: 'Copied', copySteps: 'Copy steps', hide: 'Hide',
  numberLooks: 'Number looks like', invalidPhone: 'Enter a valid Tanzanian number, e.g. 0712 345 678',
  confirmed: 'Safari njema! Booking confirmed', gate: 'Gate', date: 'Date', departure: 'Departs', arrival: 'Arrives', passenger: 'Passenger', bookAnother: 'Book another',
  routesTitle: 'Routes & fares', routesSub: 'Distance, travel time and fares from any town.', searchTown: 'Search destination', bookRoute: 'Book',
  supportTitle: 'We are here to help', supportSub: 'Hours: 6:00am – 10:00pm daily. WhatsApp support is open 24/7.', call: 'Call', faq: 'Common questions', sendMessage: 'Send us a message',
  name: 'Full name', message: 'Message', send: 'Send message', sent: 'Thanks! We will reply soon.', install: 'Install the app', installSub: 'Add SafariTiketi to your home screen.', notNow: 'Not now',
  language: 'Language', whereFrom: 'Where are you leaving from?', whereTo: 'Where are you going?',
};

const sw = {
  home: 'Nyumbani', routes: 'Njia', support: 'Msaada', myTrips: 'Safari zangu', account: 'Akaunti', reviews: 'Maoni', dashboard: 'Dashibodi',
  signIn: 'Ingia', join: 'Jisajili', signOut: 'Toka',
  hello: 'Unaelekea wapi Tanzania?', helloSub: 'Katia tiketi na uchague kiti chako kwa sekunde chache.',
  gMorning: 'Habari za asubuhi', gAfternoon: 'Habari za mchana', gEvening: 'Habari za jioni',
  from: 'Kutoka', to: 'Kwenda', travelDate: 'Tarehe ya safari', passengers: 'Abiria', seat: 'kiti', seats: 'viti',
  today: 'Leo', tomorrow: 'Kesho', in2: 'Keshokutwa', searchBuses: 'Tafuta mabasi', popularRoutes: 'Njia maarufu', seeAll: 'Ona zote',
  fromFare: 'kuanzia', buses: 'mabasi kila siku', needHelp: 'Unahitaji msaada?', chatWhatsApp: 'Wasiliana nasi kwa WhatsApp',
  stTrips: 'Mabasi', stSeats: 'Viti', stDetails: 'Taarifa', stPay: 'Lipa', stTicket: 'Tiketi',
  passengerDetails: 'Taarifa za abiria', firstName: 'Jina la kwanza', lastName: 'Jina la ukoo', ageGroup: 'Kundi la umri', adult: 'Mtu mzima', child: 'Mtoto',
  gender: 'Jinsia', male: 'Mwanaume', female: 'Mwanamke', phone: 'Namba ya simu', email: 'Barua pepe', emailOptional: 'Barua pepe (hiari)',
  boarding: 'Kituo cha kupandia', dropoff: 'Kituo cha kushukia', emergency: 'Mtu wa dharura', optional: 'Hiari', contactName: 'Jina la mtu wa dharura',
  continuePay: 'Endelea kulipa', total: 'Jumla', fare: 'Nauli', taxes: 'Kodi na ada', discount: 'Punguzo', totalDue: 'Jumla ya kulipa',
  payment: 'Malipo', mobileMoney: 'Pesa ya simu', card: 'Kadi', bank: 'Benki', chooseWallet: 'Chagua mtandao utakaopokea ombi la malipo',
  payNow: 'Lipa sasa', sendAgain: 'Tuma tena', waiting: 'Angalia simu yako na weka PIN kuthibitisha', confirmPaid: 'Nimelipa',
  ussdTitle: 'Lipa kwa USSD', ussdHelp: 'Hujapata ombi? Lipa kwa USSD', reference: 'Namba ya kumbukumbu', copy: 'Nakili', copied: 'Imenakiliwa', copySteps: 'Nakili hatua', hide: 'Ficha',
  numberLooks: 'Namba inaonekana ni ya', invalidPhone: 'Weka namba sahihi ya Tanzania, mf. 0712 345 678',
  confirmed: 'Safari njema! Tiketi imethibitishwa', gate: 'Geti', date: 'Tarehe', departure: 'Kuondoka', arrival: 'Kufika', passenger: 'Abiria', bookAnother: 'Katia nyingine',
  routesTitle: 'Njia na nauli', routesSub: 'Umbali, muda wa safari na nauli kutoka mji wowote.', searchTown: 'Tafuta unakoenda', bookRoute: 'Katia',
  supportTitle: 'Tuko hapa kukusaidia', supportSub: 'Saa za kazi: 6:00 asubuhi – 10:00 usiku kila siku. WhatsApp ipo saa 24.', call: 'Piga simu', faq: 'Maswali ya kawaida', sendMessage: 'Tutumie ujumbe',
  name: 'Jina kamili', message: 'Ujumbe', send: 'Tuma ujumbe', sent: 'Asante! Tutakujibu hivi karibuni.', install: 'Weka app kwenye simu', installSub: 'Ongeza SafariTiketi kwenye skrini ya mwanzo.', notNow: 'Si sasa',
  language: 'Lugha', whereFrom: 'Unatoka wapi?', whereTo: 'Unaenda wapi?',
};

const DICT = { en, sw };
const I18nCtx = createContext({ t: (k) => en[k] || k, lang: 'en', setLang: () => {} });

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(() => { try { return localStorage.getItem('lang') || 'en'; } catch { return 'en'; } });
  const setLang = useCallback((l) => { setLangState(l); try { localStorage.setItem('lang', l); } catch { /* ignore */ } document.documentElement.lang = l; }, []);
  const t = useCallback((k) => DICT[lang][k] || en[k] || k, [lang]);
  const value = useMemo(() => ({ t, lang, setLang }), [t, lang, setLang]);
  return <I18nCtx.Provider value={value}>{children}</I18nCtx.Provider>;
}

export const useT = () => useContext(I18nCtx);
