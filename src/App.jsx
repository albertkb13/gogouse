import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Plus,
  Heart,
  Bookmark,
  MapPin,
  Shield,
  MessageCircle,
  X,
  Send,
  Globe,
  User,
  LogOut,
  CheckCircle2,
  Recycle,
  Hammer,
  Gift,
  ShoppingBag,
  ChevronRight,
  Star,
  Armchair,
  Tv,
  Trees,
  Package,
  Gavel,
  Clock,
  Flag,
  Image as ImageIcon,
  AlertTriangle,
  Pencil,
  Trash2,
  Maximize2,
  Shirt,
  Gamepad2,
  Bike,
  BookOpen,
  Hand,
  Crosshair,
  Home,
  UserPlus,
  UserCheck,
  Camera,
} from 'lucide-react';
import { supabase } from './lib/supabase';

const GEO_DATA = {
  Norway: ['Oslo', 'Bergen', 'Trondheim', 'Stavanger', 'Drammen', 'Fredrikstad', 'Kristiansand', 'Tromsø'],
  Romania: ['București', 'Cluj-Napoca', 'Timișoara', 'Iași', 'Constanța', 'Brașov', 'Craiova', 'Oradea', 'Sibiu'],
  Germany: ['Berlin', 'Hamburg', 'Munich', 'Cologne', 'Frankfurt', 'Stuttgart', 'Düsseldorf', 'Leipzig'],
  'United Kingdom': ['London', 'Manchester', 'Birmingham', 'Glasgow', 'Leeds', 'Liverpool', 'Bristol', 'Edinburgh'],
  Ireland: ['Dublin', 'Cork', 'Limerick', 'Galway', 'Waterford'],
  Serbia: ['Belgrade', 'Novi Sad', 'Niš', 'Kragujevac', 'Subotica'],
  Bulgaria: ['Sofia', 'Plovdiv', 'Varna', 'Burgas', 'Ruse'],
  Hungary: ['Budapest', 'Debrecen', 'Szeged', 'Miskolc', 'Pécs'],
  Greece: ['Athens', 'Thessaloniki', 'Patras', 'Heraklion', 'Larissa'],
  Austria: ['Vienna', 'Graz', 'Linz', 'Salzburg', 'Innsbruck'],
  Switzerland: ['Zurich', 'Geneva', 'Basel', 'Bern', 'Lausanne'],
  Belgium: ['Brussels', 'Antwerp', 'Ghent', 'Charleroi', 'Liège'],
  Czechia: ['Prague', 'Brno', 'Ostrava', 'Plzeň'],
  Finland: ['Helsinki', 'Espoo', 'Tampere', 'Vantaa', 'Oulu'],
  Sweden: ['Stockholm', 'Gothenburg', 'Malmö', 'Uppsala', 'Västerås', 'Örebro'],
  France: ['Paris', 'Marseille', 'Lyon', 'Toulouse', 'Nice', 'Nantes', 'Bordeaux'],
  Denmark: ['Copenhagen', 'Aarhus', 'Odense', 'Aalborg', 'Esbjerg'],
  Netherlands: ['Amsterdam', 'Rotterdam', 'The Hague', 'Utrecht', 'Eindhoven', 'Groningen'],
  Poland: ['Warsaw', 'Kraków', 'Łódź', 'Wrocław', 'Poznań', 'Gdańsk'],
  Spain: ['Madrid', 'Barcelona', 'Valencia', 'Seville', 'Zaragoza', 'Málaga'],
  Italy: ['Rome', 'Milan', 'Naples', 'Turin', 'Florence', 'Bologna', 'Venice'],
  Portugal: ['Lisbon', 'Porto', 'Braga', 'Coimbra', 'Faro'],
  USA: ['New York, NY', 'Los Angeles, CA', 'Chicago, IL', 'Houston, TX', 'Phoenix, AZ', 'Miami, FL', 'Seattle, WA', 'Denver, CO', 'Austin, TX', 'Boston, MA', 'Atlanta, GA'],
  Australia: ['Sydney, NSW', 'Melbourne, VIC', 'Brisbane, QLD', 'Perth, WA', 'Adelaide, SA', 'Canberra, ACT', 'Hobart, TAS'],
};

const COUNTRY_CURRENCY = {
  Romania: 'RON',
  Denmark: 'DKK',
  Norway: 'NOK',
  Sweden: 'SEK',
  Poland: 'PLN',
  Hungary: 'HUF',
  Czechia: 'CZK',
  Switzerland: 'CHF',
  'United Kingdom': 'GBP',
  Serbia: 'RSD',
  Bulgaria: 'BGN',
  USA: 'USD',
  Australia: 'AUD',
  Germany: 'EUR',
  France: 'EUR',
  Italy: 'EUR',
  Spain: 'EUR',
  Ireland: 'EUR',
  Austria: 'EUR',
  Belgium: 'EUR',
  Finland: 'EUR',
  Netherlands: 'EUR',
  Portugal: 'EUR',
  Greece: 'EUR',
};

const CURRENCIES = ['EUR', 'RON', 'DKK', 'NOK', 'SEK', 'GBP', 'USD', 'CHF', 'PLN', 'HUF', 'CZK', 'RSD', 'BGN', 'AUD'];

const CURRENCY_SYMBOLS = {
  EUR: '€',
  RON: 'lei',
  DKK: 'kr',
  NOK: 'kr',
  SEK: 'kr',
  GBP: '£',
  USD: '$',
  CHF: 'CHF',
  PLN: 'zł',
  HUF: 'Ft',
  CZK: 'Kč',
  RSD: 'RSD',
  BGN: 'лв',
  AUD: 'A$',
};

const RATES_FROM_EUR = {
  EUR: 1,
  DKK: 7.46,
  RON: 4.97,
  NOK: 11.75,
  SEK: 11.45,
  GBP: 0.84,
  USD: 1.05,
  CHF: 0.94,
  PLN: 4.27,
  HUF: 410,
  CZK: 25.1,
  RSD: 117,
  BGN: 1.96,
  AUD: 1.65,
};

function getCurrencyForCountry(country) {
  return COUNTRY_CURRENCY[country] || 'EUR';
}

function convertCurrency(amount, fromCurrency = 'EUR', toCurrency = 'EUR') {
  const num = Number(amount) || 0;
  const from = RATES_FROM_EUR[fromCurrency] ? fromCurrency : 'EUR';
  const to = RATES_FROM_EUR[toCurrency] ? toCurrency : 'EUR';
  if (from === to) return num;
  const inEur = num / RATES_FROM_EUR[from];
  return Math.round(inEur * RATES_FROM_EUR[to]);
}

function formatPrice(amount, currency = 'EUR') {
  const num = Number(amount) || 0;
  const code = currency || 'EUR';
  const sym = CURRENCY_SYMBOLS[code] || code;
  if (['EUR', 'GBP', 'USD', 'AUD'].includes(code)) {
    return `${sym}${num}`;
  }
  return `${num} ${sym}`;
}

const CATEGORIES = [
  { id: 'building', key: 'buildingMaterials', subs: ['Timber and wood', 'Bricks & blocks', 'Doors & windows', 'Tiles & flooring', 'Tools & hardware'] },
  { id: 'furniture', key: 'catFurniture', subs: ['Tables & chairs', 'Sofas & beds', 'Wardrobes', 'Outdoor furniture'] },
  { id: 'electronics', key: 'catElectronics', subs: ['Home appliances', 'Lighting', 'Computers & phones', 'Audio'] },
  { id: 'garden', key: 'catGarden', subs: ['Plants & soil', 'Fencing', 'Garden tools', 'Greenhouses'] },
  { id: 'fashion', key: 'catFashion', subs: ['Clothes', 'Sneakers & shoes', 'Bags & accessories'] },
  { id: 'toys', key: 'catToys', subs: ['Toys & games', 'Baby gear', 'Kids furniture'] },
  { id: 'sports', key: 'catSports', subs: ['Bicycles', 'Scooters', 'Fitness & outdoor'] },
  { id: 'books', key: 'catBooks', subs: ['Books', 'Paintings & art', 'Collectibles'] },
  { id: 'other', key: 'catOther', subs: ['General', 'Collectibles', 'Misc'] },
];

const CONDITIONS = ['New', 'Like New', 'Good Condition', 'Used - Fair', 'Needs Repair'];

const REPORT_REASONS = [
  'Suspected scam or fraud',
  'Prohibited or hazardous item (e.g. asbestos, chemicals)',
  'Counterfeit or stolen goods',
  'Misleading description or wrong price',
  'Spam / duplicate listing',
];

const LANGUAGES = [
  { code: 'en', label: '🇬🇧 EN' },
  { code: 'ro', label: '🇷🇴 RO' },
  { code: 'da', label: '🇩🇰 DA' },
  { code: 'no', label: '🇳🇴 NO' },
  { code: 'sv', label: '🇸🇪 SV' },
  { code: 'de', label: '🇩🇪 DE' },
  { code: 'nl', label: '🇳🇱 NL' },
  { code: 'fr', label: '🇫🇷 FR' },
  { code: 'es', label: '🇪🇸 ES' },
  { code: 'it', label: '🇮🇹 IT' },
  { code: 'pt', label: '🇵🇹 PT' },
  { code: 'pl', label: '🇵🇱 PL' },
  { code: 'bg', label: '🇧🇬 BG' },
  { code: 'sr', label: '🇷🇸 SR' },
  { code: 'ie', label: '🇮🇪 IE' },
];

const BASE_TERMS_SECTIONS = {
  termsIntro: 'GOGOUSE is an online intermediary marketplace connecting independent users who buy, sell, exchange, donate, or auction items. By using this platform, you agree to these Terms & Conditions.',
  termsAsIsTitle: '1. Platform Provided "As Is" & Technical Errors',
  termsAsIsBody: 'To the fullest extent permitted by applicable law, GOGOUSE is provided "as is" and "as available". Temporary interruptions, software bugs, system errors, maintenance downtime, or incorrect display of data (including approximate currency conversions) may occur. Except where liability cannot be excluded under mandatory law, the operator is not liable for indirect losses, data loss, or damages caused by technical or coding errors.',
  termsUsersTitle: '2. Transactions & User Responsibility',
  termsUsersBody: 'Listings, prices, descriptions, and item quality are the sole responsibility of the seller. Inspect reclaimed materials and electronics before use. Never send cash or bank transfers outside protected channels.',
  termsRespectTitle: '3. Respectful Conduct & Safety',
  termsRespectBody: 'Insults, threats, harassment, discrimination, scams, and prohibited or hazardous items are strictly forbidden and may lead to removal of listings or account suspension.',
  termsPrivacyTitle: '4. Shipping Address & Privacy',
  termsPrivacyBody: 'Your private shipping address saved in My Account is kept locally on your device for your convenience and is never displayed publicly on listings.',
};

const TERMS_TRANSLATIONS = {
  en: BASE_TERMS_SECTIONS,
  ie: BASE_TERMS_SECTIONS,
  ro: {
    termsIntro: 'GOGOUSE este o platformă online de tip intermediar care conectează utilizatori independenți ce cumpără, vând, schimbă, donează sau licitează produse. Prin utilizarea site-ului, accepți acești Termeni și Condiții.',
    termsAsIsTitle: '1. Platformă oferită „ca atare” și erori tehnice / de sistem',
    termsAsIsBody: 'În măsura maximă permisă de legea aplicabilă, GOGOUSE este oferită „așa cum este” și „așa cum este disponibilă”. Pot apărea întreruperi temporare, erori de cod sau de sistem, mentenanță sau afișări inexacte (inclusiv conversii valutare aproximative). Cu excepția situațiilor în care răspunderea nu poate fi exclusă prin lege imperativă, operatorul nu răspunde pentru pierderi indirecte, pierderi de date sau daune rezultate din erori tehnice ori de programare.',
    termsUsersTitle: '2. Tranzacții și responsabilitatea utilizatorilor',
    termsUsersBody: 'Anunțurile, prețurile, descrierile și calitatea produselor revin exclusiv vânzătorului. Verifică materialele recuperate și electronicele înainte de utilizare. Nu trimite bani în avans în afara platformei.',
    termsRespectTitle: '3. Conduită respectuoasă și siguranță',
    termsRespectBody: 'Injuriile, amenințările, hărțuirea, discriminarea, înșelăciunile și produsele interzise sau periculoase sunt strict interzise și pot duce la ștergerea anunțurilor sau suspendarea contului.',
    termsPrivacyTitle: '4. Adresa de livrare și confidențialitate',
    termsPrivacyBody: 'Adresa ta privată de livrare salvată în Contul meu este păstrată local pe dispozitivul tău pentru confortul tău și nu este afișată niciodată public pe anunțuri.',
  },
  de: BASE_TERMS_SECTIONS,
  da: BASE_TERMS_SECTIONS,
  no: BASE_TERMS_SECTIONS,
  sv: BASE_TERMS_SECTIONS,
  nl: BASE_TERMS_SECTIONS,
  fr: BASE_TERMS_SECTIONS,
  es: BASE_TERMS_SECTIONS,
  it: BASE_TERMS_SECTIONS,
  pt: BASE_TERMS_SECTIONS,
  pl: BASE_TERMS_SECTIONS,
  bg: BASE_TERMS_SECTIONS,
  sr: BASE_TERMS_SECTIONS,
};

