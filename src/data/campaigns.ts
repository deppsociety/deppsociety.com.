import {
  PaymentMethodConfig,
  SeasonalCampaign,
  SiteConfigData,
  SpecialEventCategory,
} from '../types';
import { PART2_ASSETS } from './initialStoreData';

export const SEASONAL_CAMPAIGNS: SeasonalCampaign[] = [
  {
    id: 'christmas-2026',
    title: 'CHRISTMAS MEET & GREET EXPERIENCE 2026',
    seasonLabel: 'Winter Holiday Campaign · Dec 1 – Dec 31',
    headline: 'Make This Christmas an Experience to Remember.',
    greetingTitle: 'Warmest Christmas Wishes from Depp Society',
    message:
      "May your December glow with classic warmth, timeless cinema, and cherished company. Explore Christmas hospitality requests starting at $346/hr alongside festive Three Hearts Rum crates, Johnny Depp's Fan Club gifts, and seasonal collector memorabilia.",
    bannerImage: PART2_ASSETS.christmasVip,
    startDate: '12-01',
    endDate: '12-31',
    accentTone: 'burgundy',
    featuredProductIds: [
      'three-hearts-rum-share-three-pack',
      'memo-ebenezer-poster',
      'fc-patron-crest-tee',
      'hv-nosferatu-pullover-hoodie',
    ],
    showMeetGreetCalculator: true,
    active: true,
  },
  {
    id: 'new-year-gala',
    title: 'NEW YEAR PRIVATE SALON EXPERIENCE',
    seasonLabel: 'New Year Campaign · Jan 1 – Jan 20',
    headline: 'Ring In the New Year in Classic Hollywood Elegance.',
    greetingTitle: 'Happy New Year to All Genuine Supporters',
    message:
      "As the curtain rises on a fresh year, we raise a glass to art, brotherhood, and enduring craftsmanship. Discover January Johnny Depp's Fan Club editions, exhibition previews, and private Meet & Greet itinerary scheduling.",
    bannerImage: PART2_ASSETS.heroTheater,
    startDate: '01-01',
    endDate: '01-20',
    accentTone: 'gold',
    featuredProductIds: [
      'depp-cut-crystal-decanter-set',
      'three-hearts-rum-six-bottle-case',
      'fc-walnut-membership-frame',
    ],
    showMeetGreetCalculator: true,
    active: true,
  },
  {
    id: 'valentines-evening',
    title: 'VALENTINE’S EVENING EXPERIENCE',
    seasonLabel: 'Valentine’s Campaign · Feb 1 – Feb 18',
    headline: 'An Intimate Candlelit Evening for Discerning Patrons.',
    greetingTitle: 'With Warmest Regards This Valentine’s Season',
    message:
      'Celebrate devotion, rose-toned artistry, and enduring tokens of affection. Explore hallmarked 925 sterling silver & turquoise jewellery, gilt-edge correspondence cards, and A Rose Is a Rose Is a Rose gallery editions.',
    bannerImage: PART2_ASSETS.seasonalLuxury,
    startDate: '02-01',
    endDate: '02-18',
    accentTone: 'crimson',
    featuredProductIds: [
      'jewellery-turquoise-feather-pendant',
      'depp-atelier-stationery-folio',
      'jewellery-scrollwork-cuff',
    ],
    showMeetGreetCalculator: true,
    active: true,
  },
  {
    id: 'spring-easter',
    title: 'SPRING & EASTER COLLECTOR SALON',
    seasonLabel: 'Spring & Easter Campaign · Mar 15 – Apr 30',
    headline: 'Fine Art, Floral Canvas & Spring Renewal.',
    greetingTitle: 'Happy Easter & Season of Renewal',
    message:
      "Springtime welcomes renewed colour across the canvas—from Yesterday's Flowers Study II and Cerulean Roses to The Bunnyman Genesis silkscreens.",
    bannerImage: PART2_ASSETS.artGalleryRoseHall,
    startDate: '03-15',
    endDate: '04-30',
    accentTone: 'gold',
    featuredProductIds: [
      'art-study-ii-yesterdays-flowers',
      'art-bunnyman-cosmos-edition',
      'bunnyman-silver-pendant-necklace',
    ],
    showMeetGreetCalculator: false,
    active: true,
  },
  {
    id: 'summer-showcase',
    title: 'SUMMER SOUNDSTAGE & CONCERT EXPERIENCE',
    seasonLabel: 'Summer Campaign · Jun 1 – Aug 31',
    headline: 'Tour Stages, Sterling Silver & Coastal Gatherings.',
    greetingTitle: 'Wishing You an Unforgettable Summer',
    message:
      'From open-air rock stages to sunlit maritime evenings, explore Hollywood Vampires lightweight tour tees, collector guitar picks, VIP lanyard sets, and summer hospitality booking windows.',
    bannerImage: PART2_ASSETS.hvStoreBanner,
    startDate: '06-01',
    endDate: '08-31',
    accentTone: 'gold',
    featuredProductIds: [
      'hv-caricatures-skeleton-tee',
      'hv-heroes-pick-box-necklace',
      'jewellery-braided-leather-stack',
    ],
    showMeetGreetCalculator: true,
    active: true,
  },
  {
    id: 'halloween-masquerade',
    title: 'HALLOWEEN & HOLLYWOOD VAMPIRES NOIR',
    seasonLabel: 'Halloween Season · Oct 1 – Oct 31',
    headline: 'Gothic Sound, Obsidian Velvet & Candlelit Midnight.',
    greetingTitle: 'Enter the Midnight Masquerade',
    message:
      'October belongs to dark romance, rock-and-roll folklore, and sculpted sterling silver skulls. Explore official Hollywood Vampires Nosferatu hoodies, Bite Logo tees, and Ebenezer Gothic prints.',
    bannerImage: PART2_ASSETS.hvNosferatuHoodie,
    startDate: '10-01',
    endDate: '10-31',
    accentTone: 'noir',
    featuredProductIds: [
      'hv-nosferatu-pullover-hoodie',
      'jewellery-great-frog-skull-ring',
      'hv-womens-bite-logo-tee',
    ],
    showMeetGreetCalculator: false,
    active: true,
  },
  {
    id: 'thanksgiving-gathering',
    title: 'THANKSGIVING, BLACK FRIDAY & CYBER PATRONAGE',
    seasonLabel: 'November Campaign · Nov 1 – Nov 30',
    headline: 'Gratitude, Philanthropy & Curated Collector Editions.',
    greetingTitle: 'With Deep Gratitude This Thanksgiving Season',
    message:
      "As November draws supporters together around charity and community, browse transparent collector editions, Three Hearts Rum cellar bottles, and Johnny Depp's Fan Club keepsakes.",
    bannerImage: PART2_ASSETS.seasonalLuxury,
    startDate: '11-01',
    endDate: '11-30',
    accentTone: 'burgundy',
    featuredProductIds: [
      'three-hearts-rum-first-edition-single',
      'fc-gold-rim-ceramic-mug',
      'bunnyman-silver-pendant-necklace',
    ],
    showMeetGreetCalculator: false,
    active: true,
  },
];

