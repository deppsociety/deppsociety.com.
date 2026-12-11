import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { AlertCircle, CheckCircle2, FileCheck, Headphones, Lock, ShoppingBag, Upload, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { ASSETS } from '../data/catalog';
import { SUPPORTED_COUNTRIES } from '../data/campaigns';
import { FanClubApplicationRecord, Product } from '../types';
import { SafeImage } from '../components/SafeImage';
import { ProductCard } from '../components/ProductCard';
import { ProductDetailModal } from './StorePages';
import { SUPPORT_SESSION_KEY } from './SupportAndContactPages';

function FanClubSubNav({ active }: { active: 'club' | 'membership' | 'registration' }) {
  const tabs = [
    { key: 'club', label: 'Fan Club Overview', to: '/fan-club' },
    { key: 'membership', label: 'Membership & Renewals', to: '/membership' },
    { key: 'registration', label: 'Fan Registration Form', to: '/fan-registration' },
  ] as const;
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C9A45C]/20 pb-5">
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link
            key={t.key}
            to={t.to}
            className={`px-4 py-2 text-xs font-medium uppercase tracking-wider transition-colors whitespace-nowrap ${
              active === t.key
                ? 'bg-[#C9A45C] text-[#09090B]'
                : 'bg-[#141418] text-[#B8B0A0] border border-[#C9A45C]/20 hover:border-[#C9A45C] hover:text-[#F4EFE6]'
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>
      <Link
        to="/support"
        className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#C9A45C]/40 text-xs font-semibold uppercase tracking-wider text-[#F4EFE6] hover:border-[#C9A45C] hover:text-[#C9A45C] whitespace-nowrap"
      >
        <Headphones className="w-3.5 h-3.5 text-[#C9A45C]" />
        <span>CUSTOMER SUPPORT</span>
      </Link>
    </div>
  );
}

function ExclusiveFanClubMerchSection({ onInspect }: { onInspect: (product: Product) => void }) {
  const { catalogProducts } = useApp();
  const fanMerch = catalogProducts.filter((p) => p.category === 'fan-club-merch');

  return (
    <section className="space-y-8 pt-4">
      <div className="bg-gradient-to-r from-[#5E1B24]/60 via-[#141418] to-[#141418] border border-[#C9A45C]/35 p-7 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-5 aspect-[4/3] bg-[#09090B] overflow-hidden border border-[#C9A45C]/20">
          <SafeImage
            src={ASSETS.jdfcBanner}
            alt="Johnny Depp's Fan Club official branded merchandise collection"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-7 space-y-4">
          <p className="text-xs tracking-[0.22em] uppercase text-[#C9A45C]">
            JOHNNY DEPP&apos;S FAN CLUB · OFFICIAL BRANDED MERCHANDISE
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F4EFE6]">
            JOHNNY DEPP&apos;S FAN CLUB COLLECTION
          </h2>
          <p className="text-sm text-[#E5DEC9] leading-relaxed">
            Every apparel item, embroidered cap, matte ceramic coffee mug, solid walnut certificate
            frame, gold-foil poster, lapel pin, and collector gift box carries exact{' '}
            <strong className="text-[#C9A45C]">JOHNNY DEPP&apos;S FAN CLUB</strong> official
            insignia. Select any individual edition below for dedicated photography, sizing, and
            direct in-site checkout.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/fan-registration"
              className="px-5 py-2.5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B]"
            >
              Join Official Fan Club
            </Link>
            <Link
              to="/cart"
              className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#C9A45C]/45 text-xs font-semibold uppercase tracking-wider text-[#F4EFE6] hover:border-[#C9A45C]"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#C9A45C]" />
              <span>View Shopping Cart</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {fanMerch.map((item) => (
          <ProductCard key={item.id} product={item} onInspect={onInspect} />
        ))}
      </div>
    </section>
  );
}

export function FanClubPage() {
  const { siteConfig } = useApp();
  const [selectedMerch, setSelectedMerch] = useState<Product | null>(null);

  return (
    <div className="bg-[#09090B] text-[#F4EFE6] py-14 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <FanClubSubNav active="club" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-[#141418] border border-[#C9A45C]/25">
          <div className="lg:col-span-6 p-8 lg:p-10 space-y-5">
            <p className="text-xs tracking-[0.22em] uppercase text-[#C9A45C]">
              Official Community Overview
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F4EFE6]">
              Depp Society Fan Club
            </h1>
            <p className="text-sm sm:text-base text-[#B8B0A0] leading-relaxed">
              The fan club is a special community for genuine supporters. Membership recognizes your
              patronage across verified gatherings, apparel releases, and eligible events without
              promising unauthorized private celebrity meetings.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/fan-registration"
                className="px-6 py-3 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B]"
              >
                Begin Application
              </Link>
              <Link
                to="/membership"
                className="px-6 py-3 border border-[#C9A45C]/40 text-[#F4EFE6] text-xs font-semibold uppercase tracking-wider hover:border-[#C9A45C]"
              >
                Fee &amp; Renewal Policy
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6 min-h-[300px] bg-[#09090B]">
            <SafeImage
              src={ASSETS.heroTheater}
              alt="Depp Society Fan Club private screening salon"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-[#141418] border border-[#C9A45C]/20 p-7 space-y-4">
            <h2 className="font-serif text-2xl text-[#F4EFE6]">Authorized Club Benefits</h2>
            <ul className="space-y-2.5 text-sm text-[#B8B0A0] list-disc pl-5">
              {siteConfig.exclusiveBenefits.map((benefit) => (
                <li key={benefit}>{benefit}</li>
              ))}
            </ul>
            <p className="text-xs text-[#B8B0A0]/80 pt-2 border-t border-[#C9A45C]/15">
              All benefits are subject to verification, scheduling availability, and written
              management authorization. Personal celebrity meetings require a separate Meet &amp;
              Greet booking approval.
            </p>
          </div>

          <div className="bg-[#141418] border border-[#C9A45C]/20 p-7 space-y-4">
            <h2 className="font-serif text-2xl text-[#F4EFE6]">Membership Billing Structure</h2>
            <div className="space-y-3 text-sm text-[#B8B0A0]">
              <div className="flex justify-between py-2 border-b border-[#C9A45C]/15">
                <span>One-Time Application Fee</span>
                <span className="font-mono text-[#C9A45C] tabular-nums">
                  ${siteConfig.initialApplicationFee.toLocaleString()} (One-Time Only)
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#C9A45C]/15">
                <span>Monthly Renewal Fee</span>
                <span className="font-mono text-[#F4EFE6] tabular-nums">
                  ${siteConfig.monthlyRenewalFee.toLocaleString()} / month
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#C9A45C]/15">
                <span>Renewal Cadence</span>
                <span className="text-[#F4EFE6]">Automatic Monthly (Cancel Anytime)</span>
              </div>
              <div className="flex justify-between py-2">
                <span>Monthly Charity Pledge</span>
                <span className="text-[#F4EFE6]">Applicant-Specified ($)</span>
              </div>
            </div>
          </div>
        </div>

        <ExclusiveFanClubMerchSection onInspect={setSelectedMerch} />
      </div>

      <ProductDetailModal product={selectedMerch} onClose={() => setSelectedMerch(null)} />
    </div>
  );
}

export function MembershipPage() {
  const { user, authReady, siteConfig, notify } = useApp();
  const [applications, setApplications] = useState<FanClubApplicationRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [selectedMerch, setSelectedMerch] = useState<Product | null>(null);

  const loadMyApplications = async () => {
    if (!user || !user.emailVerified) return;
    setLoading(true);
    try {
      const q = query(
        collection(db, 'fanClubApplications'),
        where('ownerUid', '==', user.uid),
        orderBy('createdAt', 'desc'),
        limit(10)
      );
      const snap = await getDocs(q);
      setApplications(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FanClubApplicationRecord, 'id'>) }))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'fanClubApplications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authReady && user?.emailVerified) {
      loadMyApplications();
    }
  }, [authReady, user?.uid]);

  const handleCancelMembership = async (app: FanClubApplicationRecord) => {
    if (!user) return;
    setCancellingId(app.id);
    try {
      const ref = doc(db, 'fanClubApplications', app.id);
      await updateDoc(ref, {
        cancellationRequested: true,
        cancellationReason: (cancelReason.trim() || 'Patron requested cancellation').slice(0, 500),
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      notify(`Cancellation recorded for ${app.referenceCode}.`);
      setCancelReason('');
      await loadMyApplications();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `fanClubApplications/${app.id}`);
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="bg-[#09090B] text-[#F4EFE6] py-14 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <FanClubSubNav active="membership" />

        <div className="space-y-4">
          <p className="text-xs tracking-[0.22em] uppercase text-[#C9A45C]">
            Billing, Renewal &amp; Cancellation Governance
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F4EFE6]">
            Membership &amp; Renewal Management
          </h1>
          <p className="text-sm sm:text-base text-[#B8B0A0] max-w-3xl leading-relaxed">
            Applicants pay a <strong className="text-[#F4EFE6]">$3,750 one-time application fee</strong>{' '}
            upon joining. Once active, membership renews automatically each month at{' '}
            <strong className="text-[#C9A45C]">${siteConfig.monthlyRenewalFee.toLocaleString()} per month</strong>{' '}
            unless cancelled. The $3,750 fee never repeats monthly.
          </p>
        </div>

        {/* Fee & Recurring Disclosure Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#141418] border border-[#C9A45C]/25 p-6 space-y-2">
            <p className="text-xs text-[#C9A45C]">One-Time Application Fee</p>
            <p className="font-mono text-3xl text-[#F4EFE6] tabular-nums">
              ${siteConfig.initialApplicationFee.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-xs text-[#B8B0A0]">
              Paid once on initial Fan Club application—never billed as a recurring monthly fee.
            </p>
          </div>
          <div className="bg-[#141418] border border-[#C9A45C]/25 p-6 space-y-2">
            <p className="text-xs text-[#C9A45C]">Monthly Membership Renewal</p>
            <p className="font-mono text-3xl text-[#C9A45C] tabular-nums">
              ${siteConfig.monthlyRenewalFee.toLocaleString('en-US', { minimumFractionDigits: 2 })} / mo
            </p>
            <p className="text-xs text-[#B8B0A0]">
              Recurring monthly membership charge after initial enrollment unless cancelled.
            </p>
          </div>
          <div className="bg-[#141418] border border-[#C9A45C]/25 p-6 space-y-2">
            <p className="text-xs text-[#C9A45C]">Monthly Charity Pledge</p>
            <p className="font-serif text-2xl text-[#F4EFE6]">Applicant Specified</p>
            <p className="text-xs text-[#B8B0A0]">
              Separated from application and renewal fees. Beneficiary: {siteConfig.verifiedCharityName}.
            </p>
          </div>
        </div>

        {/* Exclusive Fan Club Merch inside Membership page too */}
        <ExclusiveFanClubMerchSection onInspect={setSelectedMerch} />

        {/* Dedicated Cancellation Policy */}
        <div className="bg-[#141418] border border-[#C9A45C]/25 p-8 space-y-5">
          <h2 className="font-serif text-3xl text-[#F4EFE6]">Dedicated Cancellation Policy</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-[#B8B0A0] leading-relaxed">
            <div className="space-y-2">
              <h3 className="text-[#F4EFE6] font-medium">How to Cancel &amp; Submit a Request</h3>
              <p>
                Signed-in members may cancel below or any member may request cancellation anytime
                through our private{' '}
                <Link to="/support" className="text-[#C9A45C] underline">
                  CUSTOMER SUPPORT
                </Link>{' '}
                chat referencing their Fan Club Reference Code (DS-FC-...).
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-[#F4EFE6] font-medium">Effective Date &amp; Benefits Impact</h3>
              <p>
                Cancellation halts all future $200/month automatic renewals immediately upon
                confirmation. Existing approved benefits remain active through the end of the
                current paid billing cycle.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-[#F4EFE6] font-medium">Refund Eligibility</h3>
              <p>
                One-time $3,750 application fees for applications declined by management are eligible
                for full refund review within 14 business days under our{' '}
                <Link to="/policies/refund" className="text-[#C9A45C] underline">
                  Refund Policy
                </Link>
                .
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-[#F4EFE6] font-medium">Renewal Notifications</h3>
              <p>
                Patrons receive advance renewal notices prior to each $200 monthly cycle. If a
                renewal payment fails, a 7-day grace window applies before suspension.
              </p>
            </div>
          </div>
        </div>

        {/* Member Records & Renewal Dashboard */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-serif text-3xl text-[#F4EFE6]">
              Membership Records &amp; Support
            </h2>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/support"
                className="px-4 py-2 border border-[#C9A45C]/40 text-[#F4EFE6] text-xs font-semibold uppercase tracking-wider hover:border-[#C9A45C]"
              >
                CUSTOMER SUPPORT
              </Link>
              <Link
                to="/fan-registration"
                className="px-4 py-2 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B]"
              >
                New Application
              </Link>
            </div>
          </div>

          {!user?.emailVerified ? (
            <div className="bg-[#141418] border border-[#C9A45C]/25 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-[#B8B0A0]">
                Applied without Google Sign-In? Use your Conversation or Fan Club Reference inside{' '}
                <strong className="text-[#F4EFE6]">CUSTOMER SUPPORT</strong> to review renewals or
                request cancellation privately.
              </p>
              <Link
                to="/support"
                className="px-5 py-2.5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider whitespace-nowrap"
              >
                Open Private Support Chat
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {loading ? (
                <p className="text-sm text-[#B8B0A0]">Loading your membership records...</p>
              ) : applications.length === 0 ? (
                <div className="bg-[#141418] border border-[#C9A45C]/20 p-6 text-sm text-[#B8B0A0]">
                  No synced Google records found for {user.email}. If you submitted your
                  application directly without Google Sign-In, open your private thread in{' '}
                  <Link to="/support" className="text-[#C9A45C] underline">
                    CUSTOMER SUPPORT
                  </Link>
                  .
                </div>
              ) : (
                applications.map((app) => (
                  <div
                    key={app.id}
                    className="bg-[#141418] border border-[#C9A45C]/30 p-6 space-y-5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#C9A45C]/15 pb-4">
                      <div>
                        <p className="text-xs font-mono text-[#C9A45C]">
                          Reference: {app.referenceCode}
                        </p>
                        <h3 className="font-serif text-2xl text-[#F4EFE6]">
                          {app.firstName} {app.lastName}
                        </h3>
                      </div>
                      <span className="text-xs font-mono uppercase px-3 py-1.5 bg-[#09090B] border border-[#C9A45C]/40 text-[#F4EFE6]">
                        Status: {app.status.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                      <div>
                        <span className="text-[#B8B0A0]">One-Time Application Fee</span>
                        <p className="font-mono text-sm text-[#F4EFE6] mt-1 tabular-nums">
                          ${app.membershipFee.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <span className="text-[#B8B0A0]">Monthly Renewal / Charity</span>
                        <p className="font-mono text-sm text-[#C9A45C] mt-1 tabular-nums">
                          ${siteConfig.monthlyRenewalFee}/mo + ${app.charityPledgeAmount}/mo charity
                        </p>
                      </div>
                      <div>
                        <span className="text-[#B8B0A0]">Next Renewal Date</span>
                        <p className="font-mono text-sm text-[#F4EFE6] mt-1">
                          {app.status === 'cancelled' ? 'Cancelled' : app.nextRenewalDate}
                        </p>
                      </div>
                      <div>
                        <span className="text-[#B8B0A0]">Management Signature</span>
                        <p className="text-sm text-[#F4EFE6] mt-1">
                          {app.managementSignature
                            ? `${app.managementSignature} (${app.managementSignedAt})`
                            : 'Awaiting Management Approval'}
                        </p>
                      </div>
                    </div>

                    {app.status !== 'cancelled' && app.status !== 'rejected' && (
                      <div className="pt-4 border-t border-[#C9A45C]/15 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                        <input
                          type="text"
                          value={cancelReason}
                          onChange={(e) => setCancelReason(e.target.value)}
                          placeholder="Optional reason for cancellation request"
                          className="flex-1 bg-[#09090B] border border-[#C9A45C]/25 px-3 py-2 text-xs text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={cancellingId === app.id}
                          onClick={() => handleCancelMembership(app)}
                          className="px-4 py-2 bg-[#5E1B24] border border-[#8A2A37] text-xs font-semibold uppercase tracking-wider text-[#F4EFE6] hover:bg-[#74222D] disabled:opacity-50 whitespace-nowrap"
                        >
                          {cancellingId === app.id
                            ? 'Cancelling...'
                            : 'Cancel Automatic Renewal'}
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      <ProductDetailModal product={selectedMerch} onClose={() => setSelectedMerch(null)} />
    </div>
  );
}

export function FanRegistrationPage() {
  const { user, siteConfig, notify } = useApp();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [sex, setSex] = useState<'Male' | 'Female' | 'Prefer Not to Say'>('Prefer Not to Say');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [homeAddress, setHomeAddress] = useState('');
  const [city, setCity] = useState('');
  const [provinceState, setProvinceState] = useState('');
  const [country, setCountry] = useState('United States');
  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [purpose, setPurpose] = useState('');

  // 2x2 Private Passport Photo
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [photoMimeType, setPhotoMimeType] = useState<'image/jpeg' | 'image/png'>('image/jpeg');
  const [photoFileName, setPhotoFileName] = useState('');
  const [photoError, setPhotoError] = useState('');

  // Charity Pledge & Disclosures
  const [charityPledgeAmount, setCharityPledgeAmount] = useState('100');
  const [autoRenewConsent, setAutoRenewConsent] = useState(false);
  const [charityDisclosureAccepted, setCharityDisclosureAccepted] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Signatures
  const [applicantSignature, setApplicantSignature] = useState('');
  const [applicantDate, setApplicantDate] = useState(
    () => new Date().toISOString().slice(0, 10)
  );

  // Review / Submission state
  const [reviewMode, setReviewMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<{
    referenceCode: string;
    conversationReference: string;
    submittedAt: string;
  } | null>(null);

  useEffect(() => {
    if (user?.email && !email) setEmail(user.email);
  }, [user?.email]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhotoError('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'image/jpeg' && file.type !== 'image/png') {
      setPhotoError('Please upload a JPEG or PNG passport-style photograph.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError('Original image must be under 5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 400;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);

        const targetMime: 'image/jpeg' | 'image/png' =
          file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        let compressed = canvas.toDataURL(targetMime, 0.82);
        if (compressed.length > 200000) {
          compressed = canvas.toDataURL('image/jpeg', 0.72);
          setPhotoMimeType('image/jpeg');
        } else {
          setPhotoMimeType(targetMime);
        }

        if (compressed.length > 215000) {
          setPhotoError('Compressed photograph still exceeds storage limit. Please choose a simpler photo.');
          return;
        }
        setPhotoDataUrl(compressed);
        setPhotoFileName(file.name.slice(0, 150));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const validateBeforeReview = (): boolean => {
    setFormError('');
    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !dateOfBirth ||
      !homeAddress.trim() ||
      !city.trim() ||
      !provinceState.trim() ||
      !country.trim() ||
      !contactNumber.trim() ||
      !email.trim() ||
      !purpose.trim()
    ) {
      setFormError('Please complete all required applicant information fields.');
      return false;
    }
    if (!photoDataUrl) {
      setFormError('Please upload your 2x2 passport-style photograph.');
      return false;
    }
    const pledgeNum = Number(charityPledgeAmount);
    if (Number.isNaN(pledgeNum) || pledgeNum < 0) {
      setFormError('Please specify a valid monthly charity pledge amount ($).');
      return false;
    }
    if (!autoRenewConsent || !charityDisclosureAccepted || !termsAccepted) {
      setFormError(
        'You must confirm the $3,750 one-time / $200 monthly renewal disclosure, charity disclosure, and all five Terms & Conditions.'
      );
      return false;
    }
    if (!applicantSignature.trim()) {
      setFormError('Please enter your electronic Applicant Signature.');
      return false;
    }
    return true;
  };

  const handleSubmitApplication = async () => {
    if (!validateBeforeReview()) return;
    setSubmitting(true);
    setFormError('');

    try {
      const resp = await fetch('/api/desk/fan-club', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          sex,
          dateOfBirth,
          homeAddress: homeAddress.trim(),
          city: city.trim(),
          provinceState: provinceState.trim(),
          country: country.trim(),
          contactNumber: contactNumber.trim(),
          email: email.trim(),
          purpose: purpose.trim(),
          photoDataUrl,
          autoRenewConsent: true,
          charityPledgeAmount: Number(charityPledgeAmount) || 0,
          applicantSignature: applicantSignature.trim(),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setFormError(data.error || 'Unable to submit Fan Club application.');
        return;
      }

      sessionStorage.setItem(
        SUPPORT_SESSION_KEY,
        JSON.stringify({
          conversationId: data.conversationId,
          customerToken: data.customerToken,
          referenceCode: data.conversationReference,
        })
      );

      // Optional Firestore sync when already Google signed in
      if (user?.emailVerified) {
        try {
          const applicationId = data.application.id;
          const batch = writeBatch(db);
          batch.set(doc(db, 'fanClubApplications', applicationId), {
            referenceCode: data.application.referenceCode,
            ownerUid: user.uid,
            firstName: firstName.trim().slice(0, 80),
            lastName: lastName.trim().slice(0, 80),
            sex,
            dateOfBirth: dateOfBirth.slice(0, 20),
            homeAddress: homeAddress.trim().slice(0, 250),
            city: city.trim().slice(0, 100),
            provinceState: provinceState.trim().slice(0, 100),
            country: country.trim().slice(0, 100),
            contactNumber: contactNumber.trim().slice(0, 40),
            email: email.trim().slice(0, 200),
            purpose: purpose.trim().slice(0, 2000),
            hasPhoto: true,
            photoFileName: photoFileName || 'passport-photo.jpg',
            membershipFee: siteConfig.initialApplicationFee,
            recurringAmount: siteConfig.monthlyRenewalFee,
            billingFrequency: siteConfig.billingFrequency.slice(0, 60),
            nextRenewalDate: data.application.nextRenewalDate,
            autoRenewConsent: true,
            charityPledgeAmount: Number(charityPledgeAmount) || 0,
            charityRecipient: siteConfig.verifiedCharityName.slice(0, 200),
            charityDisclosureAccepted: true,
            applicantSignature: applicantSignature.trim().slice(0, 160),
            applicantSignedAt: `${applicantDate}T${new Date().toISOString().slice(11, 19)}Z`,
            managementSignature: '',
            managementSignedAt: '',
            termsAccepted: true,
            cancellationRequested: false,
            cancellationReason: '',
            status: 'pending_review',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'fanClubApplications', applicationId, 'privateMedia', 'passport'), {
            ownerUid: user.uid,
            mimeType: photoMimeType,
            dataUrl: photoDataUrl,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          await batch.commit();
        } catch {
          // Non-fatal; Customer Support Desk already holds complete dossier
        }
      }

      setSubmittedRef({
        referenceCode: data.application.referenceCode,
        conversationReference: data.conversationReference,
        submittedAt: new Date().toLocaleString(),
      });
      notify(
        `Fan Club Application ${data.application.referenceCode} sent to Customer Support Desk & QV.`
      );
    } catch {
      setFormError('Network error while submitting application.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="bg-[#09090B] text-[#F4EFE6] py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="bg-[#141418] border border-[#C9A45C]/40 p-8 sm:p-10 space-y-5">
            <div className="flex items-center gap-3 text-[#C9A45C]">
              <CheckCircle2 className="w-7 h-7" />
              <span className="text-xs uppercase tracking-widest">Application Received</span>
            </div>
            <h1 className="font-serif text-4xl text-[#F4EFE6]">
              Membership Application Submitted
            </h1>
            <p className="text-sm text-[#B8B0A0] leading-relaxed">
              Your private Fan Club Registration and 2x2 identification photograph have been sent
              directly to the Customer Support Desk. A dedicated private chat thread has also been
              opened for your application.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#09090B] border border-[#C9A45C]/20 p-4 text-xs">
              <div>
                <span className="text-[#B8B0A0]">Application Reference</span>
                <p className="font-mono text-sm text-[#C9A45C] mt-1">{submittedRef.referenceCode}</p>
              </div>
              <div>
                <span className="text-[#B8B0A0]">Support Chat Thread</span>
                <p className="font-mono text-sm text-[#F4EFE6] mt-1">
                  {submittedRef.conversationReference}
                </p>
              </div>
              <div>
                <span className="text-[#B8B0A0]">Status</span>
                <p className="text-sm text-[#F4EFE6] mt-1">Pending Management Review</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/support')}
                className="px-6 py-2.5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B]"
              >
                Open Private Support Chat
              </button>
              <Link
                to="/membership"
                className="px-5 py-2.5 border border-[#C9A45C]/40 text-[#F4EFE6] text-xs font-semibold uppercase tracking-wider"
              >
                View Membership Details
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#09090B] text-[#F4EFE6] py-14 lg:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <FanClubSubNav active="registration" />

        <div className="space-y-4 border-b border-[#C9A45C]/20 pb-8">
          <p className="text-xs tracking-[0.22em] uppercase text-[#C9A45C]">
            Official Application Document · No Google Account Required
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F4EFE6]">
            Fan Club Membership Registration
          </h1>
          <p className="text-sm text-[#B8B0A0] leading-relaxed max-w-3xl">
            The fan club is a special community for genuine supporters. Complete all sections below:
            one-time application fee of ${siteConfig.initialApplicationFee.toLocaleString()}, followed
            by ${siteConfig.monthlyRenewalFee.toLocaleString()} per month renewal unless cancelled.
          </p>
        </div>

        {!reviewMode ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (validateBeforeReview()) setReviewMode(true);
            }}
            className="space-y-10"
          >
            {/* Section A + C: Overview & 2x2 Private Photograph */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-[#141418] border border-[#C9A45C]/25 p-6 sm:p-8">
              <div className="lg:col-span-8 space-y-4">
                <h2 className="font-serif text-2xl text-[#F4EFE6]">
                  A. Club Overview &amp; Stated Benefits
                </h2>
                <ul className="space-y-2 text-sm text-[#B8B0A0] list-disc pl-5">
                  {siteConfig.exclusiveBenefits.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C9A45C]">
                    2 × 2 Applicant Photo
                  </h3>
                  <Lock className="w-3.5 h-3.5 text-[#C9A45C]" />
                </div>
                <div className="aspect-square max-w-[200px] bg-[#09090B] border border-dashed border-[#C9A45C]/45 flex items-center justify-center overflow-hidden">
                  {photoDataUrl ? (
                    <img
                      src={photoDataUrl}
                      alt="2x2 Applicant Passport Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-4 space-y-1">
                      <Upload className="w-6 h-6 text-[#C9A45C] mx-auto" />
                      <p className="text-xs text-[#B8B0A0]">2×2 Passport Portrait</p>
                      <p className="text-[11px] text-[#B8B0A0]/70">JPEG or PNG (Max 5MB)</p>
                    </div>
                  )}
                </div>
                <label className="inline-block px-4 py-2 bg-[#1C1C22] border border-[#C9A45C]/40 text-xs text-[#F4EFE6] hover:border-[#C9A45C] cursor-pointer">
                  <span>{photoDataUrl ? 'Replace Photograph' : 'Upload Photograph'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                </label>
                {photoError && <p className="text-xs text-[#DFBE7B]">{photoError}</p>}
                <p className="text-[11px] text-[#B8B0A0]/80">
                  Private Storage: Never displayed publicly; visible strictly to authorized
                  administrators.
                </p>
              </div>
            </section>

            {/* Section B: Applicant Information */}
            <section className="bg-[#141418] border border-[#C9A45C]/25 p-6 sm:p-8 space-y-6">
              <h2 className="font-serif text-2xl text-[#F4EFE6]">B. Applicant Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">First Name *</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">Last Name *</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">Sex *</label>
                  <select
                    value={sex}
                    onChange={(e) =>
                      setSex(e.target.value as 'Male' | 'Female' | 'Prefer Not to Say')
                    }
                    className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Prefer Not to Say">Prefer Not to Say</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">Date of Birth *</label>
                  <input
                    type="date"
                    required
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">Home Address *</label>
                  <input
                    type="text"
                    required
                    value={homeAddress}
                    onChange={(e) => setHomeAddress(e.target.value)}
                    className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">City *</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">
                    Province or State *
                  </label>
                  <input
                    type="text"
                    required
                    value={provinceState}
                    onChange={(e) => setProvinceState(e.target.value)}
                    className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">Country *</label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                  >
                    {SUPPORTED_COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">Contact Number *</label>
                  <input
                    type="tel"
                    required
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">
                    Purpose for Joining the Fan Club *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                  />
                </div>
              </div>
            </section>

            {/* Section C: $3,750 One-Time + $200/Month Renewal */}
            <section className="bg-[#141418] border border-[#C9A45C]/25 p-6 sm:p-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-[#C9A45C]/15 pb-4">
                <h2 className="font-serif text-2xl text-[#F4EFE6]">
                  C. Membership Fee ($3,750 One-Time) &amp; Monthly Renewal ($200/Month)
                </h2>
                <span className="font-mono text-xl text-[#C9A45C] tabular-nums">
                  ${siteConfig.initialApplicationFee.toLocaleString()} ONE-TIME
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs bg-[#09090B] border border-[#C9A45C]/15 p-4">
                <div>
                  <span className="text-[#B8B0A0]">Initial Application Fee</span>
                  <p className="font-mono text-base text-[#F4EFE6] mt-1 tabular-nums">
                    ${siteConfig.initialApplicationFee.toLocaleString()}.00 (One-Time)
                  </p>
                </div>
                <div>
                  <span className="text-[#B8B0A0]">Monthly Renewal Fee</span>
                  <p className="font-mono text-base text-[#C9A45C] mt-1 tabular-nums">
                    ${siteConfig.monthlyRenewalFee.toLocaleString()}.00 / month
                  </p>
                </div>
                <div>
                  <span className="text-[#B8B0A0]">Renewal Schedule</span>
                  <p className="text-sm text-[#F4EFE6] mt-1">Auto-Renews Monthly</p>
                </div>
                <div>
                  <span className="text-[#B8B0A0]">Cancellation &amp; Refunds</span>
                  <p className="text-sm text-[#C9A45C] mt-1">
                    <Link to="/membership" className="underline">
                      View Policy
                    </Link>
                  </p>
                </div>
              </div>

              <p className="text-sm text-[#B8B0A0] leading-relaxed">
                The initial ${siteConfig.initialApplicationFee.toLocaleString()} fee is a{' '}
                <strong className="text-[#F4EFE6]">one-time application fee</strong> and never
                recurs monthly. Ongoing membership renews automatically at{' '}
                <strong className="text-[#C9A45C]">
                  ${siteConfig.monthlyRenewalFee.toLocaleString()} per month
                </strong>{' '}
                unless cancelled.
              </p>

              <label className="flex items-start gap-3 text-sm text-[#F4EFE6] cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoRenewConsent}
                  onChange={(e) => setAutoRenewConsent(e.target.checked)}
                  className="mt-1 accent-[#C9A45C]"
                />
                <span>
                  I acknowledge the one-time ${siteConfig.initialApplicationFee.toLocaleString()}{' '}
                  application fee and consent to the ${siteConfig.monthlyRenewalFee.toLocaleString()}{' '}
                  per month automatic renewal unless cancelled.
                </span>
              </label>
            </section>

            {/* Section D: Monthly Charity Pledge */}
            <section className="bg-[#141418] border border-[#C9A45C]/25 p-6 sm:p-8 space-y-5">
              <h2 className="font-serif text-2xl text-[#F4EFE6]">D. Monthly Charity Pledge</h2>
              <p className="text-sm text-[#B8B0A0] leading-relaxed">
                VIP members are expected to contribute a monthly charity fee as part of membership.
                This pledge is strictly separate from the ${siteConfig.initialApplicationFee.toLocaleString()}{' '}
                application fee and ${siteConfig.monthlyRenewalFee}/month renewal.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#C9A45C] mb-2">
                    MY MONTHLY CHARITY PLEDGE AMOUNT ($) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="1"
                    required
                    value={charityPledgeAmount}
                    onChange={(e) => setCharityPledgeAmount(e.target.value)}
                    className="w-full bg-[#09090B] border border-[#C9A45C]/35 px-4 py-3 font-mono text-lg text-[#F4EFE6] tabular-nums focus:border-[#C9A45C] focus:outline-none"
                  />
                </div>
                <div className="bg-[#09090B] border border-[#C9A45C]/15 p-4 text-xs space-y-1.5">
                  <p className="text-[#C9A45C] uppercase tracking-wider">Verified Recipient Status</p>
                  <p className="text-[#F4EFE6]">{siteConfig.verifiedCharityName}</p>
                  <p className="text-[#B8B0A0]">Contribution Frequency: Monthly</p>
                </div>
              </div>

              <label className="flex items-start gap-3 text-sm text-[#F4EFE6] cursor-pointer">
                <input
                  type="checkbox"
                  checked={charityDisclosureAccepted}
                  onChange={(e) => setCharityDisclosureAccepted(e.target.checked)}
                  className="mt-1 accent-[#C9A45C]"
                />
                <span>
                  I understand my monthly charity pledge of $
                  {Number(charityPledgeAmount || 0).toLocaleString()} is separate from application
                  and monthly membership fees.
                </span>
              </label>
            </section>

            {/* Section E: Five Terms & Conditions */}
            <section className="bg-[#141418] border border-[#C9A45C]/25 p-6 sm:p-8 space-y-5">
              <h2 className="font-serif text-2xl text-[#F4EFE6]">E. Terms and Conditions</h2>
              <div className="bg-[#09090B] border border-[#C9A45C]/15 p-5 space-y-3 text-sm text-[#E5DEC9]">
                {siteConfig.membershipTerms.map((term) => (
                  <p key={term} className="leading-relaxed">
                    {term}
                  </p>
                ))}
              </div>
              <label className="flex items-start gap-3 text-sm text-[#F4EFE6] cursor-pointer">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-1 accent-[#C9A45C]"
                />
                <span>
                  I have reviewed and accept all five Membership Terms and Conditions above.
                </span>
              </label>
            </section>

            {/* Section F: Signatures */}
            <section className="bg-[#141418] border border-[#C9A45C]/25 p-6 sm:p-8 space-y-6">
              <h2 className="font-serif text-2xl text-[#F4EFE6]">
                F. Signatures &amp; Authorization
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-[#09090B] border border-[#C9A45C]/25 p-5 space-y-4">
                  <p className="text-xs uppercase tracking-wider text-[#C9A45C]">
                    Applicant Signature
                  </p>
                  <div>
                    <label className="block text-xs text-[#B8B0A0] mb-1">
                      Full Legal Electronic Signature *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Type full legal name"
                      value={applicantSignature}
                      onChange={(e) => setApplicantSignature(e.target.value)}
                      className="w-full bg-[#141418] border border-[#C9A45C]/30 px-3.5 py-2.5 font-serif italic text-lg text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#B8B0A0] mb-1">Date *</label>
                    <input
                      type="date"
                      required
                      value={applicantDate}
                      onChange={(e) => setApplicantDate(e.target.value)}
                      className="w-full bg-[#141418] border border-[#C9A45C]/30 px-3.5 py-2 text-xs font-mono text-[#F4EFE6]"
                    />
                  </div>
                </div>

                <div className="bg-[#09090B] border border-[#C9A45C]/15 p-5 space-y-4">
                  <p className="text-xs uppercase tracking-wider text-[#B8B0A0]">
                    Management Signature
                  </p>
                  <div className="border border-dashed border-[#C9A45C]/25 p-4 text-xs text-[#B8B0A0] space-y-2">
                    <div className="flex items-center gap-2 text-[#F4EFE6]">
                      <FileCheck className="w-4 h-4 text-[#C9A45C]" />
                      <span>Reserved for Authorized Management Review</span>
                    </div>
                    <p>
                      Signed and dated electronically by management only upon application approval.
                    </p>
                  </div>
                  <p className="text-xs font-mono text-[#B8B0A0]">Date: Pending Approval</p>
                </div>
              </div>
            </section>

            {formError && (
              <div className="flex items-center gap-2.5 bg-[#5E1B24] border border-[#8A2A37] p-4 text-sm text-[#F4EFE6]">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-8 py-3.5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B]"
              >
                Review Application
              </button>
            </div>
          </form>
        ) : (
          <div className="bg-[#141418] border border-[#C9A45C]/40 p-6 sm:p-10 space-y-8">
            <div className="border-b border-[#C9A45C]/20 pb-4">
              <p className="text-xs uppercase tracking-widest text-[#C9A45C]">Final Review</p>
              <h2 className="font-serif text-3xl text-[#F4EFE6] mt-1">
                Verify Your Fan Club Application
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
              <div className="md:col-span-2 space-y-2 text-[#B8B0A0]">
                <p>
                  Name: <strong className="text-[#F4EFE6]">{firstName} {lastName}</strong> ({sex})
                </p>
                <p>DOB: <span className="text-[#F4EFE6]">{dateOfBirth}</span></p>
                <p>
                  Address:{' '}
                  <span className="text-[#F4EFE6]">
                    {homeAddress}, {city}, {provinceState}, {country}
                  </span>
                </p>
                <p>Contact: <span className="text-[#F4EFE6]">{contactNumber} · {email}</span></p>
                <p>Purpose: <span className="text-[#F4EFE6]">{purpose}</span></p>
                <p>
                  One-Time Application Fee:{' '}
                  <strong className="font-mono text-[#C9A45C]">
                    ${siteConfig.initialApplicationFee.toLocaleString()}.00
                  </strong>{' '}
                  · Monthly Renewal:{' '}
                  <strong className="font-mono text-[#F4EFE6]">
                    ${siteConfig.monthlyRenewalFee}/mo
                  </strong>{' '}
                  · Charity Pledge:{' '}
                  <strong className="font-mono text-[#C9A45C]">
                    ${Number(charityPledgeAmount).toLocaleString()}/mo
                  </strong>
                </p>
                <p>
                  Applicant Signature:{' '}
                  <span className="font-serif italic text-[#F4EFE6]">{applicantSignature}</span> (
                  {applicantDate})
                </p>
              </div>
              <div>
                <p className="text-xs text-[#C9A45C] mb-2">Private 2×2 Photo Preview</p>
                <img
                  src={photoDataUrl}
                  alt="Reviewed 2x2 portrait"
                  className="w-36 h-36 object-cover border border-[#C9A45C]/30"
                />
              </div>
            </div>

            {formError && (
              <div className="flex items-center gap-2.5 bg-[#5E1B24] border border-[#8A2A37] p-4 text-sm text-[#F4EFE6]">
                <XCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div className="flex flex-wrap justify-between gap-4 pt-4 border-t border-[#C9A45C]/20">
              <button
                type="button"
                onClick={() => setReviewMode(false)}
                className="px-6 py-3 border border-[#C9A45C]/40 text-xs font-semibold uppercase tracking-wider text-[#F4EFE6]"
              >
                Edit Application
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmitApplication}
                className="px-8 py-3 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B] disabled:opacity-50"
              >
                {submitting ? 'Submitting Securely...' : 'Submit Application'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