const BASE_STRINGS = {
  marketplace: 'Marketplace',
  buildingMaterials: 'Building Materials',
  freeItems: 'Free Items',
  catFurniture: 'Furniture',
  catElectronics: 'Electronics',
  catGarden: 'Garden & Outdoor',
  catFashion: 'Fashion & Shoes',
  catToys: 'Toys & Kids',
  catSports: 'Bikes & Sports',
  catBooks: 'Books & Art',
  catOther: 'Other',
  heroTitle: 'Give surplus materials & items another life.',
  heroSubtitle: 'Buy, sell, donate, or exchange building materials, tools, and everyday goods safely.',
  searchPlaceholder: 'Search timber, windows, furniture, tools...',
  searchBtn: 'Search',
  allCountries: 'All countries',
  pickupOnly: 'Personal pickup only',
  postListing: 'Post Listing',
  signIn: 'Sign In',
  signInRegister: 'Sign In / Register',
  authDemoNote: 'Sign in with Google or email link.',
  namePlaceholder: 'Your name (optional)',
  emailPlaceholder: 'Email address',
  continueWithEmail: 'Continue with Email',
  myAccount: 'My Account',
  createTitle: 'Create a Listing',
  editTitle: 'Edit Listing',
  cancelBtn: 'Cancel',
  listingTitleLabel: 'Listing Title *',
  listingTitlePlaceholder: 'e.g. Solid oak timber planks, sofa, window...',
  descriptionLabel: 'Describe the item, material, or condition...',
  photoLabel: 'Add Photo (max 10 MB, auto-compressed)',
  removePhoto: 'Remove photo',
  typeSale: 'For Sale',
  typeFree: 'Free / Donation',
  typeExchange: 'Exchange',
  typeBid: 'Auction (BID)',
  startingBidLabel: 'Starting Bid *',
  currencyLabel: 'Currency',
  durationLabel: 'Auction Duration (60 min – 7 days) *',
  unitMinutes: 'Minutes (min 60)',
  unitHours: 'Hours (max 168)',
  unitDays: 'Days (max 7)',
  confirmAuctionTitle: 'Confirm Auction Settings',
  confirmAuctionBtn: 'Yes, Publish Auction',
  placeBid: 'Place Bid',
  currentBidLabel: 'Current Bid',
  bidTooLow: 'Your bid must be higher than',
  bidPlaced: 'Bid placed successfully!',
  loginToBid: 'Please sign in or register to place a bid.',
  priceLabel: 'Price *',
  dimensionsLabel: 'Dimensions (optional)',
  countryLabel: 'Country *',
  cityLabel: 'City *',
  postalCodeLabel: 'Postal / ZIP Code',
  otherCountry: 'Other (type manually)',
  customCountryPlaceholder: 'Type your country...',
  otherCity: 'Other (type manually)',
  customCityPlaceholder: 'Type your city or village...',
  publishBtn: 'Publish Listing',
  saveChangesBtn: 'Save Changes',
  noListingsYet: 'No listings yet in',
  postFirstListing: 'Post the First Listing',
  allCategories: 'All',
  condNew: 'New',
  condLikeNew: 'Like New',
  condGood: 'Good Condition',
  condFair: 'Used - Fair',
  condRepair: 'Needs Repair',
  terms: 'Terms & Conditions',
  privacy: 'Privacy Policy (GDPR)',
  contact: 'Contact & Legal Notice (Imprint)',
  explore: 'Explore',
  legal: 'Legal',
  footerTagline: 'International circular-economy marketplace.',
  cookieText: 'We use essential cookies and local storage to keep GOGOUSE working smoothly. Read our',
  acceptAll: 'Accept All',
  essentialOnly: 'Essential Only',
  aiSupport: 'AI Support',
  askPlaceholder: 'Ask a question...',
  messageSeller: 'Message / Offer',
  makeOffer: 'Make an Offer',
  minOfferError: 'Offer must be at least 50% of the original price',
  sendOffer: 'Send Offer',
  acceptOffer: 'Accept',
  declineOffer: 'Decline',
  offerAcceptedLabel: 'Accepted ✅',
  offerDeclinedLabel: 'Declined ❌',
  offerAcceptedMsg: 'Offer accepted ✅',
  offerDeclinedMsg: 'Offer declined ❌',
  sendMessage: 'Send',
  writeMessage: 'Write a message to the seller...',
  offerSent: 'Offer sent to seller!',
  loginToMessage: 'Please sign in or register to message sellers or make an offer.',
  reportListing: 'Report Listing',
  reportSubmitted: 'Thank you. Your report has been recorded for review.',
  safetyNotice: 'Safety note: Inspect reclaimed materials and electronics before use. Never send cash or bank transfers outside the platform.',
  backToMarketplace: 'Back to Marketplace',
  edit: 'Edit',
  delete: 'Delete',
  logOut: 'Log Out',
  deleteAccount: 'Delete Account',
  sellerLabel: 'Seller',
  noDescription: 'No description provided.',
  tapToZoom: 'Tap to zoom',
  zoom: 'Zoom',
  submitReport: 'Submit Report',
  additionalDetails: 'Additional details (optional)...',
  noMessagesYet: 'No messages yet. Say hi or send an offer below!',
  openChat: 'Open Chat',
  noOrdersProfile: 'No orders or sent offers yet.',
  yourNameReq: 'Your name',
  yourEmailReq: 'Your email address *',
  howCanWeHelp: 'How can we help? *',
  sendMessageBtn: 'Send Message',
  deleteAccountWarning: 'This will delete your listings from Supabase and clear your local account data, then sign you out. Continue?',
  auctionConfirmBody: 'List as an auction starting at',
  forDuration: 'for',
  chatRespectNotice: 'Please keep chat respectful: no insults, threats, harassment, or discrimination.',
  detectLocationBtn: 'Detect country / city',
  detectingLocation: 'Detecting...',
  locationDetected: 'Location detected! You can edit it manually.',
  locationDenied: 'Location unavailable. Please select manually.',
  personalPickupLabel: 'Personal parcel pickup',
  personalPickupBadge: 'Personal pickup',
  addToBundle: 'Add to bundle',
  inBundle: 'In bundle',
  bundleTitle: 'Bundle & Shipping',
  bundleEmpty: 'Add multiple items from the same seller to pay shipping only once.',
  singleShippingNote: '1 shipping for this seller',
  requestBundle: 'Request bundle in chat',
  itemsLabel: 'items',
  removeLabel: 'Remove',
  clearBundle: 'Clear',
  bundleLabel: 'Bundle',
  shippingAddressTitle: 'My Shipping Address (Private)',
  shippingAddressNote: 'Stored locally on your device. Never shown publicly on listings.',
  fullNameLabel: 'Full name',
  streetLabel: 'Street & house number',
  phoneLabel: 'Phone number',
  saveAddressBtn: 'Save Address',
  addressSavedToast: 'Shipping address saved privately.',
  approxConversionNote: 'approx.',
  followBtn: 'Follow',
  followingBtn: 'Following',
  followingTab: 'Following',
  reviewsTab: 'Reviews',
  reviewsTitle: 'Reviews & Ratings',
  leaveReview: 'Leave a Review',
  reviewPlaceholder: 'Write your experience with this member...',
  submitReview: 'Submit Review',
  noReviewsYet: 'No reviews yet.',
  profileAvatarTitle: 'Profile Photo & Username',
  uploadAvatar: 'Upload Profile Photo',
  removeAvatar: 'Remove Photo',
  usernameLabel: 'Username',
  saveUsernameBtn: 'Save Username',
  usernameCooldownNote: 'You can change your username once every 30 days.',
  usernameUpdatedToast: 'Username updated!',
  reviewSubmittedToast: 'Review published!',
  loginRequiredAction: 'Please sign in first.',
  savedTab: 'Saved',
  daysLeftLabel: 'days left',
};

const UI_STRINGS = {
  en: { ...BASE_STRINGS },
  ie: { ...BASE_STRINGS },
  ro: {
    ...BASE_STRINGS,
    marketplace: 'Piață',
    buildingMaterials: 'Materiale de Construcții',
    freeItems: 'Gratis',
    catFurniture: 'Mobilier',
    catElectronics: 'Electronice',
    catGarden: 'Grădină și Exterior',
    catFashion: 'Haine & Încălțăminte',
    catToys: 'Jucării & Copii',
    catSports: 'Biciclete & Sport',
    catBooks: 'Cărți & Artă',
    catOther: 'Altele',
    heroTitle: 'Oferă materialelor și obiectelor o nouă viață.',
    heroSubtitle: 'Cumpără, vinde, donează sau schimbă materiale de construcții, unelte și bunuri în siguranță.',
    searchPlaceholder: 'Caută lemn, ferestre, mobilier, unelte...',
    searchBtn: 'Caută',
    allCountries: 'Toate țările',
    pickupOnly: 'Doar ridicare colet personal',
    postListing: 'Postează Anunț',
    signIn: 'Autentificare',
    signInRegister: 'Autentificare / Înregistrare',
    authDemoNote: 'Autentificare prin Supabase (Google sau link pe email).',
    namePlaceholder: 'Numele tău (opțional)',
    emailPlaceholder: 'Adresă de email',
    continueWithEmail: 'Continuă cu Email',
    myAccount: 'Contul meu',
    createTitle: 'Creează un Anunț',
    editTitle: 'Editează Anunțul',
    cancelBtn: 'Anulează',
    listingTitleLabel: 'Titlul anunțului *',
    listingTitlePlaceholder: 'ex. Scânduri stejar, canapea, fereastră...',
    descriptionLabel: 'Descrie produsul, materialul sau starea acestuia...',
    photoLabel: 'Adaugă poză (max 10 MB, se comprimă automat)',
    removePhoto: 'Șterge poza',
    typeSale: 'De Vânzare',
    typeFree: 'Gratis / Donație',
    typeExchange: 'Schimb',
    typeBid: 'Licitație (BID)',
    startingBidLabel: 'Preț de pornire *',
    currencyLabel: 'Monedă',
    durationLabel: 'Durata licitației (60 min – 7 zile) *',
    unitMinutes: 'Minute (min 60)',
    unitHours: 'Ore (max 168)',
    unitDays: 'Zile (max 7)',
    confirmAuctionTitle: 'Confirmă detaliile licitației',
    confirmAuctionBtn: 'Da, publică licitația',
    placeBid: 'Licitează',
    bidTooLow: 'Suma licitată trebuie să fie mai mare de',
    bidPlaced: 'Ofertă plasată cu succes!',
    loginToBid: 'Te rugăm să te autentifici sau să îți faci cont pentru a licita.',
    priceLabel: 'Preț *',
    dimensionsLabel: 'Dimensiuni (opțional)',
    countryLabel: 'Țară *',
    cityLabel: 'Oraș *',
    postalCodeLabel: 'Cod Poștal',
    otherCountry: 'Alta (introdu manual)',
    customCountryPlaceholder: 'Scrie țara...',
    otherCity: 'Altul (introdu manual)',
    customCityPlaceholder: 'Scrie orașul sau satul...',
    publishBtn: 'Publică Anunțul',
    saveChangesBtn: 'Salvează modificările',
    noListingsYet: 'Încă nu sunt anunțuri în',
    postFirstListing: 'Postează Primul Anunț',
    allCategories: 'Toate',
    condNew: 'Nou',
    condLikeNew: 'Ca Nou',
    condGood: 'Stare Bună',
    condFair: 'Folosit - Acceptabil',
    condRepair: 'Necesită Reparații',
    terms: 'Termeni și Condiții',
    privacy: 'Politică de Confidențialitate (GDPR)',
    contact: 'Contact și Date Legale',
    explore: 'Explorează',
    legal: 'Legal',
    footerTagline: 'Platformă internațională de economie circulară.',
    cookieText: 'Folosim cookie-uri esențiale și stocare locală pentru a menține GOGOUSE funcțional. Citește',
    acceptAll: 'Acceptă Toate',
    essentialOnly: 'Doar Esențiale',
    aiSupport: 'Suport AI',
    askPlaceholder: 'Pune o întrebare...',
    messageSeller: 'Mesaj / Ofertă',
    makeOffer: 'Fă o Ofertă',
    minOfferError: 'Oferta trebuie să fie cel puțin 50% din prețul inițial',
    sendOffer: 'Trimite Oferta',
    acceptOffer: 'Acceptă',
    declineOffer: 'Refuză',
    offerAcceptedLabel: 'Acceptată ✅',
    offerDeclinedLabel: 'Refuzată ❌',
    offerAcceptedMsg: 'Ofertă acceptată ✅',
    offerDeclinedMsg: 'Ofertă refuzată ❌',
    sendMessage: 'Trimite',
    writeMessage: 'Scrie un mesaj vânzătorului...',
    offerSent: 'Ofertă trimisă vânzătorului!',
    loginToMessage: 'Te rugăm să te autentifici sau să îți faci cont pentru a trimite mesaje sau oferte.',
    reportListing: 'Raportează anunțul',
    reportSubmitted: 'Mulțumim. Raportul tău a fost înregistrat pentru verificare.',
    safetyNotice: 'Siguranță: Verifică materialele recuperate și electronicele înainte de utilizare. Nu trimite bani în avans în afara platformei.',
    backToMarketplace: 'Înapoi la Piață',
    edit: 'Editează',
    delete: 'Șterge',
    logOut: 'Deconectare',
    deleteAccount: 'Șterge contul',
    sellerLabel: 'Vânzător',
    noDescription: 'Nu există descriere.',
    tapToZoom: 'Apasă pentru zoom',
    zoom: 'Zoom',
    submitReport: 'Trimite raportul',
    noMessagesYet: 'Nu există mesaje încă. Scrie un salut sau trimite o ofertă!',
    openChat: 'Deschide chat',
    personalPickupLabel: 'Ridicare colet personal',
    personalPickupBadge: 'Ridicare colet personal',
    addToBundle: 'Adaugă la pachet',
    inBundle: 'În pachet',
    bundleTitle: 'Pachet & Transport',
    bundleEmpty: 'Adaugă mai multe anunțuri de la același vânzător pentru a plăti transportul o singură dată.',
    singleShippingNote: '1 singur transport / vânzător',
    requestBundle: 'Cere pachetul în chat',
    itemsLabel: 'produse',
    removeLabel: 'Scoate',
    clearBundle: 'Golește',
    bundleLabel: 'Pachet',
    chatRespectNotice: 'Te rugăm să păstrezi un ton respectuos: fără injurii, amenințări, hărțuire sau discriminare.',
    detectLocationBtn: 'Detectează țara / orașul',
    detectingLocation: 'Se detectează...',
    locationDetected: 'Locația a fost detectată! O poți modifica manual.',
    locationDenied: 'Locația nu este disponibilă. Alege manual.',
    shippingAddressTitle: 'Adresa mea de livrare (privată)',
    shippingAddressNote: 'Salvată local pe dispozitivul tău. Nu apare niciodată public pe anunțuri.',
    fullNameLabel: 'Nume și prenume',
    streetLabel: 'Stradă și număr',
    phoneLabel: 'Număr de telefon',
    saveAddressBtn: 'Salvează adresa',
    addressSavedToast: 'Adresa de livrare a fost salvată privat.',
    approxConversionNote: 'aprox.',
    followBtn: 'Urmărește',
    followingBtn: 'Urmărit',
    followingTab: 'Urmăriți',
    reviewsTab: 'Recenzii',
    reviewsTitle: 'Recenzii și Rating',
    leaveReview: 'Lasă o recenzie',
    reviewPlaceholder: 'Scrie experiența ta cu acest membru...',
    submitReview: 'Publică recenzia',
    noReviewsYet: 'Încă nu există recenzii.',
    profileAvatarTitle: 'Poză de profil și Username',
    uploadAvatar: 'Încarcă poză de profil',
    removeAvatar: 'Șterge poza',
    usernameLabel: 'Username',
    saveUsernameBtn: 'Salvează username',
    usernameCooldownNote: 'Poți schimba username-ul o singură dată la 30 de zile.',
    usernameUpdatedToast: 'Username actualizat!',
    reviewSubmittedToast: 'Recenzia a fost publicată!',
    loginRequiredAction: 'Te rugăm să te autentifici mai întâi.',
    savedTab: 'Salvate',
    daysLeftLabel: 'zile rămase',
  },
  da: {
    ...BASE_STRINGS,
    marketplace: 'Markedsplads',
    buildingMaterials: 'Byggematerialer',
    freeItems: 'Gratis',
    catFurniture: 'Møbler',
    catElectronics: 'Elektronik',
    catGarden: 'Have & Udendørs',
    catFashion: 'Tøj & Sko',
    catToys: 'Legetøj & Børn',
    catSports: 'Cykler & Sport',
    catBooks: 'Bøger & Kunst',
    catOther: 'Andet',
    heroTitle: 'Giv overskudsmaterialer og ting et nyt liv.',
    heroSubtitle: 'Køb, sælg, donér eller byt byggematerialer, værktøj og hverdagsting sikkert.',
    searchPlaceholder: 'Søg efter træ, vinduer, møbler, værktøj...',
    searchBtn: 'Søg',
    allCountries: 'Alle lande',
    pickupOnly: 'Kun personlig afhentning',
    postListing: 'Opret annonce',
    signIn: 'Log ind',
    myAccount: 'Min konto',
    createTitle: 'Opret en annonce',
    editTitle: 'Rediger annonce',
    cancelBtn: 'Anuller',
    listingTitleLabel: 'Annoncetitel *',
    descriptionLabel: 'Beskriv varen, materialet eller standen...',
    countryLabel: 'Land *',
    cityLabel: 'By *',
    postalCodeLabel: 'Postnummer',
    publishBtn: 'Udgiv annonce',
    saveChangesBtn: 'Gem ændringer',
    shippingAddressTitle: 'Min leveringsadresse (privat)',
    shippingAddressNote: 'Gemt lokalt på din enhed. Vises aldrig offentligt.',
    fullNameLabel: 'Fulde navn',
    streetLabel: 'Gade og husnummer',
    phoneLabel: 'Telefonnummer',
    saveAddressBtn: 'Gem adresse',
    addressSavedToast: 'Leveringsadresse gemt privat.',
    followBtn: 'Følg',
    followingBtn: 'Følger',
    followingTab: 'Følger',
    reviewsTab: 'Anmeldelser',
    savedTab: 'Gemt',
    daysLeftLabel: 'dage tilbage',
  },
  de: {
    ...BASE_STRINGS,
    marketplace: 'Marktplatz',
    buildingMaterials: 'Baumaterialien',
    freeItems: 'Kostenlos',
    catFurniture: 'Möbel',
    catElectronics: 'Elektronik',
    catGarden: 'Garten & Außen',
    catFashion: 'Mode & Schuhe',
    catToys: 'Spielzeug & Kinder',
    catSports: 'Fahrräder & Sport',
    catBooks: 'Bücher & Kunst',
    catOther: 'Sonstiges',
    heroTitle: 'Gib überschüssigen Materialien ein zweites Leben.',
    heroSubtitle: 'Baumaterialien, Werkzeuge und Alltagsgegenstände sicher kaufen, verkaufen, verschenken oder tauschen.',
    searchPlaceholder: 'Holz, Fenster, Möbel, Werkzeuge suchen...',
    searchBtn: 'Suchen',
    allCountries: 'Alle Länder',
    pickupOnly: 'Nur Selbstabholung',
    postListing: 'Inserat aufgeben',
    signIn: 'Anmelden',
    myAccount: 'Mein Konto',
    createTitle: 'Inserat erstellen',
    editTitle: 'Inserat bearbeiten',
    cancelBtn: 'Abbrechen',
    listingTitleLabel: 'Titel des Inserats *',
    descriptionLabel: 'Beschreibe den Artikel, das Material oder den Zustand...',
    countryLabel: 'Land *',
    cityLabel: 'Stadt *',
    postalCodeLabel: 'Postleitzahl',
    publishBtn: 'Inserat veröffentlichen',
    saveChangesBtn: 'Änderungen speichern',
    shippingAddressTitle: 'Meine Lieferadresse (privat)',
    shippingAddressNote: 'Lokal auf deinem Gerät gespeichert. Niemals öffentlich sichtbar.',
    fullNameLabel: 'Vollständiger Name',
    streetLabel: 'Straße und Hausnummer',
    phoneLabel: 'Telefonnummer',
    saveAddressBtn: 'Adresse speichern',
    addressSavedToast: 'Lieferadresse privat gespeichert.',
    followBtn: 'Folgen',
    followingBtn: 'Folge ich',
    followingTab: 'Gefolgt',
    reviewsTab: 'Bewertungen',
    savedTab: 'Gespeichert',
    daysLeftLabel: 'Tage übrig',
  },
  no: {
    ...BASE_STRINGS,
    marketplace: 'Markedsplass',
    buildingMaterials: 'Byggematerialer',
    freeItems: 'Gratis',
    catFurniture: 'Møbler',
    catElectronics: 'Elektronikk',
    catGarden: 'Hage & Ute',
    catFashion: 'Klær & Sko',
    catToys: 'Leker & Barn',
    catSports: 'Sykler & Sport',
    catBooks: 'Bøker & Kunst',
    catOther: 'Annet',
    heroTitle: 'Gi overskuddsmaterialer og ting et nytt liv.',
    heroSubtitle: 'Kjøp, selg, gi bort eller bytt byggematerialer, verktøy og hverdagsvarer trygt.',
    searchPlaceholder: 'Søk etter treverk, vinduer, møbler, verktøy...',
    searchBtn: 'Søk',
    allCountries: 'Alle land',
    pickupOnly: 'Kun personlig henting',
    postListing: 'Legg ut annonse',
    signIn: 'Logg inn',
    myAccount: 'Min konto',
    createTitle: 'Opprett annonse',
    editTitle: 'Rediger annonse',
    cancelBtn: 'Avbryt',
    publishBtn: 'Publiser annonse',
    saveChangesBtn: 'Lagre endringer',
    shippingAddressTitle: 'Min leveringsadresse (privat)',
    fullNameLabel: 'Fullt navn',
    streetLabel: 'Gate og nummer',
    phoneLabel: 'Telefonnummer',
    saveAddressBtn: 'Lagre adresse',
    followBtn: 'Følg',
    followingBtn: 'Følger',
    followingTab: 'Følger',
    reviewsTab: 'Vurderinger',
    savedTab: 'Lagret',
    daysLeftLabel: 'dager igjen',
  },
  sv: {
    ...BASE_STRINGS,
    marketplace: 'Marknadsplats',
    buildingMaterials: 'Byggmaterial',
    freeItems: 'Gratis',
    catFurniture: 'Möbler',
    catElectronics: 'Elektronik',
    catGarden: 'Trädgård & Ute',
    catFashion: 'Kläder & Skor',
    catToys: 'Leksaker & Barn',
    catSports: 'Cyklar & Sport',
    catBooks: 'Böcker & Konst',
    catOther: 'Övrigt',
    heroTitle: 'Ge överblivet material ett nytt liv.',
    heroSubtitle: 'Köp, sälj, skänk eller byt byggmaterial, verktyg och vardagsprylar tryggt.',
    searchPlaceholder: 'Sök trä, fönster, möbler, verktyg...',
    searchBtn: 'Sök',
    allCountries: 'Alla länder',
    pickupOnly: 'Endast upphämtning',
    postListing: 'Skapa annons',
    signIn: 'Logga in',
    myAccount: 'Mitt konto',
    createTitle: 'Skapa annons',
    editTitle: 'Redigera annons',
    cancelBtn: 'Avbryt',
    publishBtn: 'Publicera annons',
    saveChangesBtn: 'Spara ändringar',
    shippingAddressTitle: 'Min leveransadress (privat)',
    fullNameLabel: 'Fullständigt namn',
    streetLabel: 'Gata och nummer',
    phoneLabel: 'Telefonnummer',
    saveAddressBtn: 'Spara adress',
    followBtn: 'Följ',
    followingBtn: 'Följer',
    followingTab: 'Följer',
    reviewsTab: 'Omdömen',
    savedTab: 'Sparade',
    daysLeftLabel: 'dagar kvar',
  },
  nl: {
    ...BASE_STRINGS,
    marketplace: 'Marktplaats',
    buildingMaterials: 'Bouwmaterialen',
    freeItems: 'Gratis',
    catFurniture: 'Meubels',
    catElectronics: 'Elektronica',
    catGarden: 'Tuin & Buiten',
    catFashion: 'Kleding & Schoenen',
    catToys: 'Speelgoed & Kinderen',
    catSports: 'Fietsen & Sport',
    catBooks: 'Boeken & Kunst',
    catOther: 'Overig',
    heroTitle: 'Geef restmaterialen en spullen een tweede leven.',
    searchPlaceholder: 'Zoek hout, ramen, meubels, gereedschap...',
    searchBtn: 'Zoeken',
    postListing: 'Plaats advertentie',
    signIn: 'Inloggen',
    myAccount: 'Mijn account',
    shippingAddressTitle: 'Mijn bezorgadres (privé)',
    saveAddressBtn: 'Adres opslaan',
  },
  fr: {
    ...BASE_STRINGS,
    marketplace: 'Marché',
    buildingMaterials: 'Matériaux de construction',
    freeItems: 'Gratuit',
    catFurniture: 'Meubles',
    catElectronics: 'Électronique',
    catGarden: 'Jardin & Extérieur',
    catFashion: 'Mode & Chaussures',
    catToys: 'Jouets & Enfants',
    catSports: 'Vélos & Sport',
    catBooks: 'Livres & Art',
    catOther: 'Autre',
    heroTitle: 'Offrez une seconde vie aux matériaux et objets.',
    searchPlaceholder: 'Rechercher bois, fenêtres, meubles, outils...',
    searchBtn: 'Rechercher',
    postListing: 'Publier une annonce',
    signIn: 'Connexion',
    myAccount: 'Mon compte',
    shippingAddressTitle: 'Mon adresse de livraison (privée)',
    saveAddressBtn: 'Enregistrer l’adresse',
  },
  es: {
    ...BASE_STRINGS,
    marketplace: 'Mercado',
    buildingMaterials: 'Materiales de construcción',
    freeItems: 'Gratis',
    catFurniture: 'Muebles',
    catElectronics: 'Electrónica',
    catGarden: 'Jardín y Exterior',
    catFashion: 'Moda y Calzado',
    catToys: 'Juguetes y Niños',
    catSports: 'Bicicletas y Deporte',
    catBooks: 'Libros y Arte',
    catOther: 'Otros',
    heroTitle: 'Dale una segunda vida a materiales y objetos.',
    searchPlaceholder: 'Buscar madera, ventanas, muebles, herramientas...',
    searchBtn: 'Buscar',
    postListing: 'Publicar anuncio',
    signIn: 'Iniciar sesión',
    myAccount: 'Mi cuenta',
    shippingAddressTitle: 'Mi dirección de envío (privada)',
    saveAddressBtn: 'Guardar dirección',
  },
  it: {
    ...BASE_STRINGS,
    marketplace: 'Mercatino',
    buildingMaterials: 'Materiali edili',
    freeItems: 'Gratis',
    catFurniture: 'Mobili',
    catElectronics: 'Elettronica',
    catGarden: 'Giardino e Esterni',
    catFashion: 'Moda e Scarpe',
    catToys: 'Giochi e Bambini',
    catSports: 'Bici e Sport',
    catBooks: 'Libri e Arte',
    catOther: 'Altro',
    heroTitle: 'Dona una nuova vita a materiali e oggetti.',
    searchPlaceholder: 'Cerca legno, finestre, mobili, attrezzi...',
    searchBtn: 'Cerca',
    postListing: 'Pubblica annuncio',
    signIn: 'Accedi',
    myAccount: 'Il mio account',
    shippingAddressTitle: 'Il mio indirizzo di spedizione (privato)',
    saveAddressBtn: 'Salva indirizzo',
  },
  pt: {
    ...BASE_STRINGS,
    marketplace: 'Mercado',
    buildingMaterials: 'Materiais de construção',
    freeItems: 'Grátis',
    catFurniture: 'Móveis',
    catElectronics: 'Eletrónica',
    catGarden: 'Jardim e Exterior',
    catFashion: 'Moda e Calçado',
    catToys: 'Brinquedos e Crianças',
    catSports: 'Bicicletas e Desporto',
    catBooks: 'Livros e Arte',
    catOther: 'Outros',
    heroTitle: 'Dê uma nova vida a materiais e artigos.',
    searchPlaceholder: 'Pesquisar madeira, janelas, móveis, ferramentas...',
    searchBtn: 'Pesquisar',
    postListing: 'Publicar anúncio',
    signIn: 'Entrar',
    myAccount: 'A minha conta',
    shippingAddressTitle: 'A minha morada de entrega (privada)',
    saveAddressBtn: 'Guardar morada',
  },
  pl: {
    ...BASE_STRINGS,
    marketplace: 'Rynek',
    buildingMaterials: 'Materiały budowlane',
    freeItems: 'Za darmo',
    catFurniture: 'Meble',
    catElectronics: 'Elektronika',
    catGarden: 'Ogród i zewnątrz',
    catFashion: 'Moda i obuwie',
    catToys: 'Zabawki i dzieci',
    catSports: 'Rowery i sport',
    catBooks: 'Książki i sztuka',
    catOther: 'Inne',
    heroTitle: 'Daj materiałom i przedmiotom drugie życie.',
    searchPlaceholder: 'Szukaj drewna, okien, mebli, narzędzi...',
    searchBtn: 'Szukaj',
    postListing: 'Dodaj ogłoszenie',
    signIn: 'Zaloguj się',
    myAccount: 'Moje konto',
    shippingAddressTitle: 'Mój adres dostawy (prywatny)',
    saveAddressBtn: 'Zapisz adres',
  },
  bg: {
    ...BASE_STRINGS,
    marketplace: 'Пазар',
    buildingMaterials: 'Строителни материали',
    freeItems: 'Безплатно',
    searchBtn: 'Търси',
    postListing: 'Публикувай обява',
    signIn: 'Вход',
    myAccount: 'Моят профил',
    shippingAddressTitle: 'Моят адрес за доставка (личен)',
    saveAddressBtn: 'Запази адреса',
  },
  sr: {
    ...BASE_STRINGS,
    marketplace: 'Berza',
    buildingMaterials: 'Građevinski materijal',
    freeItems: 'Besplatno',
    searchBtn: 'Pretraži',
    postListing: 'Objavi oglas',
    signIn: 'Prijava',
    myAccount: 'Moj nalog',
    shippingAddressTitle: 'Moja adresa za isporuku (privatno)',
    saveAddressBtn: 'Sačuvaj adresu',
  },
};

