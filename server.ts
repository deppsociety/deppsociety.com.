import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { EXPANDED_CATALOG_SEED, PART2_ASSETS } from './src/data/initialStoreData.ts';
import type { CatalogProductSeed } from './src/data/initialStoreData.ts';

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = path.resolve(process.cwd());
const DATA_DIR = path.join(ROOT_DIR, '.data');
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const DB_FILE = path.join(DATA_DIR, 'depp_society_db.json');
const ADMIN_EMAIL = 'inspirationalsam67@gmail.com';
const SESSION_SECRET =
  process.env.QV_SESSION_SECRET && process.env.QV_SESSION_SECRET.length >= 16
    ? process.env.QV_SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// ---------------------------------------------------------------------------
// Server-Side Data Types & Persistence
// ---------------------------------------------------------------------------
interface ChatAttachment {
  id: string;
  fileName: string;
  storedName: string;
  mimeType: string;
  size: number;
  isImage: boolean;
}

interface ChatMessage {
  id: string;
  senderRole: 'customer' | 'admin' | 'ai_auto';
  senderName: string;
  text: string;
  attachments: ChatAttachment[];
  createdAt: string;
  readByAdmin: boolean;
  readByCustomer: boolean;
}

interface SupportConversation {
  id: string;
  referenceCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  category: string;
  subject: string;
  status: 'open' | 'in_review' | 'awaiting_customer' | 'closed';
  linkedType?: 'order' | 'fan_club' | 'booking' | 'general';
  linkedRef?: string;
  unreadForAdmin: number;
  unreadForCustomer: number;
  humanReplied: boolean;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

interface ServerOrder {
  id: string;
  orderReference: string;
  paymentReference: string;
  customerName: string;
  email: string;
  phone: string;
  country: string;
  deliveryAddress: string;
  billingAddress: string;
  shippingPreference: string;
  paymentMethod: string;
  subtotal: number;
  shippingFee: number;
  taxAmount: number;
  totalAmount: number;
  items: {
    productId: string;
    title: string;
    category: string;
    unitPrice: number;
    quantity: number;
    variant: string;
  }[];
  hasThreeHeartsRum: boolean;
  ageVerified21: boolean;
  paymentStatus: 'awaiting_verification' | 'verified' | 'rejected';
  orderStatus: 'pending_payment' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  conversationId: string;
  createdAt: string;
  updatedAt: string;
}

interface ServerFanClubApp {
  id: string;
  referenceCode: string;
  firstName: string;
  lastName: string;
  sex: string;
  dateOfBirth: string;
  homeAddress: string;
  city: string;
  provinceState: string;
  country: string;
  contactNumber: string;
  email: string;
  purpose: string;
  photoAttachmentId: string;
  photoDataUrl: string;
  initialApplicationFee: number; // $3,750 one-time
  monthlyRenewalFee: number; // $200/month
  billingFrequency: string;
  nextRenewalDate: string;
  autoRenewConsent: boolean;
  charityPledgeAmount: number;
  charityRecipient: string;
  applicantSignature: string;
  applicantSignedAt: string;
  managementSignature: string;
  managementSignedAt: string;
  renewalHistory: { date: string; amount: number; status: string; note: string }[];
  status: 'pending_review' | 'approved' | 'rejected' | 'info_requested' | 'cancelled';
  conversationId: string;
  createdAt: string;
  updatedAt: string;
}

interface ServerBooking {
  id: string;
  referenceCode: string;
  bookingType: 'standard_hourly' | 'special_event';
  campaignId: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  preferredDate: string;
  preferredTime: string;
  hours: number;
  hourlyRate: number;
  specialEventCategory: string;
  totalPrice: number;
  isExtendedReview: boolean;
  eventLocation: string;
  venue: string;
  attendees: number;
  purpose: string;
  accommodationHotel: string;
  accommodationLocation: string;
  transportationPlan: string;
  arrivalDeparturePlan: string;
  additionalRequirements: string;
  supportingDocNames: string[];
  status: 'pending_availability' | 'approved' | 'declined' | 'info_requested';
  conversationId: string;
  createdAt: string;
  updatedAt: string;
}

interface SiteSettings {
  heroTitle: string;
  heroTagline: string;
  heroWelcome: string;
  announcementBanner: string;
  initialApplicationFee: number; // $3,750 ONE-TIME
  monthlyRenewalFee: number; // $200 PER MONTH
  billingFrequency: string;
  hourlyRate: number; // $346 PER HOUR
  verifiedCharityName: string;
  exclusiveBenefits: string[];
  membershipTerms: string[];
  activeCampaignOverride: string;
  pausedCampaignIds: string[];
  seasonalCampaignOverrides?: Record<
    string,
    {
      title?: string;
      headline?: string;
      greetingTitle?: string;
      message?: string;
      bannerImage?: string;
      startDate?: string;
      endDate?: string;
      active?: boolean;
      featuredProductIds?: string[];
    }
  >;
  featuredMovieFocus: 'ebenezer' | 'day-drinker';
  ebenezerPromoNote: string;
  dayDrinkerPromoNote: string;
  dayDrinkerReleaseDate: string;
  autoReplyEnabled: boolean;
  paymentInstructionsOverride: Record<string, string>;
  specialEventPrices: Record<string, number>;
  newsItems: { id: string; date: string; category: string; title: string; excerpt: string; image: string }[];
}

interface DatabaseSchema {
  visitorCount: number;
  qvAuth: {
    salt: string;
    passwordHash: string;
    recoveryCodeHash: string;
  } | null;
  settings: SiteSettings;
  products: CatalogProductSeed[];
  conversations: SupportConversation[];
  orders: ServerOrder[];
  fanClubApplications: ServerFanClubApp[];
  bookings: ServerBooking[];
}

const DEFAULT_SETTINGS: SiteSettings = {
  heroTitle: 'DEPP SOCIETY',
  heroTagline: 'THE ART · THE LEGACY · THE EXPERIENCE',
  heroWelcome:
    'Welcome to a curated destination for genuine supporters—uniting verified fine art collections, Three Hearts Rum, Hollywood Vampires memorabilia, sterling craftsmanship, official Fan Club membership, and private Meet & Greet booking requests.',
  announcementBanner:
    'Christmas Meet & Greet Experience 2026 requests open · Ebenezer: A Christmas Carol now in theaters',
  initialApplicationFee: 3750,
  monthlyRenewalFee: 200,
  billingFrequency: 'Monthly ($200/month after one-time $3,750 application fee)',
  hourlyRate: 346,
  verifiedCharityName: 'Verified Charitable Foundation (Disclosed Prior to Donation Collection)',
  exclusiveBenefits: [
    'Special access, subject to authorization and availability',
    'Exclusive membership privileges within the Depp Society patron community',
    'Free entry to eligible shows, subject to verified arrangements',
    'An official membership card, where authorized',
    'A branded Depp Society membership T-shirt',
    'Recognition as a club member at eligible events',
  ],
  membershipTerms: [
    '1. MEMBERSHIP FEE: Applicants are required to pay a one-time application fee of $3,750.',
    '2. RENEWAL TERMS: Membership renews automatically each month at $200 per month unless cancelled.',
    '3. CANCELLATION POLICY: Members must have a clear cancellation process and policy explaining how cancellation works.',
    '4. EXCLUSIVE BENEFITS: Members enjoy special perks and exclusive access.',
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
  newsItems: [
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
        'Ti West’s gothic adaptation starring Johnny Depp as Ebenezer Scrooge, Ian McKellen, and Rupert Grint arrived in theaters November 2026.',
      image: PART2_ASSETS.posterEbenezer,
    },
    {
      id: 'news-3',
      date: '2026–2027',
      category: 'Spirits & Art',
      title: 'Three Hearts Rum First Edition & Bunnyman Collections',
      excerpt:
        'Explore single bottles ($69.99), Share Your 3 Hearts three-packs ($209.97), and Six-Bottle cases ($419.94) directly inside Depp Society.',
      image: PART2_ASSETS.rumHandsHero,
    },
  ],
};

function isDeletedLegacyAssetUrl(url: string | undefined): boolean {
  if (!url) return true;
  if (url.startsWith('data:')) return false;
  return /\/src\/assets\/images\/(?:art_gallery|bunnyman_|fanclub_|fine_art|hv_|merch_hollywood_vampires|rum_|items\/(?:art_|bm_|fc_|hv_|rum_|sculpture_))/.test(
    url
  );
}

function reconcileSeedProducts(existing: CatalogProductSeed[]): CatalogProductSeed[] {
  const existingMap = new Map(existing.map((item) => [item.id, item]));
  const seedIds = new Set(EXPANDED_CATALOG_SEED.map((s) => s.id));

  const mergedSeeds = EXPANDED_CATALOG_SEED.map((seed) => {
    const prev = existingMap.get(seed.id);
    if (!prev) return seed;
    const isCustomUploadedImg = prev.image?.startsWith('data:');
    return {
      ...seed,
      price: typeof prev.price === 'number' ? prev.price : seed.price,
      discountPercent: prev.discountPercent,
      stock: typeof prev.stock === 'number' ? prev.stock : seed.stock,
      availability: prev.availability || seed.availability,
      featured: typeof prev.featured === 'boolean' ? prev.featured : seed.featured,
      image: isCustomUploadedImg ? prev.image : seed.image,
      galleryImages: seed.galleryImages,
      subCategory: seed.subCategory,
    };
  });

  // Preserve custom products manually added inside QV Admin (repairing any deleted image paths)
  const customAdded = existing
    .filter((item) => !seedIds.has(item.id) && item.id.startsWith('prod_'))
    .map((item) =>
      isDeletedLegacyAssetUrl(item.image)
        ? { ...item, image: PART2_ASSETS.hvCaricaturesTee }
        : item
    );
  return [...customAdded, ...mergedSeeds];
}

function loadDb(): DatabaseSchema {
  if (fs.existsSync(DB_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8')) as Partial<DatabaseSchema>;
      const mergedProducts =
        Array.isArray(parsed.products) && parsed.products.length > 0
          ? reconcileSeedProducts(parsed.products)
          : EXPANDED_CATALOG_SEED;
      const rawSettings = { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) };
      if (Array.isArray(rawSettings.newsItems)) {
        rawSettings.newsItems = rawSettings.newsItems.map((item, idx) =>
          isDeletedLegacyAssetUrl(item.image)
            ? DEFAULT_SETTINGS.newsItems[idx] || { ...item, image: PART2_ASSETS.rumHandsHero }
            : item
        );
      }
      if (rawSettings.seasonalCampaignOverrides) {
        const cleanedOverrides: typeof rawSettings.seasonalCampaignOverrides = {};
        for (const [k, ov] of Object.entries(rawSettings.seasonalCampaignOverrides)) {
          cleanedOverrides[k] = isDeletedLegacyAssetUrl(ov.bannerImage)
            ? { ...ov, bannerImage: undefined }
            : ov;
        }
        rawSettings.seasonalCampaignOverrides = cleanedOverrides;
      }
      const loaded: DatabaseSchema = {
        visitorCount: parsed.visitorCount ?? 1428,
        qvAuth: parsed.qvAuth ?? null,
        settings: rawSettings,
        products: mergedProducts,
        conversations: Array.isArray(parsed.conversations) ? parsed.conversations : [],
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        fanClubApplications: Array.isArray(parsed.fanClubApplications)
          ? parsed.fanClubApplications
          : [],
        bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
      };
      saveDb(loaded);
      return loaded;
    } catch {
      // Fallback to clean seed if corrupted
    }
  }
  const initial: DatabaseSchema = {
    visitorCount: 1428,
    qvAuth: null,
    settings: DEFAULT_SETTINGS,
    products: EXPANDED_CATALOG_SEED,
    conversations: [],
    orders: [],
    fanClubApplications: [],
    bookings: [],
  };
  saveDb(initial);
  return initial;
}

