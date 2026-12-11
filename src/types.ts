export type ProductCategory =
  | 'three-hearts-rum'
  | 'hollywood-vampires'
  | 'jewellery'
  | 'bunnyman-never-fear-truth'
  | 'fan-club-merch'
  | 'art-collection'
  | 'memorabilia';

export interface Product {
  id: string;
  title: string;
  category: ProductCategory;
  categoryLabel: string;
  subCategory?: string;
  price: number;
  regionalNote?: string;
  stock?: number;
  featured?: boolean;
  availability: 'In Stock' | 'Allocated' | 'Limited Edition' | 'Authorized Partner Only';
  image: string;
  galleryImages?: string[];
  description: string;
  details: string[];
  authorizedSeller?: string;
  requiresAgeVerification?: boolean;
  dimensions?: string;
  editionInfo?: string;
  authenticityInfo?: string;
  variants?: string[];
  allowDirectBag?: boolean;
  discountPercent?: number;
}

export interface CartItem {
  productId: string;
  title: string;
  category: ProductCategory;
  categoryLabel: string;
  unitPrice: number;
  quantity: number;
  image: string;
  variant?: string;
}

export interface SeasonalCampaign {
  id: string;
  title: string;
  seasonLabel: string;
  headline: string;
  greetingTitle: string;
  message: string;
  bannerImage: string;
  startDate: string; // MM-DD
  endDate: string; // MM-DD
  accentTone: 'burgundy' | 'gold' | 'crimson' | 'noir';
  featuredProductIds?: string[];
  showMeetGreetCalculator?: boolean;
  active?: boolean;
}

export interface SeasonalCampaignOverride {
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

export interface SpecialEventCategory {
  id: string;
  title: string;
  price: number;
  pricingTier: 'Supplied Rate' | 'Proposed Starting Rate';
  description: string;
  includedScope: string;
}

export interface NewsItem {
  id: string;
  date: string;
  category: string;
  title: string;
  excerpt: string;
  image: string;
}

export interface SiteConfigData {
  heroTitle: string;
  heroTagline: string;
  heroWelcome: string;
  announcementBanner: string;
  initialApplicationFee: number; // $3,750 ONE-TIME application fee
  monthlyRenewalFee: number; // $200/month renewal fee
  membershipInitialFee: number; // backwards-compat alias for 3750
  recurringAmount: number; // backwards-compat alias for 200
  recurringConfirmed: boolean;
  billingFrequency: string;
  hourlyRate: number;
  verifiedCharityName: string;
  exclusiveBenefits: string[];
  membershipTerms: string[];
  activeCampaignOverride: string;
  pausedCampaignIds: string[];
  seasonalCampaignOverrides?: Record<string, SeasonalCampaignOverride>;
  featuredMovieFocus: 'ebenezer' | 'day-drinker';
  ebenezerPromoNote: string;
  dayDrinkerPromoNote: string;
  dayDrinkerReleaseDate: string;
  autoReplyEnabled: boolean;
  paymentInstructionsOverride: Record<string, string>;
  specialEventPrices: Record<string, number>;
  newsItems: NewsItem[];
}

export type ArtCollectionGroup =
  | 'bunnyman-genesis'
  | 'bunnyman-sculpture'
  | 'friends-heroes-1'
  | 'friends-heroes-2'
  | 'tarot'
  | 'let-the-light-in'
  | 'floral-series'
  | 'documented-prints'
  | 'earlier-portraits';

export interface ArtworkRecord {
  id: string;
  accessionNumber: string;
  title: string;
  year: string;
  collectionGroup: ArtCollectionGroup;
  collectionLabel: string;
  subject?: string;
  medium: string;
  dimensions: string;
  framingInfo: string;
  editionInfo: string;
  provenance: string;
  status: 'Available Allocation' | 'Exhibition / Enquiry Only' | 'SOLD OUT' | 'Private Archive / Not For Sale';
  verifiedPrice?: number;
  linkedStoreProductId?: string;
  image?: string;
  galleryImages?: { src: string; caption: string }[];
  platePalette?: {
    bg: string;
    accent: string;
    secondary: string;
    motif: 'portrait' | 'tarot' | 'floral' | 'bunnyman' | 'monograph' | 'collage';
  };
  description: string;
  featured?: boolean;
  recentlyAdded?: boolean;
}

export interface FanClubApplicationRecord {
  id: string;
  referenceCode: string;
  ownerUid: string;
  firstName: string;
  lastName: string;
  sex: 'Male' | 'Female' | 'Prefer Not to Say';
  dateOfBirth: string;
  homeAddress: string;
  city: string;
  provinceState: string;
  country: string;
  contactNumber: string;
  email: string;
  purpose: string;
  hasPhoto: boolean;
  photoFileName: string;
  membershipFee: number;
  recurringAmount: number;
  billingFrequency: string;
  nextRenewalDate: string;
  autoRenewConsent: boolean;
  charityPledgeAmount: number;
  charityRecipient: string;
  charityDisclosureAccepted: boolean;
  applicantSignature: string;
  applicantSignedAt: string;
  managementSignature: string;
  managementSignedAt: string;
  termsAccepted: boolean;
  cancellationRequested: boolean;
  cancellationReason: string;
  status: 'pending_review' | 'approved' | 'rejected' | 'info_requested' | 'cancelled';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MeetGreetBookingRecord {
  id: string;
  referenceCode: string;
  ownerUid: string;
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
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type NonCardPaymentMethod =
  | 'paypal'
  | 'cash_app'
  | 'chime'
  | 'international_wire'
  | 'local_bank_transfer';

export interface OrderRecord {
  id: string;
  orderReference: string;
  ownerUid: string;
  customerName: string;
  email: string;
  phone: string;
  country: string;
  deliveryAddress: string;
  billingAddress: string;
  shippingPreference: 'standard_insured' | 'express_courier' | 'white_glove_art';
  paymentMethod: NonCardPaymentMethod;
  paymentReference: string;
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
  paymentStatus: 'awaiting_verification' | 'verified' | 'rejected';
  orderStatus: 'pending_payment' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PaymentMethodConfig {
  id: NonCardPaymentMethod;
  label: string;
  countries: string[];
  processingWindow: string;
  instructionSummary: string;
}

export interface ChatAttachment {
  id: string;
  fileName: string;
  storedName: string;
  mimeType: string;
  size: number;
  isImage: boolean;
}

export interface ChatMessage {
  id: string;
  senderRole: 'customer' | 'admin' | 'ai_auto';
  senderName: string;
  text: string;
  attachments: ChatAttachment[];
  createdAt: string;
  readByAdmin: boolean;
  readByCustomer: boolean;
}

export interface SupportConversation {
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

export interface ServerOrder {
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

export interface ServerFanClubApp {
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
  initialApplicationFee: number;
  monthlyRenewalFee: number;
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

export interface ServerBooking {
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