export function getMergedSeasonalCampaigns(siteConfig?: Partial<SiteConfigData>): SeasonalCampaign[] {
  const pausedIds = siteConfig?.pausedCampaignIds || [];
  const overrides = siteConfig?.seasonalCampaignOverrides || {};

  return SEASONAL_CAMPAIGNS.map((base) => {
    const ov = overrides[base.id] || {};
    const isPaused = pausedIds.includes(base.id) || ov.active === false;
    return {
      ...base,
      title: ov.title || base.title,
      headline: ov.headline || base.headline,
      greetingTitle: ov.greetingTitle || base.greetingTitle,
      message: ov.message || base.message,
      bannerImage: ov.bannerImage || base.bannerImage,
      startDate: ov.startDate || base.startDate,
      endDate: ov.endDate || base.endDate,
      featuredProductIds:
        Array.isArray(ov.featuredProductIds) && ov.featuredProductIds.length > 0
          ? ov.featuredProductIds
          : base.featuredProductIds,
      active: !isPaused,
    };
  });
}

function isWithinMmDdWindow(mmdd: string, startDate: string, endDate: string): boolean {
  if (startDate <= endDate) {
    return mmdd >= startDate && mmdd <= endDate;
  }
  return mmdd >= startDate || mmdd <= endDate;
}