function saveDb(state: DatabaseSchema) {
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(state, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DB_FILE);
}

let dbState: DatabaseSchema = loadDb();

// ---------------------------------------------------------------------------
// Crypto & Token Helpers
// ---------------------------------------------------------------------------
function hashSecret(password: string, salt?: string): { salt: string; hash: string } {
  const useSalt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, useSalt, 64).toString('hex');
  return { salt: useSalt, hash };
}

function verifySecret(password: string, salt: string, expectedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signToken(payload: Record<string, unknown>, ttlMs = 1000 * 60 * 60 * 12): string {
  const body = { ...payload, exp: Date.now() + ttlMs };
  const encoded = Buffer.from(JSON.stringify(body), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string | undefined): Record<string, unknown> | null {
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as Record<
      string,
      unknown
    >;
    if (typeof parsed.exp !== 'number' || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

function getQvAdminFromReq(req: express.Request): boolean {
  const authHeader = req.headers.authorization;
  const bearer = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined;
  const queryToken = typeof req.query.adminToken === 'string' ? req.query.adminToken : undefined;
  const payload = verifyToken(bearer || queryToken);
  return Boolean(
    payload &&
      payload.role === 'qv_admin' &&
      typeof payload.email === 'string' &&
      payload.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );
}

function getCustomerConvAccess(req: express.Request, conversationId: string): boolean {
  const headerToken = req.headers['x-support-token'];
  const tokenStr =
    typeof headerToken === 'string'
      ? headerToken
      : typeof req.query.token === 'string'
        ? req.query.token
        : undefined;
  const payload = verifyToken(tokenStr);
  return Boolean(
    payload && payload.role === 'support_customer' && payload.conversationId === conversationId
  );
}

// Login brute-force limiter
const loginAttempts = new Map<string, { count: number; lockedUntil: number }>();

function safeExtension(mimeType: string, originalName: string): string {
  const mimeMap: Record<string, string> = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'application/pdf': '.pdf',
    'text/plain': '.txt',
    'application/msword': '.doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  };
  if (mimeMap[mimeType]) return mimeMap[mimeType];
  const ext = path.extname(originalName).toLowerCase().replace(/[^a-z0-9.]/g, '');
  if (['.jpg', '.jpeg', '.png', '.webp', '.pdf', '.txt', '.doc', '.docx'].includes(ext)) {
    return ext;
  }
  return '.bin';
}

function saveBase64Attachment(
  fileName: string,
  mimeType: string,
  dataBase64: string
): ChatAttachment | null {
  const allowedMimes = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf',
    'text/plain',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];
  if (!allowedMimes.includes(mimeType)) return null;

  const cleanBase64 = dataBase64.includes(',') ? dataBase64.split(',')[1] : dataBase64;
  const buffer = Buffer.from(cleanBase64, 'base64');
  if (buffer.length === 0 || buffer.length > 4 * 1024 * 1024) return null;

  const id = `att_${crypto.randomUUID().replace(/-/g, '')}`;
  const ext = safeExtension(mimeType, fileName);
  const storedName = `${id}${ext}`;
  const resolved = path.resolve(UPLOAD_DIR, storedName);
  if (!resolved.startsWith(UPLOAD_DIR + path.sep)) return null;

  fs.writeFileSync(resolved, buffer);
  return {
    id,
    fileName: fileName.replace(/[^\w.\- ]+/g, '_').slice(0, 120) || `attachment${ext}`,
    storedName,
    mimeType,
    size: buffer.length,
    isImage: mimeType.startsWith('image/'),
  };
}

// ---------------------------------------------------------------------------
// Gemini AI Grounded Helper (Server-Side Only)
// ---------------------------------------------------------------------------
function getAiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildGroundedContextPrompt(): string {
  const s = dbState.settings;
  const catalogSummary = dbState.products
    .map((p) => `- ${p.title} (${p.categoryLabel}): $${p.price.toFixed(2)}, stock: ${p.stock}`)
    .join('\n');

  return `You are the official DEPP SOCIETY Patron Concierge & QV Operations Assistant.
STRICT FACTUAL GUARDRAILS (NEVER VIOLATE OR INVENT):
1. Fan Club Billing:
   - Initial One-Time Application Fee: $${s.initialApplicationFee} (ONE-TIME only, never recurring monthly).
   - Monthly Membership Renewal: $${s.monthlyRenewalFee} per month (automatic monthly renewal unless cancelled).
   - VIP Monthly Charity Pledge: Specified separately by the applicant above the membership fee.
2. Meet & Greet Booking Rates:
   - Standard Hourly Meet & Greet: $${s.hourlyRate} per hour (1 to 24 hours; Total = $${s.hourlyRate} x Hours; 24-hour requests require special management review).
   - Special Event Appearances (Fixed Rates, separate from hourly): Private Dinner Party $26,000, Private Show $50,000, Wedding Appearance $34,000; Proposed starting prices pending management approval: Corporate $45,000, Private Reception $18,000, Charity Gala $30,000, Birthday $25,000, Private Fan Gathering $20,000, Virtual Fan Experience $7,500.
   - Accommodation & Transportation must be arranged and covered separately by the customer per management security guidelines; payment alone never guarantees an appearance.
3. Payment Rails (NO CREDIT/DEBIT CARDS):
   - PayPal, Cash App (supported countries), Chime (US), International Bank Wire, and Country-Specific Domestic Bank Transfers. Payments are manually verified by management.
4. Three Hearts Rum:
   - All orders stay strictly inside DEPP SOCIETY cart & Customer Support Desk (never redirect customers externally).
   - Single Bottle (700ml, 40% ABV, 7 yrs aged Dominican Republic): $69.99; Three-Bottle Package ("Share Your 3 Hearts"): $209.97; Six-Bottle Package: $419.94. Age 21+ required.
5. Movies:
   - Ebenezer: A Christmas Carol (Dir. Ti West, starring Johnny Depp as Scrooge) — released Nov 2026.
   - Day Drinker (Dir. Marc Webb, Lionsgate, starring Johnny Depp & Penélope Cruz) — scheduled March 26, 2027.
6. NEVER invent prices, dates, stock, or payment details. NEVER confirm payment verification, approve bookings, or promise unauthorized celebrity access—only management can approve after review.

CURRENT CATALOG:
${catalogSummary}`;
}

async function generateAutoSupportReply(conversation: SupportConversation): Promise<void> {
  if (!dbState.settings.autoReplyEnabled || conversation.humanReplied) return;
  const ai = getAiClient();
  if (!ai) return;

  const recentTranscript = conversation.messages
    .slice(-6)
    .map((m) => `${m.senderRole.toUpperCase()}: ${m.text}`)
    .join('\n');

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Customer Name: ${conversation.customerName}
Category: ${conversation.category}
Subject: ${conversation.subject}
Conversation Transcript:
${recentTranscript}

Write a warm, concise, luxury-concierge automatic response acknowledging their inquiry, answering any pricing/process question using ONLY verified facts, collecting any needed details (like preferred date/country/order reference), and noting that a human QV administrator will review and follow up personally.`,
      config: {
        systemInstruction: buildGroundedContextPrompt(),
      },
    });
    const replyText = response.text?.trim();
    if (!replyText) return;

    const latestConv = dbState.conversations.find((c) => c.id === conversation.id);
    if (!latestConv || latestConv.humanReplied) return;

    latestConv.messages.push({
      id: `msg_${crypto.randomUUID().slice(0, 12)}`,
      senderRole: 'ai_auto',
      senderName: 'Depp Society Concierge (Automated)',
      text: replyText,
      attachments: [],
      createdAt: new Date().toISOString(),
      readByAdmin: true,
      readByCustomer: false,
    });
    latestConv.unreadForCustomer += 1;
    latestConv.updatedAt = new Date().toISOString();
    saveDb(dbState);
  } catch (err) {
    console.warn('Gemini auto-reply skipped:', err instanceof Error ? err.message : err);
  }
}

// ---------------------------------------------------------------------------
// Express App Setup
// ---------------------------------------------------------------------------
async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '15mb' }));

  // Public Bootstrap & Visitor Tracking
  app.post('/api/public/visit', (_req, res) => {
    dbState.visitorCount += 1;
    saveDb(dbState);
    res.json({ visitorCount: dbState.visitorCount });
  });

  app.get('/api/public/bootstrap', (_req, res) => {
    res.json({
      settings: dbState.settings,
      products: dbState.products,
    });
  });

  // -------------------------------------------------------------------------
  // Customer Support Chat API (NO GOOGLE SIGN-IN REQUIRED)
  // -------------------------------------------------------------------------
  app.post('/api/support/conversations', async (req, res) => {
    const { fullName, phone, email, category, subject, initialMessage } = req.body || {};
    if (
      typeof fullName !== 'string' ||
      !fullName.trim() ||
      typeof phone !== 'string' ||
      !phone.trim() ||
      typeof email !== 'string' ||
      !email.trim()
    ) {
      res.status(400).json({ error: 'Full Name, Phone Number, and Email Address are required.' });
      return;
    }

    const now = new Date().toISOString();
    const convId = `conv_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
    const referenceCode = `DS-CHAT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const trimmedMessage =
      typeof initialMessage === 'string' && initialMessage.trim()
        ? initialMessage.trim().slice(0, 3000)
        : `Started a private support conversation (${category || 'General Enquiries'}).`;

    const conv: SupportConversation = {
      id: convId,
      referenceCode,
      customerName: fullName.trim().slice(0, 120),
      customerPhone: phone.trim().slice(0, 40),
      customerEmail: email.trim().slice(0, 200),
      category: typeof category === 'string' && category.trim() ? category.trim() : 'General Enquiries',
      subject:
        typeof subject === 'string' && subject.trim()
          ? subject.trim().slice(0, 200)
          : 'Customer Support Inquiry',
      status: 'open',
      linkedType: 'general',
      unreadForAdmin: 1,
      unreadForCustomer: 0,
      humanReplied: false,
      createdAt: now,
      updatedAt: now,
      messages: [
        {
          id: `msg_${crypto.randomUUID().slice(0, 12)}`,
          senderRole: 'customer',
          senderName: fullName.trim().slice(0, 120),
          text: trimmedMessage,
          attachments: [],
          createdAt: now,
          readByAdmin: false,
          readByCustomer: true,
        },
      ],
    };

    dbState.conversations.unshift(conv);
    saveDb(dbState);

    const customerToken = signToken(
      { role: 'support_customer', conversationId: convId, email: conv.customerEmail },
      1000 * 60 * 60 * 24 * 14
    );

    // Trigger non-blocking Gemini auto-reply if enabled
    void generateAutoSupportReply(conv);

    res.json({ conversation: conv, customerToken });
  });

  app.post('/api/support/conversations/resume', (req, res) => {
    const { referenceCode, email } = req.body || {};
    if (typeof referenceCode !== 'string' || typeof email !== 'string') {
      res.status(400).json({ error: 'Conversation reference and email are required.' });
      return;
    }
    const found = dbState.conversations.find(
      (c) =>
        c.referenceCode.toUpperCase() === referenceCode.trim().toUpperCase() &&
        c.customerEmail.toLowerCase() === email.trim().toLowerCase()
    );
    if (!found) {
      res.status(404).json({ error: 'No matching private conversation found.' });
      return;
    }
    const customerToken = signToken(
      { role: 'support_customer', conversationId: found.id, email: found.customerEmail },
      1000 * 60 * 60 * 24 * 14
    );
    res.json({ conversation: found, customerToken });
  });

  app.get('/api/support/conversations/:id', (req, res) => {
    const conv = dbState.conversations.find((c) => c.id === req.params.id);
    if (!conv) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    const isAdmin = getQvAdminFromReq(req);
    const isCustomer = getCustomerConvAccess(req, conv.id);
    if (!isAdmin && !isCustomer) {
      res.status(403).json({ error: 'Access denied to this private conversation.' });
      return;
    }

    if (isAdmin) {
      conv.unreadForAdmin = 0;
      conv.messages.forEach((m) => {
        if (m.senderRole === 'customer') m.readByAdmin = true;
      });
    } else if (isCustomer) {
      conv.unreadForCustomer = 0;
      conv.messages.forEach((m) => {
        if (m.senderRole !== 'customer') m.readByCustomer = true;
      });
    }
    saveDb(dbState);
    res.json({ conversation: conv });
  });

  app.post('/api/support/conversations/:id/messages', async (req, res) => {
    const conv = dbState.conversations.find((c) => c.id === req.params.id);
    if (!conv) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    const isAdmin = getQvAdminFromReq(req);
    const isCustomer = getCustomerConvAccess(req, conv.id);
    if (!isAdmin && !isCustomer) {
      res.status(403).json({ error: 'Access denied.' });
      return;
    }

    const { text, attachments } = req.body || {};
    const cleanText = typeof text === 'string' ? text.trim().slice(0, 4000) : '';
    const savedAttachments: ChatAttachment[] = [];

    if (Array.isArray(attachments)) {
      for (const item of attachments.slice(0, 5)) {
        if (
          item &&
          typeof item.fileName === 'string' &&
          typeof item.mimeType === 'string' &&
          typeof item.dataBase64 === 'string'
        ) {
          const saved = saveBase64Attachment(item.fileName, item.mimeType, item.dataBase64);
          if (!saved) {
            res.status(400).json({
              error:
                'Attachment rejected. Supported types: JPG, PNG, WEBP, PDF, TXT, DOC/DOCX under 4 MB.',
            });
            return;
          }
          savedAttachments.push(saved);
        }
      }
    }

    if (!cleanText && savedAttachments.length === 0) {
      res.status(400).json({ error: 'Message text or attachment is required.' });
      return;
    }

    const now = new Date().toISOString();
    const senderRole = isAdmin ? 'admin' : 'customer';
    const msg: ChatMessage = {
      id: `msg_${crypto.randomUUID().slice(0, 12)}`,
      senderRole,
      senderName: isAdmin ? 'QV Administration' : conv.customerName,
      text: cleanText,
      attachments: savedAttachments,
      createdAt: now,
      readByAdmin: isAdmin,
      readByCustomer: !isAdmin,
    };

    conv.messages.push(msg);
    conv.updatedAt = now;
    if (isAdmin) {
      conv.humanReplied = true;
      conv.unreadForCustomer += 1;
      conv.unreadForAdmin = 0;
      if (conv.status === 'open') conv.status = 'awaiting_customer';
    } else {
      conv.unreadForAdmin += 1;
      if (conv.status === 'closed') conv.status = 'open';
    }
    saveDb(dbState);

    if (!isAdmin && !conv.humanReplied && dbState.settings.autoReplyEnabled) {
      void generateAutoSupportReply(conv);
    }

    res.json({ message: msg, conversation: conv });
  });

  app.get('/api/support/attachments/:storedName', (req, res) => {
    const storedName = path.basename(req.params.storedName);
    const isAdmin = getQvAdminFromReq(req);
    const owningConv = dbState.conversations.find((c) =>
      c.messages.some((m) => m.attachments.some((a) => a.storedName === storedName))
    );
    const owningFanApp = dbState.fanClubApplications.find(
      (f) => f.photoAttachmentId === storedName
    );

    if (owningConv) {
      const hasCustomerAccess = getCustomerConvAccess(req, owningConv.id);
      if (!isAdmin && !hasCustomerAccess) {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }
    } else if (owningFanApp) {
      if (!isAdmin) {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }
    } else {
      res.status(404).json({ error: 'Attachment not found.' });
      return;
    }

    const resolved = path.resolve(UPLOAD_DIR, storedName);
    if (!resolved.startsWith(UPLOAD_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }

    if (req.query.download === '1') {
      res.download(resolved);
    } else {
      res.sendFile(resolved);
    }
  });

  // -------------------------------------------------------------------------
  // Central Customer Support Desk Intake Routes (Orders, Fan Club, Bookings)
  // -------------------------------------------------------------------------
  app.post('/api/desk/orders', async (req, res) => {
    const body = req.body || {};
    const {
      customerName,
      email,
      phone,
      country,
      deliveryAddress,
      billingAddress,
      shippingPreference,
      paymentMethod,
      items,
      subtotal,
      shippingFee,
      taxAmount,
      totalAmount,
      ageVerified21,
    } = body;

    if (!customerName || !email || !phone || !deliveryAddress || !Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: 'Complete customer, delivery, and cart item details are required.' });
      return;
    }

    const hasThreeHeartsRum = items.some((i: { category?: string }) =>
      String(i.category || '').toLowerCase().includes('rum')
    );
    if (hasThreeHeartsRum && !ageVerified21) {
      res.status(400).json({ error: '21+ age verification is required for Three Hearts Rum orders.' });
      return;
    }

    const now = new Date().toISOString();
    const orderId = `ord_${crypto.randomUUID().slice(0, 12)}`;
    const orderReference = `DS-ORD-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const paymentReference = `PAY-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    // Determine exact Customer Support Desk category
    let deskCategory = 'Merchandise Orders';
    if (hasThreeHeartsRum) deskCategory = 'Three Hearts Rum Orders';
    else if (items.some((i: { category?: string }) => String(i.category || '').toLowerCase().includes('jewellery')))
      deskCategory = 'Jewellery Orders';
    else if (items.some((i: { category?: string }) => String(i.category || '').toLowerCase().includes('art')))
      deskCategory = 'Artwork Orders';

    const convId = `conv_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
    const convRef = `DS-CHAT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const itemLines = items
      .map(
        (i: { quantity: number; title: string; variant?: string; unitPrice: number }) =>
          `• ${i.quantity}× ${i.title} (${i.variant || 'Standard'}) — $${(
            Number(i.unitPrice) * Number(i.quantity)
          ).toFixed(2)}`
      )
      .join('\n');

    const conv: SupportConversation = {
      id: convId,
      referenceCode: convRef,
      customerName: String(customerName).trim().slice(0, 120),
      customerPhone: String(phone).trim().slice(0, 40),
      customerEmail: String(email).trim().slice(0, 200),
      category: deskCategory,
      subject: `Order ${orderReference} (${deskCategory})`,
      status: 'open',
      linkedType: 'order',
      linkedRef: orderReference,
      unreadForAdmin: 1,
      unreadForCustomer: 0,
      humanReplied: false,
      createdAt: now,
      updatedAt: now,
      messages: [
        {
          id: `msg_${crypto.randomUUID().slice(0, 12)}`,
          senderRole: 'customer',
          senderName: String(customerName).trim().slice(0, 120),
          text: `Order Submitted: ${orderReference}\nPayment Method: ${paymentMethod}\nPayment Reference: ${paymentReference}\nTotal Due: $${Number(
            totalAmount
          ).toFixed(2)}\nDelivery: ${deliveryAddress}, ${country}\n\nItems:\n${itemLines}`,
          attachments: [],
          createdAt: now,
          readByAdmin: false,
          readByCustomer: true,
        },
      ],
    };

    const order: ServerOrder = {
      id: orderId,
      orderReference,
      paymentReference,
      customerName: String(customerName).trim().slice(0, 160),
      email: String(email).trim().slice(0, 200),
      phone: String(phone).trim().slice(0, 40),
      country: String(country || 'United States').trim(),
      deliveryAddress: String(deliveryAddress).trim(),
      billingAddress: String(billingAddress || deliveryAddress).trim(),
      shippingPreference: String(shippingPreference || 'standard_insured'),
      paymentMethod: String(paymentMethod || 'paypal'),
      subtotal: Number(subtotal) || 0,
      shippingFee: Number(shippingFee) || 0,
      taxAmount: Number(taxAmount) || 0,
      totalAmount: Number(totalAmount) || 0,
      items,
      hasThreeHeartsRum,
      ageVerified21: Boolean(ageVerified21),
      paymentStatus: 'awaiting_verification',
      orderStatus: 'pending_payment',
      conversationId: convId,
      createdAt: now,
      updatedAt: now,
    };

    dbState.conversations.unshift(conv);
    dbState.orders.unshift(order);
    saveDb(dbState);

    const customerToken = signToken(
      { role: 'support_customer', conversationId: convId, email: order.email },
      1000 * 60 * 60 * 24 * 14
    );

    void generateAutoSupportReply(conv);

    res.json({
      order,
      conversationId: convId,
      conversationReference: convRef,
      customerToken,
    });
  });

  app.post('/api/desk/order-lookup', (req, res) => {
    const { orderReference, email } = req.body || {};
    if (typeof orderReference !== 'string' || typeof email !== 'string') {
      res.status(400).json({ error: 'Order reference and email are required.' });
      return;
    }
    const ord = dbState.orders.find(
      (o) =>
        o.orderReference.toUpperCase() === orderReference.trim().toUpperCase() &&
        o.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (!ord) {
      res.status(404).json({ error: 'No matching order found for that reference and email.' });
      return;
    }
    const conv = dbState.conversations.find((c) => c.id === ord.conversationId);
    const customerToken = conv
      ? signToken(
          { role: 'support_customer', conversationId: conv.id, email: ord.email },
          1000 * 60 * 60 * 24 * 14
        )
      : undefined;
    res.json({ order: ord, conversation: conv, customerToken });
  });

  app.post('/api/desk/fan-club', async (req, res) => {
    const b = req.body || {};
    if (!b.firstName || !b.lastName || !b.email || !b.contactNumber || !b.applicantSignature) {
      res.status(400).json({ error: 'Missing required Fan Club application fields.' });
      return;
    }

    const now = new Date().toISOString();
    const appId = `fc_${crypto.randomUUID().slice(0, 12)}`;
    const referenceCode = `DS-FC-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const convId = `conv_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
    const convRef = `DS-CHAT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const nextRenewal = new Date();
    nextRenewal.setMonth(nextRenewal.getMonth() + 1);

    const conv: SupportConversation = {
      id: convId,
      referenceCode: convRef,
      customerName: `${b.firstName} ${b.lastName}`.trim().slice(0, 120),
      customerPhone: String(b.contactNumber).trim().slice(0, 40),
      customerEmail: String(b.email).trim().slice(0, 200),
      category: 'Fan Club Applications',
      subject: `Fan Club Application ${referenceCode}`,
      status: 'open',
      linkedType: 'fan_club',
      linkedRef: referenceCode,
      unreadForAdmin: 1,
      unreadForCustomer: 0,
      humanReplied: false,
      createdAt: now,
      updatedAt: now,
      messages: [
        {
          id: `msg_${crypto.randomUUID().slice(0, 12)}`,
          senderRole: 'customer',
          senderName: `${b.firstName} ${b.lastName}`.trim(),
          text: `Fan Club Application Submitted: ${referenceCode}\nInitial One-Time Application Fee: $${dbState.settings.initialApplicationFee}\nMonthly Renewal: $${dbState.settings.monthlyRenewalFee}/month\nMonthly Charity Pledge: $${Number(
            b.charityPledgeAmount || 0
          )}\nElectronic Signature: ${b.applicantSignature}\nPurpose: ${b.purpose}`,
          attachments: [],
          createdAt: now,
          readByAdmin: false,
          readByCustomer: true,
        },
      ],
    };

    const appRecord: ServerFanClubApp = {
      id: appId,
      referenceCode,
      firstName: String(b.firstName).trim(),
      lastName: String(b.lastName).trim(),
      sex: String(b.sex || 'Prefer Not to Say'),
      dateOfBirth: String(b.dateOfBirth || ''),
      homeAddress: String(b.homeAddress || ''),
      city: String(b.city || ''),
      provinceState: String(b.provinceState || ''),
      country: String(b.country || ''),
      contactNumber: String(b.contactNumber).trim(),
      email: String(b.email).trim(),
      purpose: String(b.purpose || ''),
      photoAttachmentId: '',
      photoDataUrl: typeof b.photoDataUrl === 'string' ? b.photoDataUrl.slice(0, 240000) : '',
      initialApplicationFee: dbState.settings.initialApplicationFee,
      monthlyRenewalFee: dbState.settings.monthlyRenewalFee,
      billingFrequency: dbState.settings.billingFrequency,
      nextRenewalDate: nextRenewal.toISOString().slice(0, 10),
      autoRenewConsent: Boolean(b.autoRenewConsent),
      charityPledgeAmount: Number(b.charityPledgeAmount) || 0,
      charityRecipient: dbState.settings.verifiedCharityName,
      applicantSignature: String(b.applicantSignature).trim(),
      applicantSignedAt: now,
      managementSignature: '',
      managementSignedAt: '',
      renewalHistory: [],
      status: 'pending_review',
      conversationId: convId,
      createdAt: now,
      updatedAt: now,
    };

    dbState.conversations.unshift(conv);
    dbState.fanClubApplications.unshift(appRecord);
    saveDb(dbState);

    const customerToken = signToken(
      { role: 'support_customer', conversationId: convId, email: appRecord.email },
      1000 * 60 * 60 * 24 * 14
    );

    void generateAutoSupportReply(conv);

    res.json({
      application: appRecord,
      conversationId: convId,
      conversationReference: convRef,
      customerToken,
    });
  });

  app.post('/api/desk/bookings', async (req, res) => {
    const b = req.body || {};
    if (!b.fullName || !b.email || !b.phone || !b.venue || !b.preferredDate) {
      res.status(400).json({ error: 'Complete contact, venue, and date details are required.' });
      return;
    }

    const now = new Date().toISOString();
    const bookingId = `bk_${crypto.randomUUID().slice(0, 12)}`;
    const isSpecial = b.bookingType === 'special_event';
    const referenceCode = `${isSpecial ? 'DS-SE' : 'DS-MG'}-${crypto
      .randomBytes(3)
      .toString('hex')
      .toUpperCase()}`;
    const convId = `conv_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
    const convRef = `DS-CHAT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const category = isSpecial ? 'Special Event Bookings' : 'Meet & Greet Bookings';

    const conv: SupportConversation = {
      id: convId,
      referenceCode: convRef,
      customerName: String(b.fullName).trim().slice(0, 120),
      customerPhone: String(b.phone).trim().slice(0, 40),
      customerEmail: String(b.email).trim().slice(0, 200),
      category,
      subject: `${isSpecial ? 'Special Event' : 'Meet & Greet'} ${referenceCode}`,
      status: 'open',
      linkedType: 'booking',
      linkedRef: referenceCode,
      unreadForAdmin: 1,
      unreadForCustomer: 0,
      humanReplied: false,
      createdAt: now,
      updatedAt: now,
      messages: [
        {
          id: `msg_${crypto.randomUUID().slice(0, 12)}`,
          senderRole: 'customer',
          senderName: String(b.fullName).trim(),
          text: `Booking Request: ${referenceCode}\nType: ${
            isSpecial ? b.specialEventCategory : `Standard Meet & Greet (${b.hours} hrs @ $${b.hourlyRate}/hr)`
          }\nTotal Calculated Fee: $${Number(b.totalPrice).toLocaleString()}\nPreferred Date/Time: ${
            b.preferredDate
          } ${b.preferredTime}\nVenue: ${b.venue}, ${b.eventLocation} (${b.country})\nAccommodation: ${
            b.accommodationHotel
          } (${b.accommodationLocation})\nTransportation: ${b.transportationPlan}\nArrival/Departure: ${
            b.arrivalDeparturePlan
          }`,
          attachments: [],
          createdAt: now,
          readByAdmin: false,
          readByCustomer: true,
        },
      ],
    };

    const booking: ServerBooking = {
      id: bookingId,
      referenceCode,
      bookingType: isSpecial ? 'special_event' : 'standard_hourly',
      campaignId: String(b.campaignId || ''),
      fullName: String(b.fullName).trim(),
      email: String(b.email).trim(),
      phone: String(b.phone).trim(),
      country: String(b.country || ''),
      preferredDate: String(b.preferredDate),
      preferredTime: String(b.preferredTime || ''),
      hours: Number(b.hours) || 1,
      hourlyRate: Number(b.hourlyRate) || dbState.settings.hourlyRate,
      specialEventCategory: String(b.specialEventCategory || ''),
      totalPrice: Number(b.totalPrice) || 0,
      isExtendedReview: Boolean(b.isExtendedReview),
      eventLocation: String(b.eventLocation || ''),
      venue: String(b.venue || ''),
      attendees: Number(b.attendees) || 1,
      purpose: String(b.purpose || ''),
      accommodationHotel: String(b.accommodationHotel || ''),
      accommodationLocation: String(b.accommodationLocation || ''),
      transportationPlan: String(b.transportationPlan || ''),
      arrivalDeparturePlan: String(b.arrivalDeparturePlan || ''),
      additionalRequirements: String(b.additionalRequirements || ''),
      supportingDocNames: Array.isArray(b.supportingDocNames) ? b.supportingDocNames.slice(0, 5) : [],
      status: 'pending_availability',
      conversationId: convId,
      createdAt: now,
      updatedAt: now,
    };

    dbState.conversations.unshift(conv);
    dbState.bookings.unshift(booking);
    saveDb(dbState);

    const customerToken = signToken(
      { role: 'support_customer', conversationId: convId, email: booking.email },
      1000 * 60 * 60 * 24 * 14
    );

    void generateAutoSupportReply(conv);

    res.json({
      booking,
      conversationId: convId,
      conversationReference: convRef,
      customerToken,
    });
  });

  // -------------------------------------------------------------------------
  // Private QV Auth Routes (/api/qv/auth/*)
  // -------------------------------------------------------------------------
  app.get('/api/qv/auth/status', (req, res) => {
    const envPwd = process.env.QV_ADMIN_PASSWORD?.trim();
    const needsBootstrap = !envPwd && !dbState.qvAuth;
    const authenticated = getQvAdminFromReq(req);
    res.json({
      adminEmail: ADMIN_EMAIL,
      needsBootstrap,
      authenticated,
    });
  });

  app.post('/api/qv/auth/bootstrap', (req, res) => {
    const envPwd = process.env.QV_ADMIN_PASSWORD?.trim();
    if (envPwd || dbState.qvAuth) {
      res.status(409).json({ error: 'QV administrator password is already configured.' });
      return;
    }
    const { email, password } = req.body || {};
    if (
      typeof email !== 'string' ||
      email.trim().toLowerCase() !== ADMIN_EMAIL.toLowerCase() ||
      typeof password !== 'string' ||
      password.length < 8
    ) {
      res.status(400).json({
        error: `Use authorized administrator email (${ADMIN_EMAIL}) and a password of at least 8 characters.`,
      });
      return;
    }

    const { salt, hash } = hashSecret(password);
    const recoveryCode = `QV-REC-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const recovery = hashSecret(recoveryCode, salt);
    dbState.qvAuth = {
      salt,
      passwordHash: hash,
      recoveryCodeHash: recovery.hash,
    };
    saveDb(dbState);

    const token = signToken({ role: 'qv_admin', email: ADMIN_EMAIL });
    res.json({ token, recoveryCode });
  });

  app.post('/api/qv/auth/login', (req, res) => {
    const clientIp = req.ip || 'unknown';
    const attempt = loginAttempts.get(clientIp);
    if (attempt && attempt.lockedUntil > Date.now()) {
      res.status(429).json({ error: 'Too many login attempts. Try again in a few minutes.' });
      return;
    }

    const { email, password } = req.body || {};
    if (
      typeof email !== 'string' ||
      email.trim().toLowerCase() !== ADMIN_EMAIL.toLowerCase() ||
      typeof password !== 'string'
    ) {
      res.status(401).json({ error: 'Invalid administrator credentials.' });
      return;
    }

    const envPwd = process.env.QV_ADMIN_PASSWORD?.trim();
    let valid = false;

    if (envPwd) {
      const a = Buffer.from(password);
      const b = Buffer.from(envPwd);
      valid = a.length === b.length && crypto.timingSafeEqual(a, b);
    } else if (dbState.qvAuth) {
      valid = verifySecret(password, dbState.qvAuth.salt, dbState.qvAuth.passwordHash);
    }

    if (!valid) {
      const prev = loginAttempts.get(clientIp) || { count: 0, lockedUntil: 0 };
      const nextCount = prev.count + 1;
      loginAttempts.set(clientIp, {
        count: nextCount,
        lockedUntil: nextCount >= 5 ? Date.now() + 10 * 60 * 1000 : 0,
      });
      res.status(401).json({ error: 'Invalid administrator credentials.' });
      return;
    }

    loginAttempts.delete(clientIp);
    const token = signToken({ role: 'qv_admin', email: ADMIN_EMAIL });
    res.json({ token, email: ADMIN_EMAIL });
  });

  app.post('/api/qv/auth/recover', (req, res) => {
    if (process.env.QV_ADMIN_PASSWORD?.trim()) {
      res.status(400).json({ error: 'Password is managed via Settings > Secrets (QV_ADMIN_PASSWORD).' });
      return;
    }
    if (!dbState.qvAuth) {
      res.status(400).json({ error: 'No administrator credentials configured yet.' });
      return;
    }
    const { email, recoveryCode, newPassword } = req.body || {};
    if (
      typeof email !== 'string' ||
      email.trim().toLowerCase() !== ADMIN_EMAIL.toLowerCase() ||
      typeof recoveryCode !== 'string' ||
      typeof newPassword !== 'string' ||
      newPassword.length < 8
    ) {
      res.status(400).json({ error: 'Authorized email, recovery code, and 8+ character password required.' });
      return;
    }
    const validRecovery = verifySecret(
      recoveryCode.trim(),
      dbState.qvAuth.salt,
      dbState.qvAuth.recoveryCodeHash
    );
    if (!validRecovery) {
      res.status(403).json({ error: 'Invalid recovery code.' });
      return;
    }
    const { salt, hash } = hashSecret(newPassword);
    const nextCode = `QV-REC-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const nextRec = hashSecret(nextCode, salt);
    dbState.qvAuth = {
      salt,
      passwordHash: hash,
      recoveryCodeHash: nextRec.hash,
    };
    saveDb(dbState);
    const token = signToken({ role: 'qv_admin', email: ADMIN_EMAIL });
    res.json({ token, recoveryCode: nextCode });
  });

  // -------------------------------------------------------------------------
  // Protected QV Administration Routes
  // -------------------------------------------------------------------------
  const requireQvAdmin: express.RequestHandler = (req, res, next) => {
    if (!getQvAdminFromReq(req)) {
      res.status(401).json({ error: 'QV administrator authentication required.' });
      return;
    }
    next();
  };

  app.get('/api/qv/dashboard', requireQvAdmin, (_req, res) => {
    const unreadCustomerMessages = dbState.conversations.reduce(
      (sum, c) => sum + c.unreadForAdmin,
      0
    );
    const verifiedOrders = dbState.orders.filter((o) => o.paymentStatus === 'verified');
    const pendingPayments =
      dbState.orders.filter((o) => o.paymentStatus === 'awaiting_verification').length +
      dbState.fanClubApplications.filter((a) => a.status === 'pending_review').length;
    const salesTotal = verifiedOrders.reduce((sum, o) => sum + o.totalAmount, 0);

    const kpis = {
      totalVisitors: dbState.visitorCount,
      newFanRegistrations: dbState.fanClubApplications.filter((a) => a.status === 'pending_review')
        .length,
      totalApplications: dbState.fanClubApplications.length,
      activeMemberships: dbState.fanClubApplications.filter((a) => a.status === 'approved').length,
      pendingMemberships: dbState.fanClubApplications.filter(
        (a) => a.status === 'pending_review' || a.status === 'info_requested'
      ).length,
      membershipRenewals: dbState.fanClubApplications.reduce(
        (sum, a) => sum + a.renewalHistory.length,
        0
      ),
      pendingApplications: dbState.fanClubApplications.filter((a) => a.status === 'pending_review')
        .length,
      bookingEnquiries: dbState.bookings.length,
      meetGreetBookings: dbState.bookings.filter((b) => b.bookingType === 'standard_hourly').length,
      specialEventRequests: dbState.bookings.filter((b) => b.bookingType === 'special_event')
        .length,
      merchandiseOrders: dbState.orders.length,
      threeHeartsRumOrders: dbState.orders.filter((o) => o.hasThreeHeartsRum).length,
      pendingPayments,
      verifiedPayments: verifiedOrders.length,
      salesTotals: salesTotal,
      unreadCustomerMessages,
      productInventoryUnits: dbState.products.reduce((sum, p) => sum + p.stock, 0),
      activeCampaigns: 7 - dbState.settings.pausedCampaignIds.length,
      upcomingEvents: 4,
    };

    res.json({
      kpis,
      settings: dbState.settings,
      products: dbState.products,
      conversations: dbState.conversations,
      orders: dbState.orders,
      fanClubApplications: dbState.fanClubApplications,
      bookings: dbState.bookings,
    });
  });

  app.post('/api/qv/conversations/:id/status', requireQvAdmin, (req, res) => {
    const conv = dbState.conversations.find((c) => c.id === req.params.id);
    if (!conv) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    const { status, category, markRead } = req.body || {};
    if (status && ['open', 'in_review', 'awaiting_customer', 'closed'].includes(status)) {
      conv.status = status;
    }
    if (typeof category === 'string' && category.trim()) {
      conv.category = category.trim();
    }
    if (markRead) {
      conv.unreadForAdmin = 0;
      conv.messages.forEach((m) => {
        if (m.senderRole === 'customer') m.readByAdmin = true;
      });
    }
    conv.updatedAt = new Date().toISOString();
    saveDb(dbState);
    res.json({ conversation: conv });
  });

  app.post('/api/qv/orders/:id/verify', requireQvAdmin, (req, res) => {
    const order = dbState.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const { paymentStatus, orderStatus, note } = req.body || {};
    if (paymentStatus && ['awaiting_verification', 'verified', 'rejected'].includes(paymentStatus)) {
      order.paymentStatus = paymentStatus;
    }
    if (
      orderStatus &&
      ['pending_payment', 'processing', 'shipped', 'delivered', 'cancelled'].includes(orderStatus)
    ) {
      order.orderStatus = orderStatus;
    }
    order.updatedAt = new Date().toISOString();

    const conv = dbState.conversations.find((c) => c.id === order.conversationId);
    if (conv) {
      conv.messages.push({
        id: `msg_${crypto.randomUUID().slice(0, 12)}`,
        senderRole: 'admin',
        senderName: 'QV Administration',
        text: `Order ${order.orderReference} update — Payment Status: ${order.paymentStatus.toUpperCase()} · Order Status: ${order.orderStatus.toUpperCase()}.${
          note ? ` Note: ${String(note)}` : ''
        }`,
        attachments: [],
        createdAt: order.updatedAt,
        readByAdmin: true,
        readByCustomer: false,
      });
      conv.humanReplied = true;
      conv.unreadForCustomer += 1;
      conv.updatedAt = order.updatedAt;
    }

    saveDb(dbState);
    res.json({ order });
  });

  app.post('/api/qv/fan-club/:id/decision', requireQvAdmin, (req, res) => {
    const appRec = dbState.fanClubApplications.find((a) => a.id === req.params.id);
    if (!appRec) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }
    const { status, managementSignature, logRenewalNote } = req.body || {};
    const now = new Date().toISOString();

    if (
      status &&
      ['pending_review', 'approved', 'rejected', 'info_requested', 'cancelled'].includes(status)
    ) {
      appRec.status = status;
      if (status === 'approved') {
        appRec.managementSignature =
          typeof managementSignature === 'string' && managementSignature.trim()
            ? managementSignature.trim()
            : 'Depp Society Authorized Management';
        appRec.managementSignedAt = now;
      }
    }
    if (typeof logRenewalNote === 'string' && logRenewalNote.trim()) {
      appRec.renewalHistory.push({
        date: now.slice(0, 10),
        amount: appRec.monthlyRenewalFee,
        status: 'recorded',
        note: logRenewalNote.trim(),
      });
    }
    appRec.updatedAt = now;

    const conv = dbState.conversations.find((c) => c.id === appRec.conversationId);
    if (conv) {
      conv.messages.push({
        id: `msg_${crypto.randomUUID().slice(0, 12)}`,
        senderRole: 'admin',
        senderName: 'QV Administration',
        text: `Fan Club Application ${appRec.referenceCode} status updated to: ${appRec.status.toUpperCase()}.${
          appRec.managementSignature ? ` Counter-signed by ${appRec.managementSignature}.` : ''
        }`,
        attachments: [],
        createdAt: now,
        readByAdmin: true,
        readByCustomer: false,
      });
      conv.humanReplied = true;
      conv.unreadForCustomer += 1;
      conv.updatedAt = now;
    }

    saveDb(dbState);
    res.json({ application: appRec });
  });

  app.post('/api/qv/bookings/:id/decision', requireQvAdmin, (req, res) => {
    const bk = dbState.bookings.find((b) => b.id === req.params.id);
    if (!bk) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }
    const { status, note } = req.body || {};
    const now = new Date().toISOString();
    if (status && ['pending_availability', 'approved', 'declined', 'info_requested'].includes(status)) {
      bk.status = status;
    }
    bk.updatedAt = now;

    const conv = dbState.conversations.find((c) => c.id === bk.conversationId);
    if (conv) {
      conv.messages.push({
        id: `msg_${crypto.randomUUID().slice(0, 12)}`,
        senderRole: 'admin',
        senderName: 'QV Administration',
        text: `Booking ${bk.referenceCode} status updated to ${bk.status.toUpperCase()}.${
          note ? ` Management Note: ${String(note)}` : ''
        }`,
        attachments: [],
        createdAt: now,
        readByAdmin: true,
        readByCustomer: false,
      });
      conv.humanReplied = true;
      conv.unreadForCustomer += 1;
      conv.updatedAt = now;
    }

    saveDb(dbState);
    res.json({ booking: bk });
  });

  app.post('/api/qv/products', requireQvAdmin, (req, res) => {
    const p = req.body || {};
    if (!p.title || !p.category || typeof Number(p.price) !== 'number') {
      res.status(400).json({ error: 'Title, category, and price are required.' });
      return;
    }
    const newProduct: CatalogProductSeed = {
      id: `prod_${crypto.randomUUID().slice(0, 8)}`,
      title: String(p.title).trim(),
      category: p.category,
      categoryLabel: String(p.categoryLabel || p.category),
      price: Math.max(0, Number(p.price)),
      regionalNote: p.regionalNote ? String(p.regionalNote) : undefined,
      discountPercent:
        p.discountPercent !== undefined ? Math.max(0, Math.min(90, Number(p.discountPercent))) : undefined,
      stock: Math.max(0, Number(p.stock ?? 20)),
      featured: Boolean(p.featured),
      availability: p.availability || 'In Stock',
      image: String(p.image || PART2_ASSETS.hvCaricaturesTee),
      description: String(p.description || ''),
      details: Array.isArray(p.details) ? p.details : [],
      authorizedSeller: p.authorizedSeller ? String(p.authorizedSeller) : 'DEPP SOCIETY Curated',
      requiresAgeVerification: p.category === 'three-hearts-rum',
      dimensions: p.dimensions ? String(p.dimensions) : undefined,
      editionInfo: p.editionInfo ? String(p.editionInfo) : undefined,
      authenticityInfo: p.authenticityInfo ? String(p.authenticityInfo) : undefined,
      variants: Array.isArray(p.variants) && p.variants.length > 0 ? p.variants : ['Standard'],
    };
    dbState.products.unshift(newProduct);
    saveDb(dbState);
    res.json({ product: newProduct });
  });

  app.put('/api/qv/products/:id', requireQvAdmin, (req, res) => {
    const idx = dbState.products.findIndex((p) => p.id === req.params.id);
    if (idx < 0) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const updates = req.body || {};
    dbState.products[idx] = {
      ...dbState.products[idx],
      ...updates,
      id: dbState.products[idx].id,
      price:
        updates.price !== undefined ? Math.max(0, Number(updates.price)) : dbState.products[idx].price,
      stock:
        updates.stock !== undefined ? Math.max(0, Number(updates.stock)) : dbState.products[idx].stock,
    };
    saveDb(dbState);
    res.json({ product: dbState.products[idx] });
  });

  app.delete('/api/qv/products/:id', requireQvAdmin, (req, res) => {
    dbState.products = dbState.products.filter((p) => p.id !== req.params.id);
    saveDb(dbState);
    res.json({ ok: true });
  });

  app.put('/api/qv/config', requireQvAdmin, (req, res) => {
    const updates = req.body || {};
    dbState.settings = {
      ...dbState.settings,
      ...updates,
      initialApplicationFee:
        updates.initialApplicationFee !== undefined
          ? Math.max(0, Number(updates.initialApplicationFee))
          : dbState.settings.initialApplicationFee,
      monthlyRenewalFee:
        updates.monthlyRenewalFee !== undefined
          ? Math.max(0, Number(updates.monthlyRenewalFee))
          : dbState.settings.monthlyRenewalFee,
      hourlyRate:
        updates.hourlyRate !== undefined
          ? Math.max(50, Number(updates.hourlyRate))
          : dbState.settings.hourlyRate,
    };
    saveDb(dbState);
    res.json({ settings: dbState.settings });
  });

  // -------------------------------------------------------------------------
  // Server-Side Gemini AI Assistant inside QV
  // -------------------------------------------------------------------------
  app.post('/api/qv/ai/assist', requireQvAdmin, async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured yet. Configure it in Settings > Secrets to enable the QV Gemini Assistant.',
      });
      return;
    }

    const { task, prompt, conversationId } = req.body || {};
    let conversationContext = '';
    if (typeof conversationId === 'string' && conversationId) {
      const conv = dbState.conversations.find((c) => c.id === conversationId);
      if (conv) {
        conversationContext = `\nCONVERSATION (${conv.referenceCode} · ${conv.category} · ${conv.customerName}):\n${conv.messages
          .map((m) => `${m.senderRole.toUpperCase()}: ${m.text}`)
          .join('\n')}`;
      }
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Requested Task: ${String(task || 'draft_reply')}
Administrator Instruction / Draft:
${String(prompt || '')}
${conversationContext}`,
        config: {
          systemInstruction: `${buildGroundedContextPrompt()}

You are assisting the verified QV administrator directly. Provide clear, polished, luxury-grade text ready to copy or send. Never invent prices or commit to unauthorized appearances.`,
        },
      });
      res.json({ text: response.text ?? '' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gemini request failed.';
      res.status(500).json({ error: msg });
    }
  });

  // -------------------------------------------------------------------------
  // Vite / Static Asset Serving
  // -------------------------------------------------------------------------
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DEPP SOCIETY server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