const SUBCATEGORY_TRANSLATIONS = {
  ro: {
    'Timber and wood': 'Cherestea și lemn',
    'Bricks & blocks': 'Cărămizi și blocuri',
    'Doors & windows': 'Uși și ferestre',
    'Tiles & flooring': 'Gresie, faianță și parchet',
    'Tools & hardware': 'Unelte și feronerie',
    'Tables & chairs': 'Mese și scaune',
    'Sofas & beds': 'Canapele și paturi',
    'Wardrobes': 'Dulapuri',
    'Outdoor furniture': 'Mobilier exterior',
    'Home appliances': 'Electrocasnice',
    'Lighting': 'Iluminat',
    'Computers & phones': 'Calculatoare și telefoane',
    'Audio': 'Audio',
    'Plants & soil': 'Plante și pământ',
    'Fencing': 'Garduri',
    'Garden tools': 'Unelte de grădină',
    'Greenhouses': 'Sere',
    'Clothes': 'Haine',
    'Sneakers & shoes': 'Adidași și încălțăminte',
    'Bags & accessories': 'Genți și accesorii',
    'Toys & games': 'Jucării și jocuri',
    'Baby gear': 'Articole bebeluși',
    'Kids furniture': 'Mobilier copii',
    'Bicycles': 'Biciclete',
    'Scooters': 'Trotinete',
    'Fitness & outdoor': 'Fitness și exterior',
    'Books': 'Cărți',
    'Paintings & art': 'Tablouri și artă',
    'Collectibles': 'Colecții',
    'General': 'General',
    'Misc': 'Diverse',
  },
};

const INITIAL_LISTINGS = [
  {
    id: 'l1',
    title: 'Solid Oak Timber Planks (12 pcs)',
    category: 'building',
    subcategory: 'Timber and wood',
    type: 'sale',
    price: 1200,
    currency: 'NOK',
    condition: 'Good Condition',
    dimensions: '240 x 20 x 4 cm',
    country: 'Norway',
    city: 'Oslo',
    postalCode: '0150',
    description: 'Leftover dry oak planks from a home renovation. Stored indoors.',
    likes: 14,
    seller: 'Henrik B.',
    personalPickup: true,
  },
  {
    id: 'l2',
    title: 'Free Red Bricks (~150 pcs)',
    category: 'building',
    subcategory: 'Bricks & blocks',
    type: 'free',
    price: 0,
    currency: 'RON',
    condition: 'Used - Fair',
    dimensions: 'Standard',
    country: 'Romania',
    city: 'Cluj-Napoca',
    postalCode: '400001',
    description: 'Clean reclaimed bricks ready for pickup. Great for garden paths or walls.',
    likes: 28,
    seller: 'Andrei M.',
    personalPickup: true,
  },
  {
    id: 'l3',
    title: 'Double-Glazed Wooden Window Frame',
    category: 'building',
    subcategory: 'Doors & windows',
    type: 'sale',
    price: 85,
    currency: 'EUR',
    condition: 'Like New',
    dimensions: '120 x 140 cm',
    country: 'Germany',
    city: 'Berlin',
    postalCode: '10115',
    description: 'Removed during extension work. Glass is intact, seal works great.',
    likes: 9,
    seller: 'Lukas K.',
    personalPickup: false,
  },
];

