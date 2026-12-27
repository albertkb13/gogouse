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
  BrickWall,
  DoorOpen,
  Gavel,
  Clock,
  Flag,
  Image as ImageIcon,
  AlertTriangle,
  Mail,
  Pencil,
  Trash2,
  Maximize2,
  Shirt,
  Gamepad2,
  Bike,
  BookOpen,
} from 'lucide-react';
import { supabase } from './lib/supabase';

// --- 1. GEOGRAPHIC DATA (Countries & Major Cities) ---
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

// --- 2. CATEGORIES & CONDITIONS ---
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

// --- 3. TRANSLATIONS (ALL 15 LANGUAGES) ---
const LANGUAGES = [
  { code: 'en', label: '🇬🇧 EN' },
  { code: 'ro', label: '🇷🇴 RO' },
  { code: 'no', label: '🇳🇴 NO' },
  { code: 'de', label: '🇩🇪 DE' },
  { code: 'ie', label: '🇮🇪 IE' },
  { code: 'sr', label: '🇷🇸 SR' },
  { code: 'bg', label: '🇧🇬 BG' },
  { code: 'fr', label: '🇫🇷 FR' },
  { code: 'es', label: '🇪🇸 ES' },
  { code: 'it', label: '🇮🇹 IT' },
  { code: 'pt', label: '🇵🇹 PT' },
  { code: 'nl', label: '🇳🇱 NL' },
  { code: 'sv', label: '🇸🇪 SV' },
  { code: 'da', label: '🇩🇰 DA' },
  { code: 'pl', label: '🇵🇱 PL' },
];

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
  postListing: 'Post Listing',
  signIn: 'Sign In',
  signInRegister: 'Sign In / Register',
  authDemoNote: 'Sign in with Google or email magic link via Supabase.',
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
  startingBidLabel: 'Starting Bid (EUR) *',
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
  priceLabel: 'Price (EUR) *',
  dimensionsLabel: 'Dimensions (optional)',
  countryLabel: 'Country *',
  cityLabel: 'City *',
  postalCodeLabel: 'Postal / ZIP Code (optional)',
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
  subTimber: 'Timber and wood',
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
  reportingLabel: 'Reporting',
  additionalDetails: 'Additional details (optional)...',
  noMessagesYet: 'No messages yet. Say hi or send an offer below!',
  openChat: 'Open Chat',
  accountActions: 'Account Actions',
  accountActionsDesc: 'Log out of this device or permanently remove your account data.',
  noListingsProfile: 'You haven’t posted any listings yet.',
  noSavedProfile: 'No saved items yet. Tap the bookmark icon on any listing.',
  noOrdersProfile: 'No orders or sent offers yet.',
  latestOffer: 'Latest',
  sendUsMessage: 'Send us a message',
  yourNameReq: 'Your name',
  yourEmailReq: 'Your email address *',
  howCanWeHelp: 'How can we help? *',
  sendMessageBtn: 'Send Message',
  deleteAccountWarning: 'This will delete your listings from Supabase and clear your local account data, then sign you out. Continue?',
  auctionConfirmBody: 'List as an auction starting at',
  forDuration: 'for',
};