export function resolveCurrentCampaign(
  overrideId?: string,
  pausedIds: string[] = [],
  siteConfig?: Partial<SiteConfigData>
): SeasonalCampaign {
  const merged = getMergedSeasonalCampaigns({
    ...siteConfig,
    pausedCampaignIds: pausedIds,
  });
  const activePool = merged.filter((c) => c.active !== false);

  if (overrideId) {
    const matched = activePool.find((c) => c.id === overrideId);
    if (matched) return matched;
  }

  const now = new Date();
  const mmdd = `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const calendarMatch = activePool.find((c) => isWithinMmDdWindow(mmdd, c.startDate, c.endDate));
  return calendarMatch || activePool[0] || merged[0];
}

export const SPECIAL_EVENT_CATEGORIES: SpecialEventCategory[] = [
  {
    id: 'private-dinner-party',
    title: 'Private Dinner Party',
    price: 26000,
    pricingTier: 'Supplied Rate',
    description:
      'Intimate seated evening hospitality with curated guest list, security advance, and formal venue vetting.',
    includedScope:
      'Supplied baseline appearance fee; excludes travel, suite accommodation, and local ground security.',
  },
  {
    id: 'private-show',
    title: 'Private Show',
    price: 50000,
    pricingTier: 'Supplied Rate',
    description:
      'Bespoke private stage or acoustic performance engagement for milestone celebrations or closed-door patronage.',
    includedScope:
      'Supplied baseline appearance fee; technical rider, travel, and accommodation arranged separately.',
  },
  {
    id: 'wedding-appearance',
    title: 'Wedding Appearance',
    price: 34000,
    pricingTier: 'Supplied Rate',
    description:
      'Milestone wedding reception guest appearance or toast coordination subject to private calendar availability.',
    includedScope: 'Supplied baseline appearance fee; requires written venue security clearance.',
  },
  {
    id: 'corporate-special-appearance',
    title: 'Corporate Special Appearance',
    price: 45000,
    pricingTier: 'Proposed Starting Rate',
    description:
      'Executive keynote conversation, film retrospective Q&A, or luxury brand private summit appearance.',
    includedScope: 'Proposed starting price pending management approval and formal contract.',
  },
  {
    id: 'private-reception',
    title: 'Private Reception',
    price: 18000,
    pricingTier: 'Proposed Starting Rate',
    description:
      'Cocktail-hour gallery, premiere, or collector salon reception with controlled press-free perimeter.',
    includedScope: 'Proposed starting price pending management approval.',
  },
  {
    id: 'charity-gala-appearance',
    title: 'Charity Gala Appearance',
    price: 30000,
    pricingTier: 'Proposed Starting Rate',
    description:
      'Philanthropic benefit gala appearance supporting verified 501(c)(3) or equivalent registered foundations.',
    includedScope: 'Proposed starting price pending management approval and charity verification.',
  },
  {
    id: 'exclusive-birthday-celebration',
    title: 'Exclusive Birthday Celebration',
    price: 25000,
    pricingTier: 'Proposed Starting Rate',
    description:
      'Private milestone birthday dinner or estate reception arranged with strict privacy protocols.',
    includedScope: 'Proposed starting price pending management approval.',
  },
  {
    id: 'private-fan-gathering',
    title: 'Private Fan Gathering',
    price: 20000,
    pricingTier: 'Proposed Starting Rate',
    description:
      'Curated small-group Depp Society patron salon with moderated conversation and archival memorabilia focus.',
    includedScope: 'Proposed starting price pending management approval.',
  },
  {
    id: 'virtual-fan-experience',
    title: 'Virtual Fan Experience',
    price: 7500,
    pricingTier: 'Proposed Starting Rate',
    description:
      'Private encrypted live video salon session moderated by management without travel logistics.',
    includedScope: 'Proposed starting price pending management approval.',
  },
];

export const PAYMENT_METHODS: PaymentMethodConfig[] = [
  {
    id: 'paypal',
    label: 'PayPal (Verified Transfer)',
    countries: ['ALL'],
    processingWindow: 'Verification within 2–6 business hours',
    instructionSummary:
      'Send total via PayPal Goods & Services or verified invoice to billing@deppsociety-vault.example and include your Order Reference in the transfer note.',
  },
  {
    id: 'cash_app',
    label: 'Cash App',
    countries: ['United States', 'United Kingdom'],
    processingWindow: 'Verification within 1–4 business hours',
    instructionSummary:
      'Available in supported US/UK regions. Transfer exact total to $DeppSocietyVault and enter your Order Reference in the memo line.',
  },
  {
    id: 'chime',
    label: 'Chime Pay Anyone / Transfer',
    countries: ['United States'],
    processingWindow: 'Verification within 2–6 business hours',
    instructionSummary:
      'Supported for U.S. domestic orders via Chime member-to-member transfer using your Order Reference.',
  },
  {
    id: 'international_wire',
    label: 'International Bank Wire (SWIFT / IBAN)',
    countries: ['ALL'],
    processingWindow: '1–3 business days settlement prior to dispatch',
    instructionSummary:
      'Recommended for fine art acquisitions and international orders. SWIFT/BIC coordinates and beneficiary instructions are generated upon checkout.',
  },
  {
    id: 'local_bank_transfer',
    label: 'Country-Specific Domestic Bank Transfer (ACH / Faster Payments / SEPA)',
    countries: ['United States', 'United Kingdom', 'France', 'Germany', 'Canada', 'Australia'],
    processingWindow: '1–2 business days clearing',
    instructionSummary:
      'Use domestic clearing rails (ACH in US, Faster Payments in UK, SEPA in EU, EFT in Canada) referencing your Order Reference.',
  },
];

export const SUPPORTED_COUNTRIES = [
  'United States',
  'United Kingdom',
  'Canada',
  'France',
  'Germany',
  'Australia',
  'Japan',
  'Italy',
  'Spain',
  'Switzerland',
  'International (Other)',
];

export const SUPPORT_STARTER_SUGGESTIONS = [
  'Hello, I need assistance.',
  'I would like to join the fan club.',
  'I need membership information.',
  'I want to book a Meet & Greet.',
  'I want to arrange a special event.',
  'I have a merchandise enquiry.',
  'I would like to purchase Three Hearts Rum.',
  'I need assistance with an order.',
  'I would like information about upcoming events.',
  'I have a payment enquiry.',
  'I need assistance with my booking.',
  'I would like to speak with customer support.',
];

export const SUPPORT_DESK_CATEGORIES = [
  'Fan Club Applications',
  'Membership Payments',
  'Membership Renewals',
  'Meet & Greet Bookings',
  'Special Event Bookings',
  'Merchandise Orders',
  'Three Hearts Rum Orders',
  'Jewellery Orders',
  'Artwork Orders',
  'General Enquiries',
  'Payment Enquiries',
  'Customer Complaints',
];

export const FEATURED_RELEASES = {
  ebenezer: {
    id: 'ebenezer',
    title: 'Ebenezer: A Christmas Carol',
    year: '2026',
    status: 'Released & In Theaters Worldwide',
    premiereDate: 'November 1, 2026 (NYC Premiere) · November 13, 2026 (Theatrical)',
    studio: 'Paramount Pictures',
    director: 'Ti West',
    role: 'Ebenezer Scrooge',
    cast: ['Johnny Depp (Ebenezer Scrooge)', 'Ian McKellen', 'Rupert Grint', 'Daisy Ridley', 'Sam Claflin'],
    poster: PART2_ASSETS.posterEbenezer,
    synopsis:
      'Directed by acclaimed auteur Ti West, this shadowy Victorian gothic adaptation of Charles Dickens’ classic stars Johnny Depp as the haunted, miserly Ebenezer Scrooge confronting the spirits of Christmas Past, Present, and Yet to Come in 1840s gaslit London.',
    highlights: [
      'Worldwide Theatrical Distribution via Paramount Pictures',
      'Acclaimed Gothic Production Design & Score',
      'Special archival lithographs available in DEPP SOCIETY Memorabilia',
    ],
  },
  dayDrinker: {
    id: 'day-drinker',
    title: 'Day Drinker',
    year: '2027 (Scheduled)',
    releaseIso: '2027-03-26T00:00:00Z',
    releaseLabel: 'March 26, 2027',
    studio: 'Lionsgate',
    director: 'Marc Webb',
    role: 'Kelly (Lead Cast)',
    cast: ['Johnny Depp (Kelly)', 'Penélope Cruz', 'Madelyn Cline', 'Manu Ríos', 'Arón Piper'],
    poster: PART2_ASSETS.posterDayDrinker,
    synopsis:
      'Directed by Marc Webb and distributed by Lionsgate, this slick maritime noir thriller follows Kelly, an enigmatic bartender aboard a private superyacht off the Spanish coast, whose quiet routine collides with a shadowy criminal figure played by Penélope Cruz.',
    highlights: [
      'Reuniting Johnny Depp and Penélope Cruz on screen for the fourth time',
      'Filmed on location across Madrid and Tenerife superyacht marinas',
      'Confirmed global theatrical schedule: March 26, 2027',
    ],
  },
};

export const FILM_PROJECTS = [
  {
    year: '2026',
    title: 'Ebenezer: A Christmas Carol',
    role: 'Ebenezer Scrooge',
    director: 'Ti West',
    status: 'Now In Theaters · Released November 2026',
    synopsis:
      'A dark, atmospheric gothic reimagining of Charles Dickens’ classic starring Johnny Depp alongside Ian McKellen, Rupert Grint, Daisy Ridley, and Sam Claflin.',
    image: PART2_ASSETS.posterEbenezer,
  },
  {
    year: '2027 (Scheduled)',
    title: 'Day Drinker',
    role: 'Kelly (Lead Cast)',
    director: 'Marc Webb',
    status: 'Upcoming Theatrical · March 26, 2027',
    synopsis:
      'Distributed by Lionsgate, pairing Johnny Depp and Penélope Cruz aboard a private superyacht swept into a high-stakes criminal conspiracy.',
    image: PART2_ASSETS.posterDayDrinker,
  },
  {
    year: '2025',
    title: 'Modi: Three Days on the Wing of Madness',
    role: 'Director',
    director: 'Johnny Depp',
    status: 'Released & Streaming',
    synopsis:
      'Marking his return to feature directing after 25 years, following 72 turbulent hours in the life of bohemian painter Amedeo Modigliani in 1916 Paris.',
    image: PART2_ASSETS.cinemaReel,
  },
  {
    year: '2023–2024',
    title: 'Jeanne du Barry',
    role: 'King Louis XV',
    director: 'Maïwenn',
    status: 'Archival Release',
    synopsis:
      'French-language historical drama opening the 76th Cannes Film Festival, exploring the court of Versailles.',
    image: PART2_ASSETS.artGalleryRoseHall,
  },
];

export const UPCOMING_EVENTS = [
  {
    id: 'evt-christmas-2026',
    date: 'December 1 – 31, 2026',
    title: 'Christmas Meet & Greet Experience 2026 Request Window',
    location: 'Los Angeles / London / Approved International Venues',
    category: 'Seasonal Hospitality',
    summary:
      'Priority scheduling window for private holiday Meet & Greet requests ($346/hr baseline, subject to management approval and itinerary clearance).',
    linkTo: '/meet-and-greet',
  },
  {
    id: 'evt-art-viewing',
    date: 'January 18, 2027',
    title: 'Winter Fine Art & Bunnyman Collector Preview',
    location: 'Private Salon & Digital Allocation Desk',
    category: 'Art Exhibition',
    summary:
      "Curated collector viewing of The Bunnyman White-Bronze Sculpture, The Bunnyman Genesis, Let the Light In, and Yesterday's Flowers editions.",
    linkTo: '/art-collection',
  },
  {
    id: 'evt-day-drinker',
    date: 'March 26, 2027',
    title: 'Day Drinker — Global Theatrical Premiere Window',
    location: 'Worldwide Cinemas (Lionsgate)',
    category: 'Cinema Release',
    summary:
      'Theatrical premiere of Marc Webb’s action-thriller starring Johnny Depp and Penélope Cruz.',
    linkTo: '/movies-and-projects',
  },
  {
    id: 'evt-patron-salon',
    date: 'April 12, 2027',
    title: 'Depp Society Spring Patron Gathering (Proposed)',
    location: 'Beverly Hills — Authorized Venue Pending Confirmation',
    category: 'Fan Club',
    summary:
      'Eligible verified Fan Club members receive priority notification for authorized private screenings and exhibitions.',
    linkTo: '/fan-club',
  },
];

export const NEWS_UPDATES = [
  {
    id: 'news-1',
    date: 'December 2026',
    category: 'Seasonal Campaign',
    title: 'Christmas Meet & Greet Experience 2026 Window Opens',
    excerpt:
      'Depp Society opens seasonal request submissions for December 2026 at $346/hr with full accommodation and security review.',
    image: PART2_ASSETS.christmasVip,
  },
  {
    id: 'news-2',
    date: 'November 2026',
    category: 'Cinema',
    title: 'Ebenezer: A Christmas Carol Opens Worldwide',
    excerpt:
      'Ti West’s gothic adaptation starring Johnny Depp as Ebenezer Scrooge, Ian McKellen, and Rupert Grint opened in theaters November 2026.',
    image: PART2_ASSETS.posterEbenezer,
  },
  {
    id: 'news-3',
    date: '2026–2027',
    category: 'Fine Art & Spirits',
    title: 'The Bunnyman White-Bronze Sculpture & Three Hearts Rum',
    excerpt:
      'Explore the monumental white-bronze Bunnyman sculpture, Let the Light In fine art diptych, and authentic Three Hearts Rum First Edition packages.',
    image: PART2_ASSETS.bunnymanSculptureCourtyard,
  },
];

export const DEFAULT_SITE_CONFIG: SiteConfigData = {
  heroTitle: 'DEPP SOCIETY',
  heroTagline: 'THE ART · THE LEGACY · THE EXPERIENCE',
  heroWelcome:
    'Enter an intimate studio-inspired archive uniting fine art editions, monumental bronze sculpture, Three Hearts Rum First Edition, official Hollywood Vampires collectibles, Johnny Depp’s Fan Club patronage, and private Meet & Greet requests.',
  announcementBanner:
    'Christmas Meet & Greet Experience 2026 requests open · Ebenezer: A Christmas Carol now in theaters',
  initialApplicationFee: 3750,
  monthlyRenewalFee: 200,
  membershipInitialFee: 3750,
  recurringAmount: 200,
  recurringConfirmed: true,
  billingFrequency: 'Monthly ($200/month after one-time $3,750 application fee)',
  hourlyRate: 346,
  verifiedCharityName: 'Verified Charitable Foundation (Disclosed Prior to Donation Collection)',
  exclusiveBenefits: [
    'Special access privileges to community gatherings, subject to authorization and availability',
    'Exclusive Patron status across Depp Society releases and verified film screenings',
    'Free entry to eligible shows and community previews, subject to verified management arrangements',
    'An official numbered Patron membership card, where authorized',
    "An official Johnny Depp's Fan Club Gold Seal Crew T-Shirt included on approved enrollment",
    'Formal recognition as a verified Fan Club member at eligible events',
  ],
  membershipTerms: [
    '1. MEMBERSHIP FEE: Applicants are required to pay a one-time application fee of $3,750.',
    '2. RENEWAL TERMS: Membership renews automatically each month at $200 per month unless cancelled.',
    '3. CANCELLATION POLICY: Members must have a clear cancellation process and policy explaining how cancellation works.',
    '4. EXCLUSIVE BENEFITS: Members enjoy special perks and exclusive access, subject to availability and authorization.',
    '5. CHARITY FEE: VIP members are expected to contribute a monthly charity fee as part of membership, with the additional monthly pledge amount clearly specified.',
  ],
  activeCampaignOverride: '',
  pausedCampaignIds: [],
  seasonalCampaignOverrides: {},
  featuredMovieFocus: 'ebenezer',
  ebenezerPromoNote:
    'Directed by Ti West. Released in theaters November 13, 2026 (NYC Premiere November 1, 2026) via Paramount Pictures.',
  dayDrinkerPromoNote:
    'Directed by Marc Webb and distributed by Lionsgate. Scheduled theatrical premiere March 26, 2027.',
  dayDrinkerReleaseDate: '2027-03-26',
  autoReplyEnabled: true,
  paymentInstructionsOverride: {},
  specialEventPrices: {
    'private-dinner-party': 26000,
    'private-show': 50000,
    'wedding-appearance': 34000,
    'corporate-special-appearance': 45000,
    'private-reception': 18000,
    'charity-gala-appearance': 30000,
    'exclusive-birthday-celebration': 25000,
    'private-fan-gathering': 20000,
    'virtual-fan-experience': 7500,
  },
  newsItems: NEWS_UPDATES,
};