function safeLoad(key, fallback) {
  try {
    if (typeof window === 'undefined') return fallback;
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeSave(key, value) {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {}
}

function compressImage(file, maxDim = 1200, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function compressImageToBlob(file, maxDim = 512, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => (blob ? resolve(blob) : reject(new Error('Compression failed'))),
          'image/jpeg',
          quality
        );
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function mapSupabaseListing(row) {
  return {
    id: row.id,
    user_id: row.user_id,
    title: row.title || 'Listing',
    category: row.category || 'building',
    subcategory: row.subcategory || 'General',
    type: row.is_auction ? 'bid' : Number(row.price) === 0 ? 'free' : 'sale',
    price: Number(row.price) || 0,
    currency: row.currency || 'EUR',
    currentBid: Number(row.price) || 0,
    bidCount: 0,
    endsAt: row.auction_ends_at ? new Date(row.auction_ends_at).getTime() : null,
    durationLabel: row.is_auction ? 'Auction' : '',
    condition: row.condition || 'Good Condition',
    dimensions: row.dimensions || '',
    country: row.country || 'Europe',
    city: row.city || 'Online',
    postalCode: row.postal_code || '',
    description: row.description || '',
    image: row.image_url || '',
    likes: 0,
    seller: row.seller_name || 'Verified Member',
    personalPickup: Boolean(row.personal_pickup),
  };
}

function GogouseLogo({ light = false, showSlogan = false }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${light ? 'bg-[#F5F0E6] text-[#1B4332]' : 'bg-[#1B4332] text-[#F5F0E6]'}`}>
        <Recycle className="w-5 h-5" />
      </div>
      <div className="flex flex-col leading-none">
        <span className={`font-extrabold text-xl tracking-tight ${light ? 'text-[#F5F0E6]' : 'text-[#1B4332]'}`}>
          GOGOUSE
        </span>
        {showSlogan && (
          <span className={`text-[9px] uppercase tracking-widest mt-0.5 ${light ? 'text-[#F5F0E6]/75' : 'text-[#52796F]'}`}>
            Give It Another Life
          </span>
        )}
      </div>
    </div>
  );
}

const USERNAME_COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000;

export default function App() {
  const [currentView, setCurrentView] = useState('marketplace');
  const [profileTab, setProfileTab] = useState('sells');
  const [language, setLanguage] = useState(() => safeLoad('gogouse_lang', 'en'));
  const [accountCountry, setAccountCountry] = useState(() => safeLoad('gogouse_account_country', 'Denmark'));
  const [preferredCurrency, setPreferredCurrency] = useState(() => safeLoad('gogouse_currency', 'DKK'));
  const [shippingAddress, setShippingAddress] = useState(() =>
    safeLoad('gogouse_shipping_address', {
      fullName: '',
      street: '',
      city: '',
      postalCode: '',
      country: safeLoad('gogouse_account_country', 'Denmark'),
      phone: '',
    })
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [countryFilter, setCountryFilter] = useState('all');
  const [pickupOnly, setPickupOnly] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeType, setActiveType] = useState('all');
  const [listings, setListings] = useState(() => safeLoad('gogouse_listings', INITIAL_LISTINGS));
  const [ownedIds, setOwnedIds] = useState(() => safeLoad('gogouse_owned_ids', []));
  const [savedIds, setSavedIds] = useState(() => safeLoad('gogouse_saved', []));
  const [likedIds, setLikedIds] = useState(() => safeLoad('gogouse_liked', []));
  const [bundleIds, setBundleIds] = useState(() => safeLoad('gogouse_bundle', []));
  const [bundleOpen, setBundleOpen] = useState(false);
  const [user, setUser] = useState(() => safeLoad('gogouse_user', null));
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authName, setAuthName] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [deleteAccountModal, setDeleteAccountModal] = useState(false);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [toast, setToast] = useState(null);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [locLoading, setLocLoading] = useState(false);

  const [userAvatar, setUserAvatar] = useState(() => {
    const saved = safeLoad('gogouse_avatar', '');
    return saved && !String(saved).startsWith('data:') ? saved : '';
  });
  const [usernameInput, setUsernameInput] = useState(() => safeLoad('gogouse_user', null)?.name || '');
  const [lastUsernameChangeAt, setLastUsernameChangeAt] = useState(() => safeLoad('gogouse_last_username_change', null));

  const [followingMap, setFollowingMap] = useState(() => safeLoad('gogouse_following', {}));
  const [reviews, setReviews] = useState(() => safeLoad('gogouse_reviews', []));
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const [editingListingId, setEditingListingId] = useState(null);
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState('building');
  const [formSubcategory, setFormSubcategory] = useState('Timber and wood');
  const [formDescription, setFormDescription] = useState('');
  const [formType, setFormType] = useState('sale');
  const [formPrice, setFormPrice] = useState('1');
  const [formCurrency, setFormCurrency] = useState(() => safeLoad('gogouse_currency', 'DKK'));
  const [formCondition, setFormCondition] = useState('Good Condition');
  const [formDimensions, setFormDimensions] = useState('');
  const [formCountry, setFormCountry] = useState(() => safeLoad('gogouse_account_country', 'Denmark'));
  const [customCountry, setCustomCountry] = useState('');
  const [formCity, setFormCity] = useState(() => GEO_DATA[safeLoad('gogouse_account_country', 'Denmark')]?.[0] || 'Copenhagen');
  const [customCity, setCustomCity] = useState('');
  const [formPostalCode, setFormPostalCode] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formPersonalPickup, setFormPersonalPickup] = useState(false);

  const [formBidDurationValue, setFormBidDurationValue] = useState('24');
  const [formBidDurationUnit, setFormBidDurationUnit] = useState('hours');
  const [pendingAuctionConfirm, setPendingAuctionConfirm] = useState(null);
  const [activeBidItem, setActiveBidItem] = useState(null);
  const [bidAmount, setBidAmount] = useState('');
  const [bidError, setBidError] = useState('');

  const [detailItem, setDetailItem] = useState(null);
  const [reportItem, setReportItem] = useState(null);
  const [reportReason, setReportReason] = useState(REPORT_REASONS[0]);
  const [reportNote, setReportNote] = useState('');
  const [reports, setReports] = useState(() => safeLoad('gogouse_reports', []));

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');

  const [supportOpen, setSupportOpen] = useState(false);
  const [supportInput, setSupportInput] = useState('');
  const [supportMessages, setSupportMessages] = useState([
    { id: 's1', fromBot: true, text: 'Hi! I am the GOGOUSE AI Support Assistant.' },
  ]);

  const [cookieConsent, setCookieConsent] = useState(() => {
    try {
      return typeof window !== 'undefined' ? window.localStorage.getItem('gogouse_cookie_consent') : null;
    } catch {
      return null;
    }
  });

  const [activeChatItem, setActiveChatItem] = useState(null);
  const [chatMessages, setChatMessages] = useState(() => safeLoad('gogouse_chats', {}));
  const [chatInput, setChatInput] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [offerError, setOfferError] = useState('');
  const [offerDecisions, setOfferDecisions] = useState(() => safeLoad('gogouse_offer_decisions', {}));

  useEffect(() => { safeSave('gogouse_lang', language); }, [language]);
  useEffect(() => { safeSave('gogouse_account_country', accountCountry); }, [accountCountry]);
  useEffect(() => { safeSave('gogouse_currency', preferredCurrency); }, [preferredCurrency]);
  useEffect(() => { safeSave('gogouse_shipping_address', shippingAddress); }, [shippingAddress]);
  useEffect(() => { safeSave('gogouse_listings', listings); }, [listings]);
  useEffect(() => { safeSave('gogouse_owned_ids', ownedIds); }, [ownedIds]);
  useEffect(() => { safeSave('gogouse_saved', savedIds); }, [savedIds]);
  useEffect(() => { safeSave('gogouse_liked', likedIds); }, [likedIds]);
  useEffect(() => { safeSave('gogouse_bundle', bundleIds); }, [bundleIds]);
  useEffect(() => { safeSave('gogouse_user', user); }, [user]);
  useEffect(() => { safeSave('gogouse_chats', chatMessages); }, [chatMessages]);
  useEffect(() => { safeSave('gogouse_reports', reports); }, [reports]);
  useEffect(() => { safeSave('gogouse_offer_decisions', offerDecisions); }, [offerDecisions]);
  useEffect(() => { safeSave('gogouse_avatar', userAvatar); }, [userAvatar]);
  useEffect(() => { safeSave('gogouse_last_username_change', lastUsernameChangeAt); }, [lastUsernameChangeAt]);
  useEffect(() => { safeSave('gogouse_following', followingMap); }, [followingMap]);
  useEffect(() => { safeSave('gogouse_reviews', reviews); }, [reviews]);

  useEffect(() => {
    if (user?.name) setUsernameInput(user.name);
  }, [user?.name]);

  useEffect(() => {
    const id = setInterval(() => setNowTick(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let mounted = true;
    const mapSessionUser = (sessionUser) => {
      if (!sessionUser) return null;
      const meta = sessionUser.user_metadata || {};
      return {
        id: sessionUser.id,
        name: meta.full_name || meta.name || (sessionUser.email ? sessionUser.email.split('@')[0] : 'Member'),
        email: sessionUser.email || '',
        provider: sessionUser.app_metadata?.provider || 'supabase',
      };
    };

    const hydrateProfileFromDb = async (sessionUser) => {
      if (!sessionUser?.id) return;
      const meta = sessionUser.user_metadata || {};
      const fallbackName =
        meta.full_name || meta.name || (sessionUser.email ? sessionUser.email.split('@')[0] : 'Member');

      const { data: profile, error } = await supabase
        .from('profiles')
        .select('username, avatar_url, last_username_change')
        .eq('id', sessionUser.id)
        .maybeSingle();

      if (!mounted || error) return;

      const resolvedName = profile?.username || fallbackName;
      const resolvedAvatar =
        profile?.avatar_url && !String(profile.avatar_url).startsWith('data:')
          ? profile.avatar_url
          : '';

      setUser((prev) => ({
        id: sessionUser.id,
        name: resolvedName,
        email: sessionUser.email || prev?.email || '',
        provider: sessionUser.app_metadata?.provider || prev?.provider || 'supabase',
      }));
      setUsernameInput(resolvedName);
      setUserAvatar(resolvedAvatar);
      setLastUsernameChangeAt(profile?.last_username_change || null);
    };

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const sessionUser = data?.session?.user;
      if (sessionUser) {
        setUser(mapSessionUser(sessionUser));
        hydrateProfileFromDb(sessionUser);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const sessionUser = session?.user || null;
      setUser(sessionUser ? mapSessionUser(sessionUser) : null);
      if (sessionUser) {
        hydrateProfileFromDb(sessionUser);
      } else {
        setUserAvatar('');
        setLastUsernameChangeAt(null);
      }
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    supabase
      .from('listings')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!mounted || error || !Array.isArray(data) || data.length === 0) return;
        const dbItems = data.map(mapSupabaseListing);
        setListings((prev) => {
          const dbIds = new Set(dbItems.map((i) => i.id));
          const localOnly = prev.filter((i) => !dbIds.has(i.id) && String(i.id).startsWith('l-'));
          return [...dbItems, ...localOnly];
        });
      });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    let mounted = true;
    supabase
      .from('reviews')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!mounted || error || !Array.isArray(data) || data.length === 0) return;
        const mapped = data.map((r) => ({
          id: r.id,
          targetKey: r.target_key,
          targetName: r.target_name || r.target_key,
          reviewerId: r.reviewer_id,
          reviewerName: r.reviewer_name || 'Member',
          rating: Number(r.rating) || 5,
          comment: r.comment || '',
          createdAt: r.created_at || new Date().toISOString(),
        }));
        setReviews((prev) => {
          const ids = new Set(mapped.map((x) => x.id));
          return [...mapped, ...prev.filter((x) => !ids.has(x.id))];
        });
      });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!activeChatItem || !user) return;
    let active = true;

    const loadMessages = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('listing_id', String(activeChatItem.id))
        .order('created_at', { ascending: true });

      if (!active || error || !Array.isArray(data)) return;
      const mapped = data.map((m) => ({
        id: m.id,
        fromMe: m.sender_id === user.id,
        senderName: m.sender_name,
        text: m.content,
        isOffer: Boolean(m.is_offer),
      }));
      setChatMessages((prev) => ({ ...prev, [activeChatItem.id]: mapped }));
    };

    loadMessages();

    const channel = supabase
      .channel(`chat-${activeChatItem.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `listing_id=eq.${String(activeChatItem.id)}` },
        (payload) => {
          const m = payload.new;
          setChatMessages((prev) => {
            const list = prev[activeChatItem.id] || [];
            if (list.some((x) => x.id === m.id)) return prev;
            return {
              ...prev,
              [activeChatItem.id]: [
                ...list,
                { id: m.id, fromMe: m.sender_id === user.id, senderName: m.sender_name, text: m.content, isOffer: Boolean(m.is_offer) },
              ],
            };
          });
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [activeChatItem, user]);

  const t = { ...BASE_STRINGS, ...(UI_STRINGS[language] || {}) };
  const termsText = TERMS_TRANSLATIONS[language] || BASE_TERMS_SECTIONS;
  const translateSubcategory = (sub) => (SUBCATEGORY_TRANSLATIONS[language] && SUBCATEGORY_TRANSLATIONS[language][sub]) || sub;
  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3200); };

  const formatConvertedPrice = (amount, sourceCurrency = 'EUR') => {
    const src = sourceCurrency || 'EUR';
    const converted = convertCurrency(amount, src, preferredCurrency);
    return formatPrice(converted, preferredCurrency);
  };

  // Proprietatea nu mai depinde doar de numele curent (username), ca să nu dispară după schimbarea username-ului
  const isOwner = (item) => {
    if (!item) return false;
    if (ownedIds.includes(item.id)) return true;
    if (user?.id && item.user_id) return item.user_id === user.id;
    return false;
  };

  const getSellerKey = (item) => item.user_id || item.seller || 'seller';

  const getSellerRatingStats = (targetKey) => {
    const list = reviews.filter((r) => r.targetKey === targetKey);
    if (!list.length) return { avg: 0, count: 0, list: [] };
    const sum = list.reduce((acc, r) => acc + (Number(r.rating) || 0), 0);
    return { avg: (sum / list.length).toFixed(1), count: list.length, list };
  };

  const toggleFollowSeller = async (item) => {
    if (!user) {
      setAuthModalOpen(true);
      return showToast(t.loginRequiredAction);
    }
    const key = getSellerKey(item);
    if (isOwner(item)) return;

    const currentlyFollowing = Boolean(followingMap[key]);
    if (currentlyFollowing) {
      setFollowingMap((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
      if (user.id) {
        await supabase.from('follows').delete().eq('follower_id', user.id).eq('target_key', key);
      }
      showToast(`${t.followBtn}: ${item.seller}`);
    } else {
      setFollowingMap((prev) => ({ ...prev, [key]: item.seller || 'Member' }));
      if (user.id) {
        await supabase.from('follows').upsert({ follower_id: user.id, target_key: key, target_name: item.seller || 'Member' });
      }
      showToast(`${t.followingBtn}: ${item.seller}`);
    }
  };

  const handleSubmitReview = async (e, targetItem) => {
    e.preventDefault();
    if (!user) {
      setAuthModalOpen(true);
      return showToast(t.loginRequiredAction);
    }
    const key = getSellerKey(targetItem);
    const newRev = {
      id: `rev-${Date.now()}`,
      targetKey: key,
      targetName: targetItem.seller || 'Member',
      reviewerId: user.id || 'local',
      reviewerName: user.name || 'Member',
      rating: Number(reviewRating) || 5,
      comment: reviewComment.trim(),
      createdAt: new Date().toISOString(),
    };
    setReviews((prev) => [newRev, ...prev]);
    setReviewComment('');
    setReviewRating(5);
    showToast(t.reviewSubmittedToast);

    if (user.id) {
      await supabase.from('reviews').insert({
        target_key: key,
        target_name: targetItem.seller || 'Member',
        reviewer_id: user.id,
        reviewer_name: user.name || 'Member',
        rating: newRev.rating,
        comment: newRev.comment,
      });
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) return showToast('Max 10 MB');
    if (!user?.id) {
      setAuthModalOpen(true);
      return showToast(t.loginRequiredAction);
    }
    try {
      const blob = await compressImageToBlob(file, 512, 0.82);
      const filePath = `${user.id}/avatar.jpg`;
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, blob, { contentType: 'image/jpeg', upsert: true, cacheControl: '3600' });
      if (uploadError) return showToast(`Avatar upload: ${uploadError.message}`);

      const { data: publicData } = supabase.storage.from('avatars').getPublicUrl(filePath);
      const { error: profileError } = await supabase.from('profiles').upsert({
        id: user.id,
        username: user.name,
        avatar_url: publicData.publicUrl,
        updated_at: new Date().toISOString(),
      });
      if (profileError) return showToast(`Profile save: ${profileError.message}`);

      setUserAvatar(`${publicData.publicUrl}?t=${Date.now()}`);
      showToast(t.uploadAvatar);
    } catch {
      showToast('Image error');
    }
  };

  const handleRemoveAvatar = async () => {
    setUserAvatar('');
    if (!user?.id) return;
    await supabase.storage.from('avatars').remove([`${user.id}/avatar.jpg`]);
    await supabase.from('profiles').update({ avatar_url: null, updated_at: new Date().toISOString() }).eq('id', user.id);
  };

  const remainingUsernameDays = useMemo(() => {
    if (!lastUsernameChangeAt) return 0;
    const elapsed = Date.now() - new Date(lastUsernameChangeAt).getTime();
    if (elapsed >= USERNAME_COOLDOWN_MS) return 0;
    return Math.ceil((USERNAME_COOLDOWN_MS - elapsed) / (24 * 60 * 60 * 1000));
  }, [lastUsernameChangeAt, nowTick]);

  const handleSaveUsername = async (e) => {
    e.preventDefault();
    const clean = usernameInput.trim();
    if (!clean || clean.length < 2) return;
    if (remainingUsernameDays > 0) {
      return showToast(`${t.usernameCooldownNote} (${remainingUsernameDays} ${t.daysLeftLabel})`);
    }
    const nowIso = new Date().toISOString();
    const cleanAvatarUrl =
      userAvatar && !String(userAvatar).startsWith('data:')
        ? String(userAvatar).split('?')[0]
        : null;

    if (user?.id) {
      await supabase.auth.updateUser({ data: { full_name: clean } });
      const { error } = await supabase.from('profiles').upsert({
        id: user.id,
        username: clean,
        avatar_url: cleanAvatarUrl,
        last_username_change: nowIso,
        updated_at: nowIso,
      });
      if (error) return showToast(`Profile save: ${error.message}`);
    }

    setUser((prev) => (prev ? { ...prev, name: clean } : { id: `local-${Date.now()}`, name: clean, email: '' }));
    setLastUsernameChangeAt(nowIso);
    // Actualizăm numele afișat pe anunțurile proprii fără a pierde user_id / ownedIds
    setListings((prev) =>
      prev.map((item) => (isOwner(item) ? { ...item, seller: clean } : item))
    );
    showToast(t.usernameUpdatedToast);
  };

  const myListings = useMemo(() => listings.filter((item) => isOwner(item)), [listings, user, ownedIds]);
  const savedListings = useMemo(() => listings.filter((item) => savedIds.includes(item.id)), [listings, savedIds]);
  const myReviews = useMemo(() => {
    if (!user) return [];
    const keys = new Set([user.id, user.name].filter(Boolean));
    return reviews.filter((r) => keys.has(r.targetKey) || r.reviewerId === user.id);
  }, [reviews, user]);

  const myOrders = useMemo(() => {
    const items = [];
    Object.entries(chatMessages || {}).forEach(([listingId, msgs]) => {
      if (msgs.some((m) => m.isOffer)) {
        const listing = listings.find((l) => l.id === listingId);
        if (listing) items.push({ listing, messages: msgs.filter((m) => m.isOffer) });
      }
    });
    return items;
  }, [chatMessages, listings]);

  const bundleGroups = useMemo(() => {
    const groups = {};
    bundleIds.forEach((id) => {
      const item = listings.find((l) => l.id === id);
      if (!item) return;
      const key = item.user_id || item.seller || 'seller';
      const itemCur = item.currency || getCurrencyForCountry(item.country);
      const converted = convertCurrency(item.price, itemCur, preferredCurrency);
      if (!groups[key]) groups[key] = { sellerKey: key, sellerName: item.seller || 'Seller', currency: preferredCurrency, items: [], total: 0 };
      groups[key].items.push({ ...item, displayPrice: converted });
      groups[key].total += converted;
    });
    return Object.values(groups);
  }, [bundleIds, listings, preferredCurrency]);

  const toggleBundle = (id) => {
    setBundleIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      showToast(t.inBundle);
      return [...prev, id];
    });
  };

  const openChatForItem = (item) => {
    if (!user) {
      setAuthModalOpen(true);
      showToast(t.loginToMessage);
      return;
    }
    setActiveChatItem(item);
    setOfferError('');
    setChatInput('');
    setOfferPrice(item.type === 'sale' ? String(Math.round(item.price * 0.8)) : '');
  };

  const handleRequestBundle = (group) => {
    if (!group.items.length) return;
    if (!user) {
      setBundleOpen(false);
      setAuthModalOpen(true);
      showToast(t.loginToMessage);
      return;
    }
    const firstItem = group.items[0];
    const titles = group.items.map((i) => `${i.title} (${formatPrice(i.displayPrice, group.currency)})`).join(', ');
    setBundleOpen(false);
    openChatForItem(firstItem);
    setChatInput(`${t.bundleLabel} (${group.items.length} ${t.itemsLabel}): ${titles} — ${formatPrice(group.total, group.currency)} (${t.singleShippingNote})`);
  };

  const handleDetectLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      showToast(t.locationDenied);
      return;
    }
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10&addressdetails=1`);
          const data = await res.json();
          const addr = data?.address || {};
          const detectedCountry = addr.country || '';
          const detectedCity = addr.city || addr.town || addr.village || addr.municipality || '';
          const detectedPostal = addr.postcode || '';
          const matchedCountryKey = Object.keys(GEO_DATA).find((c) => c.toLowerCase() === detectedCountry.toLowerCase());
          if (matchedCountryKey) {
            setFormCountry(matchedCountryKey);
            setAccountCountry(matchedCountryKey);
            const nextCur = getCurrencyForCountry(matchedCountryKey);
            setFormCurrency(nextCur);
            setPreferredCurrency(nextCur);
            setCustomCountry('');
            const cities = GEO_DATA[matchedCountryKey] || [];
            const matchedCity = cities.find((ct) => ct.toLowerCase() === detectedCity.toLowerCase());
            if (matchedCity) {
              setFormCity(matchedCity);
              setCustomCity('');
            } else if (detectedCity) {
              setFormCity('__OTHER__');
              setCustomCity(detectedCity);
            }
          } else if (detectedCountry) {
            setFormCountry('__OTHER__');
            setCustomCountry(detectedCountry);
            setFormCity('__OTHER__');
            setCustomCity(detectedCity || '');
          }
          if (detectedPostal) setFormPostalCode(detectedPostal);
          showToast(t.locationDetected);
        } catch {
          showToast(t.locationDenied);
        } finally {
          setLocLoading(false);
        }
      },
      () => {
        setLocLoading(false);
        showToast(t.locationDenied);
      },
      { timeout: 10000 }
    );
  };

  const handleSaveShippingAddress = (e) => {
    e.preventDefault();
    safeSave('gogouse_shipping_address', shippingAddress);
    showToast(t.addressSavedToast);
  };

  const handleCookieChoice = (choice) => {
    setCookieConsent(choice);
    try { window.localStorage.setItem('gogouse_cookie_consent', choice); } catch {}
    showToast(choice === 'accepted' ? t.acceptAll : t.essentialOnly);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      showToast('Max 10 MB');
      return;
    }
    try {
      const compressed = await compressImage(file, 1200, 0.78);
      setFormImage(compressed);
      showToast(t.photoLabel);
    } catch {
      showToast('Image error');
    }
  };

  const resetForm = () => {
    setEditingListingId(null);
    setFormTitle('');
    setFormDescription('');
    setFormDimensions('');
    setFormCountry(accountCountry);
    setFormCurrency(preferredCurrency || getCurrencyForCountry(accountCountry));
    setFormCity(GEO_DATA[accountCountry]?.[0] || '__OTHER__');
    setCustomCountry('');
    setCustomCity('');
    setFormPostalCode('');
    setFormImage('');
    setFormType('sale');
    setFormPrice('1');
    setFormPersonalPickup(false);
  };

  const startEditListing = (item) => {
    setEditingListingId(item.id);
    setFormTitle(item.title || '');
    setFormCategory(item.category || 'building');
    setFormSubcategory(item.subcategory || 'Timber and wood');
    setFormDescription(item.description || '');
    setFormType(item.type || 'sale');
    setFormPrice(String(item.price || 1));
    setFormCurrency(item.currency || getCurrencyForCountry(item.country));
    setFormCondition(item.condition || 'Good Condition');
    setFormDimensions(item.dimensions || '');
    if (GEO_DATA[item.country]) {
      setFormCountry(item.country);
      setCustomCountry('');
      if ((GEO_DATA[item.country] || []).includes(item.city)) {
        setFormCity(item.city);
        setCustomCity('');
      } else {
        setFormCity('__OTHER__');
        setCustomCity(item.city || '');
      }
    } else {
      setFormCountry('__OTHER__');
      setCustomCountry(item.country || '');
      setFormCity('__OTHER__');
      setCustomCity(item.city || '');
    }
    setFormPostalCode(item.postalCode || '');
    setFormImage(item.image || '');
    setFormPersonalPickup(Boolean(item.personalPickup));
    setDetailItem(null);
    setCurrentView('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteListing = async (item) => {
    if (!window.confirm(`${t.delete} "${item.title}"?`)) return;
    if (item.user_id && user?.id && item.user_id === user.id) {
      await supabase.from('listings').delete().eq('id', item.id);
    }
    setListings((prev) => prev.filter((l) => l.id !== item.id));
    setOwnedIds((prev) => prev.filter((id) => id !== item.id));
    setSavedIds((prev) => prev.filter((id) => id !== item.id));
    setLikedIds((prev) => prev.filter((id) => id !== item.id));
    setBundleIds((prev) => prev.filter((id) => id !== item.id));
    setDetailItem(null);
    showToast(t.delete);
  };

  const translateCondition = (cond) => {
    if (cond === 'New') return t.condNew;
    if (cond === 'Like New') return t.condLikeNew;
    if (cond === 'Good Condition') return t.condGood;
    if (cond === 'Used - Fair') return t.condFair;
    if (cond === 'Needs Repair') return t.condRepair;
    return cond;
  };

  const availableCountries = useMemo(() => {
    const set = new Set(Object.keys(GEO_DATA));
    listings.forEach((l) => { if (l.country) set.add(l.country); });
    return Array.from(set);
  }, [listings]);

  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (activeType !== 'all' && item.type !== activeType) return false;
      if (countryFilter !== 'all' && item.country !== countryFilter) return false;
      if (pickupOnly && !item.personalPickup) return false;
      const q = (appliedSearch || searchQuery).trim().toLowerCase();
      if (q) {
        return (
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.city.toLowerCase().includes(q) ||
          item.country.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [listings, activeCategory, activeType, countryFilter, pickupOnly, searchQuery, appliedSearch]);

  const navigateToMarketplace = () => {
    setActiveCategory('all');
    setActiveType('all');
    setCountryFilter('all');
    setPickupOnly(false);
    setSearchQuery('');
    setAppliedSearch('');
    setCurrentView('marketplace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const navigateToBuildingMaterials = () => { setActiveCategory('building'); setActiveType('all'); setCurrentView('marketplace'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const navigateToFreeItems = () => { setActiveCategory('all'); setActiveType('free'); setCurrentView('marketplace'); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  const handleOAuthLogin = async (provider) => {
    setAuthLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({ provider: provider.toLowerCase(), options: { redirectTo: window.location.origin } });
      if (error) showToast(`${provider}: ${error.message}`);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleEmailLogin = async () => {
    const email = authEmail.trim();
    if (!email) return;
    setAuthLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: window.location.origin, data: authName.trim() ? { full_name: authName.trim() } : undefined },
      });
      if (error) return showToast(error.message);
      setAuthModalOpen(false);
      showToast(`${t.continueWithEmail}: ${email}`);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setUserAvatar('');
    setLastUsernameChangeAt(null);
    setCurrentView('marketplace');
    showToast(t.logOut);
  };

  const handleDeleteAccount = async () => {
    if (user?.id) {
      await supabase.storage.from('avatars').remove([`${user.id}/avatar.jpg`]);
      await supabase.from('listings').delete().eq('user_id', user.id);
      await supabase.from('messages').delete().or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`);
      await supabase.from('follows').delete().eq('follower_id', user.id);
      await supabase.from('reviews').delete().eq('reviewer_id', user.id);
      await supabase.from('profiles').delete().eq('id', user.id);
    }
    setListings((prev) => prev.filter((l) => !isOwner(l)));
    setOwnedIds([]);
    setSavedIds([]);
    setLikedIds([]);
    setBundleIds([]);
    setChatMessages({});
    setFollowingMap({});
    setReviews([]);
    setUserAvatar('');
    setLastUsernameChangeAt(null);
    await supabase.auth.signOut();
    setUser(null);
    setDeleteAccountModal(false);
    setCurrentView('marketplace');
    showToast(t.deleteAccount);
  };

  const handlePublish = (e) => {
    e.preventDefault();
    const finalCountry = formCountry === '__OTHER__' ? customCountry.trim() : formCountry;
    const finalCity = formCity === '__OTHER__' ? customCity.trim() : formCity;
    if (!formTitle.trim() || !finalCountry || !finalCity) return;

    let durationMinutes = 0;
    let durationLabel = '';
    if (formType === 'bid') {
      const val = Number(formBidDurationValue) || 0;
      durationMinutes = formBidDurationUnit === 'minutes' ? val : formBidDurationUnit === 'hours' ? val * 60 : val * 60 * 24;
      if (durationMinutes < 60 || durationMinutes > 10080) return;
      durationLabel = `${val} ${formBidDurationUnit}`;
    }

    if (editingListingId) {
      const existing = listings.find((l) => l.id === editingListingId);
      if (existing) {
        const updated = {
          ...existing,
          title: formTitle.trim(),
          category: formCategory,
          subcategory: formSubcategory,
          type: formType,
          price: formType === 'sale' || formType === 'bid' ? Number(formPrice) || 0 : 0,
          currency: formCurrency || getCurrencyForCountry(finalCountry),
          condition: formCondition,
          dimensions: formDimensions.trim(),
          country: finalCountry,
          city: finalCity,
          postalCode: formPostalCode.trim(),
          description: formDescription.trim(),
          image: formImage || '',
          personalPickup: formPersonalPickup,
        };
        setListings((prev) => prev.map((l) => (l.id === editingListingId ? updated : l)));
        setOwnedIds((prev) => (prev.includes(updated.id) ? prev : [...prev, updated.id]));
        if (updated.user_id && user?.id && updated.user_id === user.id) {
          supabase.from('listings').update({
            title: updated.title,
            description: updated.description,
            price: updated.price,
            currency: updated.currency,
            category: updated.category,
            image_url: updated.image || null,
          }).eq('id', updated.id);
        }
        resetForm();
        setCurrentView('profile');
        setProfileTab('sells');
        showToast(t.saveChangesBtn);
        return;
      }
    }

    const newItem = {
      id: `l-${Date.now()}`,
      user_id: user?.id || undefined,
      title: formTitle.trim(),
      category: formCategory,
      subcategory: formSubcategory,
      type: formType,
      price: formType === 'sale' || formType === 'bid' ? Number(formPrice) || 0 : 0,
      currency: formCurrency || getCurrencyForCountry(finalCountry),
      currentBid: formType === 'bid' ? Number(formPrice) || 0 : 0,
      bidCount: 0,
      endsAt: formType === 'bid' ? Date.now() + durationMinutes * 60 * 1000 : null,
      durationLabel,
      condition: formCondition,
      dimensions: formDimensions.trim(),
      country: finalCountry,
      city: finalCity,
      postalCode: formPostalCode.trim(),
      description: formDescription.trim(),
      image: formImage || '',
      personalPickup: formPersonalPickup,
      likes: 0,
      seller: user ? user.name : 'Guest Seller',
    };

    if (formType === 'bid') setPendingAuctionConfirm(newItem);
    else finalizePublish(newItem);
  };

  const finalizePublish = async (newItem) => {
    let savedItem = newItem;
    if (user?.id) {
      const { data, error } = await supabase
        .from('listings')
        .insert({
          user_id: user.id,
          title: newItem.title,
          description: newItem.description,
          price: newItem.price,
          currency: newItem.currency || 'EUR',
          category: newItem.category,
          is_auction: newItem.type === 'bid',
          auction_ends_at: newItem.endsAt ? new Date(newItem.endsAt).toISOString() : null,
          image_url: newItem.image || null,
        })
        .select()
        .single();
      if (!error && data) savedItem = { ...newItem, id: data.id, user_id: data.user_id };
    }
    setListings((prev) => [savedItem, ...prev]);
    setOwnedIds((prev) => (prev.includes(savedItem.id) ? prev : [...prev, savedItem.id]));
    resetForm();
    setPendingAuctionConfirm(null);
    setCurrentView('marketplace');
    showToast(t.publishBtn);
  };

  const openBidForItem = (item) => {
    if (!user) { setAuthModalOpen(true); return showToast(t.loginToBid); }
    setActiveBidItem(item);
    setBidError('');
    setBidAmount(String((item.currentBid || item.price) + 1));
  };

  const handlePlaceBid = (e) => {
    e.preventDefault();
    if (!user || !activeBidItem) return;
    const current = activeBidItem.currentBid || activeBidItem.price;
    const val = Number(bidAmount);
    const cur = activeBidItem.currency || preferredCurrency;
    if (!val || val <= current) return setBidError(`${t.bidTooLow} ${formatPrice(current, cur)}.`);
    setListings((prev) => prev.map((l) => (l.id === activeBidItem.id ? { ...l, currentBid: val, bidCount: (l.bidCount || 0) + 1 } : l)));
    setActiveBidItem((prev) => (prev ? { ...prev, currentBid: val, bidCount: (prev.bidCount || 0) + 1 } : null));
    setBidAmount(String(val + 1));
    showToast(t.bidPlaced);
  };

  const formatTimeRemaining = (endsAt) => {
    if (!endsAt) return '';
    const diff = endsAt - nowTick;
    if (diff <= 0) return 'Ended';
    const totalMins = Math.floor(diff / 60000);
    const days = Math.floor(totalMins / (60 * 24));
    const hours = Math.floor((totalMins % (60 * 24)) / 60);
    const mins = totalMins % 60;
    return days > 0 ? `${days}d ${hours}h` : hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const toggleLike = (id) => setLikedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const toggleSave = (id) => { setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])); showToast(t.myAccount); };

  const handleReportSubmit = (e) => {
    e.preventDefault();
    if (!reportItem) return;
    setReports((prev) => [{ id: `rep-${Date.now()}`, listingId: reportItem.id, reason: reportReason, note: reportNote.trim() }, ...prev]);
    setReportItem(null);
    setReportNote('');
    showToast(t.reportSubmitted);
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactEmail.trim() || !contactMsg.trim()) return;
    setContactName('');
    setContactEmail('');
    setContactMsg('');
    showToast(t.sendMessageBtn);
  };

  const handleSupportSend = (e) => {
    e.preventDefault();
    if (!supportInput.trim()) return;
    const msg = supportInput.trim();
    setSupportMessages((prev) => [...prev, { id: `u-${Date.now()}`, fromBot: false, text: msg }]);
    setSupportInput('');
    setTimeout(() => {
      setSupportMessages((prev) => [...prev, { id: `b-${Date.now()}`, fromBot: true, text: t.safetyNotice }]);
    }, 300);
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!user || !chatInput.trim() || !activeChatItem) return;
    const msg = chatInput.trim();
    setChatInput('');

    if (!activeChatItem.user_id) {
      setChatMessages((prev) => ({
        ...prev,
        [activeChatItem.id]: [...(prev[activeChatItem.id] || []), { id: `local-${Date.now()}`, fromMe: true, senderName: user.name, text: msg, isOffer: false }],
      }));
      return;
    }

    const { error } = await supabase.from('messages').insert({
      listing_id: String(activeChatItem.id),
      sender_id: user.id,
      sender_name: user.name || 'Member',
      receiver_id: activeChatItem.user_id,
      content: msg,
      is_offer: false,
    });
    if (error) showToast(`Message error: ${error.message}`);
  };

  const handleSendOffer = async (customAmount) => {
    if (!user || !activeChatItem || activeChatItem.type !== 'sale') return;
    const cur = activeChatItem.currency || getCurrencyForCountry(activeChatItem.country);
    const amount = Number(customAmount !== undefined ? customAmount : offerPrice);
    const minAllowed = Math.ceil(activeChatItem.price * 0.5);
    if (!amount || amount < minAllowed) return setOfferError(`${t.minOfferError} (${formatPrice(minAllowed, cur)}).`);
    setOfferError('');
    const discountPct = Math.round(((activeChatItem.price - amount) / activeChatItem.price) * 100);
    const offerText = `Offer: ${formatPrice(amount, cur)}${discountPct > 0 ? ` (-${discountPct}%)` : ''}`;

    if (!activeChatItem.user_id) {
      setChatMessages((prev) => ({
        ...prev,
        [activeChatItem.id]: [...(prev[activeChatItem.id] || []), { id: `local-offer-${Date.now()}`, fromMe: true, senderName: user.name, text: offerText, isOffer: true }],
      }));
      setOfferPrice(String(amount));
      return showToast(t.offerSent);
    }

    const { error } = await supabase.from('messages').insert({
      listing_id: String(activeChatItem.id),
      sender_id: user.id,
      sender_name: user.name || 'Member',
      receiver_id: activeChatItem.user_id,
      content: offerText,
      is_offer: true,
    });
    if (error) return showToast(`Offer error: ${error.message}`);
    setOfferPrice(String(amount));
    showToast(t.offerSent);
  };

  const handleOfferDecision = async (messageId, decision) => {
    if (!user || !activeChatItem) return;
    setOfferDecisions((prev) => ({ ...prev, [messageId]: decision }));
    const statusText = decision === 'accepted' ? t.offerAcceptedMsg : t.offerDeclinedMsg;

    if (!activeChatItem.user_id) {
      setChatMessages((prev) => ({
        ...prev,
        [activeChatItem.id]: [...(prev[activeChatItem.id] || []), { id: `local-dec-${Date.now()}`, fromMe: true, senderName: user.name, text: statusText, isOffer: false }],
      }));
      return showToast(statusText);
    }

    const { error } = await supabase.from('messages').insert({
      listing_id: String(activeChatItem.id),
      sender_id: user.id,
      sender_name: user.name || 'Member',
      receiver_id: activeChatItem.user_id,
      content: statusText,
      is_offer: false,
    });
    if (error) return showToast(`Error: ${error.message}`);
    showToast(statusText);
  };

  const inputClass = 'w-full px-3.5 py-2.5 rounded-xl bg-white text-[#1B4332] placeholder-[#52796F]/70 border border-[#1B4332]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40';

  const renderCategoryIcon = (catId, className = 'w-5 h-5') => {
    switch (catId) {
      case 'building': return <Hammer className={className} />;
      case 'furniture': return <Armchair className={className} />;
      case 'electronics': return <Tv className={className} />;
      case 'garden': return <Trees className={className} />;
      case 'fashion': return <Shirt className={className} />;
      case 'toys': return <Gamepad2 className={className} />;
      case 'sports': return <Bike className={className} />;
      case 'books': return <BookOpen className={className} />;
      default: return <Package className={className} />;
    }
  };

  const renderListingCard = (item) => {
    const isLiked = likedIds.includes(item.id);
    const isSaved = savedIds.includes(item.id);
    const isInBundle = bundleIds.includes(item.id);
    const owner = isOwner(item);
    const sellerKey = getSellerKey(item);
    const isFollowing = Boolean(followingMap[sellerKey]);
    const ratingStats = getSellerRatingStats(sellerKey);
    const itemCur = item.currency || getCurrencyForCountry(item.country);
    const rawAmount = item.type === 'bid' ? (item.currentBid || item.price) : item.price;

    return (
      <div key={item.id} className="bg-white rounded-3xl border border-[#1B4332]/10 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col">
        <div
          onClick={() => (item.image ? setLightboxImage({ src: item.image, title: item.title }) : setDetailItem(item))}
          className="relative h-56 bg-[#E9E4D8]/60 flex flex-col items-center justify-center p-2 cursor-pointer overflow-hidden group"
        >
          {item.image ? (
            <>
              <img src={item.image} alt={item.title} className="w-full h-full object-contain bg-black/5 rounded-2xl" />
              <div className="absolute bottom-2 right-2 px-2 py-1 rounded-lg bg-black/60 text-white text-[10px] font-bold flex items-center gap-1">
                <Maximize2 className="w-3 h-3" /> {t.zoom}
              </div>
            </>
          ) : (
            <>
              <ShoppingBag className="w-12 h-12 text-[#1B4332]/50 mb-1.5" />
              <span className="text-[11px] font-semibold text-[#52796F]">{translateCondition(item.condition)}</span>
            </>
          )}
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#1B4332] text-white flex items-center gap-1 shadow">
            {item.type === 'bid'
              ? <><Gavel className="w-3 h-3" /> {formatConvertedPrice(rawAmount, itemCur)}</>
              : item.type === 'free'
                ? t.typeFree
                : formatConvertedPrice(rawAmount, itemCur)}
          </span>
          {item.personalPickup && (
            <span className="absolute bottom-2 left-2 px-2 py-1 rounded-full bg-emerald-700/90 text-white text-[10px] font-bold flex items-center gap-1 shadow">
              <Hand className="w-3 h-3" /> {t.personalPickupBadge}
            </span>
          )}
          <div className="absolute top-3 right-3 flex gap-1.5" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setReportItem(item)} className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-[#52796F] hover:text-red-600"><Flag className="w-3.5 h-3.5" /></button>
            <button onClick={() => toggleSave(item.id)} className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-[#1B4332]"><Bookmark className={`w-4 h-4 ${isSaved ? 'fill-[#1B4332]' : ''}`} /></button>
            <button onClick={() => toggleLike(item.id)} className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-[#1B4332]"><Heart className={`w-4 h-4 ${isLiked ? 'fill-red-500 text-red-500' : ''}`} /></button>
          </div>
        </div>

        <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
          <div onClick={() => setDetailItem(item)} className="cursor-pointer">
            <h3 className="font-bold text-base text-[#1B4332] line-clamp-1 hover:underline">{item.title}</h3>
            <p className="text-xs text-[#52796F] mt-1 line-clamp-2">{item.description}</p>
            {item.type !== 'free' && itemCur !== preferredCurrency && (
              <p className="text-[10px] text-[#52796F]/80 mt-1">({t.approxConversionNote} {formatPrice(rawAmount, itemCur)})</p>
            )}
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#52796F]">
            <span className="truncate font-semibold text-[#1B4332]">
              {item.seller}
              {ratingStats.count > 0 && ` • ★ ${ratingStats.avg} (${ratingStats.count})`}
            </span>
            {!owner && (
              <button
                type="button"
                onClick={() => toggleFollowSeller(item)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold transition ${
                  isFollowing ? 'bg-[#2D6A4F] text-white' : 'bg-[#F5F0E6] text-[#1B4332] hover:bg-[#1B4332] hover:text-white'
                }`}
              >
                {isFollowing ? <UserCheck className="w-3 h-3" /> : <UserPlus className="w-3 h-3" />}
                {isFollowing ? t.followingBtn : t.followBtn}
              </button>
            )}
          </div>

          <div className="pt-3 border-t border-[#1B4332]/10 flex items-center justify-between text-xs text-[#52796F]">
            <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {item.city}, {item.country}</span>
            {item.type === 'bid' && item.endsAt ? (
              <span className="font-semibold text-[#1B4332] flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {formatTimeRemaining(item.endsAt)}</span>
            ) : (
              <span className="font-semibold text-[#1B4332] flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {item.likes + (isLiked ? 1 : 0)}</span>
            )}
          </div>

          {owner ? (
            <div className="flex gap-2">
              <button onClick={() => startEditListing(item)} className="flex-1 py-2 rounded-xl bg-[#F5F0E6] text-[#1B4332] text-xs font-bold flex items-center justify-center gap-1"><Pencil className="w-3.5 h-3.5" /> {t.edit}</button>
              <button onClick={() => handleDeleteListing(item)} className="flex-1 py-2 rounded-xl bg-red-50 text-red-700 text-xs font-bold flex items-center justify-center gap-1"><Trash2 className="w-3.5 h-3.5" /> {t.delete}</button>
              <button onClick={() => openChatForItem(item)} className="py-2 px-3 rounded-xl bg-[#F5F0E6] text-[#1B4332] text-xs font-bold"><MessageCircle className="w-3.5 h-3.5" /></button>
            </div>
          ) : item.type === 'bid' ? (
            <button onClick={() => openBidForItem(item)} className="w-full py-2 rounded-xl bg-[#2D6A4F] text-white text-xs font-bold flex items-center justify-center gap-1.5"><Gavel className="w-3.5 h-3.5" /> {t.placeBid}</button>
          ) : (
            <div className="flex gap-2">
              <button onClick={() => openChatForItem(item)} className="flex-1 py-2 rounded-xl bg-[#F5F0E6] hover:bg-[#1B4332] text-[#1B4332] hover:text-white text-xs font-bold transition flex items-center justify-center gap-1.5"><MessageCircle className="w-3.5 h-3.5" /> {t.messageSeller}</button>
              {item.type === 'sale' && (
                <button onClick={() => toggleBundle(item.id)} className={`px-3 py-2 rounded-xl text-xs font-bold ${isInBundle ? 'bg-[#2D6A4F] text-white' : 'bg-white border border-[#1B4332]/20 text-[#1B4332]'}`} title={t.addToBundle}><Package className="w-3.5 h-3.5" /></button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderContent = () => {
    if (currentView === 'create') {
      const selectedCatObj = CATEGORIES.find((c) => c.id === formCategory) || CATEGORIES[0];
      const citiesForCountry = GEO_DATA[formCountry] || [];
      return (
        <div className="max-w-2xl mx-auto px-4 py-10">
          <div className="bg-white rounded-3xl border border-[#1B4332]/10 p-6 sm:p-8 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-extrabold text-[#1B4332]">{editingListingId ? t.editTitle : t.createTitle}</h1>
              <button onClick={() => { resetForm(); setCurrentView('marketplace'); }} className="text-xs font-bold text-[#52796F]">{t.cancelBtn}</button>
            </div>
            <form onSubmit={handlePublish} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#1B4332] mb-1">{t.listingTitleLabel}</label>
                <input type="text" required value={formTitle} onChange={(e) => setFormTitle(e.target.value)} placeholder={t.listingTitlePlaceholder} className={inputClass} />
              </div>

              <div className="p-4 rounded-2xl border border-dashed border-[#1B4332]/25 bg-[#F5F0E6]/40 space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold text-[#1B4332] cursor-pointer">
                  <ImageIcon className="w-4 h-4" />
                  <span>{t.photoLabel}</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
                {formImage && (
                  <div className="relative w-full h-56 rounded-xl overflow-hidden bg-black/5">
                    <img src={formImage} alt="Preview" className="w-full h-full object-contain" />
                    <button type="button" onClick={() => setFormImage('')} className="absolute top-2 right-2 px-2.5 py-1 rounded-lg bg-white/90 text-red-700 text-[11px] font-bold">{t.removePhoto}</button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <select value={formCategory} onChange={(e) => { setFormCategory(e.target.value); const obj = CATEGORIES.find((c) => c.id === e.target.value); if (obj) setFormSubcategory(obj.subs[0]); }} className={inputClass}>
                  {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{t[c.key] || c.id}</option>)}
                </select>
                <select value={formSubcategory} onChange={(e) => setFormSubcategory(e.target.value)} className={inputClass}>
                  {selectedCatObj.subs.map((sub) => <option key={sub} value={sub}>{translateSubcategory(sub)}</option>)}
                </select>
              </div>

              <textarea rows={4} value={formDescription} onChange={(e) => setFormDescription(e.target.value)} placeholder={t.descriptionLabel} className={inputClass} />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <select value={formType} onChange={(e) => setFormType(e.target.value)} className={inputClass}>
                  <option value="sale">{t.typeSale}</option>
                  <option value="free">{t.typeFree}</option>
                  <option value="exchange">{t.typeExchange}</option>
                  <option value="bid">{t.typeBid}</option>
                </select>
                <select value={formCondition} onChange={(e) => setFormCondition(e.target.value)} className={inputClass}>
                  {CONDITIONS.map((cond) => <option key={cond} value={cond}>{translateCondition(cond)}</option>)}
                </select>
              </div>

              {(formType === 'sale' || formType === 'bid') && (
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-[#1B4332] mb-1">{formType === 'bid' ? t.startingBidLabel : t.priceLabel}</label>
                    <input type="number" min="1" value={formPrice} onChange={(e) => setFormPrice(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#1B4332] mb-1">{t.currencyLabel}</label>
                    <select value={formCurrency} onChange={(e) => setFormCurrency(e.target.value)} className={inputClass}>
                      {CURRENCIES.map((cur) => <option key={cur} value={cur}>{cur}</option>)}
                    </select>
                  </div>
                </div>
              )}

              {formType === 'bid' && !editingListingId && (
                <div className="p-4 rounded-2xl bg-[#F5F0E6]/70 border border-[#1B4332]/15 space-y-2">
                  <label className="block text-xs font-bold text-[#1B4332]">{t.durationLabel}</label>
                  <div className="grid grid-cols-2 gap-3">
                    <input type="number" min={formBidDurationUnit === 'minutes' ? 60 : 1} max={formBidDurationUnit === 'days' ? 7 : formBidDurationUnit === 'hours' ? 168 : 10080} value={formBidDurationValue} onChange={(e) => setFormBidDurationValue(e.target.value)} className={inputClass} />
                    <select value={formBidDurationUnit} onChange={(e) => setFormBidDurationUnit(e.target.value)} className={inputClass}>
                      <option value="minutes">{t.unitMinutes}</option>
                      <option value="hours">{t.unitHours}</option>
                      <option value="days">{t.unitDays}</option>
                    </select>
                  </div>
                </div>
              )}

              <input type="text" value={formDimensions} onChange={(e) => setFormDimensions(e.target.value)} placeholder={t.dimensionsLabel} className={inputClass} />

              <label className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-[#F5F0E6]/60 border border-[#1B4332]/15 cursor-pointer">
                <input type="checkbox" checked={formPersonalPickup} onChange={(e) => setFormPersonalPickup(e.target.checked)} className="w-4 h-4 accent-[#1B4332]" />
                <Hand className="w-4 h-4 text-[#1B4332]" />
                <span className="text-xs font-bold text-[#1B4332]">{t.personalPickupLabel}</span>
              </label>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-bold text-[#1B4332]">{t.countryLabel} / {t.cityLabel}</span>
                <button type="button" disabled={locLoading} onClick={handleDetectLocation} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F5F0E6] hover:bg-[#1B4332] text-[#1B4332] hover:text-white text-[11px] font-bold transition">
                  <Crosshair className="w-3.5 h-3.5" />
                  {locLoading ? t.detectingLocation : t.detectLocationBtn}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#1B4332] mb-1">{t.countryLabel}</label>
                  <select
                    value={formCountry}
                    onChange={(e) => {
                      const c = e.target.value;
                      setFormCountry(c);
                      if (c !== '__OTHER__') {
                        setAccountCountry(c);
                        const nextCur = getCurrencyForCountry(c);
                        setFormCurrency(nextCur);
                        setPreferredCurrency(nextCur);
                      }
                      setFormCity(c === '__OTHER__' ? '__OTHER__' : (GEO_DATA[c]?.[0] || '__OTHER__'));
                      setCustomCity('');
                    }}
                    className={inputClass}
                  >
                    {Object.keys(GEO_DATA).map((country) => <option key={country} value={country}>{country}</option>)}
                    <option value="__OTHER__">{t.otherCountry}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1B4332] mb-1">{t.cityLabel}</label>
                  <select value={formCity} onChange={(e) => setFormCity(e.target.value)} className={inputClass}>
                    {citiesForCountry.map((city) => <option key={city} value={city}>{city}</option>)}
                    <option value="__OTHER__">{t.otherCity}</option>
                  </select>
                </div>
              </div>

              {formCountry === '__OTHER__' && <input type="text" required value={customCountry} onChange={(e) => setCustomCountry(e.target.value)} placeholder={t.customCountryPlaceholder} className={inputClass} />}
              {formCity === '__OTHER__' && <input type="text" required value={customCity} onChange={(e) => setCustomCity(e.target.value)} placeholder={t.customCityPlaceholder} className={inputClass} />}
              <input type="text" value={formPostalCode} onChange={(e) => setFormPostalCode(e.target.value)} placeholder={t.postalCodeLabel} className={inputClass} />

              <button type="submit" className="w-full py-3 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white font-bold text-sm transition">
                {editingListingId ? t.saveChangesBtn : t.publishBtn}
              </button>
            </form>
          </div>
        </div>
      );
    }

    if (currentView === 'profile') {
      const followingEntries = Object.entries(followingMap);
      return (
        <div className="max-w-5xl mx-auto px-4 py-10 space-y-6">
          <div className="bg-white rounded-3xl border border-[#1B4332]/10 p-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {userAvatar ? (
                <img src={userAvatar} alt="Avatar" className="w-16 h-16 rounded-2xl object-cover border border-[#1B4332]/15" />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-[#F5F0E6] text-[#1B4332] flex items-center justify-center">
                  <User className="w-7 h-7" />
                </div>
              )}
              <div>
                <h1 className="text-2xl font-extrabold text-[#1B4332]">{user?.name || t.myAccount}</h1>
                <p className="text-xs text-[#52796F]">{user?.email}</p>
              </div>
            </div>
            <button onClick={navigateToMarketplace} className="text-xs font-bold text-[#52796F]">← {t.backToMarketplace}</button>
          </div>

          <div className="bg-white rounded-3xl border border-[#1B4332]/10 p-6 space-y-4">
            <h2 className="text-base font-extrabold text-[#1B4332]">{t.profileAvatarTitle}</h2>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F5F0E6] hover:bg-[#1B4332] text-[#1B4332] hover:text-white text-xs font-bold cursor-pointer transition">
                <Camera className="w-4 h-4" />
                <span>{t.uploadAvatar}</span>
                <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
              </label>
              {userAvatar && (
                <button type="button" onClick={handleRemoveAvatar} className="px-3 py-2 rounded-xl border text-xs font-bold text-red-700">
                  {t.removeAvatar}
                </button>
              )}
            </div>

            <form onSubmit={handleSaveUsername} className="space-y-2 pt-1">
              <label className="block text-xs font-bold text-[#1B4332]">{t.usernameLabel}</label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  placeholder={t.usernameLabel}
                  className={inputClass}
                />
                <button
                  type="submit"
                  disabled={remainingUsernameDays > 0}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap ${
                    remainingUsernameDays > 0 ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-[#1B4332] hover:bg-[#2D6A4F] text-white'
                  }`}
                >
                  {t.saveUsernameBtn}
                </button>
              </div>
              <p className="text-[11px] text-[#52796F]">
                {t.usernameCooldownNote}
                {remainingUsernameDays > 0 ? ` (${remainingUsernameDays} ${t.daysLeftLabel})` : ''}
              </p>
            </form>
          </div>

          <div className="flex flex-wrap items-center gap-3 bg-white rounded-2xl border border-[#1B4332]/10 p-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#1B4332]">{t.countryLabel}:</span>
              <select
                value={accountCountry}
                onChange={(e) => {
                  const c = e.target.value;
                  setAccountCountry(c);
                  setPreferredCurrency(getCurrencyForCountry(c));
                }}
                className="px-2.5 py-1.5 rounded-lg border border-[#1B4332]/20 text-xs font-bold"
              >
                {Object.keys(GEO_DATA).map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#1B4332]">{t.currencyLabel}:</span>
              <select
                value={preferredCurrency}
                onChange={(e) => setPreferredCurrency(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-[#1B4332]/20 text-xs font-bold"
              >
                {CURRENCIES.map((cur) => <option key={cur} value={cur}>{cur}</option>)}
              </select>
            </div>
          </div>

          <form onSubmit={handleSaveShippingAddress} className="bg-white rounded-3xl border border-[#1B4332]/10 p-6 space-y-4">
            <div>
              <h2 className="text-base font-extrabold text-[#1B4332] flex items-center gap-2">
                <Home className="w-4 h-4" /> {t.shippingAddressTitle}
              </h2>
              <p className="text-xs text-[#52796F] mt-0.5">{t.shippingAddressNote}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input type="text" value={shippingAddress.fullName} onChange={(e) => setShippingAddress((p) => ({ ...p, fullName: e.target.value }))} placeholder={t.fullNameLabel} className={inputClass} />
              <input type="text" value={shippingAddress.phone} onChange={(e) => setShippingAddress((p) => ({ ...p, phone: e.target.value }))} placeholder={t.phoneLabel} className={inputClass} />
              <input type="text" value={shippingAddress.street} onChange={(e) => setShippingAddress((p) => ({ ...p, street: e.target.value }))} placeholder={t.streetLabel} className={`${inputClass} sm:col-span-2`} />
              <input type="text" value={shippingAddress.city} onChange={(e) => setShippingAddress((p) => ({ ...p, city: e.target.value }))} placeholder={t.cityLabel} className={inputClass} />
              <input type="text" value={shippingAddress.postalCode} onChange={(e) => setShippingAddress((p) => ({ ...p, postalCode: e.target.value }))} placeholder={t.postalCodeLabel} className={inputClass} />
              <select value={shippingAddress.country} onChange={(e) => setShippingAddress((p) => ({ ...p, country: e.target.value }))} className={`${inputClass} sm:col-span-2`}>
                {Object.keys(GEO_DATA).map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-bold transition">
              {t.saveAddressBtn}
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            <button onClick={() => setProfileTab('sells')} className={`px-4 py-2 rounded-xl text-xs font-bold ${profileTab === 'sells' ? 'bg-[#1B4332] text-white' : 'bg-white'}`}>{t.postListing} ({myListings.length})</button>
            <button onClick={() => setProfileTab('saved')} className={`px-4 py-2 rounded-xl text-xs font-bold ${profileTab === 'saved' ? 'bg-[#1B4332] text-white' : 'bg-white'}`}>{t.savedTab} ({savedListings.length})</button>
            <button onClick={() => setProfileTab('following')} className={`px-4 py-2 rounded-xl text-xs font-bold ${profileTab === 'following' ? 'bg-[#1B4332] text-white' : 'bg-white'}`}>{t.followingTab} ({followingEntries.length})</button>
            <button onClick={() => setProfileTab('reviews')} className={`px-4 py-2 rounded-xl text-xs font-bold ${profileTab === 'reviews' ? 'bg-[#1B4332] text-white' : 'bg-white'}`}>{t.reviewsTab} ({myReviews.length})</button>
            <button onClick={() => setProfileTab('orders')} className={`px-4 py-2 rounded-xl text-xs font-bold ${profileTab === 'orders' ? 'bg-[#1B4332] text-white' : 'bg-white'}`}>{t.makeOffer} ({myOrders.length})</button>
          </div>

          {profileTab === 'sells' && <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">{myListings.map(renderListingCard)}</div>}
          {profileTab === 'saved' && <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">{savedListings.map(renderListingCard)}</div>}
          {profileTab === 'following' && (
            <div className="space-y-2">
              {followingEntries.length === 0 ? (
                <div className="bg-white rounded-2xl p-6 text-xs text-[#52796F]">{t.followingTab}: 0</div>
              ) : (
                followingEntries.map(([key, name]) => (
                  <div key={key} className="bg-white rounded-2xl p-4 flex items-center justify-between">
                    <span className="font-bold text-sm">{name}</span>
                    <button
                      type="button"
                      onClick={() => toggleFollowSeller({ user_id: key, seller: name })}
                      className="px-3 py-1.5 rounded-xl bg-[#F5F0E6] text-xs font-bold"
                    >
                      {t.followingBtn}
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
          {profileTab === 'reviews' && (
            <div className="space-y-2">
              {myReviews.length === 0 ? (
                <div className="bg-white rounded-2xl p-6 text-xs text-[#52796F]">{t.noReviewsYet}</div>
              ) : (
                myReviews.map((r) => (
                  <div key={r.id} className="bg-white rounded-2xl p-4 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold">{r.reviewerName} → {r.targetName}</span>
                      <span className="font-extrabold text-amber-600">{'★'.repeat(r.rating)}</span>
                    </div>
                    {r.comment && <p className="text-xs text-[#52796F]">{r.comment}</p>}
                  </div>
                ))
              )}
            </div>
          )}
          {profileTab === 'orders' && (
            <div className="space-y-3">
              {myOrders.map(({ listing, messages }) => (
                <div key={listing.id} className="bg-white rounded-2xl p-4 flex items-center justify-between">
                  <div><p className="font-bold text-sm">{listing.title}</p><p className="text-xs text-[#52796F]">{messages[messages.length - 1]?.text}</p></div>
                  <button onClick={() => openChatForItem(listing)} className="px-4 py-2 rounded-xl bg-[#F5F0E6] text-xs font-bold">{t.openChat}</button>
                </div>
              ))}
            </div>
          )}
          <div className="bg-white rounded-3xl p-6 flex flex-wrap gap-2 justify-between items-center">
            <button onClick={handleSignOut} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs font-bold"><LogOut className="w-4 h-4" /> {t.logOut}</button>
            <button onClick={() => setDeleteAccountModal(true)} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-50 text-red-700 text-xs font-bold"><Trash2 className="w-4 h-4" /> {t.deleteAccount}</button>
          </div>
        </div>
      );
    }

    if (currentView === 'terms') {
      return (
        <div className="max-w-3xl mx-auto px-4 py-12">
          <div className="bg-white rounded-3xl border border-[#1B4332]/10 p-8 space-y-5">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1B4332]">{t.terms}</h1>
              <button onClick={navigateToMarketplace} className="text-xs font-bold text-[#52796F]">{t.backToMarketplace}</button>
            </div>
            <p className="text-sm text-[#1B4332]/90 leading-relaxed">{termsText.termsIntro}</p>
            <div className="space-y-1.5">
              <h2 className="text-base font-extrabold text-[#1B4332]">{termsText.termsAsIsTitle}</h2>
              <p className="text-sm text-[#1B4332]/85 leading-relaxed">{termsText.termsAsIsBody}</p>
            </div>
            <div className="space-y-1.5">
              <h2 className="text-base font-extrabold text-[#1B4332]">{termsText.termsUsersTitle}</h2>
              <p className="text-sm text-[#1B4332]/85 leading-relaxed">{termsText.termsUsersBody}</p>
            </div>
            <div className="space-y-1.5">
              <h2 className="text-base font-extrabold text-[#1B4332]">{termsText.termsRespectTitle}</h2>
              <p className="text-sm text-[#1B4332]/85 leading-relaxed">{termsText.termsRespectBody}</p>
            </div>
            <div className="space-y-1.5">
              <h2 className="text-base font-extrabold text-[#1B4332]">{termsText.termsPrivacyTitle}</h2>
              <p className="text-sm text-[#1B4332]/85 leading-relaxed">{termsText.termsPrivacyBody}</p>
            </div>
          </div>
        </div>
      );
    }

    if (currentView === 'privacy' || currentView === 'contact') {
      return (
        <div className="max-w-3xl mx-auto px-4 py-12">
          <div className="bg-white rounded-3xl border border-[#1B4332]/10 p-8 space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-extrabold text-[#1B4332]">{t[currentView]}</h1>
              <button onClick={navigateToMarketplace} className="text-xs font-bold text-[#52796F]">{t.backToMarketplace}</button>
            </div>
            {currentView === 'contact' ? (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <input type="text" value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder={t.yourNameReq} className={inputClass} />
                <input type="email" required value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder={t.yourEmailReq} className={inputClass} />
                <textarea rows={4} required value={contactMsg} onChange={(e) => setContactMsg(e.target.value)} placeholder={t.howCanWeHelp} className={inputClass} />
                <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#1B4332] text-white text-sm font-bold">{t.sendMessageBtn}</button>
              </form>
            ) : (
              <p className="text-sm text-[#1B4332]/85 leading-relaxed">{termsText.termsPrivacyBody}</p>
            )}
          </div>
        </div>
      );
    }

    return (
      <div>
        <section className="bg-[#1B4332] text-[#F5F0E6] py-14 px-4">
          <div className="max-w-4xl mx-auto text-center space-y-5">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">{t.heroTitle}</h1>
            <p className="text-sm sm:text-base text-[#F5F0E6]/80 max-w-2xl mx-auto">{t.heroSubtitle}</p>
            <div className="max-w-2xl mx-auto flex flex-col sm:flex-row gap-2 bg-white p-2 rounded-2xl shadow-xl">
              <div className="flex-1 flex items-center gap-2 px-3">
                <Search className="w-5 h-5 text-[#52796F]" />
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder={t.searchPlaceholder} className="w-full py-2 text-[#1B4332] text-sm focus:outline-none" />
              </div>
              <button type="button" onClick={() => { setAppliedSearch(searchQuery); setCurrentView('marketplace'); }} className="px-6 py-2.5 rounded-xl bg-[#1B4332] text-white text-sm font-bold">{t.searchBtn}</button>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-10 gap-3">
            {CATEGORIES.map((c) => {
              const isActive = activeCategory === c.id && activeType === 'all';
              return (
                <button key={c.id} onClick={() => { setActiveCategory(c.id); setActiveType('all'); }} className={`flex flex-col items-center justify-center gap-2 p-3.5 rounded-2xl border text-center transition ${isActive ? 'bg-[#1B4332] text-white border-[#1B4332]' : 'bg-white text-[#1B4332] border-[#1B4332]/10'}`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isActive ? 'bg-white/15 text-white' : 'bg-[#F5F0E6] text-[#1B4332]'}`}>{renderCategoryIcon(c.id)}</div>
                  <span className="text-[11px] font-bold leading-tight">{t[c.key] || c.id}</span>
                </button>
              );
            })}
            <button onClick={() => setActiveType('free')} className={`flex flex-col items-center justify-center gap-2 p-3.5 rounded-2xl border text-center transition ${activeType === 'free' ? 'bg-[#2D6A4F] text-white border-[#2D6A4F]' : 'bg-white text-[#2D6A4F] border-[#2D6A4F]/25'}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${activeType === 'free' ? 'bg-white/15 text-white' : 'bg-emerald-50 text-[#2D6A4F]'}`}><Gift className="w-5 h-5" /></div>
              <span className="text-[11px] font-bold leading-tight">{t.freeItems}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={countryFilter}
                onChange={(e) => setCountryFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-white border border-[#1B4332]/15 text-xs font-bold text-[#1B4332]"
              >
                <option value="all">{t.allCountries}</option>
                {availableCountries.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <button
                type="button"
                onClick={() => setPickupOnly((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition ${
                  pickupOnly ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-white text-[#1B4332] border-[#1B4332]/15'
                }`}
              >
                <Hand className="w-3.5 h-3.5" /> {t.pickupOnly}
              </button>
            </div>
            {(activeCategory !== 'all' || activeType !== 'all' || countryFilter !== 'all' || pickupOnly || appliedSearch) && (
              <button onClick={navigateToMarketplace} className="text-xs font-bold text-[#52796F] hover:text-[#1B4332] underline">
                {t.allCategories} ({listings.length})
              </button>
            )}
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-16">
          {filteredListings.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center space-y-4">
              <p className="text-lg font-bold text-[#1B4332]">{t.noListingsYet} {t.marketplace}</p>
              <button onClick={() => { resetForm(); setCurrentView('create'); }} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#1B4332] text-white text-sm font-bold"><Plus className="w-4 h-4" /> {t.postFirstListing}</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">{filteredListings.map(renderListingCard)}</div>
          )}
        </section>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F0E6] text-[#1B4332]">
      <header className="bg-white border-b border-[#1B4332]/10 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button onClick={navigateToMarketplace}><GogouseLogo showSlogan /></button>
          <nav className="hidden md:flex items-center gap-5 text-xs font-bold">
            <button onClick={navigateToMarketplace}>{t.marketplace}</button>
            <button onClick={navigateToBuildingMaterials}>{t.buildingMaterials}</button>
            <button onClick={navigateToFreeItems}>{t.freeItems}</button>
          </nav>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-[#F5F0E6] rounded-lg px-2 py-1">
              <Globe className="w-3.5 h-3.5" />
              <select value={language} onChange={(e) => setLanguage(e.target.value)} className="bg-transparent text-xs font-bold focus:outline-none">
                {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
              </select>
            </div>
            <div className="flex items-center bg-[#F5F0E6] rounded-lg px-2 py-1">
              <select
                value={preferredCurrency}
                onChange={(e) => {
                  setPreferredCurrency(e.target.value);
                  setFormCurrency(e.target.value);
                }}
                className="bg-transparent text-xs font-bold focus:outline-none"
                title={t.currencyLabel}
              >
                {CURRENCIES.map((cur) => <option key={cur} value={cur}>{cur}</option>)}
              </select>
            </div>
            <button onClick={() => setBundleOpen(true)} className="relative inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-[#1B4332]/20 text-xs font-bold" title={t.bundleTitle}>
              <Package className="w-4 h-4" />
              {bundleIds.length > 0 && <span className="px-1.5 py-0.5 rounded-full bg-[#2D6A4F] text-white text-[10px]">{bundleIds.length}</span>}
            </button>
            <button onClick={() => { resetForm(); setCurrentView('create'); }} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold">
              <Plus className="w-4 h-4" /> <span className="hidden sm:inline">{t.postListing}</span>
            </button>
            {user ? (
              <button onClick={() => setCurrentView('profile')} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#1B4332]/20 text-xs font-bold">
                {userAvatar ? <img src={userAvatar} alt="" className="w-5 h-5 rounded-full object-cover" /> : <User className="w-4 h-4" />}
                <span className="hidden sm:inline">{user.name}</span>
              </button>
            ) : (
              <button onClick={() => setAuthModalOpen(true)} className="px-3.5 py-2 rounded-xl border border-[#1B4332]/20 text-xs font-bold">{t.signIn}</button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">{renderContent()}</main>

      {bundleOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setBundleOpen(false)}>
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="bg-[#1B4332] text-white px-5 py-4 flex items-center justify-between">
              <p className="text-sm font-extrabold flex items-center gap-2"><Package className="w-4 h-4" /> {t.bundleTitle}</p>
              <button onClick={() => setBundleOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
              {bundleGroups.length === 0 ? (
                <p className="text-xs text-center text-[#52796F] py-6">{t.bundleEmpty}</p>
              ) : (
                bundleGroups.map((group) => (
                  <div key={group.sellerKey} className="p-4 rounded-2xl bg-[#F5F0E6]/70 border border-[#1B4332]/15 space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-extrabold">{t.sellerLabel}: {group.sellerName}</p>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-bold">{t.singleShippingNote}</span>
                    </div>
                    {group.items.map((it) => (
                      <div key={it.id} className="flex items-center justify-between text-xs bg-white rounded-xl px-3 py-2">
                        <span className="truncate font-semibold">{it.title}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-bold">{formatPrice(it.displayPrice, group.currency)}</span>
                          <button type="button" onClick={() => toggleBundle(it.id)} className="text-red-600 text-[10px] font-bold">{t.removeLabel}</button>
                        </div>
                      </div>
                    ))}
                    <div className="flex items-center justify-between text-xs pt-1 border-t border-[#1B4332]/10">
                      <span>{group.items.length} {t.itemsLabel}</span>
                      <span className="font-extrabold">{formatPrice(group.total, group.currency)}</span>
                    </div>
                    <button type="button" onClick={() => handleRequestBundle(group)} className="w-full py-2.5 rounded-xl bg-[#1B4332] text-white text-xs font-bold">{t.requestBundle}</button>
                  </div>
                ))
              )}
              {bundleGroups.length > 0 && <button type="button" onClick={() => setBundleIds([])} className="w-full py-2 rounded-xl border text-xs font-bold text-[#52796F]">{t.clearBundle}</button>}
            </div>
          </div>
        </div>
      )}

      {lightboxImage && (
        <div className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4" onClick={() => setLightboxImage(null)}>
          <button onClick={() => setLightboxImage(null)} className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center"><X className="w-6 h-6" /></button>
          <img src={lightboxImage.src} alt={lightboxImage.title} className="max-w-full max-h-[90vh] object-contain rounded-2xl" />
        </div>
      )}

      {deleteAccountModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4">
            <h3 className="text-lg font-extrabold text-red-700 flex items-center gap-2"><AlertTriangle className="w-5 h-5" /> {t.deleteAccount}</h3>
            <p className="text-xs">{t.deleteAccountWarning}</p>
            <div className="flex gap-2">
              <button onClick={() => setDeleteAccountModal(false)} className="flex-1 py-2.5 rounded-xl border text-xs font-bold">{t.cancelBtn}</button>
              <button onClick={handleDeleteAccount} className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-xs font-bold">{t.deleteAccount}</button>
            </div>
          </div>
        </div>
      )}

      {detailItem && (() => {
        const sellerKey = getSellerKey(detailItem);
        const stats = getSellerRatingStats(sellerKey);
        const isFollowing = Boolean(followingMap[sellerKey]);
        return (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setDetailItem(null)}>
            <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <div className="bg-[#1B4332] text-white px-5 py-4 flex items-center justify-between">
                <div>
                  <p className="text-base font-extrabold truncate">{detailItem.title}</p>
                  <p className="text-[11px] text-[#F5F0E6]/80">{detailItem.city}, {detailItem.country}{detailItem.postalCode ? ` • ${detailItem.postalCode}` : ''}</p>
                </div>
                <button onClick={() => setDetailItem(null)}><X className="w-5 h-5" /></button>
              </div>
              {detailItem.image && (
                <div onClick={() => setLightboxImage({ src: detailItem.image, title: detailItem.title })} className="relative bg-black/5 cursor-pointer">
                  <img src={detailItem.image} alt={detailItem.title} className="w-full max-h-80 object-contain" />
                  <span className="absolute bottom-2 right-2 px-2 py-1 rounded-lg bg-black/60 text-white text-[10px] font-bold flex items-center gap-1"><Maximize2 className="w-3 h-3" /> {t.tapToZoom}</span>
                </div>
              )}
              <div className="p-5 space-y-4 text-xs">
                <div className="flex flex-wrap gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-[#F5F0E6] font-bold">
                    {detailItem.type === 'bid'
                      ? `${formatConvertedPrice(detailItem.currentBid || detailItem.price, detailItem.currency || getCurrencyForCountry(detailItem.country))} (BID)`
                      : detailItem.type === 'free'
                        ? t.typeFree
                        : formatConvertedPrice(detailItem.price, detailItem.currency || getCurrencyForCountry(detailItem.country))}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#F5F0E6] font-bold">{translateCondition(detailItem.condition)}</span>
                  {detailItem.dimensions && <span className="px-2.5 py-1 rounded-full bg-[#F5F0E6] font-bold">{detailItem.dimensions}</span>}
                  {detailItem.personalPickup && <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 font-bold">{t.personalPickupBadge}</span>}
                </div>
                <p className="text-sm">{detailItem.description || t.noDescription}</p>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[#52796F]">
                    {t.sellerLabel}: <strong>{detailItem.seller}</strong>
                    {stats.count > 0 && ` • ★ ${stats.avg} (${stats.count})`}
                  </p>
                  {!isOwner(detailItem) && (
                    <button
                      type="button"
                      onClick={() => toggleFollowSeller(detailItem)}
                      className={`px-3 py-1.5 rounded-xl font-bold ${isFollowing ? 'bg-[#2D6A4F] text-white' : 'bg-[#F5F0E6] text-[#1B4332]'}`}
                    >
                      {isFollowing ? t.followingBtn : t.followBtn}
                    </button>
                  )}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { const it = detailItem; setDetailItem(null); openChatForItem(it); }} className="flex-1 py-2.5 rounded-xl bg-[#1B4332] text-white font-bold">{t.messageSeller}</button>
                  {detailItem.type === 'sale' && <button onClick={() => toggleBundle(detailItem.id)} className="px-4 py-2.5 rounded-xl bg-[#F5F0E6] font-bold">{bundleIds.includes(detailItem.id) ? t.inBundle : t.addToBundle}</button>}
                </div>

                <div className="pt-3 border-t border-[#1B4332]/10 space-y-3">
                  <h4 className="font-extrabold text-[#1B4332]">{t.reviewsTitle}</h4>
                  {stats.list.length === 0 ? (
                    <p className="text-[#52796F]">{t.noReviewsYet}</p>
                  ) : (
                    <div className="space-y-2">
                      {stats.list.map((r) => (
                        <div key={r.id} className="p-2.5 rounded-xl bg-[#F5F0E6]/60 space-y-0.5">
                          <div className="flex justify-between font-bold">
                            <span>{r.reviewerName}</span>
                            <span className="text-amber-600">{'★'.repeat(r.rating)}</span>
                          </div>
                          {r.comment && <p className="text-[#52796F]">{r.comment}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                  {!isOwner(detailItem) && (
                    <form onSubmit={(e) => handleSubmitReview(e, detailItem)} className="space-y-2 pt-1">
                      <p className="font-bold text-[#1B4332]">{t.leaveReview}</p>
                      <select value={reviewRating} onChange={(e) => setReviewRating(Number(e.target.value))} className={inputClass}>
                        {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'★'.repeat(n)} ({n}/5)</option>)}
                      </select>
                      <textarea rows={2} value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} placeholder={t.reviewPlaceholder} className={inputClass} />
                      <button type="submit" className="w-full py-2 rounded-xl bg-[#2D6A4F] text-white font-bold">{t.submitReview}</button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {reportItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4">
            <h2 className="text-lg font-extrabold">{t.reportListing}</h2>
            <form onSubmit={handleReportSubmit} className="space-y-3">
              <select value={reportReason} onChange={(e) => setReportReason(e.target.value)} className={inputClass}>{REPORT_REASONS.map((r) => <option key={r} value={r}>{r}</option>)}</select>
              <textarea rows={3} value={reportNote} onChange={(e) => setReportNote(e.target.value)} placeholder={t.additionalDetails} className={inputClass} />
              <div className="flex gap-2">
                <button type="button" onClick={() => setReportItem(null)} className="flex-1 py-2.5 rounded-xl border text-xs font-bold">{t.cancelBtn}</button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-xs font-bold">{t.submitReport}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between"><h2 className="text-xl font-extrabold">{t.signInRegister}</h2><button onClick={() => setAuthModalOpen(false)}><X className="w-5 h-5" /></button></div>
            <p className="text-xs text-[#52796F]">{t.authDemoNote}</p>
            <input type="text" value={authName} onChange={(e) => setAuthName(e.target.value)} placeholder={t.namePlaceholder} className={inputClass} />
            <input type="email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} placeholder={t.emailPlaceholder} className={inputClass} />
            <button disabled={authLoading} onClick={handleEmailLogin} className="w-full py-2.5 rounded-xl bg-[#1B4332] text-white text-sm font-bold">{t.continueWithEmail}</button>
            <div className="grid grid-cols-2 gap-2">
              {['Google', 'Facebook'].map((prov) => <button key={prov} onClick={() => handleOAuthLogin(prov)} className="py-2 rounded-xl border text-xs font-bold">{prov}</button>)}
            </div>
          </div>
        </div>
      )}

      {activeChatItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl flex flex-col">
            <div className="bg-[#1B4332] text-white px-5 py-4 flex items-center justify-between">
              <p className="text-sm font-extrabold truncate">{activeChatItem.title}</p>
              <button onClick={() => setActiveChatItem(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="px-4 py-2.5 bg-amber-50 border-b border-amber-200 text-amber-900 text-[11px] flex items-start gap-2">
              <Shield className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <span>{t.chatRespectNotice}</span>
            </div>
            <div className="p-4 space-y-2.5 h-56 overflow-y-auto bg-[#F5F0E6]/40">
              {(chatMessages[activeChatItem.id] || []).length === 0 ? (
                <p className="text-xs text-center text-[#52796F] py-6">{t.noMessagesYet}</p>
              ) : (
                (chatMessages[activeChatItem.id] || []).map((m) => (
                  <div key={m.id} className={`p-2.5 rounded-2xl text-xs ${m.fromMe ? 'bg-[#1B4332] text-white ml-8' : 'bg-white mr-8'} ${m.isOffer ? 'font-extrabold border border-amber-300/60' : ''}`}>
                    {m.text}
                    {m.isOffer && !offerDecisions[m.id] && (
                      <div className="flex gap-1.5 mt-2">
                        <button type="button" onClick={() => handleOfferDecision(m.id, 'accepted')} className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-[10px] font-bold">
                          {t.acceptOffer}
                        </button>
                        <button type="button" onClick={() => handleOfferDecision(m.id, 'declined')} className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[10px] font-bold">
                          {t.declineOffer}
                        </button>
                      </div>
                    )}
                    {m.isOffer && offerDecisions[m.id] && (
                      <p className="text-[10px] font-bold mt-1 opacity-85">
                        {offerDecisions[m.id] === 'accepted' ? t.offerAcceptedLabel : t.offerDeclinedLabel}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
            {activeChatItem.type === 'sale' && (
              <div className="px-4 py-3 border-t bg-[#F5F0E6]/60 space-y-2">
                <div className="flex gap-1.5">
                  {[10, 20, 30].map((pct) => {
                    const discounted = Math.max(Math.ceil(activeChatItem.price * 0.5), Math.round(activeChatItem.price * (1 - pct / 100)));
                    const cur = activeChatItem.currency || getCurrencyForCountry(activeChatItem.country);
                    return <button key={pct} type="button" onClick={() => handleSendOffer(discounted)} className="px-2 py-1 rounded-lg bg-white border text-[10px] font-bold">-{pct}% ({formatPrice(discounted, cur)})</button>;
                  })}
                </div>
                <div className="flex gap-2">
                  <input type="number" value={offerPrice} onChange={(e) => setOfferPrice(e.target.value)} className="flex-1 px-3 py-1.5 rounded-xl bg-white border text-xs" />
                  <button type="button" onClick={() => handleSendOffer()} className="px-3 py-1.5 rounded-xl bg-[#2D6A4F] text-white text-xs font-bold">{t.sendOffer}</button>
                </div>
                {offerError && <p className="text-[10px] font-bold text-red-600">{offerError}</p>}
              </div>
            )}
            <form onSubmit={handleSendChat} className="p-3 border-t flex gap-2 bg-white">
              <input type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder={t.writeMessage} className="flex-1 px-3 py-2 rounded-xl border text-xs" />
              <button type="submit" className="px-3 py-2 rounded-xl bg-[#1B4332] text-white"><Send className="w-3.5 h-3.5" /></button>
            </form>
          </div>
        </div>
      )}

      {pendingAuctionConfirm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4">
            <h3 className="text-lg font-extrabold">{t.confirmAuctionTitle}</h3>
            <p className="text-xs">{t.auctionConfirmBody} <strong>{formatPrice(pendingAuctionConfirm.price, pendingAuctionConfirm.currency)}</strong> {t.forDuration} <strong>{pendingAuctionConfirm.durationLabel}</strong>?</p>
            <div className="flex gap-2">
              <button onClick={() => setPendingAuctionConfirm(null)} className="flex-1 py-2.5 rounded-xl border text-xs font-bold">{t.cancelBtn}</button>
              <button onClick={() => finalizePublish(pendingAuctionConfirm)} className="flex-1 py-2.5 rounded-xl bg-[#1B4332] text-white text-xs font-bold">{t.confirmAuctionBtn}</button>
            </div>
          </div>
        </div>
      )}

      {activeBidItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full overflow-hidden">
            <div className="bg-[#1B4332] text-white px-5 py-4 flex items-center justify-between">
              <p className="text-sm font-extrabold truncate">{activeBidItem.title}</p>
              <button onClick={() => setActiveBidItem(null)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handlePlaceBid} className="p-5 space-y-4">
              <input type="number" value={bidAmount} onChange={(e) => setBidAmount(e.target.value)} className={inputClass} />
              {bidError && <p className="text-[11px] font-bold text-red-600">{bidError}</p>}
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[#2D6A4F] text-white text-sm font-bold">{t.placeBid}</button>
            </form>
          </div>
        </div>
      )}

      <div className="fixed bottom-4 right-4 z-40">
        {supportOpen ? (
          <div className="w-80 bg-white rounded-3xl border shadow-2xl overflow-hidden flex flex-col">
            <div className="bg-[#1B4332] text-white px-4 py-3 flex items-center justify-between"><span className="text-xs font-bold">{t.aiSupport}</span><button onClick={() => setSupportOpen(false)}><X className="w-4 h-4" /></button></div>
            <div className="p-3 space-y-2 h-52 overflow-y-auto">{supportMessages.map((m) => <div key={m.id} className={`p-2.5 rounded-2xl text-xs ${m.fromBot ? 'bg-[#F5F0E6]' : 'bg-[#1B4332] text-white ml-6'}`}>{m.text}</div>)}</div>
            <form onSubmit={handleSupportSend} className="p-2 border-t flex gap-2"><input type="text" value={supportInput} onChange={(e) => setSupportInput(e.target.value)} placeholder={t.askPlaceholder} className="flex-1 px-3 py-2 rounded-xl border text-xs" /><button type="submit" className="p-2 rounded-xl bg-[#1B4332] text-white"><Send className="w-4 h-4" /></button></form>
          </div>
        ) : (
          <button onClick={() => setSupportOpen(true)} className="flex items-center gap-2 px-4 py-3 rounded-full bg-[#1B4332] text-white text-xs font-bold shadow-xl"><MessageCircle className="w-4 h-4" /> {t.aiSupport}</button>
        )}
      </div>

      {toast && <div className="fixed top-20 right-4 z-50 bg-[#1B4332] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" /> {toast}</div>}

      {!cookieConsent && (
        <div className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-50 bg-white border rounded-2xl shadow-2xl p-4 space-y-3">
          <p className="text-xs">{t.cookieText} <button onClick={() => setCurrentView('privacy')} className="font-bold underline">{t.privacy}</button>.</p>
          <div className="flex gap-2">
            <button onClick={() => handleCookieChoice('accepted')} className="flex-1 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold">{t.acceptAll}</button>
            <button onClick={() => handleCookieChoice('essential')} className="flex-1 py-2 rounded-xl border text-xs font-bold">{t.essentialOnly}</button>
          </div>
        </div>
      )}

      <footer className="bg-[#1B4332] text-[#F5F0E6] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs">
          <div><GogouseLogo light showSlogan /><p className="text-[#F5F0E6]/75 mt-2">{t.footerTagline}</p></div>
          <div className="space-y-1.5">
            <p className="font-bold text-sm mb-2">{t.explore}</p>
            <button onClick={navigateToMarketplace} className="flex items-center gap-1"><ChevronRight className="w-3 h-3" /> {t.marketplace}</button>
            <button onClick={navigateToBuildingMaterials} className="flex items-center gap-1"><ChevronRight className="w-3 h-3" /> {t.buildingMaterials}</button>
            <button onClick={navigateToFreeItems} className="flex items-center gap-1"><ChevronRight className="w-3 h-3" /> {t.freeItems}</button>
          </div>
          <div className="space-y-1.5">
            <p className="font-bold text-sm mb-2">{t.legal}</p>
            <button onClick={() => setCurrentView('terms')} className="block">{t.terms}</button>
            <button onClick={() => setCurrentView('privacy')} className="block">{t.privacy}</button>
            <button onClick={() => setCurrentView('contact')} className="block">{t.contact}</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
