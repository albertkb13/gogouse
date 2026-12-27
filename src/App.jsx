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
  Info,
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

// --- 3. TRANSLATIONS (15 Languages with Flags) ---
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

const UI_STRINGS = {
  en: {
    marketplace: 'Marketplace',
    buildingMaterials: 'Building Materials',
    freeItems: 'Free Items',
    catFurniture: 'Furniture',
    catElectronics: 'Electronics',
    catGarden: 'Garden & Outdoor',
    catOther: 'Other',
    heroTitle: 'Give surplus materials & items another life.',
    heroSubtitle: 'Buy, sell, donate, or exchange building materials, tools, and everyday goods safely.',
    searchPlaceholder: 'Search timber, windows, furniture, tools...',
    searchBtn: 'Search',
    postListing: 'Post Listing',
    signIn: 'Sign In',
    signInRegister: 'Sign In / Register',
    authDemoNote: 'Sign in with Google or email magic link via Supabase. Local fallback stays available if needed.',
    namePlaceholder: 'Your name (optional)',
    emailPlaceholder: 'Email address',
    continueWithEmail: 'Continue with Email',
    myAccount: 'My Account',
    createTitle: 'Create a Listing',
    cancelBtn: 'Cancel',
    listingTitleLabel: 'Listing Title *',
    descriptionLabel: 'Describe the item, material, or condition...',
    photoLabel: 'Add Photo (optional, max 2 MB)',
    removePhoto: 'Remove photo',
    typeSale: 'For Sale',
    typeFree: 'Free / Donation',
    typeExchange: 'Exchange',
    typeBid: 'Auction (BID)',
    startingBidLabel: 'Starting Bid (EUR) *',
    durationLabel: 'Auction Duration (60 min – 7 days) *',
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
    cookieText: 'We use essential cookies and local storage to keep GOGOUSE working smoothly and remember your preferences. Read our',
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
    viewDetails: 'Details',
    safetyNotice: 'Safety note: Inspect reclaimed materials and electronics before use. Never send cash or bank transfers outside the platform.',
    backToMarketplace: 'Back to Marketplace',
  },
  ro: {
    marketplace: 'Piață',
    buildingMaterials: 'Materiale de Construcții',
    freeItems: 'Gratis',
    catFurniture: 'Mobilier',
    catElectronics: 'Electronice',
    catGarden: 'Grădină și Exterior',
    catOther: 'Altele',
    heroTitle: 'Oferă materialelor și obiectelor o nouă viață.',
    heroSubtitle: 'Cumpără, vinde, donează sau schimbă materiale de construcții, unelte și bunuri în siguranță.',
    searchPlaceholder: 'Caută lemn, ferestre, mobilier, unelte...',
    searchBtn: 'Caută',
    postListing: 'Postează Anunț',
    signIn: 'Autentificare',
    signInRegister: 'Autentificare / Înregistrare',
    authDemoNote: 'Autentificare prin Supabase (Google sau link pe email). Dacă e nevoie, rămâne și varianta locală.',
    namePlaceholder: 'Numele tău (opțional)',
    emailPlaceholder: 'Adresă de email',
    continueWithEmail: 'Continuă cu Email',
    myAccount: 'Contul meu',
    createTitle: 'Creează un Anunț',
    cancelBtn: 'Anulează',
    listingTitleLabel: 'Titlul anunțului *',
    descriptionLabel: 'Descrie produsul, materialul sau starea acestuia...',
    photoLabel: 'Adaugă poză (opțional, max 2 MB)',
    removePhoto: 'Șterge poza',
    typeSale: 'De Vânzare',
    typeFree: 'Gratis / Donație',
    typeExchange: 'Schimb',
    typeBid: 'Licitație (BID)',
    startingBidLabel: 'Preț de pornire (EUR) *',
    durationLabel: 'Durata licitației (60 min – 7 zile) *',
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
    viewDetails: 'Detalii',
    safetyNotice: 'Siguranță: Verifică materialele recuperate și electronicele înainte de utilizare. Nu trimite bani în avans în afara platformei.',
    backToMarketplace: 'Înapoi la Piață',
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
  const [toast, setToast] = useState(null);
  const [nowTick, setNowTick] = useState(() => Date.now());

  // Create Listing Form State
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

  // Buyer-Seller Chat & Vinted-style Offer State
  const [activeChatItem, setActiveChatItem] = useState(null);
  const [chatMessages, setChatMessages] = useState(() => safeLoad('gogouse_chats', {}));
  const [chatInput, setChatInput] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [offerError, setOfferError] = useState('');

  // Persist key state in localStorage
  useEffect(() => { safeSave('gogouse_lang', language); }, [language]);
  useEffect(() => { safeSave('gogouse_listings', listings); }, [listings]);
  useEffect(() => { safeSave('gogouse_saved', savedIds); }, [savedIds]);
  useEffect(() => { safeSave('gogouse_liked', likedIds); }, [likedIds]);
  useEffect(() => { safeSave('gogouse_user', user); }, [user]);
  useEffect(() => { safeSave('gogouse_chats', chatMessages); }, [chatMessages]);
  useEffect(() => { safeSave('gogouse_reports', reports); }, [reports]);

  // Live timer tick for auctions
  useEffect(() => {
    const id = setInterval(() => setNowTick(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  // Sync Supabase Auth session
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

  // Load real listings from Supabase public.listings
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

  const t = { ...UI_STRINGS.en, ...(UI_STRINGS[language] || {}) };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const handleCookieChoice = (choice) => {
    setCookieConsent(choice);
    try {
      if (typeof window !== 'undefined') window.localStorage.setItem('gogouse_cookie_consent', choice);
    } catch {
      // ignore
    }
    showToast(choice === 'accepted' ? 'Cookies accepted.' : 'Essential cookies only.');
  };

  const handleImageUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('Image is too large. Please choose a file under 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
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
      showToast('Enter an email address first.');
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
      showToast(`Magic sign-in link sent to ${email}!`);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    showToast('Signed out.');
  };

  const handlePublish = (e) => {
    e.preventDefault();
    const finalCountry = formCountry === '__OTHER__' ? customCountry.trim() : formCountry;
    const finalCity = formCity === '__OTHER__' ? customCity.trim() : formCity;
    if (!formTitle.trim() || !finalCountry || !finalCity) {
      showToast('Please fill in the title, country, and city.');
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
        showToast('Auction duration must be between 60 minutes and 7 days.');
        return;
      }
      durationLabel = `${val} ${formBidDurationUnit}`;
    }

    const newItem = {
      id: `l-${Date.now()}`,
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
        image_url: newItem.image && newItem.image.startsWith('http') ? newItem.image : null,
      };
      const { data, error } = await supabase.from('listings').insert(payload).select().single();
      if (!error && data) {
        savedItem = { ...newItem, id: data.id, user_id: data.user_id };
      }
    }

    setListings((prev) => [savedItem, ...prev]);
    setFormTitle('');
    setFormDescription('');
    setFormDimensions('');
    setCustomCountry('');
    setCustomCity('');
    setFormPostalCode('');
    setFormImage('');
    setPendingAuctionConfirm(null);
    setCurrentView('marketplace');
    showToast(
      user?.id
        ? savedItem.type === 'bid'
          ? 'Auction published to Supabase!'
          : 'Listing saved to Supabase!'
        : 'Listing published locally (sign in to sync to cloud).'
    );
  };

  const openBidForItem = (item) => {
    if (!user) {
      setAuthModalOpen(true);
      showToast(t.loginToBid || 'Please sign in to place a bid.');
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
      showToast(t.loginToBid || 'Please sign in to place a bid.');
      return;
    }
    if (!activeBidItem) return;
    if (activeBidItem.endsAt && activeBidItem.endsAt <= Date.now()) {
      setBidError('This auction has already ended.');
      return;
    }
    const current = activeBidItem.currentBid || activeBidItem.price;
    const val = Number(bidAmount);
    if (!val || val <= current) {
      setBidError(`${t.bidTooLow || 'Your bid must be higher than'} €${current}.`);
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
    showToast(t.bidPlaced || 'Bid placed successfully!');
  };

  const formatTimeRemaining = (endsAt) => {
    if (!endsAt) return '';
    const diff = endsAt - nowTick;
    if (diff <= 0) return 'Ended';
    const totalMins = Math.floor(diff / 60000);
    const days = Math.floor(totalMins / (60 * 24));
    const hours = Math.floor((totalMins % (60 * 24)) / 60);
    const mins = totalMins % 60;
    if (days > 0) return `${days}d ${hours}h left`;
    if (hours > 0) return `${hours}h ${mins}m left`;
    return `${mins}m left`;
  };

  const toggleLike = (id) => {
    setLikedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const toggleSave = (id) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
    showToast('Updated saved listings.');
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
    showToast(t.reportSubmitted || 'Report submitted for review.');
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactEmail.trim() || !contactMsg.trim()) return;
    setContactName('');
    setContactEmail('');
    setContactMsg('');
    showToast('Message sent! (Connect email backend when live.)');
  };

  const handleSupportSend = (e) => {
    e.preventDefault();
    if (!supportInput.trim()) return;
    const userMsg = supportInput.trim();
    setSupportMessages((prev) => [...prev, { id: `u-${Date.now()}`, fromBot: false, text: userMsg }]);
    setSupportInput('');
    setTimeout(() => {
      let reply = 'Thanks for reaching out! You can post a listing with the + button, or check our Terms, Privacy (GDPR), and Contact pages in the footer.';
      const lower = userMsg.toLowerCase();
      if (lower.includes('fee') || lower.includes('3%') || lower.includes('escrow')) {
        reply = 'GOGOUSE charges a 3% service fee only on protected online escrow transactions (once payment integration is active).';
      } else if (lower.includes('free') || lower.includes('gratis')) {
        reply = 'Yes! You can list items for free by choosing "Free / Donation" in the Create Listing form.';
      } else if (lower.includes('report') || lower.includes('scam') || lower.includes('raport')) {
        reply = 'Click the small flag icon on any listing to report suspected scams, prohibited items, or misleading details.';
      }
      setSupportMessages((prev) => [...prev, { id: `b-${Date.now()}`, fromBot: true, text: reply }]);
    }, 350);
  };

  const openChatForItem = (item) => {
    if (!user) {
      setAuthModalOpen(true);
      showToast(t.loginToMessage || 'Please sign in to message sellers.');
      return;
    }
    setActiveChatItem(item);
    setOfferError('');
    setChatInput('');
    setOfferPrice(item.type === 'sale' ? String(Math.round(item.price * 0.8)) : '');
    setChatMessages((prev) => {
      if (prev[item.id]) return prev;
      return {
        ...prev,
        [item.id]: [
          {
            id: `sys-${Date.now()}`,
            fromMe: false,
            text: `Hi! Feel free to ask about "${item.title}" or send an offer.`,
          },
        ],
      };
    });
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!user) {
      setAuthModalOpen(true);
      showToast(t.loginToMessage || 'Please sign in to message sellers.');
      return;
    }
    if (!chatInput.trim() || !activeChatItem) return;
    const msg = chatInput.trim();
    setChatMessages((prev) => ({
      ...prev,
      [activeChatItem.id]: [
        ...(prev[activeChatItem.id] || []),
        { id: `m-${Date.now()}`, fromMe: true, text: msg },
      ],
    }));
    setChatInput('');
  };

  const handleSendOffer = (customAmount) => {
    if (!user) {
      setAuthModalOpen(true);
      showToast(t.loginToMessage || 'Please sign in to make an offer.');
      return;
    }
    if (!activeChatItem || activeChatItem.type !== 'sale') return;
    const amount = Number(customAmount !== undefined ? customAmount : offerPrice);
    const minAllowed = Math.ceil(activeChatItem.price * 0.5);
    if (!amount || amount < minAllowed) {
      setOfferError(`${t.minOfferError || 'Offer must be at least 50%'} (€${minAllowed}).`);
      return;
    }
    setOfferError('');
    const discountPct = Math.round(((activeChatItem.price - amount) / activeChatItem.price) * 100);
    setChatMessages((prev) => ({
      ...prev,
      [activeChatItem.id]: [
        ...(prev[activeChatItem.id] || []),
        {
          id: `off-${Date.now()}`,
          fromMe: true,
          isOffer: true,
          text: `Offer: €${amount}${discountPct > 0 ? ` (-${discountPct}%)` : ''}`,
        },
      ],
    }));
    setOfferPrice(String(amount));
    showToast(t.offerSent || 'Offer sent to seller!');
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
      case 'building':
        return <Hammer className={className} />;
      case 'furniture':
        return <Armchair className={className} />;
      case 'electronics':
        return <Tv className={className} />;
      case 'garden':
        return <Trees className={className} />;
      case 'free':
        return <Gift className={className} />;
      default:
        return <Package className={className} />;
    }
  };

  const renderListingVisual = (item) => {
    const sub = (item.subcategory || '').toLowerCase();
    if (sub.includes('brick')) {
      return { Icon: BrickWall, bg: 'bg-amber-100/80', color: 'text-amber-800/70' };
    }
    if (sub.includes('door') || sub.includes('window')) {
      return { Icon: DoorOpen, bg: 'bg-sky-100/80', color: 'text-sky-800/70' };
    }
    if (item.category === 'building') {
      return { Icon: Hammer, bg: 'bg-emerald-100/70', color: 'text-[#1B4332]/60' };
    }
    if (item.category === 'furniture') {
      return { Icon: Armchair, bg: 'bg-orange-100/70', color: 'text-orange-800/60' };
    }
    if (item.category === 'electronics') {
      return { Icon: Tv, bg: 'bg-indigo-100/70', color: 'text-indigo-800/60' };
    }
    if (item.category === 'garden') {
      return { Icon: Trees, bg: 'bg-lime-100/70', color: 'text-lime-800/60' };
    }
    return { Icon: ShoppingBag, bg: 'bg-[#E9E4D8]', color: 'text-[#1B4332]/50' };
  };

  const renderContent = () => {
    switch (currentView) {
      case 'create': {
        const selectedCatObj = CATEGORIES.find((c) => c.id === formCategory) || CATEGORIES[0];
        const citiesForCountry = GEO_DATA[formCountry] || [];

        return (
          <div className="max-w-2xl mx-auto px-4 py-10">
            <div className="bg-white rounded-3xl border border-[#1B4332]/10 p-6 sm:p-8 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-extrabold text-[#1B4332]">{t.createTitle}</h1>
                <button
                  onClick={() => setCurrentView('marketplace')}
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
                    placeholder={t.listingTitleLabel}
                    className={inputClass}
                  />
                </div>

                {/* Photo upload */}
                <div className="p-4 rounded-2xl border border-dashed border-[#1B4332]/25 bg-[#F5F0E6]/40 space-y-2">
                  <label className="flex items-center gap-2 text-xs font-bold text-[#1B4332] cursor-pointer">
                    <ImageIcon className="w-4 h-4" />
                    <span>{t.photoLabel || 'Add Photo (optional, max 2 MB)'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                  {formImage && (
                    <div className="relative w-full h-40 rounded-xl overflow-hidden border border-[#1B4332]/15">
                      <img src={formImage} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setFormImage('')}
                        className="absolute top-2 right-2 px-2.5 py-1 rounded-lg bg-white/90 text-[#1B4332] text-[11px] font-bold shadow"
                      >
                        {t.removePhoto || 'Remove photo'}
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
                      <option key={c.id} value={c.id}>
                        {t[c.key] || c.id}
                      </option>
                    ))}
                  </select>

                  <select
                    value={formSubcategory}
                    onChange={(e) => setFormSubcategory(e.target.value)}
                    className={inputClass}
                  >
                    {selectedCatObj.subs.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub === 'Timber and wood' ? t.subTimber || sub : sub}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <textarea
                    rows={4}
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder={t.descriptionLabel}
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <select value={formType} onChange={(e) => setFormType(e.target.value)} className={inputClass}>
                    <option value="sale">{t.typeSale}</option>
                    <option value="free">{t.typeFree}</option>
                    <option value="exchange">{t.typeExchange}</option>
                    <option value="bid">{t.typeBid || 'Auction (BID)'}</option>
                  </select>

                  <select
                    value={formCondition}
                    onChange={(e) => setFormCondition(e.target.value)}
                    className={inputClass}
                  >
                    {CONDITIONS.map((cond) => (
                      <option key={cond} value={cond}>
                        {translateCondition(cond)}
                      </option>
                    ))}
                  </select>
                </div>

                {(formType === 'sale' || formType === 'bid') && (
                  <div>
                    <label className="block text-xs font-bold text-[#1B4332] mb-1">
                      {formType === 'bid' ? t.startingBidLabel || 'Starting Bid (EUR) *' : t.priceLabel}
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

                {formType === 'bid' && (
                  <div className="p-4 rounded-2xl bg-[#F5F0E6]/70 border border-[#1B4332]/15 space-y-2">
                    <label className="block text-xs font-bold text-[#1B4332]">
                      {t.durationLabel || 'Auction Duration (60 min – 7 days) *'}
                    </label>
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
                        onChange={(e) => {
                          const unit = e.target.value;
                          setFormBidDurationUnit(unit);
                          if (unit === 'minutes' && Number(formBidDurationValue) < 60) setFormBidDurationValue('60');
                          if (unit === 'days' && Number(formBidDurationValue) > 7) setFormBidDurationValue('7');
                        }}
                        className={inputClass}
                      >
                        <option value="minutes">Minutes (min 60)</option>
                        <option value="hours">Hours (max 168)</option>
                        <option value="days">Days (max 7)</option>
                      </select>
                    </div>
                  </div>
                )}

                <div>
                  <input
                    type="text"
                    value={formDimensions}
                    onChange={(e) => setFormDimensions(e.target.value)}
                    placeholder={t.dimensionsLabel}
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#1B4332] mb-1">{t.countryLabel}</label>
                    <select
                      value={formCountry}
                      onChange={(e) => {
                        const c = e.target.value;
                        setFormCountry(c);
                        if (c === '__OTHER__') {
                          setFormCity('__OTHER__');
                        } else {
                          setFormCity((GEO_DATA[c] && GEO_DATA[c][0]) || '__OTHER__');
                        }
                        setCustomCity('');
                      }}
                      className={inputClass}
                    >
                      {Object.keys(GEO_DATA).map((country) => (
                        <option key={country} value={country}>
                          {country}
                        </option>
                      ))}
                      <option value="__OTHER__">{t.otherCountry || 'Other (type manually)'}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#1B4332] mb-1">{t.cityLabel}</label>
                    <select value={formCity} onChange={(e) => setFormCity(e.target.value)} className={inputClass}>
                      {citiesForCountry.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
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
                    placeholder={t.customCountryPlaceholder || 'Type your country...'}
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

                <div>
                  <label className="block text-xs font-bold text-[#1B4332] mb-1">
                    {t.postalCodeLabel || 'Postal / ZIP Code (optional)'}
                  </label>
                  <input
                    type="text"
                    value={formPostalCode}
                    onChange={(e) => setFormPostalCode(e.target.value)}
                    placeholder="e.g. 0150, SW1A 1AA, 10001..."
                    className={inputClass}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white font-bold text-sm transition"
                >
                  {t.publishBtn}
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
                  {t.backToMarketplace || 'Back to Marketplace'}
                </button>
              </div>
              <p className="text-xs text-[#52796F]">Last updated: December 2026 • Template draft — review with a legal advisor before enabling real payments.</p>
              <p className="text-sm text-[#1B4332]/85 leading-relaxed">
                <strong>1. Intermediary Role:</strong> GOGOUSE operates strictly as an online intermediary marketplace connecting independent buyers, sellers, donors, and exchangers. GOGOUSE does not own, inspect, store, or guarantee the items listed by users.
              </p>
              <p className="text-sm text-[#1B4332]/85 leading-relaxed">
                <strong>2. Limitation of Liability & Scams:</strong> To the extent permitted by applicable law, GOGOUSE assumes no liability for fraud, misrepresentation, defects, or losses arising from user-to-user transactions—especially cash exchanges or bank transfers made outside the platform.
              </p>
              <p className="text-sm text-[#1B4332]/85 leading-relaxed">
                <strong>3. Platform Fee (3%) & Escrow:</strong> For online transactions processed through a licensed third-party escrow payment partner (such as Stripe Connect), GOGOUSE charges a 3% service fee to cover platform operating costs.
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
                  {t.backToMarketplace || 'Back to Marketplace'}
                </button>
              </div>
              <p className="text-xs text-[#52796F]">GDPR Notice (EU/EEA) • Last updated: December 2026</p>
              <p className="text-sm text-[#1B4332]/85 leading-relaxed">
                GOGOUSE uses Supabase for authentication and cloud listing storage, plus browser localStorage for UI preferences and local fallback.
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
                  {t.backToMarketplace || 'Back to Marketplace'}
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-[#F5F0E6]/70 border border-[#1B4332]/15 text-xs text-[#1B4332]/85 space-y-1.5">
                <p className="font-bold text-sm flex items-center gap-1.5">
                  <Info className="w-4 h-4" /> Legal Notice (Imprint)
                </p>
                <p><strong>Platform:</strong> GOGOUSE — gogouse.shop</p>
              </div>

              <form onSubmit={handleContactSubmit} className="space-y-4">
                <p className="text-sm font-bold text-[#1B4332] flex items-center gap-1.5">
                  <Mail className="w-4 h-4" /> Send us a message
                </p>
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Your name"
                  className={inputClass}
                />
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="Your email address *"
                  className={inputClass}
                />
                <textarea
                  rows={4}
                  required
                  value={contactMsg}
                  onChange={(e) => setContactMsg(e.target.value)}
                  placeholder="How can we help? *"
                  className={inputClass}
                />
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-sm font-bold transition"
                >
                  Send Message
                </button>
              </form>
            </div>
          </div>
        );

      default:
        return (
          <div>
            {/* Hero Section */}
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

            {/* Category Cards with Icons */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {CATEGORIES.map((c) => {
                  const isActive = activeCategory === c.id && activeType === 'all';
                  return (
                    <button
                      key={c.id}
                      onClick={() => {
                        setActiveCategory(c.id);
                        setActiveType('all');
                      }}
                      className={`flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border text-center transition shadow-sm ${
                        isActive
                          ? 'bg-[#1B4332] text-white border-[#1B4332]'
                          : 'bg-white text-[#1B4332] border-[#1B4332]/10 hover:border-[#2D6A4F]/40 hover:bg-[#F5F0E6]/60'
                      }`}
                    >
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                          isActive ? 'bg-white/15 text-white' : 'bg-[#F5F0E6] text-[#1B4332]'
                        }`}
                      >
                        {renderCategoryIcon(c.id, 'w-5 h-5')}
                      </div>
                      <span className="text-xs font-bold leading-tight">{t[c.key] || c.id}</span>
                    </button>
                  );
                })}
                <button
                  onClick={() => setActiveType('free')}
                  className={`flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border text-center transition shadow-sm ${
                    activeType === 'free'
                      ? 'bg-[#2D6A4F] text-white border-[#2D6A4F]'
                      : 'bg-white text-[#2D6A4F] border-[#2D6A4F]/25 hover:bg-[#F5F0E6]/60'
                  }`}
                >
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                      activeType === 'free' ? 'bg-white/15 text-white' : 'bg-emerald-50 text-[#2D6A4F]'
                    }`}
                  >
                    <Gift className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold leading-tight">{t.freeItems}</span>
                </button>
              </div>
              {(activeCategory !== 'all' || activeType !== 'all') && (
                <div className="mt-3 flex justify-end">
                  <button
                    onClick={() => {
                      setActiveCategory('all');
                      setActiveType('all');
                    }}
                    className="text-xs font-bold text-[#52796F] hover:text-[#1B4332] underline"
                  >
                    {t.allCategories} ({listings.length})
                  </button>
                </div>
              )}
            </section>

            {/* Listings Grid */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-16">
              {filteredListings.length === 0 ? (
                <div className="bg-white rounded-3xl border border-[#1B4332]/10 p-12 text-center space-y-4">
                  <p className="text-lg font-bold text-[#1B4332]">
                    {t.noListingsYet} {currentSectionLabel}
                  </p>
                  <button
                    onClick={() => setCurrentView('create')}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-sm font-bold"
                  >
                    <Plus className="w-4 h-4" /> {t.postFirstListing}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredListings.map((item) => {
                    const isLiked = likedIds.includes(item.id);
                    const isSaved = savedIds.includes(item.id);
                    const { Icon: VisualIcon, bg, color } = renderListingVisual(item);
                    return (
                      <div
                        key={item.id}
                        className="bg-white rounded-3xl border border-[#1B4332]/10 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
                      >
                        <div
                          onClick={() => setDetailItem(item)}
                          className={`relative h-44 ${bg} flex flex-col items-center justify-center p-4 cursor-pointer overflow-hidden`}
                        >
                          {item.image ? (
                            <img src={item.image} alt={item.title} className="absolute inset-0 w-full h-full object-cover" />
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
                              title={t.reportListing || 'Report listing'}
                            >
                              <Flag className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => toggleSave(item.id)}
                              className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-[#1B4332] hover:bg-white shadow-sm"
                              title="Save"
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

                          {item.type === 'bid' ? (
                            <button
                              onClick={() => openBidForItem(item)}
                              className="w-full py-2 rounded-xl bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-bold transition flex items-center justify-center gap-1.5"
                            >
                              <Gavel className="w-3.5 h-3.5" /> {t.placeBid || 'Place Bid'} ({item.bidCount || 0})
                            </button>
                          ) : (
                            <button
                              onClick={() => openChatForItem(item)}
                              className="w-full py-2 rounded-xl bg-[#F5F0E6] hover:bg-[#1B4332] text-[#1B4332] hover:text-white text-xs font-bold transition flex items-center justify-center gap-1.5"
                            >
                              <MessageCircle className="w-3.5 h-3.5" /> {t.messageSeller || 'Message / Offer'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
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
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setCurrentView('create')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-bold transition"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">{t.postListing}</span>
            </button>

            {user ? (
              <button
                onClick={handleSignOut}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#1B4332]/20 text-xs font-bold hover:bg-[#F5F0E6]"
                title="Sign out"
              >
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">{user.name}</span>
                <LogOut className="w-3.5 h-3.5 ml-1" />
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

      {/* Main Content */}
      <main className="flex-1">{renderContent()}</main>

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
              <img src={detailItem.image} alt={detailItem.title} className="w-full h-56 object-cover" />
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
              <p className="text-sm leading-relaxed text-[#1B4332]/90">{detailItem.description || 'No description provided.'}</p>
              <p className="text-[#52796F]">Seller: <strong>{detailItem.seller}</strong></p>
              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{t.safetyNotice}</span>
              </div>
              <div className="flex gap-2 pt-1">
                {detailItem.type === 'bid' ? (
                  <button
                    onClick={() => {
                      const it = detailItem;
                      setDetailItem(null);
                      openBidForItem(it);
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-[#2D6A4F] hover:bg-[#1B4332] text-white font-bold flex items-center justify-center gap-1.5"
                  >
                    <Gavel className="w-4 h-4" /> {t.placeBid || 'Place Bid'}
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      const it = detailItem;
                      setDetailItem(null);
                      openChatForItem(it);
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white font-bold flex items-center justify-center gap-1.5"
                  >
                    <MessageCircle className="w-4 h-4" /> {t.messageSeller || 'Message / Offer'}
                  </button>
                )}
                <button
                  onClick={() => {
                    const it = detailItem;
                    setDetailItem(null);
                    setReportItem(it);
                  }}
                  className="px-4 py-2.5 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 font-bold flex items-center gap-1"
                >
                  <Flag className="w-3.5 h-3.5" /> Report
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Report Listing Modal (EU DSA) */}
      {reportItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#1B4332] flex items-center gap-2">
                <Flag className="w-4 h-4 text-red-600" /> {t.reportListing || 'Report Listing'}
              </h2>
              <button onClick={() => setReportItem(null)}>
                <X className="w-5 h-5 text-[#52796F]" />
              </button>
            </div>
            <p className="text-xs text-[#52796F]">
              Reporting: <strong>{reportItem.title}</strong>
            </p>
            <form onSubmit={handleReportSubmit} className="space-y-3">
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className={inputClass}
              >
                {REPORT_REASONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
              <textarea
                rows={3}
                value={reportNote}
                onChange={(e) => setReportNote(e.target.value)}
                placeholder="Additional details (optional)..."
                className={inputClass}
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setReportItem(null)}
                  className="flex-1 py-2.5 rounded-xl border border-[#1B4332]/20 text-xs font-bold text-[#1B4332]"
                >
                  {t.cancelBtn}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
                >
                  Submit Report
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
            <input
              type="text"
              value={authName}
              onChange={(e) => setAuthName(e.target.value)}
              placeholder={t.namePlaceholder}
              className={inputClass}
            />
            <input
              type="email"
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              placeholder={t.emailPlaceholder}
              className={inputClass}
            />
            <button
              disabled={authLoading}
              onClick={handleEmailLogin}
              className="w-full py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] disabled:opacity-60 text-white text-sm font-bold"
            >
              {authLoading ? 'Sending...' : t.continueWithEmail}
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

      {/* Buyer-Seller Chat & Make an Offer Modal */}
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
              {(chatMessages[activeChatItem.id] || []).map((m) => (
                <div
                  key={m.id}
                  className={`p-2.5 rounded-2xl text-xs leading-relaxed ${
                    m.fromMe
                      ? 'bg-[#1B4332] text-white ml-8'
                      : 'bg-white text-[#1B4332] border border-[#1B4332]/10 mr-8'
                  } ${m.isOffer ? 'font-extrabold border border-amber-300/60' : ''}`}
                >
                  {m.text}
                </div>
              ))}
            </div>

            {activeChatItem.type === 'sale' && (
              <div className="px-4 py-3 border-t border-[#1B4332]/10 bg-[#F5F0E6]/60 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#1B4332]">{t.makeOffer || 'Make an Offer'}</span>
                  <div className="flex gap-1.5">
                    {[10, 20, 30].map((pct) => {
                      const discounted = Math.max(
                        Math.ceil(activeChatItem.price * 0.5),
                        Math.round(activeChatItem.price * (1 - pct / 100))
                      );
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
                    onChange={(e) => {
                      setOfferPrice(e.target.value);
                      setOfferError('');
                    }}
                    placeholder={`Min €${Math.ceil(activeChatItem.price * 0.5)}`}
                    className="flex-1 px-3 py-1.5 rounded-xl bg-white text-[#1B4332] border border-[#1B4332]/20 text-xs focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleSendOffer()}
                    className="px-3 py-1.5 rounded-xl bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-bold"
                  >
                    {t.sendOffer || 'Send Offer'}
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
                placeholder={t.writeMessage || 'Write a message to the seller...'}
                className="flex-1 px-3 py-2 rounded-xl bg-white text-[#1B4332] border border-[#1B4332]/20 text-xs focus:outline-none"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-bold flex items-center gap-1"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Auction Duration Confirmation Modal */}
      {pendingAuctionConfirm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2 text-[#1B4332]">
              <Gavel className="w-5 h-5" />
              <h3 className="text-lg font-extrabold">{t.confirmAuctionTitle || 'Confirm Auction Settings'}</h3>
            </div>
            <p className="text-xs text-[#1B4332]/85 leading-relaxed">
              Are you sure you want to list <strong>{pendingAuctionConfirm.title}</strong> as an auction starting at{' '}
              <strong>€{pendingAuctionConfirm.price}</strong> for a duration of{' '}
              <strong>{pendingAuctionConfirm.durationLabel}</strong>?
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPendingAuctionConfirm(null)}
                className="flex-1 py-2.5 rounded-xl border border-[#1B4332]/20 text-xs font-bold text-[#1B4332] hover:bg-[#F5F0E6]"
              >
                {t.cancelBtn}
              </button>
              <button
                onClick={() => finalizePublish(pendingAuctionConfirm)}
                className="flex-1 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-bold"
              >
                {t.confirmAuctionBtn || 'Yes, Publish Auction'}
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
                <span className="font-bold text-[#52796F]">{t.currentBidLabel || 'Current Bid'}</span>
                <div className="text-right">
                  <span className="text-lg font-extrabold text-[#1B4332]">
                    €{activeBidItem.currentBid || activeBidItem.price}
                  </span>
                  {activeBidItem.highestBidder && (
                    <p className="text-[10px] text-[#52796F]">Top bidder: {activeBidItem.highestBidder}</p>
                  )}
                </div>
              </div>
              <div>
                <input
                  type="number"
                  min={(activeBidItem.currentBid || activeBidItem.price) + 1}
                  value={bidAmount}
                  onChange={(e) => {
                    setBidAmount(e.target.value);
                    setBidError('');
                  }}
                  className={inputClass}
                />
                {bidError && <p className="text-[11px] font-bold text-red-600 mt-1">{bidError}</p>}
              </div>
              <p className="text-[11px] text-[#52796F] leading-relaxed">
                By placing a bid, you agree that it is a binding offer to buy if you win the auction.
              </p>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-sm font-bold flex items-center justify-center gap-1.5"
              >
                <Gavel className="w-4 h-4" /> {t.placeBid || 'Place Bid'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* AI Support Floating Widget */}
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
                <div
                  key={m.id}
                  className={`p-2.5 rounded-2xl text-xs leading-relaxed ${
                    m.fromBot ? 'bg-white text-[#1B4332] border border-[#1B4332]/10' : 'bg-[#1B4332] text-white ml-6'
                  }`}
                >
                  {m.text}
                </div>
              ))}
            </div>
            <form onSubmit={handleSupportSend} className="p-2 border-t border-[#1B4332]/10 flex gap-2 bg-white">
              <input
                type="text"
                value={supportInput}
                onChange={(e) => setSupportInput(e.target.value)}
                placeholder={t.askPlaceholder}
                className="flex-1 px-3 py-2 rounded-xl bg-white text-[#1B4332] border border-[#1B4332]/20 text-xs focus:outline-none"
              />
              <button type="submit" className="p-2 rounded-xl bg-[#1B4332] text-white">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        ) : (
          <button
            onClick={() => setSupportOpen(true)}
            className="flex items-center gap-2 px-4 py-3 rounded-full bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-bold shadow-xl"
          >
            <MessageCircle className="w-4 h-4" /> {t.aiSupport}
          </button>
        )}
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-20 right-4 z-50 bg-[#1B4332] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" /> {toast}
        </div>
      )}

      {/* Cookie Consent Banner (GDPR) */}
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
            <button
              onClick={() => handleCookieChoice('accepted')}
              className="flex-1 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-bold"
            >
              {t.acceptAll}
            </button>
            <button
              onClick={() => handleCookieChoice('essential')}
              className="flex-1 py-2 rounded-xl border border-[#1B4332]/20 hover:bg-[#F5F0E6] text-[#1B4332] text-xs font-bold"
            >
              {t.essentialOnly}
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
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