const UI_STRINGS = {
  en: { ...BASE_STRINGS },
  ie: { ...BASE_STRINGS },
  ro: {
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
    startingBidLabel: 'Preț de pornire (EUR) *',
    durationLabel: 'Durata licitației (60 min – 7 zile) *',
    unitMinutes: 'Minute (min 60)',
    unitHours: 'Ore (max 168)',
    unitDays: 'Zile (max 7)',
    confirmAuctionTitle: 'Confirmă detaliile licitației',
    confirmAuctionBtn: 'Da, publică licitația',
    placeBid: 'Licitează',
    currentBidLabel: 'Oferta curentă',
    bidTooLow: 'Suma licitată trebuie să fie mai mare de',
    bidPlaced: 'Ofertă plasată cu succes!',
    loginToBid: 'Te rugăm să te autentifici sau să îți faci cont pentru a licita.',
    priceLabel: 'Preț (EUR) *',
    dimensionsLabel: 'Dimensiuni (opțional)',
    countryLabel: 'Țară *',
    cityLabel: 'Oraș *',
    postalCodeLabel: 'Cod Poștal (opțional)',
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
    subTimber: 'Cherestea și lemn',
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
    reportingLabel: 'Raportezi',
    additionalDetails: 'Detalii suplimentare (opțional)...',
    noMessagesYet: 'Nu există mesaje încă. Scrie un salut sau trimite o ofertă!',
    openChat: 'Deschide chat',
    accountActions: 'Acțiuni cont',
    accountActionsDesc: 'Deconectează-te de pe acest dispozitiv sau șterge definitiv datele contului.',
    noListingsProfile: 'Nu ai postat încă niciun anunț.',
    noSavedProfile: 'Nu ai anunțuri salvate încă.',
    noOrdersProfile: 'Nu ai comenzi sau oferte trimise încă.',
    latestOffer: 'Ultima ofertă',
    sendUsMessage: 'Trimite-ne un mesaj',
    yourNameReq: 'Numele tău',
    yourEmailReq: 'Adresa ta de email *',
    howCanWeHelp: 'Cu ce te putem ajuta? *',
    sendMessageBtn: 'Trimite mesajul',
    deleteAccountWarning: 'Aceasta va șterge anunțurile din Supabase și datele locale ale contului, apoi te va deconecta. Continui?',
    auctionConfirmBody: 'Publici ca licitație de la',
    forDuration: 'pentru',
  },
  de: {
    marketplace: 'Marktplatz',
    buildingMaterials: 'Baumaterialien',
    freeItems: 'Kostenlos',
    catFurniture: 'Möbel',
    catElectronics: 'Elektronik',
    catGarden: 'Garten & Außenbereich',
    catFashion: 'Mode & Schuhe',
    catToys: 'Spielzeug & Kinder',
    catSports: 'Fahrräder & Sport',
    catBooks: 'Bücher & Kunst',
    catOther: 'Sonstiges',
    heroTitle: 'Gib überschüssigen Materialien & Gegenständen ein zweites Leben.',
    heroSubtitle: 'Kaufe, verkaufe, spende oder tausche Baumaterialien, Werkzeuge und Alltagsgegenstände sicher.',
    searchPlaceholder: 'Suche Holz, Fenster, Möbel, Werkzeuge...',
    searchBtn: 'Suchen',
    postListing: 'Anzeige aufgeben',
    signIn: 'Anmelden',
    signInRegister: 'Anmelden / Registrieren',
    authDemoNote: 'Anmeldung über Supabase (Google oder E-Mail-Link).',
    namePlaceholder: 'Dein Name (optional)',
    emailPlaceholder: 'E-Mail-Adresse',
    continueWithEmail: 'Mit E-Mail fortfahren',
    myAccount: 'Mein Konto',
    createTitle: 'Anzeige erstellen',
    editTitle: 'Anzeige bearbeiten',
    cancelBtn: 'Abbrechen',
    listingTitleLabel: 'Titel der Anzeige *',
    listingTitlePlaceholder: 'z. B. Eichenholzbretter, Sofa, Fenster...',
    descriptionLabel: 'Beschreibe Artikel, Material oder Zustand...',
    photoLabel: 'Foto hinzufügen (max. 10 MB, auto-komprimiert)',
    removePhoto: 'Foto entfernen',
    typeSale: 'Zu verkaufen',
    typeFree: 'Kostenlos / Spende',
    typeExchange: 'Tausch',
    typeBid: 'Auktion (BID)',
    startingBidLabel: 'Startgebot (EUR) *',
    durationLabel: 'Auktionsdauer (60 Min. – 7 Tage) *',
    unitMinutes: 'Minuten (min. 60)',
    unitHours: 'Stunden (max. 168)',
    unitDays: 'Tage (max. 7)',
    confirmAuctionTitle: 'Auktion bestätigen',
    confirmAuctionBtn: 'Ja, Auktion veröffentlichen',
    placeBid: 'Gebot abgeben',
    currentBidLabel: 'Aktuelles Gebot',
    bidTooLow: 'Dein Gebot muss höher sein als',
    bidPlaced: 'Gebot erfolgreich abgegeben!',
    loginToBid: 'Bitte melde dich an, um ein Gebot abzugeben.',
    priceLabel: 'Preis (EUR) *',
    dimensionsLabel: 'Maße (optional)',
    countryLabel: 'Land *',
    cityLabel: 'Stadt *',
    postalCodeLabel: 'Postleitzahl (optional)',
    otherCountry: 'Anderes (manuell eingeben)',
    customCountryPlaceholder: 'Land eingeben...',
    otherCity: 'Andere (manuell eingeben)',
    customCityPlaceholder: 'Stadt oder Ort eingeben...',
    publishBtn: 'Anzeige veröffentlichen',
    saveChangesBtn: 'Änderungen speichern',
    noListingsYet: 'Noch keine Anzeigen in',
    postFirstListing: 'Erste Anzeige aufgeben',
    allCategories: 'Alle',
    condNew: 'Neu',
    condLikeNew: 'Wie neu',
    condGood: 'Guter Zustand',
    condFair: 'Gebraucht - Akzeptabel',
    condRepair: 'Reparaturbedürftig',
    terms: 'AGB',
    privacy: 'Datenschutz (DSGVO)',
    contact: 'Kontakt & Impressum',
    subTimber: 'Bauholz & Holz',
    explore: 'Entdecken',
    legal: 'Rechtliches',
    footerTagline: 'Internationaler Marktplatz für Kreislaufwirtschaft.',
    cookieText: 'Wir verwenden notwendige Cookies und lokalen Speicher. Mehr dazu in unserer',
    acceptAll: 'Alle akzeptieren',
    essentialOnly: 'Nur notwendige',
    aiSupport: 'KI-Support',
    askPlaceholder: 'Stelle eine Frage...',
    messageSeller: 'Nachricht / Angebot',
    makeOffer: 'Angebot machen',
    minOfferError: 'Das Angebot muss mindestens 50 % des Preises betragen',
    sendOffer: 'Angebot senden',
    sendMessage: 'Senden',
    writeMessage: 'Nachricht an den Verkäufer schreiben...',
    offerSent: 'Angebot gesendet!',
    loginToMessage: 'Bitte melde dich an, um Nachrichten oder Angebote zu senden.',
    reportListing: 'Anzeige melden',
    reportSubmitted: 'Danke. Deine Meldung wurde gespeichert.',
    safetyNotice: 'Hinweis: Prüfe gebrauchte Materialien und Elektronik vor der Nutzung. Keine Vorauszahlungen außerhalb der Plattform.',
    backToMarketplace: 'Zurück zum Marktplatz',
    edit: 'Bearbeiten',
    delete: 'Löschen',
    logOut: 'Abmelden',
    deleteAccount: 'Konto löschen',
    sellerLabel: 'Verkäufer',
    noDescription: 'Keine Beschreibung vorhanden.',
    tapToZoom: 'Zum Zoomen tippen',
    zoom: 'Zoom',
    submitReport: 'Meldung senden',
    reportingLabel: 'Meldung für',
    additionalDetails: 'Zusätzliche Details (optional)...',
    noMessagesYet: 'Noch keine Nachrichten. Sende ein Angebot!',
    openChat: 'Chat öffnen',
    accountActions: 'Kontoaktionen',
    accountActionsDesc: 'Abmelden oder Kontodaten dauerhaft entfernen.',
    noListingsProfile: 'Du hast noch keine Anzeigen erstellt.',
    noSavedProfile: 'Noch keine gespeicherten Anzeigen.',
    noOrdersProfile: 'Noch keine Bestellungen oder Angebote.',
    latestOffer: 'Letztes Angebot',
    sendUsMessage: 'Nachricht senden',
    yourNameReq: 'Dein Name',
    yourEmailReq: 'Deine E-Mail-Adresse *',
    howCanWeHelp: 'Wie können wir helfen? *',
    sendMessageBtn: 'Nachricht absenden',
    deleteAccountWarning: 'Dadurch werden deine Anzeigen in Supabase und lokale Daten gelöscht.',
    auctionConfirmBody: 'Als Auktion veröffentlichen ab',
    forDuration: 'für',
  },
  no: {
    marketplace: 'Markedsplass',
    buildingMaterials: 'Byggematerialer',
    freeItems: 'Gratis',
    catFurniture: 'Møbler',
    catElectronics: 'Elektronikk',
    catGarden: 'Hage & Ute',
    catFashion: 'Klær & Sko',
    catToys: 'Leker & Barn',
    catSports: 'Sykkel & Sport',
    catBooks: 'Bøker & Kunst',
    catOther: 'Annet',
    heroTitle: 'Gi overskuddsmaterialer og ting et nytt liv.',
    heroSubtitle: 'Kjøp, selg, gi bort eller bytt byggematerialer, verktøy og hverdagsvarer trygt.',
    searchPlaceholder: 'Søk trelast, vinduer, møbler, verktøy...',
    searchBtn: 'Søk',
    postListing: 'Legg ut annonse',
    signIn: 'Logg inn',
    signInRegister: 'Logg inn / Registrer',
    authDemoNote: 'Innlogging via Supabase (Google eller e-postlenke).',
    namePlaceholder: 'Navnet ditt (valgfritt)',
    emailPlaceholder: 'E-postadresse',
    continueWithEmail: 'Fortsett med e-post',
    myAccount: 'Min konto',
    createTitle: 'Opprett annonse',
    editTitle: 'Rediger annonse',
    cancelBtn: 'Avbryt',
    listingTitleLabel: 'Annonsetittel *',
    listingTitlePlaceholder: 'f.eks. Eikeplanker, sofa, vindu...',
    descriptionLabel: 'Beskriv varen, materialet eller tilstanden...',
    photoLabel: 'Legg til bilde (maks 10 MB, komprimeres automatisk)',
    removePhoto: 'Fjern bilde',
    typeSale: 'Til salgs',
    typeFree: 'Gratis / Gis bort',
    typeExchange: 'Bytte',
    typeBid: 'Auksjon (BID)',
    startingBidLabel: 'Minstepris (EUR) *',
    durationLabel: 'Auksjonsvarighet (60 min – 7 dager) *',
    unitMinutes: 'Minutter (min 60)',
    unitHours: 'Timer (maks 168)',
    unitDays: 'Dager (maks 7)',
    confirmAuctionTitle: 'Bekreft auksjon',
    confirmAuctionBtn: 'Ja, publiser auksjon',
    placeBid: 'Gi bud',
    currentBidLabel: 'Høyeste bud',
    bidTooLow: 'Budet må være høyere enn',
    bidPlaced: 'Bud lagt inn!',
    loginToBid: 'Logg inn for å gi bud.',
    priceLabel: 'Pris (EUR) *',
    dimensionsLabel: 'Mål (valgfritt)',
    countryLabel: 'Land *',
    cityLabel: 'By *',
    postalCodeLabel: 'Postnummer (valgfritt)',
    otherCountry: 'Annet (skriv manuelt)',
    customCountryPlaceholder: 'Skriv land...',
    otherCity: 'Annet (skriv manuelt)',
    customCityPlaceholder: 'Skriv by eller sted...',
    publishBtn: 'Publiser annonse',
    saveChangesBtn: 'Lagre endringer',
    noListingsYet: 'Ingen annonser ennå i',
    postFirstListing: 'Legg ut første annonse',
    allCategories: 'Alle',
    condNew: 'Ny',
    condLikeNew: 'Som ny',
    condGood: 'God stand',
    condFair: 'Brukt - Grei',
    condRepair: 'Trenger reparasjon',
    terms: 'Vilkår',
    privacy: 'Personvern (GDPR)',
    contact: 'Kontakt',
    subTimber: 'Trevirke og plank',
    explore: 'Utforsk',
    legal: 'Juridisk',
    footerTagline: 'Internasjonal markedsplass for sirkulær økonomi.',
    cookieText: 'Vi bruker nødvendige informasjonskapsler. Les vår',
    acceptAll: 'Godta alle',
    essentialOnly: 'Kun nødvendige',
    aiSupport: 'AI-hjelp',
    askPlaceholder: 'Still et spørsmål...',
    messageSeller: 'Melding / Bud',
    makeOffer: 'Gi et tilbud',
    minOfferError: 'Tilbudet må være minst 50 % av prisen',
    sendOffer: 'Send tilbud',
    sendMessage: 'Send',
    writeMessage: 'Skriv en melding til selger...',
    offerSent: 'Tilbud sendt!',
    loginToMessage: 'Logg inn for å sende meldinger.',
    reportListing: 'Rapporter annonse',
    reportSubmitted: 'Takk. Rapporten er registrert.',
    safetyNotice: 'Sikkerhet: Kontroller brukte materialer før bruk.',
    backToMarketplace: 'Tilbake til markedsplassen',
    edit: 'Rediger',
    delete: 'Slett',
    logOut: 'Logg ut',
    deleteAccount: 'Slett konto',
    sellerLabel: 'Selger',
    noDescription: 'Ingen beskrivelse.',
    tapToZoom: 'Trykk for å zoome',
    zoom: 'Zoom',
    submitReport: 'Send rapport',
    reportingLabel: 'Rapporterer',
    additionalDetails: 'Tilleggsdetaljer (valgfritt)...',
    noMessagesYet: 'Ingen meldinger ennå.',
    openChat: 'Åpne chat',
    accountActions: 'Kontohandlinger',
    accountActionsDesc: 'Logg ut eller slett kontodata.',
    noListingsProfile: 'Du har ingen annonser ennå.',
    noSavedProfile: 'Ingen lagrede annonser ennå.',
    noOrdersProfile: 'Ingen bestillinger eller tilbud ennå.',
    latestOffer: 'Siste tilbud',
    sendUsMessage: 'Send oss en melding',
    yourNameReq: 'Ditt navn',
    yourEmailReq: 'Din e-postadresse *',
    howCanWeHelp: 'Hvordan kan vi hjelpe? *',
    sendMessageBtn: 'Send melding',
    deleteAccountWarning: 'Dette sletter annonsene dine i Supabase og logger deg ut.',
    auctionConfirmBody: 'Publiser som auksjon fra',
    forDuration: 'i',
  },
  da: {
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
    heroTitle: 'Giv overskydende materialer og ting et nyt liv.',
    heroSubtitle: 'Køb, sælg, donér eller byt byggematerialer, værktøj og hverdagsvarer sikkert.',
    searchPlaceholder: 'Søg træ, vinduer, møbler, værktøj...',
    searchBtn: 'Søg',
    postListing: 'Opret annonce',
    signIn: 'Log ind',
    signInRegister: 'Log ind / Opret konto',
    authDemoNote: 'Log ind via Supabase (Google eller e-mail-link).',
    namePlaceholder: 'Dit navn (valgfrit)',
    emailPlaceholder: 'E-mailadresse',
    continueWithEmail: 'Fortsæt med e-mail',
    myAccount: 'Min konto',
    createTitle: 'Opret annonce',
    editTitle: 'Rediger annonce',
    cancelBtn: 'Annuller',
    listingTitleLabel: 'Annoncetitel *',
    listingTitlePlaceholder: 'f.eks. Egeplanker, sofa, vindue...',
    descriptionLabel: 'Beskriv varen, materialet eller standen...',
    photoLabel: 'Tilføj foto (maks. 10 MB, autokomprimeret)',
    removePhoto: 'Fjern foto',
    typeSale: 'Til salg',
    typeFree: 'Gratis / Donation',
    typeExchange: 'Bytte',
    typeBid: 'Auktion (BID)',
    startingBidLabel: 'Startbud (EUR) *',
    durationLabel: 'Auktionsvarighed (60 min – 7 dage) *',
    unitMinutes: 'Minutter (min. 60)',
    unitHours: 'Timer (maks. 168)',
    unitDays: 'Dage (maks. 7)',
    confirmAuctionTitle: 'Bekræft auktion',
    confirmAuctionBtn: 'Ja, offentliggør auktion',
    placeBid: 'Afgiv bud',
    currentBidLabel: 'Nuværende bud',
    bidTooLow: 'Dit bud skal være højere end',
    bidPlaced: 'Bud afgivet!',
    loginToBid: 'Log ind for at afgive bud.',
    priceLabel: 'Pris (EUR) *',
    dimensionsLabel: 'Mål (valgfrit)',
    countryLabel: 'Land *',
    cityLabel: 'By *',
    postalCodeLabel: 'Postnummer (valgfrit)',
    otherCountry: 'Andet (indtast manuelt)',
    customCountryPlaceholder: 'Skriv land...',
    otherCity: 'Andet (indtast manuelt)',
    customCityPlaceholder: 'Skriv by...',
    publishBtn: 'Offentliggør annonce',
    saveChangesBtn: 'Gem ændringer',
    noListingsYet: 'Ingen annoncer endnu i',
    postFirstListing: 'Opret første annonce',
    allCategories: 'Alle',
    condNew: 'Ny',
    condLikeNew: 'Som ny',
    condGood: 'God stand',
    condFair: 'Brugt - Rimelig',
    condRepair: 'Kræver reparation',
    terms: 'Vilkår og betingelser',
    privacy: 'Privatlivspolitik (GDPR)',
    contact: 'Kontakt',
    subTimber: 'Træ og planker',
    explore: 'Udforsk',
    legal: 'Juridisk',
    footerTagline: 'International markedsplads for cirkulær økonomi.',
    cookieText: 'Vi bruger nødvendige cookies. Læs vores',
    acceptAll: 'Acceptér alle',
    essentialOnly: 'Kun nødvendige',
    aiSupport: 'AI-support',
    askPlaceholder: 'Stil et spørgsmål...',
    messageSeller: 'Besked / Bud',
    makeOffer: 'Afgiv et tilbud',
    minOfferError: 'Tilbuddet skal være mindst 50 % af prisen',
    sendOffer: 'Send tilbud',
    sendMessage: 'Send',
    writeMessage: 'Skriv en besked til sælger...',
    offerSent: 'Tilbud sendt!',
    loginToMessage: 'Log ind for at sende beskeder.',
    reportListing: 'Rapportér annonce',
    reportSubmitted: 'Tak. Din rapport er gemt.',
    safetyNotice: 'Sikkerhed: Kontrollér brugte materialer før brug.',
    backToMarketplace: 'Tilbage til markedspladsen',
    edit: 'Rediger',
    delete: 'Slet',
    logOut: 'Log ud',
    deleteAccount: 'Slet konto',
    sellerLabel: 'Sælger',
    noDescription: 'Ingen beskrivelse.',
    tapToZoom: 'Tryk for at zoome',
    zoom: 'Zoom',
    submitReport: 'Send rapport',
    reportingLabel: 'Rapporterer',
    additionalDetails: 'Yderligere detaljer (valgfrit)...',
    noMessagesYet: 'Ingen beskeder endnu.',
    openChat: 'Åbn chat',
    accountActions: 'Kontohandlinger',
    accountActionsDesc: 'Log ud eller slet kontodata.',
    noListingsProfile: 'Du har ingen annoncer endnu.',
    noSavedProfile: 'Ingen gemte annoncer endnu.',
    noOrdersProfile: 'Ingen ordrer eller tilbud endnu.',
    latestOffer: 'Seneste tilbud',
    sendUsMessage: 'Send os en besked',
    yourNameReq: 'Dit navn',
    yourEmailReq: 'Din e-mailadresse *',
    howCanWeHelp: 'Hvordan kan vi hjælpe? *',
    sendMessageBtn: 'Send besked',
    deleteAccountWarning: 'Dette sletter dine annoncer i Supabase og logger dig ud.',
    auctionConfirmBody: 'Offentliggør som auktion fra',
    forDuration: 'i',
  },
  sv: {
    marketplace: 'Marknadsplats',
    buildingMaterials: 'Byggmaterial',
    freeItems: 'Gratis',
    catFurniture: 'Möbler',
    catElectronics: 'Elektronik',
    catGarden: 'Trädgård & Ute',
    catFashion: 'Kläder & Skor',
    catToys: 'Leksaker & Barn',
    catSports: 'Cykel & Sport',
    catBooks: 'Böcker & Konst',
    catOther: 'Övrigt',
    heroTitle: 'Ge överblivna material och saker ett nytt liv.',
    heroSubtitle: 'Köp, sälj, skänk eller byt byggmaterial, verktyg och vardagsvaror säkert.',
    searchPlaceholder: 'Sök virke, fönster, möbler, verktyg...',
    searchBtn: 'Sök',
    postListing: 'Skapa annons',
    signIn: 'Logga in',
    signInRegister: 'Logga in / Registrera',
    authDemoNote: 'Inloggning via Supabase (Google eller e-postlänk).',
    namePlaceholder: 'Ditt namn (valfritt)',
    emailPlaceholder: 'E-postadress',
    continueWithEmail: 'Fortsätt med e-post',
    myAccount: 'Mitt konto',
    createTitle: 'Skapa annons',
    editTitle: 'Redigera annons',
    cancelBtn: 'Avbryt',
    listingTitleLabel: 'Annonstitel *',
    listingTitlePlaceholder: 't.ex. Ekplankor, soffa, fönster...',
    descriptionLabel: 'Beskriv varan, materialet eller skicket...',
    photoLabel: 'Lägg till foto (max 10 MB, komprimeras)',
    removePhoto: 'Ta bort foto',
    typeSale: 'Till salu',
    typeFree: 'Gratis / Gåva',
    typeExchange: 'Byte',
    typeBid: 'Auktion (BID)',
    startingBidLabel: 'Utropspris (EUR) *',
    durationLabel: 'Auktionstid (60 min – 7 dagar) *',
    unitMinutes: 'Minuter (min 60)',
    unitHours: 'Timmar (max 168)',
    unitDays: 'Dagar (max 7)',
    confirmAuctionTitle: 'Bekräfta auktion',
    confirmAuctionBtn: 'Ja, publicera auktion',
    placeBid: 'Lägg bud',
    currentBidLabel: 'Högsta bud',
    bidTooLow: 'Budet måste vara högre än',
    bidPlaced: 'Bud lagt!',
    loginToBid: 'Logga in för att lägga bud.',
    priceLabel: 'Pris (EUR) *',
    dimensionsLabel: 'Mått (valfritt)',
    countryLabel: 'Land *',
    cityLabel: 'Stad *',
    postalCodeLabel: 'Postnummer (valfritt)',
    otherCountry: 'Annat (skriv manuellt)',
    customCountryPlaceholder: 'Skriv land...',
    otherCity: 'Annat (skriv manuellt)',
    customCityPlaceholder: 'Skriv stad...',
    publishBtn: 'Publicera annons',
    saveChangesBtn: 'Spara ändringar',
    noListingsYet: 'Inga annonser ännu i',
    postFirstListing: 'Skapa första annonsen',
    allCategories: 'Alla',
    condNew: 'Ny',
    condLikeNew: 'Nyskick',
    condGood: 'Gott skick',
    condFair: 'Begagnad - OK',
    condRepair: 'Behöver lagas',
    terms: 'Villkor',
    privacy: 'Integritetspolicy (GDPR)',
    contact: 'Kontakt',
    subTimber: 'Virke och trä',
    explore: 'Utforska',
    legal: 'Juridiskt',
    footerTagline: 'Internationell marknadsplats för cirkulär ekonomi.',
    cookieText: 'Vi använder nödvändiga cookies. Läs vår',
    acceptAll: 'Acceptera alla',
    essentialOnly: 'Endast nödvändiga',
    aiSupport: 'AI-support',
    askPlaceholder: 'Ställ en fråga...',
    messageSeller: 'Meddelande / Bud',
    makeOffer: 'Ge ett bud',
    minOfferError: 'Budet måste vara minst 50 % av priset',
    sendOffer: 'Skicka bud',
    sendMessage: 'Skicka',
    writeMessage: 'Skriv ett meddelande till säljaren...',
    offerSent: 'Bud skickat!',
    loginToMessage: 'Logga in för att skicka meddelanden.',
    reportListing: 'Anmäl annons',
    reportSubmitted: 'Tack. Anmälan är sparad.',
    safetyNotice: 'Säkerhet: Kontrollera begagnat material före användning.',
    backToMarketplace: 'Tillbaka till marknadsplatsen',
    edit: 'Redigera',
    delete: 'Radera',
    logOut: 'Logga ut',
    deleteAccount: 'Radera konto',
    sellerLabel: 'Säljare',
    noDescription: 'Ingen beskrivning.',
    tapToZoom: 'Tryck för att zooma',
    zoom: 'Zooma',
    submitReport: 'Skicka anmälan',
    reportingLabel: 'Anmäler',
    additionalDetails: 'Ytterligare detaljer (valfritt)...',
    noMessagesYet: 'Inga meddelanden ännu.',
    openChat: 'Öppna chatt',
    accountActions: 'Kontoåtgärder',
    accountActionsDesc: 'Logga ut eller radera kontodata.',
    noListingsProfile: 'Du har inga annonser ännu.',
    noSavedProfile: 'Inga sparade annonser ännu.',
    noOrdersProfile: 'Inga beställningar eller bud ännu.',
    latestOffer: 'Senaste bud',
    sendUsMessage: 'Skicka ett meddelande',
    yourNameReq: 'Ditt namn',
    yourEmailReq: 'Din e-postadress *',
    howCanWeHelp: 'Hur kan vi hjälpa? *',
    sendMessageBtn: 'Skicka meddelande',
    deleteAccountWarning: 'Detta raderar dina annonser i Supabase och loggar ut dig.',
    auctionConfirmBody: 'Publicera som auktion från',
    forDuration: 'i',
  },
  nl: {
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
    heroSubtitle: 'Koop, verkoop, doneer of ruil bouwmaterialen, gereedschap en spullen.',
    searchPlaceholder: 'Zoek hout, ramen, meubels, gereedschap...',
    searchBtn: 'Zoeken',
    postListing: 'Plaats advertentie',
    signIn: 'Inloggen',
    signInRegister: 'Inloggen / Registreren',
    authDemoNote: 'Inloggen via Supabase (Google of e-maillink).',
    namePlaceholder: 'Je naam (optioneel)',
    emailPlaceholder: 'E-mailadres',
    continueWithEmail: 'Doorgaan met e-mail',
    myAccount: 'Mijn account',
    createTitle: 'Advertentie maken',
    editTitle: 'Advertentie bewerken',
    cancelBtn: 'Annuleren',
    listingTitleLabel: 'Titel *',
    listingTitlePlaceholder: 'bijv. Eikenhouten planken, bank, raam...',
    descriptionLabel: 'Beschrijf het item, materiaal of de staat...',
    photoLabel: 'Foto toevoegen (max 10 MB, automatisch gecomprimeerd)',
    removePhoto: 'Foto verwijderen',
    typeSale: 'Te koop',
    typeFree: 'Gratis / Donatie',
    typeExchange: 'Ruilen',
    typeBid: 'Veiling (BID)',
    startingBidLabel: 'Startbod (EUR) *',
    durationLabel: 'Veilingduur (60 min – 7 dagen) *',
    unitMinutes: 'Minuten (min 60)',
    unitHours: 'Uren (max 168)',
    unitDays: 'Dagen (max 7)',
    confirmAuctionTitle: 'Veiling bevestigen',
    confirmAuctionBtn: 'Ja, plaats veiling',
    placeBid: 'Bieden',
    currentBidLabel: 'Huidig bod',
    bidTooLow: 'Je bod moet hoger zijn dan',
    bidPlaced: 'Bod geplaatst!',
    loginToBid: 'Log in om te bieden.',
    priceLabel: 'Prijs (EUR) *',
    dimensionsLabel: 'Afmetingen (optioneel)',
    countryLabel: 'Land *',
    cityLabel: 'Stad *',
    postalCodeLabel: 'Postcode (optioneel)',
    otherCountry: 'Anders (handmatig)',
    customCountryPlaceholder: 'Typ land...',
    otherCity: 'Anders (handmatig)',
    customCityPlaceholder: 'Typ stad...',
    publishBtn: 'Advertentie plaatsen',
    saveChangesBtn: 'Wijzigingen opslaan',
    noListingsYet: 'Nog geen advertenties in',
    postFirstListing: 'Plaats de eerste advertentie',
    allCategories: 'Alle',
    condNew: 'Nieuw',
    condLikeNew: 'Zo goed als nieuw',
    condGood: 'Goede staat',
    condFair: 'Gebruikt - Redelijk',
    condRepair: 'Reparatie nodig',
    terms: 'Voorwaarden',
    privacy: 'Privacybeleid (GDPR)',
    contact: 'Contact',
    subTimber: 'Hout en planken',
    explore: 'Ontdekken',
    legal: 'Juridisch',
    footerTagline: 'Internationale marktplaats voor circulaire economie.',
    cookieText: 'We gebruiken essentiële cookies. Lees ons',
    acceptAll: 'Alles accepteren',
    essentialOnly: 'Alleen essentieel',
    aiSupport: 'AI-hulp',
    askPlaceholder: 'Stel een vraag...',
    messageSeller: 'Bericht / Bod',
    makeOffer: 'Bod uitbrengen',
    minOfferError: 'Bod moet minimaal 50% van de prijs zijn',
    sendOffer: 'Bod verzenden',
    sendMessage: 'Verstuur',
    writeMessage: 'Schrijf een bericht aan de verkoper...',
    offerSent: 'Bod verzonden!',
    loginToMessage: 'Log in om berichten te sturen.',
    reportListing: 'Advertentie melden',
    reportSubmitted: 'Bedankt. Melding opgeslagen.',
    safetyNotice: 'Veiligheid: Controleer gebruikte materialen vóór gebruik.',
    backToMarketplace: 'Terug naar marktplaats',
    edit: 'Bewerken',
    delete: 'Verwijderen',
    logOut: 'Uitloggen',
    deleteAccount: 'Account verwijderen',
    sellerLabel: 'Verkoper',
    noDescription: 'Geen beschrijving.',
    tapToZoom: 'Tik om te zoomen',
    zoom: 'Zoom',
    submitReport: 'Melding verzenden',
    reportingLabel: 'Melden',
    additionalDetails: 'Extra details (optioneel)...',
    noMessagesYet: 'Nog geen berichten.',
    openChat: 'Chat openen',
    accountActions: 'Accountacties',
    accountActionsDesc: 'Uitloggen of accountgegevens verwijderen.',
    noListingsProfile: 'Je hebt nog geen advertenties.',
    noSavedProfile: 'Nog geen opgeslagen advertenties.',
    noOrdersProfile: 'Nog geen bestellingen of biedingen.',
    latestOffer: 'Laatste bod',
    sendUsMessage: 'Stuur een bericht',
    yourNameReq: 'Je naam',
    yourEmailReq: 'Je e-mailadres *',
    howCanWeHelp: 'Hoe kunnen we helpen? *',
    sendMessageBtn: 'Bericht versturen',
    deleteAccountWarning: 'Dit verwijdert je advertenties in Supabase en logt je uit.',
    auctionConfirmBody: 'Plaatsen als veiling vanaf',
    forDuration: 'voor',
  },
  fr: {
    marketplace: 'Place de marché',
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
    heroSubtitle: 'Achetez, vendez, donnez ou échangez des matériaux et objets en toute sécurité.',
    searchPlaceholder: 'Rechercher bois, fenêtres, meubles, outils...',
    searchBtn: 'Rechercher',
    postListing: 'Publier une annonce',
    signIn: 'Connexion',
    signInRegister: 'Connexion / Inscription',
    authDemoNote: 'Connexion via Supabase (Google ou lien e-mail).',
    namePlaceholder: 'Votre nom (optionnel)',
    emailPlaceholder: 'Adresse e-mail',
    continueWithEmail: 'Continuer avec e-mail',
    myAccount: 'Mon compte',
    createTitle: 'Créer une annonce',
    editTitle: 'Modifier l’annonce',
    cancelBtn: 'Annuler',
    listingTitleLabel: 'Titre de l’annonce *',
    listingTitlePlaceholder: 'ex. Planches de chêne, canapé, fenêtre...',
    descriptionLabel: 'Décrivez l’objet, le matériau ou son état...',
    photoLabel: 'Ajouter une photo (max 10 Mo, compressée)',
    removePhoto: 'Supprimer la photo',
    typeSale: 'À vendre',
    typeFree: 'Gratuit / Don',
    typeExchange: 'Échange',
    typeBid: 'Enchère (BID)',
    startingBidLabel: 'Mise à prix (EUR) *',
    durationLabel: 'Durée de l’enchère (60 min – 7 jours) *',
    unitMinutes: 'Minutes (min 60)',
    unitHours: 'Heures (max 168)',
    unitDays: 'Jours (max 7)',
    confirmAuctionTitle: 'Confirmer l’enchère',
    confirmAuctionBtn: 'Oui, publier l’enchère',
    placeBid: 'Enchérir',
    currentBidLabel: 'Enchère actuelle',
    bidTooLow: 'Votre enchère doit être supérieure à',
    bidPlaced: 'Enchère placée !',
    loginToBid: 'Connectez-vous pour enchérir.',
    priceLabel: 'Prix (EUR) *',
    dimensionsLabel: 'Dimensions (optionnel)',
    countryLabel: 'Pays *',
    cityLabel: 'Ville *',
    postalCodeLabel: 'Code postal (optionnel)',
    otherCountry: 'Autre (saisie manuelle)',
    customCountryPlaceholder: 'Saisir le pays...',
    otherCity: 'Autre (saisie manuelle)',
    customCityPlaceholder: 'Saisir la ville...',
    publishBtn: 'Publier l’annonce',
    saveChangesBtn: 'Enregistrer',
    noListingsYet: 'Aucune annonce dans',
    postFirstListing: 'Publier la première annonce',
    allCategories: 'Tout',
    condNew: 'Neuf',
    condLikeNew: 'Comme neuf',
    condGood: 'Bon état',
    condFair: 'Correct',
    condRepair: 'À réparer',
    terms: 'Conditions générales',
    privacy: 'Confidentialité (RGPD)',
    contact: 'Contact',
    subTimber: 'Bois et charpente',
    explore: 'Explorer',
    legal: 'Mentions légales',
    footerTagline: 'Place de marché internationale d’économie circulaire.',
    cookieText: 'Nous utilisons des cookies essentiels. Lire notre',
    acceptAll: 'Tout accepter',
    essentialOnly: 'Essentiels uniquement',
    aiSupport: 'Support IA',
    askPlaceholder: 'Posez une question...',
    messageSeller: 'Message / Offre',
    makeOffer: 'Faire une offre',
    minOfferError: 'L’offre doit représenter au moins 50 % du prix',
    sendOffer: 'Envoyer l’offre',
    sendMessage: 'Envoyer',
    writeMessage: 'Écrire au vendeur...',
    offerSent: 'Offre envoyée !',
    loginToMessage: 'Connectez-vous pour envoyer un message.',
    reportListing: 'Signaler l’annonce',
    reportSubmitted: 'Merci. Signalement enregistré.',
    safetyNotice: 'Sécurité : vérifiez les matériaux avant utilisation.',
    backToMarketplace: 'Retour à la place de marché',
    edit: 'Modifier',
    delete: 'Supprimer',
    logOut: 'Déconnexion',
    deleteAccount: 'Supprimer le compte',
    sellerLabel: 'Vendeur',
    noDescription: 'Aucune description.',
    tapToZoom: 'Appuyer pour zoomer',
    zoom: 'Zoom',
    submitReport: 'Envoyer le signalement',
    reportingLabel: 'Signalement de',
    additionalDetails: 'Détails supplémentaires (optionnel)...',
    noMessagesYet: 'Aucun message pour le moment.',
    openChat: 'Ouvrir le chat',
    accountActions: 'Actions du compte',
    accountActionsDesc: 'Déconnexion ou suppression définitive.',
    noListingsProfile: 'Aucune annonce publiée.',
    noSavedProfile: 'Aucune annonce enregistrée.',
    noOrdersProfile: 'Aucune commande ou offre.',
    latestOffer: 'Dernière offre',
    sendUsMessage: 'Envoyez-nous un message',
    yourNameReq: 'Votre nom',
    yourEmailReq: 'Votre e-mail *',
    howCanWeHelp: 'Comment pouvons-nous aider ? *',
    sendMessageBtn: 'Envoyer',
    deleteAccountWarning: 'Cela supprimera vos annonces dans Supabase et vous déconnectera.',
    auctionConfirmBody: 'Publier comme enchère à partir de',
    forDuration: 'pendant',
  },
  es: {
    marketplace: 'Mercado',
    buildingMaterials: 'Materiales de construcción',
    freeItems: 'Gratis',
    catFurniture: 'Muebles',
    catElectronics: 'Electrónica',
    catGarden: 'Jardín y exterior',
    catFashion: 'Moda y calzado',
    catToys: 'Juguetes y niños',
    catSports: 'Bicis y deporte',
    catBooks: 'Libros y arte',
    catOther: 'Otros',
    heroTitle: 'Da una segunda vida a materiales y objetos.',
    heroSubtitle: 'Compra, vende, dona o intercambia materiales y artículos de forma segura.',
    searchPlaceholder: 'Busca madera, ventanas, muebles, herramientas...',
    searchBtn: 'Buscar',
    postListing: 'Publicar anuncio',
    signIn: 'Iniciar sesión',
    signInRegister: 'Iniciar sesión / Registrarse',
    authDemoNote: 'Inicio de sesión con Supabase (Google o enlace por correo).',
    namePlaceholder: 'Tu nombre (opcional)',
    emailPlaceholder: 'Correo electrónico',
    continueWithEmail: 'Continuar con correo',
    myAccount: 'Mi cuenta',
    createTitle: 'Crear anuncio',
    editTitle: 'Editar anuncio',
    cancelBtn: 'Cancelar',
    listingTitleLabel: 'Título del anuncio *',
    listingTitlePlaceholder: 'ej. Tablones de roble, sofá, ventana...',
    descriptionLabel: 'Describe el artículo, material o estado...',
    photoLabel: 'Añadir foto (máx. 10 MB, comprimida)',
    removePhoto: 'Quitar foto',
    typeSale: 'En venta',
    typeFree: 'Gratis / Donación',
    typeExchange: 'Intercambio',
    typeBid: 'Subasta (BID)',
    startingBidLabel: 'Puja inicial (EUR) *',
    durationLabel: 'Duración de la subasta (60 min – 7 días) *',
    unitMinutes: 'Minutos (mín. 60)',
    unitHours: 'Horas (máx. 168)',
    unitDays: 'Días (máx. 7)',
    confirmAuctionTitle: 'Confirmar subasta',
    confirmAuctionBtn: 'Sí, publicar subasta',
    placeBid: 'Pujar',
    currentBidLabel: 'Puja actual',
    bidTooLow: 'Tu puja debe ser mayor que',
    bidPlaced: '¡Puja realizada!',
    loginToBid: 'Inicia sesión para pujar.',
    priceLabel: 'Precio (EUR) *',
    dimensionsLabel: 'Dimensiones (opcional)',
    countryLabel: 'País *',
    cityLabel: 'Ciudad *',
    postalCodeLabel: 'Código postal (opcional)',
    otherCountry: 'Otro (escribir manualmente)',
    customCountryPlaceholder: 'Escribe el país...',
    otherCity: 'Otra (escribir manualmente)',
    customCityPlaceholder: 'Escribe la ciudad...',
    publishBtn: 'Publicar anuncio',
    saveChangesBtn: 'Guardar cambios',
    noListingsYet: 'Aún no hay anuncios en',
    postFirstListing: 'Publicar el primer anuncio',
    allCategories: 'Todos',
    condNew: 'Nuevo',
    condLikeNew: 'Como nuevo',
    condGood: 'Buen estado',
    condFair: 'Usado - Aceptable',
    condRepair: 'Necesita reparación',
    terms: 'Términos y condiciones',
    privacy: 'Privacidad (RGPD)',
    contact: 'Contacto',
    subTimber: 'Madera y vigas',
    explore: 'Explorar',
    legal: 'Legal',
    footerTagline: 'Mercado internacional de economía circular.',
    cookieText: 'Usamos cookies esenciales. Lee nuestra',
    acceptAll: 'Aceptar todo',
    essentialOnly: 'Solo esenciales',
    aiSupport: 'Soporte IA',
    askPlaceholder: 'Haz una pregunta...',
    messageSeller: 'Mensaje / Oferta',
    makeOffer: 'Hacer una oferta',
    minOfferError: 'La oferta debe ser al menos el 50 % del precio',
    sendOffer: 'Enviar oferta',
    sendMessage: 'Enviar',
    writeMessage: 'Escribe un mensaje al vendedor...',
    offerSent: '¡Oferta enviada!',
    loginToMessage: 'Inicia sesión para enviar mensajes.',
    reportListing: 'Reportar anuncio',
    reportSubmitted: 'Gracias. Reporte guardado.',
    safetyNotice: 'Seguridad: revisa los materiales antes de usarlos.',
    backToMarketplace: 'Volver al mercado',
    edit: 'Editar',
    delete: 'Eliminar',
    logOut: 'Cerrar sesión',
    deleteAccount: 'Eliminar cuenta',
    sellerLabel: 'Vendedor',
    noDescription: 'Sin descripción.',
    tapToZoom: 'Toca para ampliar',
    zoom: 'Zoom',
    submitReport: 'Enviar reporte',
    reportingLabel: 'Reportando',
    additionalDetails: 'Detalles adicionales (opcional)...',
    noMessagesYet: 'Aún no hay mensajes.',
    openChat: 'Abrir chat',
    accountActions: 'Acciones de cuenta',
    accountActionsDesc: 'Cerrar sesión o eliminar datos.',
    noListingsProfile: 'Aún no has publicado anuncios.',
    noSavedProfile: 'Aún no tienes guardados.',
    noOrdersProfile: 'Aún no hay pedidos ni ofertas.',
    latestOffer: 'Última oferta',
    sendUsMessage: 'Envíanos un mensaje',
    yourNameReq: 'Tu nombre',
    yourEmailReq: 'Tu correo *',
    howCanWeHelp: '¿Cómo podemos ayudar? *',
    sendMessageBtn: 'Enviar mensaje',
    deleteAccountWarning: 'Esto eliminará tus anuncios en Supabase y cerrará tu sesión.',
    auctionConfirmBody: 'Publicar como subasta desde',
    forDuration: 'durante',
  },
  it: {
    marketplace: 'Marketplace',
    buildingMaterials: 'Materiali edili',
    freeItems: 'Gratis',
    catFurniture: 'Mobili',
    catElectronics: 'Elettronica',
    catGarden: 'Giardino e esterni',
    catFashion: 'Moda e scarpe',
    catToys: 'Giocattoli e bambini',
    catSports: 'Bici e sport',
    catBooks: 'Libri e arte',
    catOther: 'Altro',
    heroTitle: 'Dai una seconda vita a materiali e oggetti.',
    heroSubtitle: 'Compra, vendi, dona o scambia materiali e oggetti in sicurezza.',
    searchPlaceholder: 'Cerca legno, finestre, mobili, attrezzi...',
    searchBtn: 'Cerca',
    postListing: 'Pubblica annuncio',
    signIn: 'Accedi',
    signInRegister: 'Accedi / Registrati',
    authDemoNote: 'Accesso tramite Supabase (Google o link email).',
    namePlaceholder: 'Il tuo nome (opzionale)',
    emailPlaceholder: 'Indirizzo email',
    continueWithEmail: 'Continua con email',
    myAccount: 'Il mio account',
    createTitle: 'Crea annuncio',
    editTitle: 'Modifica annuncio',
    cancelBtn: 'Annulla',
    listingTitleLabel: 'Titolo annuncio *',
    listingTitlePlaceholder: 'es. Tavole di rovere, divano, finestra...',
    descriptionLabel: 'Descrivi l’oggetto, il materiale o le condizioni...',
    photoLabel: 'Aggiungi foto (max 10 MB, compressa)',
    removePhoto: 'Rimuovi foto',
    typeSale: 'In vendita',
    typeFree: 'Gratis / Donazione',
    typeExchange: 'Scambio',
    typeBid: 'Asta (BID)',
    startingBidLabel: 'Base d’asta (EUR) *',
    durationLabel: 'Durata asta (60 min – 7 giorni) *',
    unitMinutes: 'Minuti (min 60)',
    unitHours: 'Ore (max 168)',
    unitDays: 'Giorni (max 7)',
    confirmAuctionTitle: 'Conferma asta',
    confirmAuctionBtn: 'Sì, pubblica asta',
    placeBid: 'Fai offerta',
    currentBidLabel: 'Offerta attuale',
    bidTooLow: 'L’offerta deve essere superiore a',
    bidPlaced: 'Offerta inserita!',
    loginToBid: 'Accedi per fare un’offerta.',
    priceLabel: 'Prezzo (EUR) *',
    dimensionsLabel: 'Dimensioni (opzionale)',
    countryLabel: 'Paese *',
    cityLabel: 'Città *',
    postalCodeLabel: 'CAP (opzionale)',
    otherCountry: 'Altro (inserisci manualmente)',
    customCountryPlaceholder: 'Scrivi il paese...',
    otherCity: 'Altra (inserisci manualmente)',
    customCityPlaceholder: 'Scrivi la città...',
    publishBtn: 'Pubblica annuncio',
    saveChangesBtn: 'Salva modifiche',
    noListingsYet: 'Nessun annuncio in',
    postFirstListing: 'Pubblica il primo annuncio',
    allCategories: 'Tutti',
    condNew: 'Nuovo',
    condLikeNew: 'Come nuovo',
    condGood: 'Buone condizioni',
    condFair: 'Usato - Discreto',
    condRepair: 'Da riparare',
    terms: 'Termini e condizioni',
    privacy: 'Privacy (GDPR)',
    contact: 'Contatti',
    subTimber: 'Legname e tavole',
    explore: 'Esplora',
    legal: 'Note legali',
    footerTagline: 'Marketplace internazionale di economia circolare.',
    cookieText: 'Usiamo cookie essenziali. Leggi la nostra',
    acceptAll: 'Accetta tutto',
    essentialOnly: 'Solo essenziali',
    aiSupport: 'Supporto AI',
    askPlaceholder: 'Fai una domanda...',
    messageSeller: 'Messaggio / Offerta',
    makeOffer: 'Fai un’offerta',
    minOfferError: 'L’offerta deve essere almeno il 50% del prezzo',
    sendOffer: 'Invia offerta',
    sendMessage: 'Invia',
    writeMessage: 'Scrivi al venditore...',
    offerSent: 'Offerta inviata!',
    loginToMessage: 'Accedi per inviare messaggi.',
    reportListing: 'Segnala annuncio',
    reportSubmitted: 'Grazie. Segnalazione salvata.',
    safetyNotice: 'Sicurezza: controlla i materiali prima dell’uso.',
    backToMarketplace: 'Torna al marketplace',
    edit: 'Modifica',
    delete: 'Elimina',
    logOut: 'Esci',
    deleteAccount: 'Elimina account',
    sellerLabel: 'Venditore',
    noDescription: 'Nessuna descrizione.',
    tapToZoom: 'Tocca per ingrandire',
    zoom: 'Zoom',
    submitReport: 'Invia segnalazione',
    reportingLabel: 'Segnalazione per',
    additionalDetails: 'Dettagli aggiuntivi (opzionale)...',
    noMessagesYet: 'Nessun messaggio.',
    openChat: 'Apri chat',
    accountActions: 'Azioni account',
    accountActionsDesc: 'Esci o elimina i dati.',
    noListingsProfile: 'Nessun annuncio pubblicato.',
    noSavedProfile: 'Nessun annuncio salvato.',
    noOrdersProfile: 'Nessun ordine o offerta.',
    latestOffer: 'Ultima offerta',
    sendUsMessage: 'Inviaci un messaggio',
    yourNameReq: 'Il tuo nome',
    yourEmailReq: 'La tua email *',
    howCanWeHelp: 'Come possiamo aiutarti? *',
    sendMessageBtn: 'Invia messaggio',
    deleteAccountWarning: 'Eliminerà i tuoi annunci su Supabase e ti disconnetterà.',
    auctionConfirmBody: 'Pubblica come asta da',
    forDuration: 'per',
  },
  pt: {
    marketplace: 'Mercado',
    buildingMaterials: 'Materiais de construção',
    freeItems: 'Grátis',
    catFurniture: 'Móveis',
    catElectronics: 'Eletrónica',
    catGarden: 'Jardim e exterior',
    catFashion: 'Moda e calçado',
    catToys: 'Brinquedos e crianças',
    catSports: 'Bicicletas e desporto',
    catBooks: 'Livros e arte',
    catOther: 'Outros',
    heroTitle: 'Dê uma nova vida a materiais e objetos.',
    heroSubtitle: 'Compre, venda, doe ou troque materiais e artigos em segurança.',
    searchPlaceholder: 'Pesquisar madeira, janelas, móveis...',
    searchBtn: 'Pesquisar',
    postListing: 'Publicar anúncio',
    signIn: 'Entrar',
    signInRegister: 'Entrar / Registar',
    authDemoNote: 'Entrada via Supabase (Google ou link por e-mail).',
    namePlaceholder: 'O seu nome (opcional)',
    emailPlaceholder: 'Endereço de e-mail',
    continueWithEmail: 'Continuar com e-mail',
    myAccount: 'A minha conta',
    createTitle: 'Criar anúncio',
    editTitle: 'Editar anúncio',
    cancelBtn: 'Cancelar',
    listingTitleLabel: 'Título do anúncio *',
    listingTitlePlaceholder: 'ex. Tábuas de carvalho, sofá, janela...',
    descriptionLabel: 'Descreva o artigo, material ou estado...',
    photoLabel: 'Adicionar foto (máx. 10 MB, comprimida)',
    removePhoto: 'Remover foto',
    typeSale: 'À venda',
    typeFree: 'Grátis / Doação',
    typeExchange: 'Troca',
    typeBid: 'Leilão (BID)',
    startingBidLabel: 'Lance inicial (EUR) *',
    durationLabel: 'Duração do leilão (60 min – 7 dias) *',
    unitMinutes: 'Minutos (mín. 60)',
    unitHours: 'Horas (máx. 168)',
    unitDays: 'Dias (máx. 7)',
    confirmAuctionTitle: 'Confirmar leilão',
    confirmAuctionBtn: 'Sim, publicar leilão',
    placeBid: 'Licitar',
    currentBidLabel: 'Lance atual',
    bidTooLow: 'O lance deve ser superior a',
    bidPlaced: 'Lance registado!',
    loginToBid: 'Entre para licitar.',
    priceLabel: 'Preço (EUR) *',
    dimensionsLabel: 'Dimensões (opcional)',
    countryLabel: 'País *',
    cityLabel: 'Cidade *',
    postalCodeLabel: 'Código postal (opcional)',
    otherCountry: 'Outro (escrever manualmente)',
    customCountryPlaceholder: 'Escreva o país...',
    otherCity: 'Outra (escrever manualmente)',
    customCityPlaceholder: 'Escreva a cidade...',
    publishBtn: 'Publicar anúncio',
    saveChangesBtn: 'Guardar alterações',
    noListingsYet: 'Ainda não há anúncios em',
    postFirstListing: 'Publicar o primeiro anúncio',
    allCategories: 'Todos',
    condNew: 'Novo',
    condLikeNew: 'Como novo',
    condGood: 'Bom estado',
    condFair: 'Usado - Razoável',
    condRepair: 'Precisa de reparação',
    terms: 'Termos e condições',
    privacy: 'Privacidade (RGPD)',
    contact: 'Contacto',
    subTimber: 'Madeira e vigas',
    explore: 'Explorar',
    legal: 'Legal',
    footerTagline: 'Mercado internacional de economia circular.',
    cookieText: 'Utilizamos cookies essenciais. Leia a nossa',
    acceptAll: 'Aceitar tudo',
    essentialOnly: 'Apenas essenciais',
    aiSupport: 'Suporte IA',
    askPlaceholder: 'Faça uma pergunta...',
    messageSeller: 'Mensagem / Oferta',
    makeOffer: 'Fazer uma oferta',
    minOfferError: 'A oferta deve ser pelo menos 50% do preço',
    sendOffer: 'Enviar oferta',
    sendMessage: 'Enviar',
    writeMessage: 'Escreva ao vendedor...',
    offerSent: 'Oferta enviada!',
    loginToMessage: 'Entre para enviar mensagens.',
    reportListing: 'Denunciar anúncio',
    reportSubmitted: 'Obrigado. Denúncia registada.',
    safetyNotice: 'Segurança: verifique os materiais antes de usar.',
    backToMarketplace: 'Voltar ao mercado',
    edit: 'Editar',
    delete: 'Eliminar',
    logOut: 'Sair',
    deleteAccount: 'Eliminar conta',
    sellerLabel: 'Vendedor',
    noDescription: 'Sem descrição.',
    tapToZoom: 'Toque para ampliar',
    zoom: 'Zoom',
    submitReport: 'Enviar denúncia',
    reportingLabel: 'A denunciar',
    additionalDetails: 'Detalhes adicionais (opcional)...',
    noMessagesYet: 'Ainda não há mensagens.',
    openChat: 'Abrir chat',
    accountActions: 'Ações da conta',
    accountActionsDesc: 'Sair ou eliminar dados.',
    noListingsProfile: 'Ainda não publicou anúncios.',
    noSavedProfile: 'Ainda não tem anúncios guardados.',
    noOrdersProfile: 'Ainda não há encomendas ou ofertas.',
    latestOffer: 'Última oferta',
    sendUsMessage: 'Envie-nos uma mensagem',
    yourNameReq: 'O seu nome',
    yourEmailReq: 'O seu e-mail *',
    howCanWeHelp: 'Como podemos ajudar? *',
    sendMessageBtn: 'Enviar mensagem',
    deleteAccountWarning: 'Isto irá eliminar os seus anúncios no Supabase e terminar a sessão.',
    auctionConfirmBody: 'Publicar como leilão a partir de',
    forDuration: 'por',
  },
  pl: {
    marketplace: 'Rynek',
    buildingMaterials: 'Materiały budowlane',
    freeItems: 'Za darmo',
    catFurniture: 'Meble',
    catElectronics: 'Elektronika',
    catGarden: 'Ogród i zewnątrz',
    catFashion: 'Moda i buty',
    catToys: 'Zabawki i dzieci',
    catSports: 'Rowery i sport',
    catBooks: 'Książki i sztuka',
    catOther: 'Inne',
    heroTitle: 'Daj materiałom i przedmiotom drugie życie.',
    heroSubtitle: 'Kupuj, sprzedawaj, oddawaj lub wymieniaj materiały i przedmioty.',
    searchPlaceholder: 'Szukaj drewna, okien, mebli, narzędzi...',
    searchBtn: 'Szukaj',
    postListing: 'Dodaj ogłoszenie',
    signIn: 'Zaloguj się',
    signInRegister: 'Zaloguj się / Zarejestruj',
    authDemoNote: 'Logowanie przez Supabase (Google lub link e-mail).',
    namePlaceholder: 'Twoje imię (opcjonalnie)',
    emailPlaceholder: 'Adres e-mail',
    continueWithEmail: 'Kontynuuj przez e-mail',
    myAccount: 'Moje konto',
    createTitle: 'Dodaj ogłoszenie',
    editTitle: 'Edytuj ogłoszenie',
    cancelBtn: 'Anuluj',
    listingTitleLabel: 'Tytuł ogłoszenia *',
    listingTitlePlaceholder: 'np. Deski dębowe, sofa, okno...',
    descriptionLabel: 'Opisz przedmiot, materiał lub stan...',
    photoLabel: 'Dodaj zdjęcie (maks. 10 MB, kompresja)',
    removePhoto: 'Usuń zdjęcie',
    typeSale: 'Na sprzedaż',
    typeFree: 'Za darmo / Darowizna',
    typeExchange: 'Wymiana',
    typeBid: 'Licytacja (BID)',
    startingBidLabel: 'Cena wywoławcza (EUR) *',
    durationLabel: 'Czas trwania (60 min – 7 dni) *',
    unitMinutes: 'Minuty (min 60)',
    unitHours: 'Godziny (maks. 168)',
    unitDays: 'Dni (maks. 7)',
    confirmAuctionTitle: 'Potwierdź licytację',
    confirmAuctionBtn: 'Tak, opublikuj',
    placeBid: 'Licytuj',
    currentBidLabel: 'Aktualna oferta',
    bidTooLow: 'Oferta musi być wyższa niż',
    bidPlaced: 'Oferta złożona!',
    loginToBid: 'Zaloguj się, aby licytować.',
    priceLabel: 'Cena (EUR) *',
    dimensionsLabel: 'Wymiary (opcjonalnie)',
    countryLabel: 'Kraj *',
    cityLabel: 'Miasto *',
    postalCodeLabel: 'Kod pocztowy (opcjonalnie)',
    otherCountry: 'Inny (wpisz ręcznie)',
    customCountryPlaceholder: 'Wpisz kraj...',
    otherCity: 'Inne (wpisz ręcznie)',
    customCityPlaceholder: 'Wpisz miasto...',
    publishBtn: 'Opublikuj ogłoszenie',
    saveChangesBtn: 'Zapisz zmiany',
    noListingsYet: 'Brak ogłoszeń w',
    postFirstListing: 'Dodaj pierwsze ogłoszenie',
    allCategories: 'Wszystkie',
    condNew: 'Nowy',
    condLikeNew: 'Jak nowy',
    condGood: 'Dobry stan',
    condFair: 'Używany',
    condRepair: 'Do naprawy',
    terms: 'Regulamin',
    privacy: 'Prywatność (RODO)',
    contact: 'Kontakt',
    subTimber: 'Drewno i tarcica',
    explore: 'Przeglądaj',
    legal: 'Informacje prawne',
    footerTagline: 'Międzynarodowy rynek gospodarki o obiegu zamkniętym.',
    cookieText: 'Używamy niezbędnych plików cookie. Zobacz',
    acceptAll: 'Akceptuj wszystkie',
    essentialOnly: 'Tylko niezbędne',
    aiSupport: 'Wsparcie AI',
    askPlaceholder: 'Zadaj pytanie...',
    messageSeller: 'Wiadomość / Oferta',
    makeOffer: 'Złóż ofertę',
    minOfferError: 'Oferta musi wynosić co najmniej 50% ceny',
    sendOffer: 'Wyślij ofertę',
    sendMessage: 'Wyślij',
    writeMessage: 'Napisz do sprzedawcy...',
    offerSent: 'Oferta wysłana!',
    loginToMessage: 'Zaloguj się, aby wysyłać wiadomości.',
    reportListing: 'Zgłoś ogłoszenie',
    reportSubmitted: 'Dziękujemy. Zgłoszenie zapisane.',
    safetyNotice: 'Bezpieczeństwo: sprawdź materiały przed użyciem.',
    backToMarketplace: 'Powrót do rynku',
    edit: 'Edytuj',
    delete: 'Usuń',
    logOut: 'Wyloguj się',
    deleteAccount: 'Usuń konto',
    sellerLabel: 'Sprzedawca',
    noDescription: 'Brak opisu.',
    tapToZoom: 'Kliknij, aby powiększyć',
    zoom: 'Powiększ',
    submitReport: 'Wyślij zgłoszenie',
    reportingLabel: 'Zgłaszasz',
    additionalDetails: 'Dodatkowe informacje (opcjonalnie)...',
    noMessagesYet: 'Brak wiadomości.',
    openChat: 'Otwórz czat',
    accountActions: 'Akcje konta',
    accountActionsDesc: 'Wyloguj się lub usuń dane.',
    noListingsProfile: 'Nie masz jeszcze ogłoszeń.',
    noSavedProfile: 'Brak zapisanych ogłoszeń.',
    noOrdersProfile: 'Brak zamówień lub ofert.',
    latestOffer: 'Ostatnia oferta',
    sendUsMessage: 'Wyślij wiadomość',
    yourNameReq: 'Twoje imię',
    yourEmailReq: 'Twój e-mail *',
    howCanWeHelp: 'W czym możemy pomóc? *',
    sendMessageBtn: 'Wyślij wiadomość',
    deleteAccountWarning: 'Usunie to Twoje ogłoszenia w Supabase i wyloguje Cię.',
    auctionConfirmBody: 'Opublikuj jako licytację od',
    forDuration: 'na',
  },
  bg: {
    marketplace: 'Пазар',
    buildingMaterials: 'Строителни материали',
    freeItems: 'Безплатно',
    catFurniture: 'Мебели',
    catElectronics: 'Електроника',
    catGarden: 'Градина и двор',
    catFashion: 'Дрехи и обувки',
    catToys: 'Играчки и деца',
    catSports: 'Велосипеди и спорт',
    catBooks: 'Книги и изкуство',
    catOther: 'Други',
    heroTitle: 'Дайте втори живот на материали и вещи.',
    heroSubtitle: 'Купувайте, продавайте, дарявайте или разменяйте безопасно.',
    searchPlaceholder: 'Търси дърво, прозорци, мебели...',
    searchBtn: 'Търси',
    postListing: 'Публикувай обява',
    signIn: 'Вход',
    signInRegister: 'Вход / Регистрация',
    authDemoNote: 'Вход чрез Supabase (Google или имейл линк).',
    namePlaceholder: 'Вашето име (по избор)',
    emailPlaceholder: 'Имейл адрес',
    continueWithEmail: 'Продължи с имейл',
    myAccount: 'Моят профил',
    createTitle: 'Създай обява',
    editTitle: 'Редактирай обява',
    cancelBtn: 'Отказ',
    listingTitleLabel: 'Заглавие *',
    listingTitlePlaceholder: 'напр. Дъбови дъски, диван, прозорец...',
    descriptionLabel: 'Опишете предмета, материала или състоянието...',
    photoLabel: 'Добави снимка (макс. 10 MB)',
    removePhoto: 'Премахни снимката',
    typeSale: 'Продава се',
    typeFree: 'Безплатно / Дарение',
    typeExchange: 'Размяна',
    typeBid: 'Търг (BID)',
    startingBidLabel: 'Начална цена (EUR) *',
    durationLabel: 'Продължителност (60 мин – 7 дни) *',
    unitMinutes: 'Минути (мин. 60)',
    unitHours: 'Часове (макс. 168)',
    unitDays: 'Дни (макс. 7)',
    confirmAuctionTitle: 'Потвърди търга',
    confirmAuctionBtn: 'Да, публикувай',
    placeBid: 'Наддай',
    currentBidLabel: 'Текущо предложение',
    bidTooLow: 'Предложението трябва да е по-високо от',
    bidPlaced: 'Предложението е прието!',
    loginToBid: 'Влезте в профила си, за да наддавате.',
    priceLabel: 'Цена (EUR) *',
    dimensionsLabel: 'Размери (по избор)',
    countryLabel: 'Държава *',
    cityLabel: 'Град *',
    postalCodeLabel: 'Пощенски код (по избор)',
    otherCountry: 'Друга (ръчно)',
    customCountryPlaceholder: 'Въведете държава...',
    otherCity: 'Друг (ръчно)',
    customCityPlaceholder: 'Въведете град...',
    publishBtn: 'Публикувай',
    saveChangesBtn: 'Запази промените',
    noListingsYet: 'Няма обяви в',
    postFirstListing: 'Публикувай първата обява',
    allCategories: 'Всички',
    condNew: 'Ново',
    condLikeNew: 'Като ново',
    condGood: 'Добро състояние',
    condFair: 'Използвано',
    condRepair: 'За ремонт',
    terms: 'Общи условия',
    privacy: 'Поверителност (GDPR)',
    contact: 'Контакти',
    subTimber: 'Дървен материал',
    explore: 'Разгледай',
    legal: 'Правна информация',
    footerTagline: 'Международен пазар за кръгова икономика.',
    cookieText: 'Използваме бисквитки. Вижте',
    acceptAll: 'Приеми всички',
    essentialOnly: 'Само задължителни',
    aiSupport: 'AI поддръжка',
    askPlaceholder: 'Задайте въпрос...',
    messageSeller: 'Съобщение / Оферта',
    makeOffer: 'Направи оферта',
    minOfferError: 'Офертата трябва да е поне 50% от цената',
    sendOffer: 'Изпрати оферта',
    sendMessage: 'Изпрати',
    writeMessage: 'Напишете съобщение...',
    offerSent: 'Офертата е изпратена!',
    loginToMessage: 'Влезте, за да изпращате съобщения.',
    reportListing: 'Докладвай обява',
    reportSubmitted: 'Благодарим. Сигналът е записан.',
    safetyNotice: 'Безопасност: проверете материалите преди употреба.',
    backToMarketplace: 'Обратно към пазара',
    edit: 'Редактирай',
    delete: 'Изтрий',
    logOut: 'Изход',
    deleteAccount: 'Изтрий профила',
    sellerLabel: 'Продавач',
    noDescription: 'Няма описание.',
    tapToZoom: 'Натиснете за увеличение',
    zoom: 'Увеличение',
    submitReport: 'Изпрати сигнал',
    reportingLabel: 'Докладване на',
    additionalDetails: 'Допълнителни детайли (по избор)...',
    noMessagesYet: 'Няма съобщения.',
    openChat: 'Отвори чат',
    accountActions: 'Действия за профила',
    accountActionsDesc: 'Изход или изтриване на данните.',
    noListingsProfile: 'Нямате публикувани обяви.',
    noSavedProfile: 'Нямате запазени обяви.',
    noOrdersProfile: 'Няма поръчки или оферти.',
    latestOffer: 'Последна оферта',
    sendUsMessage: 'Изпратете съобщение',
    yourNameReq: 'Вашето име',
    yourEmailReq: 'Вашият имейл *',
    howCanWeHelp: 'С какво можем да помогнем? *',
    sendMessageBtn: 'Изпрати съобщение',
    deleteAccountWarning: 'Това ще изтрие обявите ви в Supabase и ще ви изведе.',
    auctionConfirmBody: 'Публикуване като търг от',
    forDuration: 'за',
  },
  sr: {
    marketplace: 'Tržište',
    buildingMaterials: 'Građevinski materijal',
    freeItems: 'Besplatno',
    catFurniture: 'Nameštaj',
    catElectronics: 'Elektronika',
    catGarden: 'Bašta i dvorište',
    catFashion: 'Odeća i obuća',
    catToys: 'Igračke i deca',
    catSports: 'Bicikli i sport',
    catBooks: 'Knjige i umetnost',
    catOther: 'Ostalo',
    heroTitle: 'Dajte novi život materijalima i stvarima.',
    heroSubtitle: 'Kupujte, prodajte, donirajte ili menjajte bezbedno.',
    searchPlaceholder: 'Pretraži drvo, prozore, nameštaj...',
    searchBtn: 'Pretraži',
    postListing: 'Objavi oglas',
    signIn: 'Prijava',
    signInRegister: 'Prijava / Registracija',
    authDemoNote: 'Prijava preko Supabase (Google ili email link).',
    namePlaceholder: 'Vaše ime (opciono)',
    emailPlaceholder: 'Email adresa',
    continueWithEmail: 'Nastavi sa emailom',
    myAccount: 'Moj nalog',
    createTitle: 'Kreiraj oglas',
    editTitle: 'Izmeni oglas',
    cancelBtn: 'Otkaži',
    listingTitleLabel: 'Naslov oglasa *',
    listingTitlePlaceholder: 'npr. Hrastove daske, sofa, prozor...',
    descriptionLabel: 'Opišite predmet, materijal ili stanje...',
    photoLabel: 'Dodaj sliku (maks. 10 MB)',
    removePhoto: 'Ukloni sliku',
    typeSale: 'Na prodaju',
    typeFree: 'Besplatno / Donacija',
    typeExchange: 'Zamena',
    typeBid: 'Aukcija (BID)',
    startingBidLabel: 'Početna cena (EUR) *',
    durationLabel: 'Trajanje aukcije (60 min – 7 dana) *',
    unitMinutes: 'Minuti (min 60)',
    unitHours: 'Sati (maks 168)',
    unitDays: 'Dani (maks 7)',
    confirmAuctionTitle: 'Potvrdi aukciju',
    confirmAuctionBtn: 'Da, objavi aukciju',
    placeBid: 'Licitiraj',
    currentBidLabel: 'Trenutna ponuda',
    bidTooLow: 'Ponuda mora biti veća od',
    bidPlaced: 'Ponuda je poslata!',
    loginToBid: 'Prijavite se da biste licitirali.',
    priceLabel: 'Cena (EUR) *',
    dimensionsLabel: 'Dimenzije (opciono)',
    countryLabel: 'Država *',
    cityLabel: 'Grad *',
    postalCodeLabel: 'Poštanski broj (opciono)',
    otherCountry: 'Drugo (ručno)',
    customCountryPlaceholder: 'Unesite državu...',
    otherCity: 'Drugo (ručno)',
    customCityPlaceholder: 'Unesite grad...',
    publishBtn: 'Objavi oglas',
    saveChangesBtn: 'Sačuvaj izmene',
    noListingsYet: 'Još nema oglasa u',
    postFirstListing: 'Objavi prvi oglas',
    allCategories: 'Sve',
    condNew: 'Novo',
    condLikeNew: 'Kao novo',
    condGood: 'Dobro stanje',
    condFair: 'Polovno',
    condRepair: 'Potrebna popravka',
    terms: 'Uslovi korišćenja',
    privacy: 'Privatnost (GDPR)',
    contact: 'Kontakt',
    subTimber: 'Građa i drvo',
    explore: 'Istraži',
    legal: 'Pravno',
    footerTagline: 'Međunarodno tržište cirkularne ekonomije.',
    cookieText: 'Koristimo neophodne kolačiće. Pogledajte',
    acceptAll: 'Prihvati sve',
    essentialOnly: 'Samo neophodne',
    aiSupport: 'AI podrška',
    askPlaceholder: 'Postavite pitanje...',
    messageSeller: 'Poruka / Ponuda',
    makeOffer: 'Pošalji ponudu',
    minOfferError: 'Ponuda mora biti najmanje 50% cene',
    sendOffer: 'Pošalji ponudu',
    sendMessage: 'Pošalji',
    writeMessage: 'Napišite poruku prodavcu...',
    offerSent: 'Ponuda poslata!',
    loginToMessage: 'Prijavite se za slanje poruka.',
    reportListing: 'Prijavi oglas',
    reportSubmitted: 'Hvala. Prijava je sačuvana.',
    safetyNotice: 'Bezbednost: proverite materijale pre upotrebe.',
    backToMarketplace: 'Nazad na tržište',
    edit: 'Izmeni',
    delete: 'Obriši',
    logOut: 'Odjavi se',
    deleteAccount: 'Obriši nalog',
    sellerLabel: 'Prodavac',
    noDescription: 'Nema opisa.',
    tapToZoom: 'Dodirnite za zumiranje',
    zoom: 'Zum',
    submitReport: 'Pošalji prijavu',
    reportingLabel: 'Prijavljujete',
    additionalDetails: 'Dodatni detalji (opciono)...',
    noMessagesYet: 'Još nema poruka.',
    openChat: 'Otvori ćaskanje',
    accountActions: 'Akcije naloga',
    accountActionsDesc: 'Odjavite se ili obrišite podatke.',
    noListingsProfile: 'Nemate objavljenih oglasa.',
    noSavedProfile: 'Nemate sačuvanih oglasa.',
    noOrdersProfile: 'Nemate porudžbina ni ponuda.',
    latestOffer: 'Poslednja ponuda',
    sendUsMessage: 'Pošaljite poruku',
    yourNameReq: 'Vaše ime',
    yourEmailReq: 'Vaš email *',
    howCanWeHelp: 'Kako možemo pomoći? *',
    sendMessageBtn: 'Pošalji poruku',
    deleteAccountWarning: 'Ovo će obrisati vaše oglase u Supabase i odjaviti vas.',
    auctionConfirmBody: 'Objavi kao aukciju od',
    forDuration: 'na',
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
  de: {
    'Timber and wood': 'Bauholz & Holz',
    'Bricks & blocks': 'Ziegel & Blöcke',
    'Doors & windows': 'Türen & Fenster',
    'Tiles & flooring': 'Fliesen & Böden',
    'Tools & hardware': 'Werkzeuge',
    'Tables & chairs': 'Tische & Stühle',
    'Sofas & beds': 'Sofas & Betten',
    'Wardrobes': 'Schränke',
    'Outdoor furniture': 'Gartenmöbel',
    'Home appliances': 'Haushaltsgeräte',
    'Lighting': 'Beleuchtung',
    'Computers & phones': 'Computer & Handys',
    'Audio': 'Audio',
    'Plants & soil': 'Pflanzen & Erde',
    'Fencing': 'Zäune',
    'Garden tools': 'Gartengeräte',
    'Greenhouses': 'Gewächshäuser',
    'Clothes': 'Kleidung',
    'Sneakers & shoes': 'Schuhe',
    'Bags & accessories': 'Taschen & Accessoires',
    'Toys & games': 'Spielzeug',
    'Baby gear': 'Babyartikel',
    'Kids furniture': 'Kindermöbel',
    'Bicycles': 'Fahrräder',
    'Scooters': 'Roller',
    'Fitness & outdoor': 'Fitness & Outdoor',
    'Books': 'Bücher',
    'Paintings & art': 'Bilder & Kunst',
    'Collectibles': 'Sammlerstücke',
    'General': 'Allgemein',
    'Misc': 'Sonstiges',
  },
  fr: {
    'Timber and wood': 'Bois de construction',
    'Bricks & blocks': 'Briques & blocs',
    'Doors & windows': 'Portes & fenêtres',
    'Tiles & flooring': 'Carrelage & sols',
    'Tools & hardware': 'Outils',
    'Tables & chairs': 'Tables & chaises',
    'Sofas & beds': 'Canapés & lits',
    'Wardrobes': 'Armoires',
    'Outdoor furniture': 'Mobilier extérieur',
    'Home appliances': 'Électroménager',
    'Lighting': 'Éclairage',
    'Computers & phones': 'Ordinateurs & téléphones',
    'Audio': 'Audio',
    'Clothes': 'Vêtements',
    'Sneakers & shoes': 'Chaussures',
    'Bags & accessories': 'Sacs & accessoires',
    'Toys & games': 'Jouets & jeux',
    'Bicycles': 'Vélos',
    'Books': 'Livres',
    'General': 'Général',
    'Misc': 'Divers',
  },
  es: {
    'Timber and wood': 'Madera y vigas',
    'Bricks & blocks': 'Ladrillos y bloques',
    'Doors & windows': 'Puertas y ventanas',
    'Tiles & flooring': 'Azulejos y suelos',
    'Tools & hardware': 'Herramientas',
    'Home appliances': 'Electrodomésticos',
    'Computers & phones': 'Ordenadores y móviles',
    'Clothes': 'Ropa',
    'Sneakers & shoes': 'Zapatillas y calzado',
    'Bicycles': 'Bicicletas',
    'Books': 'Libros',
    'General': 'General',
    'Misc': 'Varios',
  },
  it: {
    'Timber and wood': 'Legname',
    'Bricks & blocks': 'Mattoni e blocchi',
    'Doors & windows': 'Porte e finestre',
    'Tiles & flooring': 'Piastrelle e pavimenti',
    'Tools & hardware': 'Attrezzi',
    'Home appliances': 'Elettrodomestici',
    'Computers & phones': 'Computer e telefoni',
    'Clothes': 'Abbigliamento',
    'Sneakers & shoes': 'Scarpe',
    'Bicycles': 'Biciclette',
    'Books': 'Libri',
    'General': 'Generale',
    'Misc': 'Varie',
  },
  pt: {
    'Timber and wood': 'Madeira',
    'Bricks & blocks': 'Tijolos e blocos',
    'Doors & windows': 'Portas e janelas',
    'Tools & hardware': 'Ferramentas',
    'Home appliances': 'Eletrodomésticos',
    'Computers & phones': 'Computadores e telemóveis',
    'Clothes': 'Roupa',
    'Sneakers & shoes': 'Calçado',
    'Bicycles': 'Bicicletas',
    'Books': 'Livros',
    'General': 'Geral',
    'Misc': 'Diversos',
  },
  nl: {
    'Timber and wood': 'Hout',
    'Bricks & blocks': 'Stenen en blokken',
    'Doors & windows': 'Deuren en ramen',
    'Tools & hardware': 'Gereedschap',
    'Home appliances': 'Apparaten',
    'Computers & phones': 'Computers en telefoons',
    'Clothes': 'Kleding',
    'Sneakers & shoes': 'Schoenen',
    'Bicycles': 'Fietsen',
    'Books': 'Boeken',
    'General': 'Algemeen',
    'Misc': 'Overig',
  },
  no: {
    'Timber and wood': 'Trevirke',
    'Bricks & blocks': 'Murstein og blokker',
    'Doors & windows': 'Dører og vinduer',
    'Tools & hardware': 'Verktøy',
    'Home appliances': 'Hvitevarer',
    'Computers & phones': 'PC og mobil',
    'Clothes': 'Klær',
    'Sneakers & shoes': 'Sko',
    'Bicycles': 'Sykler',
    'Books': 'Bøker',
    'General': 'Generelt',
    'Misc': 'Diverse',
  },
  da: {
    'Timber and wood': 'Træ',
    'Bricks & blocks': 'Mursten og blokke',
    'Doors & windows': 'Døre og vinduer',
    'Tools & hardware': 'Værktøj',
    'Home appliances': 'Hvidevarer',
    'Computers & phones': 'Computer og mobil',
    'Clothes': 'Tøj',
    'Sneakers & shoes': 'Sko',
    'Bicycles': 'Cykler',
    'Books': 'Bøger',
    'General': 'Generelt',
    'Misc': 'Diverse',
  },
  sv: {
    'Timber and wood': 'Virke',
    'Bricks & blocks': 'Tegel och block',
    'Doors & windows': 'Dörrar och fönster',
    'Tools & hardware': 'Verktyg',
    'Home appliances': 'Vitvaror',
    'Computers & phones': 'Dator och mobil',
    'Clothes': 'Kläder',
    'Sneakers & shoes': 'Skor',
    'Bicycles': 'Cyklar',
    'Books': 'Böcker',
    'General': 'Allmänt',
    'Misc': 'Övrigt',
  },
  pl: {
    'Timber and wood': 'Drewno',
    'Bricks & blocks': 'Cegły i pustaki',
    'Doors & windows': 'Drzwi i okna',
    'Tools & hardware': 'Narzędzia',
    'Home appliances': 'AGD',
    'Computers & phones': 'Komputery i telefony',
    'Clothes': 'Ubrania',
    'Sneakers & shoes': 'Buty',
    'Bicycles': 'Rowery',
    'Books': 'Książki',
    'General': 'Ogólne',
    'Misc': 'Różne',
  },
  bg: {
    'Timber and wood': 'Дървен материал',
    'Doors & windows': 'Врати и прозорци',
    'Tools & hardware': 'Инструменти',
    'Home appliances': 'Електроуреди',
    'Clothes': 'Дрехи',
    'Bicycles': 'Велосипеди',
    'Books': 'Книги',
    'General': 'Общи',
    'Misc': 'Разни',
  },
  sr: {
    'Timber and wood': 'Građa i drvo',
    'Doors & windows': 'Vrata i prozori',
    'Tools & hardware': 'Alati',
    'Home appliances': 'Aparati',
    'Clothes': 'Odeća',
    'Bicycles': 'Bicikli',
    'Books': 'Knjige',
    'General': 'Opšte',
    'Misc': 'Razno',
  },
};

const INITIAL_LISTINGS = [
  {
    id: 'l1',
    title: 'Solid Oak Timber Planks (12 pcs)',
    category: 'building',
    subcategory: 'Timber and wood',
    type: 'sale',
    price: 120,
    condition: 'Good Condition',
    dimensions: '240 x 20 x 4 cm',
    country: 'Norway',
    city: 'Oslo',
    postalCode: '0150',
    description: 'Leftover dry oak planks from a home renovation. Stored indoors.',
    likes: 14,
    seller: 'Henrik B.',
  },
  {
    id: 'l2',
    title: 'Free Red Bricks (~150 pcs)',
    category: 'building',
    subcategory: 'Bricks & blocks',
    type: 'free',
    price: 0,
    condition: 'Used - Fair',
    dimensions: 'Standard',
    country: 'Romania',
    city: 'Cluj-Napoca',
    postalCode: '400001',
    description: 'Clean reclaimed bricks ready for pickup. Great for garden paths or walls.',
    likes: 28,
    seller: 'Andrei M.',
  },
  {
    id: 'l3',
    title: 'Double-Glazed Wooden Window Frame',
    category: 'building',
    subcategory: 'Doors & windows',
    type: 'sale',
    price: 85,
    condition: 'Like New',
    dimensions: '120 x 140 cm',
    country: 'Germany',
    city: 'Berlin',
    postalCode: '10115',
    description: 'Removed during extension work. Glass is intact, seal works great.',
    likes: 9,
    seller: 'Lukas K.',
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
  } catch {
    // ignore storage quota errors
  }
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

function mapSupabaseListing(row) {
  return {
    id: row.id,
    user_id: row.user_id,
    title: row.title || 'Listing',
    category: row.category || 'building',
    subcategory: 'General',
    type: row.is_auction ? 'bid' : Number(row.price) === 0 ? 'free' : 'sale',
    price: Number(row.price) || 0,
    currentBid: Number(row.price) || 0,
    bidCount: 0,
    endsAt: row.auction_ends_at ? new Date(row.auction_ends_at).getTime() : null,
    durationLabel: row.is_auction ? 'Auction' : '',
    condition: 'Good Condition',
    dimensions: '',
    country: 'Europe',
    city: 'Online',
    postalCode: '',
    description: row.description || '',
    image: row.image_url || '',
    likes: 0,
    seller: 'Verified Member',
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

export default function App() {
  const [currentView, setCurrentView] = useState('marketplace');
  const [profileTab, setProfileTab] = useState('sells');
  const [language, setLanguage] = useState(() => safeLoad('gogouse_lang', 'en'));
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeType, setActiveType] = useState('all');
  const [listings, setListings] = useState(() => safeLoad('gogouse_listings', INITIAL_LISTINGS));
  const [savedIds, setSavedIds] = useState(() => safeLoad('gogouse_saved', []));
  const [likedIds, setLikedIds] = useState(() => safeLoad('gogouse_liked', []));
  const [user, setUser] = useState(() => safeLoad('gogouse_user', null));
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authName, setAuthName] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [deleteAccountModal, setDeleteAccountModal] = useState(false);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [toast, setToast] = useState(null);
  const [nowTick, setNowTick] = useState(() => Date.now());

  // Create / Edit Listing Form State
  const [editingListingId, setEditingListingId] = useState(null);
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState('building');
  const [formSubcategory, setFormSubcategory] = useState('Timber and wood');
  const [formDescription, setFormDescription] = useState('');
  const [formType, setFormType] = useState('sale');
  const [formPrice, setFormPrice] = useState('1');
  const [formCondition, setFormCondition] = useState('Good Condition');
  const [formDimensions, setFormDimensions] = useState('');
  const [formCountry, setFormCountry] = useState('Norway');
  const [customCountry, setCustomCountry] = useState('');
  const [formCity, setFormCity] = useState('Oslo');
  const [customCity, setCustomCity] = useState('');
  const [formPostalCode, setFormPostalCode] = useState('');
  const [formImage, setFormImage] = useState('');

  // Auction (BID) Form & Confirmation State
  const [formBidDurationValue, setFormBidDurationValue] = useState('24');
  const [formBidDurationUnit, setFormBidDurationUnit] = useState('hours');
  const [pendingAuctionConfirm, setPendingAuctionConfirm] = useState(null);
  const [activeBidItem, setActiveBidItem] = useState(null);
  const [bidAmount, setBidAmount] = useState('');
  const [bidError, setBidError] = useState('');

  // Listing Detail & Report Modals
  const [detailItem, setDetailItem] = useState(null);
  const [reportItem, setReportItem] = useState(null);
  const [reportReason, setReportReason] = useState(REPORT_REASONS[0]);
  const [reportNote, setReportNote] = useState('');
  const [reports, setReports] = useState(() => safeLoad('gogouse_reports', []));

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');

  // AI Support Widget
  const [supportOpen, setSupportOpen] = useState(false);
  const [supportInput, setSupportInput] = useState('');
  const [supportMessages, setSupportMessages] = useState([
    {
      id: 's1',
      fromBot: true,
      text: 'Hi! I am the GOGOUSE AI Support Assistant. Ask me about our 3% escrow fee, posting a listing, or safety tips!',
    },
  ]);

  // Cookie Consent (GDPR)
  const [cookieConsent, setCookieConsent] = useState(() => {
    try {
      return typeof window !== 'undefined' ? window.localStorage.getItem('gogouse_cookie_consent') : null;
    } catch {
      return null;
    }
  });

  // Buyer-Seller Chat & Offer State
  const [activeChatItem, setActiveChatItem] = useState(null);
  const [chatMessages, setChatMessages] = useState(() => safeLoad('gogouse_chats', {}));
  const [chatInput, setChatInput] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [offerError, setOfferError] = useState('');

  useEffect(() => { safeSave('gogouse_lang', language); }, [language]);
  useEffect(() => { safeSave('gogouse_listings', listings); }, [listings]);
  useEffect(() => { safeSave('gogouse_saved', savedIds); }, [savedIds]);
  useEffect(() => { safeSave('gogouse_liked', likedIds); }, [likedIds]);
  useEffect(() => { safeSave('gogouse_user', user); }, [user]);
  useEffect(() => { safeSave('gogouse_chats', chatMessages); }, [chatMessages]);
  useEffect(() => { safeSave('gogouse_reports', reports); }, [reports]);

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

    supabase.auth.getSession().then(({ data }) => {
      if (mounted && data?.session?.user) {
        setUser(mapSessionUser(data.session.user));
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setUser(session?.user ? mapSessionUser(session.user) : null);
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
    return () => {
      mounted = false;
    };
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
      setChatMessages((prev) => ({
        ...prev,
        [activeChatItem.id]: mapped,
      }));
    };

    loadMessages();

    const channel = supabase
      .channel(`chat-${activeChatItem.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `listing_id=eq.${String(activeChatItem.id)}`,
        },
        (payload) => {
          const m = payload.new;
          setChatMessages((prev) => {
            const list = prev[activeChatItem.id] || [];
            if (list.some((x) => x.id === m.id)) return prev;
            return {
              ...prev,
              [activeChatItem.id]: [
                ...list,
                {
                  id: m.id,
                  fromMe: m.sender_id === user.id,
                  senderName: m.sender_name,
                  text: m.content,
                  isOffer: Boolean(m.is_offer),
                },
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

  const translateSubcategory = (sub) => {
    const map = SUBCATEGORY_TRANSLATIONS[language];
    if (map && map[sub]) return map[sub];
    if (sub === 'Timber and wood' && t.subTimber) return t.subTimber;
    return sub;
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const isOwner = (item) => {
    if (!user) return false;
    if (item.user_id && user.id) return item.user_id === user.id;
    return item.seller === user.name;
  };

  const myListings = useMemo(() => listings.filter((item) => isOwner(item)), [listings, user]);
  const savedListings = useMemo(() => listings.filter((item) => savedIds.includes(item.id)), [listings, savedIds]);
  const myOrders = useMemo(() => {
    const items = [];
    Object.entries(chatMessages || {}).forEach(([listingId, msgs]) => {
      const hasOffer = msgs.some((m) => m.isOffer);
      if (hasOffer) {
        const listing = listings.find((l) => l.id === listingId);
        if (listing) items.push({ listing, messages: msgs.filter((m) => m.isOffer) });
      }
    });
    return items;
  }, [chatMessages, listings]);

  const handleCookieChoice = (choice) => {
    setCookieConsent(choice);
    try {
      if (typeof window !== 'undefined') window.localStorage.setItem('gogouse_cookie_consent', choice);
    } catch {
      // ignore
    }
    showToast(choice === 'accepted' ? t.acceptAll : t.essentialOnly);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      showToast('Image is too large (max 10 MB).');
      return;
    }
    try {
      const compressed = await compressImage(file, 1200, 0.78);
      setFormImage(compressed);
      showToast(t.photoLabel);
    } catch {
      showToast('Could not process that image. Try another photo.');
    }
  };

  const resetForm = () => {
    setEditingListingId(null);
    setFormTitle('');
    setFormDescription('');
    setFormDimensions('');
    setCustomCountry('');
    setCustomCity('');
    setFormPostalCode('');
    setFormImage('');
    setFormType('sale');
    setFormPrice('1');
  };

  const startEditListing = (item) => {
    setEditingListingId(item.id);
    setFormTitle(item.title || '');
    setFormCategory(item.category || 'building');
    setFormSubcategory(item.subcategory || 'Timber and wood');
    setFormDescription(item.description || '');
    setFormType(item.type || 'sale');
    setFormPrice(String(item.price || 1));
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
    setSavedIds((prev) => prev.filter((id) => id !== item.id));
    setLikedIds((prev) => prev.filter((id) => id !== item.id));
    setDetailItem(null);
    showToast(t.delete);
  };

  const translateCondition = (cond) => {
    if (cond === 'New') return t.condNew || cond;
    if (cond === 'Like New') return t.condLikeNew || cond;
    if (cond === 'Good Condition') return t.condGood || cond;
    if (cond === 'Used - Fair') return t.condFair || cond;
    if (cond === 'Needs Repair') return t.condRepair || cond;
    return cond;
  };

  const translateCategory = (catId) => {
    const found = CATEGORIES.find((c) => c.id === catId);
    if (!found) return catId;
    return t[found.key] || found.id;
  };

  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (activeType !== 'all' && item.type !== activeType) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.city.toLowerCase().includes(q) ||
          item.country.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [listings, activeCategory, activeType, searchQuery]);

  const navigateToMarketplace = () => {
    setActiveCategory('all');
    setActiveType('all');
    setCurrentView('marketplace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const navigateToBuildingMaterials = () => {
    setActiveCategory('building');
    setActiveType('all');
    setCurrentView('marketplace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const navigateToFreeItems = () => {
    setActiveCategory('all');
    setActiveType('free');
    setCurrentView('marketplace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOAuthLogin = async (provider) => {
    setAuthLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: provider.toLowerCase(),
        options: { redirectTo: window.location.origin },
      });
      if (error) {
        showToast(`${provider} login needs activation in Supabase: ${error.message}`);
      }
    } catch {
      showToast(`Could not start ${provider} sign-in.`);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleEmailLogin = async () => {
    const email = authEmail.trim();
    if (!email) {
      showToast(t.emailPlaceholder);
      return;
    }
    setAuthLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: window.location.origin,
          data: authName.trim() ? { full_name: authName.trim() } : undefined,
        },
      });
      if (error) {
        showToast(`Email login error: ${error.message}`);
        return;
      }
      setAuthModalOpen(false);
      showToast(`${t.continueWithEmail}: ${email}`);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setCurrentView('marketplace');
    showToast(t.logOut);
  };

  const handleDeleteAccount = async () => {
    if (user?.id) {
      await supabase.from('listings').delete().eq('user_id', user.id);
    }
    setListings((prev) => prev.filter((l) => !isOwner(l)));
    setSavedIds([]);
    setLikedIds([]);
    setChatMessages({});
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
    if (!formTitle.trim() || !finalCountry || !finalCity) {
      showToast(`${t.listingTitleLabel} / ${t.countryLabel} / ${t.cityLabel}`);
      return;
    }

    let durationMinutes = 0;
    let durationLabel = '';
    if (formType === 'bid') {
      const val = Number(formBidDurationValue) || 0;
      durationMinutes =
        formBidDurationUnit === 'minutes'
          ? val
          : formBidDurationUnit === 'hours'
            ? val * 60
            : val * 60 * 24;
      if (durationMinutes < 60 || durationMinutes > 10080) {
        showToast(t.durationLabel);
        return;
      }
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
          condition: formCondition,
          dimensions: formDimensions.trim(),
          country: finalCountry,
          city: finalCity,
          postalCode: formPostalCode.trim(),
          description: formDescription.trim(),
          image: formImage || '',
        };
        setListings((prev) => prev.map((l) => (l.id === editingListingId ? updated : l)));
        if (updated.user_id && user?.id && updated.user_id === user.id) {
          supabase
            .from('listings')
            .update({
              title: updated.title,
              description: updated.description,
              price: updated.price,
              category: updated.category,
              image_url: updated.image || null,
            })
            .eq('id', updated.id);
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
      currentBid: formType === 'bid' ? Number(formPrice) || 0 : 0,
      bidCount: 0,
      endsAt: formType === 'bid' ? Date.now() + durationMinutes * 60 * 1000 : null,
      durationLabel: formType === 'bid' ? durationLabel : '',
      condition: formCondition,
      dimensions: formDimensions.trim(),
      country: finalCountry,
      city: finalCity,
      postalCode: formPostalCode.trim(),
      description: formDescription.trim(),
      image: formImage || '',
      likes: 0,
      seller: user ? user.name : 'Guest Seller',
    };

    if (formType === 'bid') {
      setPendingAuctionConfirm(newItem);
      return;
    }

    finalizePublish(newItem);
  };

  const finalizePublish = async (newItem) => {
    let savedItem = newItem;

    if (user?.id) {
      const payload = {
        user_id: user.id,
        title: newItem.title,
        description: newItem.description,
        price: newItem.price,
        currency: 'EUR',
        category: newItem.category,
        is_auction: newItem.type === 'bid',
        auction_ends_at: newItem.endsAt ? new Date(newItem.endsAt).toISOString() : null,
        image_url: newItem.image || null,
      };
      const { data, error } = await supabase.from('listings').insert(payload).select().single();
      if (!error && data) {
        savedItem = { ...newItem, id: data.id, user_id: data.user_id };
      }
    }

    setListings((prev) => [savedItem, ...prev]);
    resetForm();
    setPendingAuctionConfirm(null);
    setCurrentView('marketplace');
    showToast(savedItem.type === 'bid' ? t.confirmAuctionBtn : t.publishBtn);
  };

  const openBidForItem = (item) => {
    if (!user) {
      setAuthModalOpen(true);
      showToast(t.loginToBid);
      return;
    }
    setActiveBidItem(item);
    setBidError('');
    setBidAmount(String((item.currentBid || item.price) + 1));
  };

  const handlePlaceBid = (e) => {
    e.preventDefault();
    if (!user) {
      setAuthModalOpen(true);
      showToast(t.loginToBid);
      return;
    }
    if (!activeBidItem) return;
    if (activeBidItem.endsAt && activeBidItem.endsAt <= Date.now()) {
      setBidError('Ended');
      return;
    }
    const current = activeBidItem.currentBid || activeBidItem.price;
    const val = Number(bidAmount);
    if (!val || val <= current) {
      setBidError(`${t.bidTooLow} €${current}.`);
      return;
    }
    setListings((prev) =>
      prev.map((l) =>
        l.id === activeBidItem.id ? { ...l, currentBid: val, bidCount: (l.bidCount || 0) + 1, highestBidder: user.name } : l
      )
    );
    setActiveBidItem((prev) =>
      prev ? { ...prev, currentBid: val, bidCount: (prev.bidCount || 0) + 1, highestBidder: user.name } : null
    );
    setBidAmount(String(val + 1));
    setBidError('');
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
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m`;
  };

  const toggleLike = (id) => {
    setLikedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const toggleSave = (id) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
    showToast(t.myAccount);
  };

  const handleReportSubmit = (e) => {
    e.preventDefault();
    if (!reportItem) return;
    const newReport = {
      id: `rep-${Date.now()}`,
      listingId: reportItem.id,
      listingTitle: reportItem.title,
      reason: reportReason,
      note: reportNote.trim(),
      createdAt: new Date().toISOString(),
    };
    setReports((prev) => [newReport, ...prev]);
    setReportItem(null);
    setReportNote('');
    setReportReason(REPORT_REASONS[0]);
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
    const userMsg = supportInput.trim();
    setSupportMessages((prev) => [...prev, { id: `u-${Date.now()}`, fromBot: false, text: userMsg }]);
    setSupportInput('');
    setTimeout(() => {
      let reply = t.safetyNotice;
      const lower = userMsg.toLowerCase();
      if (lower.includes('fee') || lower.includes('3%') || lower.includes('escrow')) {
        reply = 'GOGOUSE charges a 3% service fee only on protected online escrow transactions (paused for now).';
      } else if (lower.includes('free') || lower.includes('gratis')) {
        reply = `${t.typeFree} — ${t.createTitle}`;
      }
      setSupportMessages((prev) => [...prev, { id: `b-${Date.now()}`, fromBot: true, text: reply }]);
    }, 350);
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

  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    if (!chatInput.trim() || !activeChatItem) return;
    const msg = chatInput.trim();
    setChatInput('');

    if (!activeChatItem.user_id) {
      setChatMessages((prev) => ({
        ...prev,
        [activeChatItem.id]: [
          ...(prev[activeChatItem.id] || []),
          {
            id: `local-msg-${Date.now()}`,
            fromMe: true,
            senderName: user.name || 'Member',
            text: msg,
            isOffer: false,
          },
        ],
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

    if (error) {
      showToast(`Message error: ${error.message}`);
    }
  };

  const handleSendOffer = async (customAmount) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    if (!activeChatItem || activeChatItem.type !== 'sale') return;

    const amount = Number(customAmount !== undefined ? customAmount : offerPrice);
    const minAllowed = Math.ceil(activeChatItem.price * 0.5);
    if (!amount || amount < minAllowed) {
      setOfferError(`${t.minOfferError} (€${minAllowed}).`);
      return;
    }

    setOfferError('');
    const discountPct = Math.round(((activeChatItem.price - amount) / activeChatItem.price) * 100);
    const offerText = `Offer: €${amount}${discountPct > 0 ? ` (-${discountPct}%)` : ''}`;

    if (!activeChatItem.user_id) {
      setChatMessages((prev) => ({
        ...prev,
        [activeChatItem.id]: [
          ...(prev[activeChatItem.id] || []),
          {
            id: `local-offer-${Date.now()}`,
            fromMe: true,
            senderName: user.name || 'Member',
            text: `${offerText} (demo)`,
            isOffer: true,
          },
        ],
      }));
      setOfferPrice(String(amount));
      showToast(t.offerSent);
      return;
    }

    const { error } = await supabase.from('messages').insert({
      listing_id: String(activeChatItem.id),
      sender_id: user.id,
      sender_name: user.name || 'Member',
      receiver_id: activeChatItem.user_id,
      content: offerText,
      is_offer: true,
    });

    if (error) {
      showToast(`Offer error: ${error.message}`);
      return;
    }

    setOfferPrice(String(amount));
    showToast(t.offerSent);
  };

  const currentSectionLabel =
    activeType === 'free'
      ? t.freeItems
      : activeCategory === 'all'
        ? t.marketplace
        : translateCategory(activeCategory);

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-white text-[#1B4332] placeholder-[#52796F]/70 border border-[#1B4332]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40';

  const renderCategoryIcon = (catId, className = 'w-6 h-6') => {
    switch (catId) {
      case 'building': return <Hammer className={className} />;
      case 'furniture': return <Armchair className={className} />;
      case 'electronics': return <Tv className={className} />;
      case 'garden': return <Trees className={className} />;
      case 'fashion': return <Shirt className={className} />;
      case 'toys': return <Gamepad2 className={className} />;
      case 'sports': return <Bike className={className} />;
      case 'books': return <BookOpen className={className} />;
      case 'free': return <Gift className={className} />;
      default: return <Package className={className} />;
    }
  };

  const renderListingVisual = (item) => {
    const sub = (item.subcategory || '').toLowerCase();
    if (sub.includes('brick')) return { Icon: BrickWall, bg: 'bg-amber-100/80', color: 'text-amber-800/70' };
    if (sub.includes('door') || sub.includes('window')) return { Icon: DoorOpen, bg: 'bg-sky-100/80', color: 'text-sky-800/70' };
    if (item.category === 'building') return { Icon: Hammer, bg: 'bg-emerald-100/70', color: 'text-[#1B4332]/60' };
    if (item.category === 'furniture') return { Icon: Armchair, bg: 'bg-orange-100/70', color: 'text-orange-800/60' };
    if (item.category === 'electronics') return { Icon: Tv, bg: 'bg-indigo-100/70', color: 'text-indigo-800/60' };
    if (item.category === 'garden') return { Icon: Trees, bg: 'bg-lime-100/70', color: 'text-lime-800/60' };
    if (item.category === 'fashion') return { Icon: Shirt, bg: 'bg-pink-100/70', color: 'text-pink-800/60' };
    if (item.category === 'toys') return { Icon: Gamepad2, bg: 'bg-yellow-100/70', color: 'text-yellow-800/60' };
    if (item.category === 'sports') return { Icon: Bike, bg: 'bg-cyan-100/70', color: 'text-cyan-800/60' };
    if (item.category === 'books') return { Icon: BookOpen, bg: 'bg-violet-100/70', color: 'text-violet-800/60' };
    return { Icon: ShoppingBag, bg: 'bg-[#E9E4D8]', color: 'text-[#1B4332]/50' };
  };

  const renderListingCard = (item) => {
    const isLiked = likedIds.includes(item.id);
    const isSaved = savedIds.includes(item.id);
    const owner = isOwner(item);
    const { Icon: VisualIcon, bg, color } = renderListingVisual(item);
    return (
      <div
        key={item.id}
        className="bg-white rounded-3xl border border-[#1B4332]/10 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
      >
        <div
          onClick={() => (item.image ? setLightboxImage({ src: item.image, title: item.title }) : setDetailItem(item))}
          className={`relative h-56 ${bg} flex flex-col items-center justify-center p-2 cursor-pointer overflow-hidden group`}
        >
          {item.image ? (
            <>
              <img src={item.image} alt={item.title} className="w-full h-full object-contain bg-black/5 rounded-2xl" />
              <div className="absolute bottom-2 right-2 px-2 py-1 rounded-lg bg-black/60 text-white text-[10px] font-bold flex items-center gap-1 opacity-90 group-hover:opacity-100">
                <Maximize2 className="w-3 h-3" /> {t.zoom}
              </div>
            </>
          ) : (
            <>
              <VisualIcon className={`w-12 h-12 ${color} mb-1.5`} />
              <span className="text-[11px] font-semibold text-[#52796F]">
                {translateCondition(item.condition)}
              </span>
            </>
          )}
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#1B4332] text-white flex items-center gap-1 shadow">
            {item.type === 'bid' ? (
              <>
                <Gavel className="w-3 h-3" /> €{item.currentBid || item.price}
              </>
            ) : item.type === 'free' ? (
              t.typeFree
            ) : item.type === 'exchange' ? (
              t.typeExchange
            ) : (
              `€${item.price}`
            )}
          </span>
          <div className="absolute top-3 right-3 flex gap-1.5" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setReportItem(item)}
              className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-[#52796F] hover:text-red-600 hover:bg-white shadow-sm"
              title={t.reportListing}
            >
              <Flag className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => toggleSave(item.id)}
              className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-[#1B4332] hover:bg-white shadow-sm"
              title={t.myAccount}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-[#1B4332]' : ''}`} />
            </button>
            <button
              onClick={() => toggleLike(item.id)}
              className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-[#1B4332] hover:bg-white shadow-sm"
              title="Like"
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-red-500 text-red-500' : ''}`} />
            </button>
          </div>
        </div>

        <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
          <div onClick={() => setDetailItem(item)} className="cursor-pointer">
            <h3 className="font-bold text-base text-[#1B4332] line-clamp-1 hover:underline">{item.title}</h3>
            <p className="text-xs text-[#52796F] mt-1 line-clamp-2">{item.description}</p>
          </div>

          <div className="pt-3 border-t border-[#1B4332]/10 flex items-center justify-between text-xs text-[#52796F]">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> {item.city}, {item.country}
            </span>
            {item.type === 'bid' && item.endsAt ? (
              <span className="font-semibold text-[#1B4332] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {formatTimeRemaining(item.endsAt)}
              </span>
            ) : (
              <span className="font-semibold text-[#1B4332] flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {item.likes + (isLiked ? 1 : 0)}
              </span>
            )}
          </div>

          {owner ? (
            <div className="flex gap-2">
              <button
                onClick={() => startEditListing(item)}
                className="flex-1 py-2 rounded-xl bg-[#F5F0E6] hover:bg-[#1B4332] text-[#1B4332] hover:text-white text-xs font-bold transition flex items-center justify-center gap-1"
              >
                <Pencil className="w-3.5 h-3.5" /> {t.edit}
              </button>
              <button
                onClick={() => handleDeleteListing(item)}
                className="flex-1 py-2 rounded-xl bg-red-50 hover:bg-red-600 text-red-700 hover:text-white text-xs font-bold transition flex items-center justify-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> {t.delete}
              </button>
              <button
                onClick={() => openChatForItem(item)}
                className="py-2 px-3 rounded-xl bg-[#F5F0E6] hover:bg-[#1B4332] text-[#1B4332] hover:text-white text-xs font-bold transition flex items-center justify-center"
                title={t.messageSeller}
              >
                <MessageCircle className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : item.type === 'bid' ? (
            <button
              onClick={() => openBidForItem(item)}
              className="w-full py-2 rounded-xl bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-bold transition flex items-center justify-center gap-1.5"
            >
              <Gavel className="w-3.5 h-3.5" /> {t.placeBid} ({item.bidCount || 0})
            </button>
          ) : (
            <button
              onClick={() => openChatForItem(item)}
              className="w-full py-2 rounded-xl bg-[#F5F0E6] hover:bg-[#1B4332] text-[#1B4332] hover:text-white text-xs font-bold transition flex items-center justify-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" /> {t.messageSeller}
            </button>
          )}
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (currentView) {
      case 'profile':
        return (
          <div className="max-w-5xl mx-auto px-4 py-10 space-y-6">
            <div className="bg-white rounded-3xl border border-[#1B4332]/10 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#1B4332] text-[#F5F0E6] flex items-center justify-center">
                  <User className="w-7 h-7" />
                </div>
                <div>
                  <h1 className="text-2xl font-extrabold text-[#1B4332]">{user?.name || t.myAccount}</h1>
                  <p className="text-xs text-[#52796F]">{user?.email}</p>
                </div>
              </div>
              <button
                onClick={navigateToMarketplace}
                className="text-xs font-bold text-[#52796F] hover:text-[#1B4332] self-start sm:self-auto"
              >
                ← {t.backToMarketplace}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: 'sells', label: `${t.postListing} (${myListings.length})` },
                { id: 'saved', label: `${t.bookmark || 'Saved'} (${savedListings.length})` },
                { id: 'orders', label: `${t.makeOffer} (${myOrders.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setProfileTab(tab.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                    profileTab === tab.id
                      ? 'bg-[#1B4332] text-white'
                      : 'bg-white text-[#1B4332] border border-[#1B4332]/15 hover:bg-[#F5F0E6]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {profileTab === 'sells' && (
              myListings.length === 0 ? (
                <div className="bg-white rounded-3xl border border-[#1B4332]/10 p-10 text-center space-y-3">
                  <p className="text-sm font-bold text-[#1B4332]">{t.noListingsProfile}</p>
                  <button
                    onClick={() => { resetForm(); setCurrentView('create'); }}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1B4332] text-white text-xs font-bold"
                  >
                    <Plus className="w-4 h-4" /> {t.postListing}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {myListings.map(renderListingCard)}
                </div>
              )
            )}

            {profileTab === 'saved' && (
              savedListings.length === 0 ? (
                <div className="bg-white rounded-3xl border border-[#1B4332]/10 p-10 text-center">
                  <p className="text-sm font-bold text-[#1B4332]">{t.noSavedProfile}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {savedListings.map(renderListingCard)}
                </div>
              )
            )}

            {profileTab === 'orders' && (
              myOrders.length === 0 ? (
                <div className="bg-white rounded-3xl border border-[#1B4332]/10 p-10 text-center">
                  <p className="text-sm font-bold text-[#1B4332]">{t.noOrdersProfile}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {myOrders.map(({ listing, messages }) => (
                    <div key={listing.id} className="bg-white rounded-2xl border border-[#1B4332]/10 p-4 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-bold text-sm text-[#1B4332]">{listing.title}</p>
                        <p className="text-xs text-[#52796F]">
                          {t.latestOffer}: {messages[messages.length - 1]?.text}
                        </p>
                      </div>
                      <button
                        onClick={() => openChatForItem(listing)}
                        className="px-4 py-2 rounded-xl bg-[#F5F0E6] hover:bg-[#1B4332] text-[#1B4332] hover:text-white text-xs font-bold"
                      >
                        {t.openChat}
                      </button>
                    </div>
                  ))}
                </div>
              )
            )}

            <div className="bg-white rounded-3xl border border-[#1B4332]/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-[#1B4332]">{t.accountActions}</p>
                <p className="text-xs text-[#52796F]">{t.accountActionsDesc}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#1B4332]/20 hover:bg-[#F5F0E6] text-[#1B4332] text-xs font-bold"
                >
                  <LogOut className="w-4 h-4" /> {t.logOut}
                </button>
                <button
                  onClick={() => setDeleteAccountModal(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-600 text-red-700 hover:text-white text-xs font-bold transition"
                >
                  <Trash2 className="w-4 h-4" /> {t.deleteAccount}
                </button>
              </div>
            </div>
          </div>
        );

      case 'create': {
        const selectedCatObj = CATEGORIES.find((c) => c.id === formCategory) || CATEGORIES[0];
        const citiesForCountry = GEO_DATA[formCountry] || [];

        return (
          <div className="max-w-2xl mx-auto px-4 py-10">
            <div className="bg-white rounded-3xl border border-[#1B4332]/10 p-6 sm:p-8 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-extrabold text-[#1B4332]">
                  {editingListingId ? t.editTitle : t.createTitle}
                </h1>
                <button
                  onClick={() => {
                    resetForm();
                    setCurrentView('marketplace');
                  }}
                  className="text-xs font-bold text-[#52796F] hover:text-[#1B4332]"
                >
                  {t.cancelBtn}
                </button>
              </div>
              <form onSubmit={handlePublish} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#1B4332] mb-1">{t.listingTitleLabel}</label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder={t.listingTitlePlaceholder}
                    className={inputClass}
                  />
                </div>

                {/* Photo upload */}
                <div className="p-4 rounded-2xl border border-dashed border-[#1B4332]/25 bg-[#F5F0E6]/40 space-y-2">
                  <label className="flex items-center gap-2 text-xs font-bold text-[#1B4332] cursor-pointer">
                    <ImageIcon className="w-4 h-4" />
                    <span>{t.photoLabel}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                  {formImage && (
                    <div className="relative w-full h-56 rounded-xl overflow-hidden border border-[#1B4332]/15 bg-black/5">
                      <img
                        src={formImage}
                        alt={formTitle || 'Preview'}
                        onClick={() => setLightboxImage({ src: formImage, title: formTitle || 'Preview' })}
                        className="w-full h-full object-contain cursor-pointer"
                      />
                      <button
                        type="button"
                        onClick={() => setFormImage('')}
                        className="absolute top-2 right-2 px-2.5 py-1 rounded-lg bg-white/90 text-red-700 text-[11px] font-bold shadow"
                      >
                        {t.removePhoto}
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <select
                    value={formCategory}
                    onChange={(e) => {
                      const newCat = e.target.value;
                      setFormCategory(newCat);
                      const obj = CATEGORIES.find((c) => c.id === newCat);
                      if (obj && obj.subs.length) setFormSubcategory(obj.subs[0]);
                    }}
                    className={inputClass}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>{t[c.key] || c.id}</option>
                    ))}
                  </select>

                  <select
                    value={formSubcategory}
                    onChange={(e) => setFormSubcategory(e.target.value)}
                    className={inputClass}
                  >
                    {selectedCatObj.subs.map((sub) => (
                      <option key={sub} value={sub}>{translateSubcategory(sub)}</option>
                    ))}
                  </select>
                </div>

                <textarea
                  rows={4}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder={t.descriptionLabel}
                  className={inputClass}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <select value={formType} onChange={(e) => setFormType(e.target.value)} className={inputClass}>
                    <option value="sale">{t.typeSale}</option>
                    <option value="free">{t.typeFree}</option>
                    <option value="exchange">{t.typeExchange}</option>
                    <option value="bid">{t.typeBid}</option>
                  </select>

                  <select value={formCondition} onChange={(e) => setFormCondition(e.target.value)} className={inputClass}>
                    {CONDITIONS.map((cond) => (
                      <option key={cond} value={cond}>{translateCondition(cond)}</option>
                    ))}
                  </select>
                </div>

                {(formType === 'sale' || formType === 'bid') && (
                  <div>
                    <label className="block text-xs font-bold text-[#1B4332] mb-1">
                      {formType === 'bid' ? t.startingBidLabel : t.priceLabel}
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                )}

                {formType === 'bid' && !editingListingId && (
                  <div className="p-4 rounded-2xl bg-[#F5F0E6]/70 border border-[#1B4332]/15 space-y-2">
                    <label className="block text-xs font-bold text-[#1B4332]">{t.durationLabel}</label>
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="number"
                        min={formBidDurationUnit === 'minutes' ? 60 : 1}
                        max={formBidDurationUnit === 'days' ? 7 : formBidDurationUnit === 'hours' ? 168 : 10080}
                        value={formBidDurationValue}
                        onChange={(e) => setFormBidDurationValue(e.target.value)}
                        className={inputClass}
                      />
                      <select
                        value={formBidDurationUnit}
                        onChange={(e) => setFormBidDurationUnit(e.target.value)}
                        className={inputClass}
                      >
                        <option value="minutes">{t.unitMinutes}</option>
                        <option value="hours">{t.unitHours}</option>
                        <option value="days">{t.unitDays}</option>
                      </select>
                    </div>
                  </div>
                )}

                <input
                  type="text"
                  value={formDimensions}
                  onChange={(e) => setFormDimensions(e.target.value)}
                  placeholder={t.dimensionsLabel}
                  className={inputClass}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#1B4332] mb-1">{t.countryLabel}</label>
                    <select
                      value={formCountry}
                      onChange={(e) => {
                        const c = e.target.value;
                        setFormCountry(c);
                        setFormCity(c === '__OTHER__' ? '__OTHER__' : (GEO_DATA[c] && GEO_DATA[c][0]) || '__OTHER__');
                        setCustomCity('');
                      }}
                      className={inputClass}
                    >
                      {Object.keys(GEO_DATA).map((country) => (
                        <option key={country} value={country}>{country}</option>
                      ))}
                      <option value="__OTHER__">{t.otherCountry}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#1B4332] mb-1">{t.cityLabel}</label>
                    <select value={formCity} onChange={(e) => setFormCity(e.target.value)} className={inputClass}>
                      {citiesForCountry.map((city) => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                      <option value="__OTHER__">{t.otherCity}</option>
                    </select>
                  </div>
                </div>

                {formCountry === '__OTHER__' && (
                  <input
                    type="text"
                    required
                    value={customCountry}
                    onChange={(e) => setCustomCountry(e.target.value)}
                    placeholder={t.customCountryPlaceholder}
                    className={inputClass}
                  />
                )}

                {formCity === '__OTHER__' && (
                  <input
                    type="text"
                    required
                    value={customCity}
                    onChange={(e) => setCustomCity(e.target.value)}
                    placeholder={t.customCityPlaceholder}
                    className={inputClass}
                  />
                )}

                <input
                  type="text"
                  value={formPostalCode}
                  onChange={(e) => setFormPostalCode(e.target.value)}
                  placeholder={t.postalCodeLabel}
                  className={inputClass}
                />

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white font-bold text-sm transition"
                >
                  {editingListingId ? t.saveChangesBtn : t.publishBtn}
                </button>
              </form>
            </div>
          </div>
        );
      }

      case 'terms':
        return (
          <div className="max-w-3xl mx-auto px-4 py-12">
            <div className="bg-white rounded-3xl border border-[#1B4332]/10 p-8 space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-3xl font-extrabold text-[#1B4332]">{t.terms}</h1>
                <button onClick={navigateToMarketplace} className="text-xs font-bold text-[#52796F] hover:text-[#1B4332]">
                  {t.backToMarketplace}
                </button>
              </div>
              <p className="text-sm text-[#1B4332]/85 leading-relaxed">
                GOGOUSE operates as an online intermediary marketplace connecting independent buyers, sellers, donors, and exchangers.
              </p>
            </div>
          </div>
        );

      case 'privacy':
        return (
          <div className="max-w-3xl mx-auto px-4 py-12">
            <div className="bg-white rounded-3xl border border-[#1B4332]/10 p-8 space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-3xl font-extrabold text-[#1B4332]">{t.privacy}</h1>
                <button onClick={navigateToMarketplace} className="text-xs font-bold text-[#52796F] hover:text-[#1B4332]">
                  {t.backToMarketplace}
                </button>
              </div>
              <p className="text-sm text-[#1B4332]/85 leading-relaxed">
                GOGOUSE uses Supabase for authentication, cloud listing storage, and real-time messaging, plus browser localStorage for UI preferences.
              </p>
            </div>
          </div>
        );

      case 'contact':
        return (
          <div className="max-w-3xl mx-auto px-4 py-12">
            <div className="bg-white rounded-3xl border border-[#1B4332]/10 p-8 space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="text-3xl font-extrabold text-[#1B4332]">{t.contact}</h1>
                <button onClick={navigateToMarketplace} className="text-xs font-bold text-[#52796F] hover:text-[#1B4332]">
                  {t.backToMarketplace}
                </button>
              </div>
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <p className="text-sm font-bold text-[#1B4332] flex items-center gap-1.5">
                  <Mail className="w-4 h-4" /> {t.sendUsMessage}
                </p>
                <input type="text" value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder={t.yourNameReq} className={inputClass} />
                <input type="email" required value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder={t.yourEmailReq} className={inputClass} />
                <textarea rows={4} required value={contactMsg} onChange={(e) => setContactMsg(e.target.value)} placeholder={t.howCanWeHelp} className={inputClass} />
                <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-sm font-bold transition">
                  {t.sendMessageBtn}
                </button>
              </form>
            </div>
          </div>
        );

      default:
        return (
          <div>
            <section className="bg-[#1B4332] text-[#F5F0E6] py-14 px-4">
              <div className="max-w-4xl mx-auto text-center space-y-5">
                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">{t.heroTitle}</h1>
                <p className="text-sm sm:text-base text-[#F5F0E6]/80 max-w-2xl mx-auto">{t.heroSubtitle}</p>

                <div className="max-w-2xl mx-auto flex flex-col sm:flex-row gap-2 bg-white p-2 rounded-2xl shadow-xl">
                  <div className="flex-1 flex items-center gap-2 px-3">
                    <Search className="w-5 h-5 text-[#52796F] shrink-0" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      className="w-full py-2 bg-white text-[#1B4332] placeholder-[#52796F]/70 text-sm focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setCurrentView('marketplace')}
                    className="px-6 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-sm font-bold transition"
                  >
                    {t.searchBtn}
                  </button>
                </div>
              </div>
            </section>

            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-10 gap-3">
                {CATEGORIES.map((c) => {
                  const isActive = activeCategory === c.id && activeType === 'all';
                  return (
                    <button
                      key={c.id}
                      onClick={() => { setActiveCategory(c.id); setActiveType('all'); }}
                      className={`flex flex-col items-center justify-center gap-2 p-3.5 rounded-2xl border text-center transition shadow-sm ${
                        isActive
                          ? 'bg-[#1B4332] text-white border-[#1B4332]'
                          : 'bg-white text-[#1B4332] border-[#1B4332]/10 hover:border-[#2D6A4F]/40 hover:bg-[#F5F0E6]/60'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isActive ? 'bg-white/15 text-white' : 'bg-[#F5F0E6] text-[#1B4332]'}`}>
                        {renderCategoryIcon(c.id, 'w-5 h-5')}
                      </div>
                      <span className="text-[11px] font-bold leading-tight">{t[c.key] || c.id}</span>
                    </button>
                  );
                })}
                <button
                  onClick={() => setActiveType('free')}
                  className={`flex flex-col items-center justify-center gap-2 p-3.5 rounded-2xl border text-center transition shadow-sm ${
                    activeType === 'free'
                      ? 'bg-[#2D6A4F] text-white border-[#2D6A4F]'
                      : 'bg-white text-[#2D6A4F] border-[#2D6A4F]/25 hover:bg-[#F5F0E6]/60'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${activeType === 'free' ? 'bg-white/15 text-white' : 'bg-emerald-50 text-[#2D6A4F]'}`}>
                    <Gift className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-bold leading-tight">{t.freeItems}</span>
                </button>
              </div>
              {(activeCategory !== 'all' || activeType !== 'all') && (
                <div className="mt-3 flex justify-end">
                  <button
                    onClick={() => { setActiveCategory('all'); setActiveType('all'); }}
                    className="text-xs font-bold text-[#52796F] hover:text-[#1B4332] underline"
                  >
                    {t.allCategories} ({listings.length})
                  </button>
                </div>
              )}
            </section>

            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-16">
              {filteredListings.length === 0 ? (
                <div className="bg-white rounded-3xl border border-[#1B4332]/10 p-12 text-center space-y-4">
                  <p className="text-lg font-bold text-[#1B4332]">
                    {t.noListingsYet} {currentSectionLabel}
                  </p>
                  <button
                    onClick={() => { resetForm(); setCurrentView('create'); }}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-sm font-bold"
                  >
                    <Plus className="w-4 h-4" /> {t.postFirstListing}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredListings.map(renderListingCard)}
                </div>
              )}
            </section>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F0E6] text-[#1B4332]">
      {/* Header */}
      <header className="bg-white border-b border-[#1B4332]/10 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button onClick={navigateToMarketplace} className="shrink-0">
            <GogouseLogo showSlogan />
          </button>

          <nav className="hidden md:flex items-center gap-5 text-xs font-bold text-[#1B4332]">
            <button onClick={navigateToMarketplace} className="hover:text-[#2D6A4F]">{t.marketplace}</button>
            <button onClick={navigateToBuildingMaterials} className="hover:text-[#2D6A4F]">{t.buildingMaterials}</button>
            <button onClick={navigateToFreeItems} className="hover:text-[#2D6A4F]">{t.freeItems}</button>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1 bg-[#F5F0E6] rounded-lg px-2 py-1">
              <Globe className="w-3.5 h-3.5 text-[#1B4332]" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-transparent text-xs font-bold text-[#1B4332] focus:outline-none cursor-pointer"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>{l.label}</option>
                ))}
              </select>
            </div>

            <button
              onClick={() => { resetForm(); setCurrentView('create'); }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-bold transition"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">{t.postListing}</span>
            </button>

            {user ? (
              <button
                onClick={() => { setCurrentView('profile'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#1B4332]/20 text-xs font-bold hover:bg-[#F5F0E6]"
                title={t.myAccount}
              >
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">{user.name}</span>
              </button>
            ) : (
              <button
                onClick={() => setAuthModalOpen(true)}
                className="px-3.5 py-2 rounded-xl border border-[#1B4332]/20 text-xs font-bold hover:bg-[#F5F0E6]"
              >
                {t.signIn}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">{renderContent()}</main>

      {/* Fullscreen Image Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <button
            onClick={() => setLightboxImage(null)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
            title={t.cancelBtn}
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={lightboxImage.src}
            alt={lightboxImage.title}
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[90vh] object-contain rounded-2xl shadow-2xl"
          />
        </div>
      )}

      {/* Delete Account Confirmation Modal */}
      {deleteAccountModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-extrabold text-red-700 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" /> {t.deleteAccount}
            </h3>
            <p className="text-xs text-[#1B4332]/85 leading-relaxed">
              {t.deleteAccountWarning}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setDeleteAccountModal(false)}
                className="flex-1 py-2.5 rounded-xl border border-[#1B4332]/20 text-xs font-bold text-[#1B4332]"
              >
                {t.cancelBtn}
              </button>
              <button
                onClick={handleDeleteAccount}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
              >
                {t.deleteAccount}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Listing Detail Modal */}
      {detailItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setDetailItem(null)}>
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="bg-[#1B4332] text-white px-5 py-4 flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-base font-extrabold truncate">{detailItem.title}</p>
                <p className="text-[11px] text-[#F5F0E6]/80">
                  {detailItem.city}, {detailItem.country}{detailItem.postalCode ? ` • ${detailItem.postalCode}` : ''}
                </p>
              </div>
              <button onClick={() => setDetailItem(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            {detailItem.image && (
              <div
                onClick={() => setLightboxImage({ src: detailItem.image, title: detailItem.title })}
                className="relative bg-black/5 cursor-pointer"
              >
                <img src={detailItem.image} alt={detailItem.title} className="w-full max-h-80 object-contain" />
                <span className="absolute bottom-2 right-2 px-2 py-1 rounded-lg bg-black/60 text-white text-[10px] font-bold flex items-center gap-1">
                  <Maximize2 className="w-3 h-3" /> {t.tapToZoom}
                </span>
              </div>
            )}
            <div className="p-5 space-y-3 text-xs text-[#1B4332]">
              <div className="flex flex-wrap gap-2">
                <span className="px-2.5 py-1 rounded-full bg-[#F5F0E6] font-bold">
                  {detailItem.type === 'bid'
                    ? `€${detailItem.currentBid || detailItem.price} (BID)`
                    : detailItem.type === 'free'
                      ? t.typeFree
                      : detailItem.type === 'exchange'
                        ? t.typeExchange
                        : `€${detailItem.price}`}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#F5F0E6] font-bold">
                  {translateCondition(detailItem.condition)}
                </span>
                {detailItem.dimensions && (
                  <span className="px-2.5 py-1 rounded-full bg-[#F5F0E6] font-bold">{detailItem.dimensions}</span>
                )}
              </div>
              <p className="text-sm leading-relaxed text-[#1B4332]/90">{detailItem.description || t.noDescription}</p>
              <p className="text-[#52796F]">{t.sellerLabel}: <strong>{detailItem.seller}</strong></p>
              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{t.safetyNotice}</span>
              </div>
              <div className="flex gap-2 pt-1">
                {isOwner(detailItem) ? (
                  <>
                    <button
                      onClick={() => startEditListing(detailItem)}
                      className="flex-1 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white font-bold flex items-center justify-center gap-1.5"
                    >
                      <Pencil className="w-4 h-4" /> {t.edit}
                    </button>
                    <button
                      onClick={() => handleDeleteListing(detailItem)}
                      className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold flex items-center justify-center gap-1.5"
                    >
                      <Trash2 className="w-4 h-4" /> {t.delete}
                    </button>
                  </>
                ) : detailItem.type === 'bid' ? (
                  <button
                    onClick={() => { const it = detailItem; setDetailItem(null); openBidForItem(it); }}
                    className="flex-1 py-2.5 rounded-xl bg-[#2D6A4F] hover:bg-[#1B4332] text-white font-bold flex items-center justify-center gap-1.5"
                  >
                    <Gavel className="w-4 h-4" /> {t.placeBid}
                  </button>
                ) : (
                  <button
                    onClick={() => { const it = detailItem; setDetailItem(null); openChatForItem(it); }}
                    className="flex-1 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white font-bold flex items-center justify-center gap-1.5"
                  >
                    <MessageCircle className="w-4 h-4" /> {t.messageSeller}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Report Listing Modal */}
      {reportItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#1B4332] flex items-center gap-2">
                <Flag className="w-4 h-4 text-red-600" /> {t.reportListing}
              </h2>
              <button onClick={() => setReportItem(null)}>
                <X className="w-5 h-5 text-[#52796F]" />
              </button>
            </div>
            <p className="text-xs text-[#52796F]">{t.reportingLabel}: <strong>{reportItem.title}</strong></p>
            <form onSubmit={handleReportSubmit} className="space-y-3">
              <select value={reportReason} onChange={(e) => setReportReason(e.target.value)} className={inputClass}>
                {REPORT_REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
              <textarea rows={3} value={reportNote} onChange={(e) => setReportNote(e.target.value)} placeholder={t.additionalDetails} className={inputClass} />
              <div className="flex gap-2">
                <button type="button" onClick={() => setReportItem(null)} className="flex-1 py-2.5 rounded-xl border border-[#1B4332]/20 text-xs font-bold text-[#1B4332]">
                  {t.cancelBtn}
                </button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold">
                  {t.submitReport}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Auth Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-[#1B4332]">{t.signInRegister}</h2>
              <button onClick={() => setAuthModalOpen(false)}>
                <X className="w-5 h-5 text-[#52796F]" />
              </button>
            </div>
            <p className="text-xs text-[#52796F]">{t.authDemoNote}</p>
            <input type="text" value={authName} onChange={(e) => setAuthName(e.target.value)} placeholder={t.namePlaceholder} className={inputClass} />
            <input type="email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} placeholder={t.emailPlaceholder} className={inputClass} />
            <button disabled={authLoading} onClick={handleEmailLogin} className="w-full py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] disabled:opacity-60 text-white text-sm font-bold">
              {authLoading ? '...' : t.continueWithEmail}
            </button>
            <div className="grid grid-cols-2 gap-2 pt-2">
              {['Google', 'Facebook'].map((prov) => (
                <button
                  key={prov}
                  disabled={authLoading}
                  onClick={() => handleOAuthLogin(prov)}
                  className="py-2 rounded-xl border border-[#1B4332]/20 hover:bg-[#F5F0E6] disabled:opacity-60 text-xs font-bold text-[#1B4332]"
                >
                  {prov}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Buyer-Seller Chat & Offer Modal */}
      {activeChatItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl flex flex-col">
            <div className="bg-[#1B4332] text-white px-5 py-4 flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-sm font-extrabold truncate">{activeChatItem.title}</p>
                <p className="text-[11px] text-[#F5F0E6]/80">
                  {activeChatItem.seller} • {activeChatItem.type === 'sale' ? `€${activeChatItem.price}` : t.typeFree}
                </p>
              </div>
              <button onClick={() => setActiveChatItem(null)} className="ml-3">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-2.5 h-56 overflow-y-auto bg-[#F5F0E6]/40">
              {(chatMessages[activeChatItem.id] || []).length === 0 ? (
                <p className="text-xs text-center text-[#52796F] py-6">
                  {t.noMessagesYet}
                </p>
              ) : (
                (chatMessages[activeChatItem.id] || []).map((m) => (
                  <div
                    key={m.id}
                    className={`p-2.5 rounded-2xl text-xs leading-relaxed ${
                      m.fromMe ? 'bg-[#1B4332] text-white ml-8' : 'bg-white text-[#1B4332] border border-[#1B4332]/10 mr-8'
                    } ${m.isOffer ? 'font-extrabold border border-amber-300/60' : ''}`}
                  >
                    {!m.fromMe && m.senderName && (
                      <p className="text-[10px] font-bold text-[#52796F] mb-0.5">{m.senderName}</p>
                    )}
                    {m.text}
                  </div>
                ))
              )}
            </div>
            {activeChatItem.type === 'sale' && (
              <div className="px-4 py-3 border-t border-[#1B4332]/10 bg-[#F5F0E6]/60 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#1B4332]">{t.makeOffer}</span>
                  <div className="flex gap-1.5">
                    {[10, 20, 30].map((pct) => {
                      const discounted = Math.max(Math.ceil(activeChatItem.price * 0.5), Math.round(activeChatItem.price * (1 - pct / 100)));
                      return (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => handleSendOffer(discounted)}
                          className="px-2 py-1 rounded-lg bg-white border border-[#1B4332]/20 hover:bg-[#1B4332] hover:text-white text-[10px] font-bold text-[#1B4332] transition"
                        >
                          -{pct}% (€{discounted})
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={Math.ceil(activeChatItem.price * 0.5)}
                    value={offerPrice}
                    onChange={(e) => { setOfferPrice(e.target.value); setOfferError(''); }}
                    placeholder={`Min €${Math.ceil(activeChatItem.price * 0.5)}`}
                    className="flex-1 px-3 py-1.5 rounded-xl bg-white text-[#1B4332] border border-[#1B4332]/20 text-xs focus:outline-none"
                  />
                  <button type="button" onClick={() => handleSendOffer()} className="px-3 py-1.5 rounded-xl bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-bold">
                    {t.sendOffer}
                  </button>
                </div>
                {offerError && <p className="text-[10px] font-bold text-red-600">{offerError}</p>}
              </div>
            )}
            <form onSubmit={handleSendChat} className="p-3 border-t border-[#1B4332]/10 flex gap-2 bg-white">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={t.writeMessage}
                className="flex-1 px-3 py-2 rounded-xl bg-white text-[#1B4332] border border-[#1B4332]/20 text-xs focus:outline-none"
              />
              <button type="submit" className="px-3 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-bold flex items-center gap-1">
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Auction Confirmation Modal */}
      {pendingAuctionConfirm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2 text-[#1B4332]">
              <Gavel className="w-5 h-5" />
              <h3 className="text-lg font-extrabold">{t.confirmAuctionTitle}</h3>
            </div>
            <p className="text-xs text-[#1B4332]/85 leading-relaxed">
              {t.auctionConfirmBody} <strong>€{pendingAuctionConfirm.price}</strong> ({pendingAuctionConfirm.title}) {t.forDuration} <strong>{pendingAuctionConfirm.durationLabel}</strong>?
            </p>
            <div className="flex gap-2">
              <button onClick={() => setPendingAuctionConfirm(null)} className="flex-1 py-2.5 rounded-xl border border-[#1B4332]/20 text-xs font-bold text-[#1B4332]">
                {t.cancelBtn}
              </button>
              <button onClick={() => finalizePublish(pendingAuctionConfirm)} className="flex-1 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-bold">
                {t.confirmAuctionBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Place Bid Modal */}
      {activeBidItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl">
            <div className="bg-[#1B4332] text-white px-5 py-4 flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-sm font-extrabold truncate">{activeBidItem.title}</p>
                <p className="text-[11px] text-[#F5F0E6]/80 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {formatTimeRemaining(activeBidItem.endsAt)}
                </p>
              </div>
              <button onClick={() => setActiveBidItem(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handlePlaceBid} className="p-5 space-y-4">
              <div className="p-3 rounded-2xl bg-[#F5F0E6] flex items-center justify-between text-xs">
                <span className="font-bold text-[#52796F]">{t.currentBidLabel}</span>
                <span className="text-lg font-extrabold text-[#1B4332]">€{activeBidItem.currentBid || activeBidItem.price}</span>
              </div>
              <input
                type="number"
                min={(activeBidItem.currentBid || activeBidItem.price) + 1}
                value={bidAmount}
                onChange={(e) => { setBidAmount(e.target.value); setBidError(''); }}
                className={inputClass}
              />
              {bidError && <p className="text-[11px] font-bold text-red-600">{bidError}</p>}
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-sm font-bold flex items-center justify-center gap-1.5">
                <Gavel className="w-4 h-4" /> {t.placeBid}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* AI Support Widget */}
      <div className="fixed bottom-4 right-4 z-40">
        {supportOpen ? (
          <div className="w-80 bg-white rounded-3xl border border-[#1B4332]/20 shadow-2xl overflow-hidden flex flex-col">
            <div className="bg-[#1B4332] text-white px-4 py-3 flex items-center justify-between">
              <span className="text-xs font-bold flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4" /> GOGOUSE {t.aiSupport}
              </span>
              <button onClick={() => setSupportOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 space-y-2 h-60 overflow-y-auto bg-[#F5F0E6]/40">
              {supportMessages.map((m) => (
                <div key={m.id} className={`p-2.5 rounded-2xl text-xs leading-relaxed ${m.fromBot ? 'bg-white text-[#1B4332] border border-[#1B4332]/10' : 'bg-[#1B4332] text-white ml-6'}`}>
                  {m.text}
                </div>
              ))}
            </div>
            <form onSubmit={handleSupportSend} className="p-2 border-t border-[#1B4332]/10 flex gap-2 bg-white">
              <input type="text" value={supportInput} onChange={(e) => setSupportInput(e.target.value)} placeholder={t.askPlaceholder} className="flex-1 px-3 py-2 rounded-xl bg-white text-[#1B4332] border border-[#1B4332]/20 text-xs focus:outline-none" />
              <button type="submit" className="p-2 rounded-xl bg-[#1B4332] text-white">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        ) : (
          <button onClick={() => setSupportOpen(true)} className="flex items-center gap-2 px-4 py-3 rounded-full bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-bold shadow-xl">
            <MessageCircle className="w-4 h-4" /> {t.aiSupport}
          </button>
        )}
      </div>

      {toast && (
        <div className="fixed top-20 right-4 z-50 bg-[#1B4332] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" /> {toast}
        </div>
      )}

      {!cookieConsent && (
        <div className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-50 bg-white border border-[#1B4332]/20 rounded-2xl shadow-2xl p-4 space-y-3">
          <div className="flex items-start gap-2.5">
            <Shield className="w-5 h-5 text-[#1B4332] shrink-0 mt-0.5" />
            <p className="text-xs text-[#1B4332]/90 leading-relaxed">
              {t.cookieText}{' '}
              <button onClick={() => setCurrentView('privacy')} className="font-bold underline text-[#1B4332]">
                {t.privacy}
              </button>.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => handleCookieChoice('accepted')} className="flex-1 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-bold">
              {t.acceptAll}
            </button>
            <button onClick={() => handleCookieChoice('essential')} className="flex-1 py-2 rounded-xl border border-[#1B4332]/20 hover:bg-[#F5F0E6] text-[#1B4332] text-xs font-bold">
              {t.essentialOnly}
            </button>
          </div>
        </div>
      )}

      <footer className="bg-[#1B4332] text-[#F5F0E6] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs">
          <div>
            <GogouseLogo light showSlogan />
            <p className="text-[#F5F0E6]/75 mt-2">{t.footerTagline}</p>
          </div>
          <div className="space-y-1.5">
            <p className="font-bold text-sm mb-2">{t.explore}</p>
            <button onClick={navigateToMarketplace} className="block text-[#F5F0E6]/80 hover:text-white flex items-center gap-1">
              <ChevronRight className="w-3 h-3" /> {t.marketplace}
            </button>
            <button onClick={navigateToBuildingMaterials} className="block text-[#F5F0E6]/80 hover:text-white flex items-center gap-1">
              <ChevronRight className="w-3 h-3" /> {t.buildingMaterials}
            </button>
            <button onClick={navigateToFreeItems} className="block text-[#F5F0E6]/80 hover:text-white flex items-center gap-1">
              <ChevronRight className="w-3 h-3" /> {t.freeItems}
            </button>
          </div>
          <div className="space-y-1.5">
            <p className="font-bold text-sm mb-2">{t.legal}</p>
            <button onClick={() => { setCurrentView('terms'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="block text-[#F5F0E6]/80 hover:text-white">
              {t.terms}
            </button>
            <button onClick={() => { setCurrentView('privacy'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="block text-[#F5F0E6]/80 hover:text-white">
              {t.privacy}
            </button>
            <button onClick={() => { setCurrentView('contact'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="block text-[#F5F0E6]/80 hover:text-white">
              {t.contact}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
