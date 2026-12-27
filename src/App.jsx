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

// --- 3. TRANSLATIONS ---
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
    descriptionLabel: 'Describe the item, material, or condition...',
    photoLabel: 'Add Photo (max 10 MB, auto-compressed)',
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
  },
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
    descriptionLabel: 'Descrie produsul, materialul sau starea acestuia...',
    photoLabel: 'Adaugă poză (max 10 MB, se comprimă automat)',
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

  const t = { ...UI_STRINGS.en, ...(UI_STRINGS[language] || {}) };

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
    showToast(choice === 'accepted' ? 'Cookies accepted.' : 'Essential cookies only.');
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
      showToast('Photo added & optimized!');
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
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    if (item.user_id && user?.id && item.user_id === user.id) {
      await supabase.from('listings').delete().eq('id', item.id);
    }
    setListings((prev) => prev.filter((l) => l.id !== item.id));
    setSavedIds((prev) => prev.filter((id) => id !== item.id));
    setLikedIds((prev) => prev.filter((id) => id !== item.id));
    setDetailItem(null);
    showToast('Listing deleted.');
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
    setCurrentView('marketplace');
    showToast('Signed out.');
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
    showToast('Your account data has been removed and signed out.');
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
        showToast('Listing updated!');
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
    showToast('Message sent!');
  };

  const handleSupportSend = (e) => {
    e.preventDefault();
    if (!supportInput.trim()) return;
    const userMsg = supportInput.trim();
    setSupportMessages((prev) => [...prev, { id: `u-${Date.now()}`, fromBot: false, text: userMsg }]);
    setSupportInput('');
    setTimeout(() => {
      let reply = 'Thanks for reaching out! Click your name in the top right to manage your listings, saved items, and orders.';
      const lower = userMsg.toLowerCase();
      if (lower.includes('fee') || lower.includes('3%') || lower.includes('escrow')) {
        reply = 'GOGOUSE charges a 3% service fee only on protected online escrow transactions (once payment integration is active).';
      } else if (lower.includes('free') || lower.includes('gratis')) {
        reply = 'Yes! You can list items for free by choosing "Free / Donation" in the Create Listing form.';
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

    const { error } = await supabase.from('messages').insert({
      listing_id: String(activeChatItem.id),
      sender_id: user.id,
      sender_name: user.name || 'Member',
      receiver_id: activeChatItem.user_id || null,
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
      setOfferError(`${t.minOfferError || 'Offer must be at least 50%'} (€${minAllowed}).`);
      return;
    }
    setOfferError('');
    const discountPct = Math.round(((activeChatItem.price - amount) / activeChatItem.price) * 100);
    const offerText = `Offer: €${amount}${discountPct > 0 ? ` (-${discountPct}%)` : ''}`;

    const { error } = await supabase.from('messages').insert({
      listing_id: String(activeChatItem.id),
      sender_id: user.id,
      sender_name: user.name || 'Member',
      receiver_id: activeChatItem.user_id || null,
      content: offerText,
      is_offer: true,
    });

    if (error) {
      showToast(`Offer error: ${error.message}`);
      return;
    }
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
                <Maximize2 className="w-3 h-3" /> Zoom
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
                title="Messages"
              >
                <MessageCircle className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : item.type === 'bid' ? (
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
                  <h1 className="text-2xl font-extrabold text-[#1B4332]">{user?.name || 'My Account'}</h1>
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
                { id: 'sells', label: `My Listings / Sells (${myListings.length})` },
                { id: 'saved', label: `Saved Items (${savedListings.length})` },
                { id: 'orders', label: `Orders & Offers (${myOrders.length})` },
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
                  <p className="text-sm font-bold text-[#1B4332]">You haven’t posted any listings yet.</p>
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
                  <p className="text-sm font-bold text-[#1B4332]">No saved items yet. Tap the bookmark icon on any listing.</p>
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
                  <p className="text-sm font-bold text-[#1B4332]">No orders or sent offers yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {myOrders.map(({ listing, messages }) => (
                    <div key={listing.id} className="bg-white rounded-2xl border border-[#1B4332]/10 p-4 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-bold text-sm text-[#1B4332]">{listing.title}</p>
                        <p className="text-xs text-[#52796F]">
                          Latest: {messages[messages.length - 1]?.text}
                        </p>
                      </div>
                      <button
                        onClick={() => openChatForItem(listing)}
                        className="px-4 py-2 rounded-xl bg-[#F5F0E6] hover:bg-[#1B4332] text-[#1B4332] hover:text-white text-xs font-bold"
                      >
                        Open Chat
                      </button>
                    </div>
                  ))}
                </div>
              )
            )}

            <div className="bg-white rounded-3xl border border-[#1B4332]/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-[#1B4332]">Account Actions</p>
                <p className="text-xs text-[#52796F]">Log out of this device or permanently remove your account data.</p>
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
                    placeholder={t.listingTitleLabel}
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
                        alt="Preview"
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
                      <option key={sub} value={sub}>{sub === 'Timber and wood' ? t.subTimber || sub : sub}</option>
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
                        <option value="minutes">Minutes (min 60)</option>
                        <option value="hours">Hours (max 168)</option>
                        <option value="days">Days (max 7)</option>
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
                  placeholder="Postal / ZIP Code (optional)"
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
                  <Mail className="w-4 h-4" /> Send us a message
                </p>
                <input type="text" value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Your name" className={inputClass} />
                <input type="email" required value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="Your email address *" className={inputClass} />
                <textarea rows={4} required value={contactMsg} onChange={(e) => setContactMsg(e.target.value)} placeholder="How can we help? *" className={inputClass} />
                <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-sm font-bold transition">
                  Send Message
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
            title="Close"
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
              This will delete your listings from Supabase and clear your local account data, then sign you out. Continue?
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
                  <Maximize2 className="w-3 h-3" /> Tap to zoom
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
              <p className="text-sm leading-relaxed text-[#1B4332]/90">{detailItem.description || 'No description provided.'}</p>
              <p className="text-[#52796F]">Seller: <strong>{detailItem.seller}</strong></p>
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
            <p className="text-xs text-[#52796F]">Reporting: <strong>{reportItem.title}</strong></p>
            <form onSubmit={handleReportSubmit} className="space-y-3">
              <select value={reportReason} onChange={(e) => setReportReason(e.target.value)} className={inputClass}>
                {REPORT_REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
              <textarea rows={3} value={reportNote} onChange={(e) => setReportNote(e.target.value)} placeholder="Additional details (optional)..." className={inputClass} />
              <div className="flex gap-2">
                <button type="button" onClick={() => setReportItem(null)} className="flex-1 py-2.5 rounded-xl border border-[#1B4332]/20 text-xs font-bold text-[#1B4332]">
                  {t.cancelBtn}
                </button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold">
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
            <input type="text" value={authName} onChange={(e) => setAuthName(e.target.value)} placeholder={t.namePlaceholder} className={inputClass} />
            <input type="email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} placeholder={t.emailPlaceholder} className={inputClass} />
            <button disabled={authLoading} onClick={handleEmailLogin} className="w-full py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] disabled:opacity-60 text-white text-sm font-bold">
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
                  No messages yet. Say hi or send an offer below!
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
              List <strong>{pendingAuctionConfirm.title}</strong> as an auction starting at <strong>€{pendingAuctionConfirm.price}</strong> for <strong>{pendingAuctionConfirm.durationLabel}</strong>?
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
}import React, { useState, useMemo, useEffect } from 'react';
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

// --- 3. TRANSLATIONS ---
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
    descriptionLabel: 'Describe the item, material, or condition...',
    photoLabel: 'Add Photo (max 10 MB, auto-compressed)',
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
  },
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
    descriptionLabel: 'Descrie produsul, materialul sau starea acestuia...',
    photoLabel: 'Adaugă poză (max 10 MB, se comprimă automat)',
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

  const t = { ...UI_STRINGS.en, ...(UI_STRINGS[language] || {}) };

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
    showToast(choice === 'accepted' ? 'Cookies accepted.' : 'Essential cookies only.');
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
      showToast('Photo added & optimized!');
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
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    if (item.user_id && user?.id && item.user_id === user.id) {
      await supabase.from('listings').delete().eq('id', item.id);
    }
    setListings((prev) => prev.filter((l) => l.id !== item.id));
    setSavedIds((prev) => prev.filter((id) => id !== item.id));
    setLikedIds((prev) => prev.filter((id) => id !== item.id));
    setDetailItem(null);
    showToast('Listing deleted.');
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
    setCurrentView('marketplace');
    showToast('Signed out.');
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
    showToast('Your account data has been removed and signed out.');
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
        showToast('Listing updated!');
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
    showToast('Message sent!');
  };

  const handleSupportSend = (e) => {
    e.preventDefault();
    if (!supportInput.trim()) return;
    const userMsg = supportInput.trim();
    setSupportMessages((prev) => [...prev, { id: `u-${Date.now()}`, fromBot: false, text: userMsg }]);
    setSupportInput('');
    setTimeout(() => {
      let reply = 'Thanks for reaching out! Click your name in the top right to manage your listings, saved items, and orders.';
      const lower = userMsg.toLowerCase();
      if (lower.includes('fee') || lower.includes('3%') || lower.includes('escrow')) {
        reply = 'GOGOUSE charges a 3% service fee only on protected online escrow transactions (once payment integration is active).';
      } else if (lower.includes('free') || lower.includes('gratis')) {
        reply = 'Yes! You can list items for free by choosing "Free / Donation" in the Create Listing form.';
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

    const { error } = await supabase.from('messages').insert({
      listing_id: String(activeChatItem.id),
      sender_id: user.id,
      sender_name: user.name || 'Member',
      receiver_id: activeChatItem.user_id || null,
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
      setOfferError(`${t.minOfferError || 'Offer must be at least 50%'} (€${minAllowed}).`);
      return;
    }
    setOfferError('');
    const discountPct = Math.round(((activeChatItem.price - amount) / activeChatItem.price) * 100);
    const offerText = `Offer: €${amount}${discountPct > 0 ? ` (-${discountPct}%)` : ''}`;

    const { error } = await supabase.from('messages').insert({
      listing_id: String(activeChatItem.id),
      sender_id: user.id,
      sender_name: user.name || 'Member',
      receiver_id: activeChatItem.user_id || null,
      content: offerText,
      is_offer: true,
    });

    if (error) {
      showToast(`Offer error: ${error.message}`);
      return;
    }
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
                <Maximize2 className="w-3 h-3" /> Zoom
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
                title="Messages"
              >
                <MessageCircle className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : item.type === 'bid' ? (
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
                  <h1 className="text-2xl font-extrabold text-[#1B4332]">{user?.name || 'My Account'}</h1>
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
                { id: 'sells', label: `My Listings / Sells (${myListings.length})` },
                { id: 'saved', label: `Saved Items (${savedListings.length})` },
                { id: 'orders', label: `Orders & Offers (${myOrders.length})` },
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
                  <p className="text-sm font-bold text-[#1B4332]">You haven’t posted any listings yet.</p>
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
                  <p className="text-sm font-bold text-[#1B4332]">No saved items yet. Tap the bookmark icon on any listing.</p>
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
                  <p className="text-sm font-bold text-[#1B4332]">No orders or sent offers yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {myOrders.map(({ listing, messages }) => (
                    <div key={listing.id} className="bg-white rounded-2xl border border-[#1B4332]/10 p-4 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-bold text-sm text-[#1B4332]">{listing.title}</p>
                        <p className="text-xs text-[#52796F]">
                          Latest: {messages[messages.length - 1]?.text}
                        </p>
                      </div>
                      <button
                        onClick={() => openChatForItem(listing)}
                        className="px-4 py-2 rounded-xl bg-[#F5F0E6] hover:bg-[#1B4332] text-[#1B4332] hover:text-white text-xs font-bold"
                      >
                        Open Chat
                      </button>
                    </div>
                  ))}
                </div>
              )
            )}

            <div className="bg-white rounded-3xl border border-[#1B4332]/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-[#1B4332]">Account Actions</p>
                <p className="text-xs text-[#52796F]">Log out of this device or permanently remove your account data.</p>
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
                    placeholder={t.listingTitleLabel}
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
                        alt="Preview"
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
                      <option key={sub} value={sub}>{sub === 'Timber and wood' ? t.subTimber || sub : sub}</option>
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
                        <option value="minutes">Minutes (min 60)</option>
                        <option value="hours">Hours (max 168)</option>
                        <option value="days">Days (max 7)</option>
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
                  placeholder="Postal / ZIP Code (optional)"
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
                  <Mail className="w-4 h-4" /> Send us a message
                </p>
                <input type="text" value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Your name" className={inputClass} />
                <input type="email" required value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="Your email address *" className={inputClass} />
                <textarea rows={4} required value={contactMsg} onChange={(e) => setContactMsg(e.target.value)} placeholder="How can we help? *" className={inputClass} />
                <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-sm font-bold transition">
                  Send Message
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
            title="Close"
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
              This will delete your listings from Supabase and clear your local account data, then sign you out. Continue?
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
                  <Maximize2 className="w-3 h-3" /> Tap to zoom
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
              <p className="text-sm leading-relaxed text-[#1B4332]/90">{detailItem.description || 'No description provided.'}</p>
              <p className="text-[#52796F]">Seller: <strong>{detailItem.seller}</strong></p>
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
            <p className="text-xs text-[#52796F]">Reporting: <strong>{reportItem.title}</strong></p>
            <form onSubmit={handleReportSubmit} className="space-y-3">
              <select value={reportReason} onChange={(e) => setReportReason(e.target.value)} className={inputClass}>
                {REPORT_REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
              <textarea rows={3} value={reportNote} onChange={(e) => setReportNote(e.target.value)} placeholder="Additional details (optional)..." className={inputClass} />
              <div className="flex gap-2">
                <button type="button" onClick={() => setReportItem(null)} className="flex-1 py-2.5 rounded-xl border border-[#1B4332]/20 text-xs font-bold text-[#1B4332]">
                  {t.cancelBtn}
                </button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold">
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
            <input type="text" value={authName} onChange={(e) => setAuthName(e.target.value)} placeholder={t.namePlaceholder} className={inputClass} />
            <input type="email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} placeholder={t.emailPlaceholder} className={inputClass} />
            <button disabled={authLoading} onClick={handleEmailLogin} className="w-full py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] disabled:opacity-60 text-white text-sm font-bold">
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
                  No messages yet. Say hi or send an offer below!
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
              List <strong>{pendingAuctionConfirm.title}</strong> as an auction starting at <strong>€{pendingAuctionConfirm.price}</strong> for <strong>{pendingAuctionConfirm.durationLabel}</strong>?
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
