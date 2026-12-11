import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { AlertTriangle, Calendar, CheckCircle2, Headphones, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { db } from '../firebase';
import {
  resolveCurrentCampaign,
  SEASONAL_CAMPAIGNS,
  SPECIAL_EVENT_CATEGORIES,
  SUPPORTED_COUNTRIES,
} from '../data/campaigns';
import { SafeImage } from '../components/SafeImage';
import { SUPPORT_SESSION_KEY } from './SupportAndContactPages';

const ACCOMMODATION_REQUIREMENTS = [
  '1. Suitable accommodation must be arranged when an overnight stay is necessary.',
  '2. Accommodation must meet management’s security, privacy, comfort, and location requirements.',
  '3. Suitable transportation must be arranged for arrival, departure, and approved local movements.',
  '4. Transportation must meet management’s safety and security requirements.',
  '5. The customer must submit proposed accommodation and transportation details for review.',
  '6. The itinerary must be agreed upon in writing.',
  '7. Additional expenses must be disclosed before confirmation.',
  '8. No customer should arrange travel or accommodation before receiving written management instructions.',
  '9. All arrangements must comply with applicable safety and travel requirements.',
];

export function MeetGreetPage() {
  const { user, siteConfig, notify } = useApp();
  const navigate = useNavigate();
  const hourlyRate = siteConfig.hourlyRate || 346;

  const activeCampaign = resolveCurrentCampaign(
    siteConfig.activeCampaignOverride,
    siteConfig.pausedCampaignIds,
    siteConfig
  );

  const [hours, setHours] = useState(2);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('United States');
  const [preferredDate, setPreferredDate] = useState('2026-12-20');
  const [preferredTime, setPreferredTime] = useState('19:00');
  const [eventLocation, setEventLocation] = useState('');
  const [venue, setVenue] = useState('');
  const [attendees, setAttendees] = useState('4');
  const [purpose, setPurpose] = useState('');
  const [accommodationHotel, setAccommodationHotel] = useState('');
  const [accommodationLocation, setAccommodationLocation] = useState('');
  const [transportationPlan, setTransportationPlan] = useState('');
  const [arrivalDeparturePlan, setArrivalDeparturePlan] = useState('');
  const [additionalRequirements, setAdditionalRequirements] = useState('');
  const [supportingDocs, setSupportingDocs] = useState<string[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmation, setConfirmation] = useState<{
    referenceCode: string;
    conversationReference: string;
  } | null>(null);

  const totalPrice = useMemo(() => hourlyRate * hours, [hourlyRate, hours]);

  const pricingTable = useMemo(
    () =>
      Array.from({ length: 24 }, (_, idx) => {
        const h = idx + 1;
        return { hours: h, total: hourlyRate * h };
      }),
    [hourlyRate]
  );

  const handleDocSelection = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 5);
    setSupportingDocs(files.map((f) => `${f.name} (${Math.ceil(f.size / 1024)} KB)`));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      const resp = await fetch('/api/desk/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingType: 'standard_hourly',
          campaignId: activeCampaign.id,
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          country: country.trim(),
          preferredDate,
          preferredTime,
          hours,
          hourlyRate,
          specialEventCategory: '',
          totalPrice,
          isExtendedReview: hours === 24,
          eventLocation: eventLocation.trim(),
          venue: venue.trim(),
          attendees: Math.max(1, Number(attendees) || 1),
          purpose: purpose.trim(),
          accommodationHotel: accommodationHotel.trim(),
          accommodationLocation: accommodationLocation.trim(),
          transportationPlan: transportationPlan.trim(),
          arrivalDeparturePlan: arrivalDeparturePlan.trim(),
          additionalRequirements: additionalRequirements.trim(),
          supportingDocNames: supportingDocs.slice(0, 5),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setErrorMsg(data.error || 'Could not submit Meet & Greet booking.');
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

      if (user?.emailVerified) {
        try {
          await setDoc(doc(db, 'meetGreetBookings', data.booking.id), {
            ...data.booking,
            ownerUid: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch {
          // Non-fatal
        }
      }

      setConfirmation({
        referenceCode: data.booking.referenceCode,
        conversationReference: data.conversationReference,
      });
      notify(
        `Meet & Greet request ${data.booking.referenceCode} routed to Customer Support Desk & QV.`
      );
    } catch {
      setErrorMsg('Network error submitting Meet & Greet booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#09090B] text-[#F4EFE6] py-14 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C9A45C]/20 pb-5">
          <div className="flex flex-wrap gap-2">
            <Link
              to="/meet-and-greet"
              className="px-4 py-2 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider"
            >
              Standard Meet &amp; Greet (${hourlyRate}/hr)
            </Link>
            <Link
              to="/special-events"
              className="px-4 py-2 bg-[#141418] border border-[#C9A45C]/30 text-[#B8B0A0] text-xs font-semibold uppercase tracking-wider hover:border-[#C9A45C] hover:text-[#F4EFE6]"
            >
              Special Event Appearances (Fixed)
            </Link>
          </div>
          <Link
            to="/support"
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#C9A45C]/40 text-xs font-semibold uppercase tracking-wider text-[#F4EFE6] hover:border-[#C9A45C] hover:text-[#C9A45C]"
          >
            <Headphones className="w-3.5 h-3.5 text-[#C9A45C]" />
            <span>CUSTOMER SUPPORT</span>
          </Link>
        </div>

        {/* Active Seasonal Campaign Banner */}
        <section className="grid grid-cols-1 lg:grid-cols-12 bg-[#141418] border border-[#8A2A37]/60 items-stretch">
          <div className="lg:col-span-6 p-8 lg:p-10 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <p className="text-xs tracking-[0.2em] uppercase text-[#C9A45C]">
                {activeCampaign.title} · {activeCampaign.seasonLabel}
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F4EFE6]">
                {activeCampaign.headline}
              </h1>
              <p className="text-sm text-[#B8B0A0] leading-relaxed">{activeCampaign.message}</p>
            </div>
            <p className="text-xs text-[#E5DEC9] border-t border-[#C9A45C]/20 pt-4">
              Availability Notice: Seasonal requests are reviewed in order of submission. No
              appearance or holiday date is guaranteed prior to written management confirmation.
            </p>
          </div>
          <div className="lg:col-span-6 min-h-[300px] bg-[#09090B]">
            <SafeImage
              src={activeCampaign.bannerImage}
              alt={activeCampaign.title}
              className="w-full h-full object-cover"
            />
          </div>
        </section>

        {/* Interactive Hourly Calculator + 1-24 Hour Pricing Table */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 bg-[#141418] border border-[#C9A45C]/30 p-7 space-y-6">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-widest text-[#C9A45C]">
                Standard Hourly Calculator
              </p>
              <h2 className="font-serif text-3xl text-[#F4EFE6]">
                ${hourlyRate.toLocaleString()} Per Hour
              </h2>
              <p className="text-xs text-[#B8B0A0]">
                Formula: Total Meet &amp; Greet Price = ${hourlyRate} × Number of Hours (1–24).
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="hours-range" className="text-[#E5DEC9]">
                  Select Duration
                </label>
                <span className="font-mono text-lg text-[#C9A45C] tabular-nums">
                  {hours} {hours === 1 ? 'hour' : 'hours'}
                </span>
              </div>
              <input
                id="hours-range"
                type="range"
                min={1}
                max={24}
                value={hours}
                onChange={(e) => setHours(Number(e.target.value))}
                className="w-full accent-[#C9A45C]"
              />
              <div className="flex justify-between text-[11px] font-mono text-[#B8B0A0]">
                <span>1 hr</span>
                <span>6 hrs</span>
                <span>12 hrs</span>
                <span>18 hrs</span>
                <span>24 hrs</span>
              </div>
            </div>

            <div className="bg-[#09090B] border border-[#C9A45C]/25 p-5 space-y-2">
              <div className="flex justify-between text-xs text-[#B8B0A0]">
                <span>Hourly Rate</span>
                <span className="font-mono tabular-nums">${hourlyRate.toLocaleString()} / hr</span>
              </div>
              <div className="flex justify-between text-xs text-[#B8B0A0]">
                <span>Selected Duration</span>
                <span className="font-mono tabular-nums">{hours} hrs</span>
              </div>
              <div className="flex justify-between items-baseline pt-3 border-t border-[#C9A45C]/15">
                <span className="text-sm font-medium text-[#F4EFE6]">Estimated Total Fee</span>
                <span className="font-mono text-3xl text-[#C9A45C] tabular-nums">
                  ${totalPrice.toLocaleString()}
                </span>
              </div>
            </div>

            {hours === 24 && (
              <div className="flex items-start gap-2.5 bg-[#5E1B24]/70 border border-[#8A2A37] p-4 text-xs text-[#F4EFE6]">
                <AlertTriangle className="w-4 h-4 text-[#C9A45C] shrink-0 mt-0.5" />
                <p>
                  Extended Booking Notice: A 24-hour booking requires special management review.
                  Full-day appearances are never automatically guaranteed.
                </p>
              </div>
            )}

            <a
              href="#booking-form"
              className="block w-full text-center py-3 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B]"
            >
              Book Now — Request {hours} {hours === 1 ? 'Hour' : 'Hours'}
            </a>
          </div>

          <div className="lg:col-span-7 bg-[#141418] border border-[#C9A45C]/20 p-7 space-y-4">
            <h2 className="font-serif text-2xl text-[#F4EFE6]">
              Complete 1 – 24 Hour Rate Schedule
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {pricingTable.map((row) => (
                <button
                  key={row.hours}
                  type="button"
                  onClick={() => setHours(row.hours)}
                  className={`p-3 text-left border transition-colors ${
                    hours === row.hours
                      ? 'bg-[#C9A45C] text-[#09090B] border-[#C9A45C]'
                      : 'bg-[#09090B] text-[#F4EFE6] border-[#C9A45C]/20 hover:border-[#C9A45C]/60'
                  }`}
                >
                  <p className="text-xs opacity-80">
                    {row.hours} {row.hours === 1 ? 'hour' : 'hours'}
                  </p>
                  <p className="font-mono text-sm font-semibold tabular-nums mt-0.5">
                    ${row.total.toLocaleString()}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Accommodation & Transportation Requirements */}
        <section className="bg-[#141418] border border-[#C9A45C]/25 p-7 sm:p-9 space-y-5">
          <div className="flex items-center gap-2.5 text-[#C9A45C]">
            <ShieldCheck className="w-5 h-5" />
            <p className="text-xs uppercase tracking-widest">
              Mandatory Hospitality &amp; Logistics Protocol
            </p>
          </div>
          <h2 className="font-serif text-3xl text-[#F4EFE6]">
            Accommodation &amp; Transportation Requirements
          </h2>
          <p className="text-sm text-[#B8B0A0] leading-relaxed max-w-4xl">
            The customer or event organizer must arrange and cover the cost of suitable, safe, and
            comfortable accommodation and transportation, subject to requirements approved by
            authorized management. Booking fees and travel arrangements remain strictly separate.
            Payment alone does not guarantee an appearance.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-sm text-[#E5DEC9]">
            {ACCOMMODATION_REQUIREMENTS.map((req) => (
              <div
                key={req}
                className="bg-[#09090B] border border-[#C9A45C]/15 p-3.5 leading-relaxed"
              >
                {req}
              </div>
            ))}
          </div>
        </section>

        {/* Standard Meet & Greet Booking Form */}
        <section id="booking-form" className="space-y-6">
          <div className="space-y-2">
            <h2 className="font-serif text-3xl text-[#F4EFE6]">
              Submit Meet &amp; Greet Request (No Google Login Required)
            </h2>
            <p className="text-sm text-[#B8B0A0]">
              Bookings submit straight to our Customer Support Desk in{' '}
              <strong className="text-[#F4EFE6]">Pending Availability</strong> status until
              management confirms calendar availability and approves travel arrangements.
            </p>
          </div>

          {confirmation ? (
            <div className="bg-[#141418] border border-[#C9A45C]/40 p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-[#C9A45C]">
                <CheckCircle2 className="w-6 h-6" />
                <span className="text-xs uppercase tracking-widest">Request Sent to Support Desk</span>
              </div>
              <h3 className="font-serif text-3xl text-[#F4EFE6]">
                Booking Reference:{' '}
                <span className="font-mono text-[#C9A45C]">{confirmation.referenceCode}</span>
              </h3>
              <p className="text-xs font-mono text-[#E5DEC9]">
                Linked Private Chat Room: {confirmation.conversationReference}
              </p>
              <p className="text-sm text-[#B8B0A0] leading-relaxed">
                Your {hours}-hour request (${totalPrice.toLocaleString()}) has been logged as pending
                management availability check and accommodation/transportation approval. Do not
                finalize travel purchases prior to written instructions.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/support')}
                  className="px-6 py-2.5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B]"
                >
                  Open Private Support Chat
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmation(null)}
                  className="px-5 py-2.5 border border-[#C9A45C]/40 text-xs font-semibold uppercase tracking-wider text-[#F4EFE6]"
                >
                  Submit Another Request
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-[#141418] border border-[#C9A45C]/25 p-6 sm:p-8 space-y-6"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">Country *</label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                  >
                    {SUPPORTED_COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">
                    Preferred Date (Availability Check) *
                  </label>
                  <input
                    type="date"
                    required
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">Preferred Time *</label>
                  <input
                    type="time"
                    required
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">Number of Hours *</label>
                  <select
                    value={hours}
                    onChange={(e) => setHours(Number(e.target.value))}
                    className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm font-mono text-[#F4EFE6]"
                  >
                    {pricingTable.map((row) => (
                      <option key={row.hours} value={row.hours}>
                        {row.hours} {row.hours === 1 ? 'hour' : 'hours'} (${row.total.toLocaleString()})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">Event Location (City) *</label>
                  <input
                    type="text"
                    required
                    value={eventLocation}
                    onChange={(e) => setEventLocation(e.target.value)}
                    className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">Event Venue *</label>
                  <input
                    type="text"
                    required
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">Number of Attendees *</label>
                  <input
                    type="number"
                    min={1}
                    max={10000}
                    required
                    value={attendees}
                    onChange={(e) => setAttendees(e.target.value)}
                    className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm font-mono text-[#F4EFE6]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">Purpose of Meeting *</label>
                  <input
                    type="text"
                    required
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#C9A45C]/20 space-y-5">
                <h3 className="font-serif text-2xl text-[#F4EFE6]">
                  Proposed Accommodation &amp; Transportation Submission
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs text-[#B8B0A0] mb-1.5">
                      Proposed Hotel / Accommodation Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={accommodationHotel}
                      onChange={(e) => setAccommodationHotel(e.target.value)}
                      className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#B8B0A0] mb-1.5">
                      Hotel Location / Security Perimeter *
                    </label>
                    <input
                      type="text"
                      required
                      value={accommodationLocation}
                      onChange={(e) => setAccommodationLocation(e.target.value)}
                      className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#B8B0A0] mb-1.5">
                      Transportation Arrangements *
                    </label>
                    <textarea
                      rows={2}
                      required
                      placeholder="Chauffeured executive transfer, security escort, local movements"
                      value={transportationPlan}
                      onChange={(e) => setTransportationPlan(e.target.value)}
                      className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#B8B0A0] mb-1.5">
                      Arrival &amp; Departure Plans *
                    </label>
                    <textarea
                      rows={2}
                      required
                      placeholder="Private aviation / commercial arrival window and FBO/airport notes"
                      value={arrivalDeparturePlan}
                      onChange={(e) => setArrivalDeparturePlan(e.target.value)}
                      className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-[#B8B0A0] mb-1.5">
                      Additional Logistical &amp; Security Requirements
                    </label>
                    <textarea
                      rows={2}
                      value={additionalRequirements}
                      onChange={(e) => setAdditionalRequirements(e.target.value)}
                      className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-[#B8B0A0] mb-1.5">
                      Supporting Documents (Venue Floorplan / Travel Brief — up to 5 files)
                    </label>
                    <input
                      type="file"
                      multiple
                      onChange={handleDocSelection}
                      className="text-xs text-[#B8B0A0] file:mr-4 file:py-2 file:px-4 file:border file:border-[#C9A45C]/40 file:bg-[#09090B] file:text-[#F4EFE6] hover:file:border-[#C9A45C]"
                    />
                    {supportingDocs.length > 0 && (
                      <p className="text-xs text-[#C9A45C] mt-2">
                        Attached: {supportingDocs.join(', ')}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {errorMsg && <p className="text-sm text-[#DFBE7B]">{errorMsg}</p>}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#C9A45C]/20">
                <div>
                  <p className="text-xs text-[#B8B0A0]">
                    Calculated Appearance Fee ({hours} hrs × ${hourlyRate})
                  </p>
                  <p className="font-mono text-2xl text-[#C9A45C] tabular-nums">
                    ${totalPrice.toLocaleString()}
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-8 py-3.5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B] disabled:opacity-50"
                >
                  {submitting ? 'Submitting Request...' : 'Submit Booking Request'}
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Future Seasonal Campaigns Roadmap */}
        <section className="space-y-6 border-t border-[#C9A45C]/20 pt-12">
          <div className="flex items-center gap-2 text-[#C9A45C]">
            <Calendar className="w-4 h-4" />
            <span className="text-xs uppercase tracking-widest">Seasonal Calendar</span>
          </div>
          <h2 className="font-serif text-3xl text-[#F4EFE6]">
            Upcoming &amp; Annual Seasonal Campaigns
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SEASONAL_CAMPAIGNS.filter((c) => !siteConfig.pausedCampaignIds.includes(c.id)).map(
              (camp) => (
                <div
                  key={camp.id}
                  className="bg-[#141418] border border-[#C9A45C]/20 p-6 space-y-3"
                >
                  <p className="text-xs text-[#C9A45C]">{camp.seasonLabel}</p>
                  <h3 className="font-serif text-xl text-[#F4EFE6]">{camp.title}</h3>
                  <p className="text-xs text-[#B8B0A0] leading-relaxed">{camp.message}</p>
                  <p className="text-xs font-mono text-[#E5DEC9] pt-2 border-t border-[#C9A45C]/15">
                    Baseline Rate: ${hourlyRate}/hr · Active {camp.startDate} to {camp.endDate}
                  </p>
                </div>
              )
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export function SpecialEventsPage() {
  const { user, siteConfig, notify } = useApp();
  const navigate = useNavigate();

  const resolvedCategories = useMemo(
    () =>
      SPECIAL_EVENT_CATEGORIES.map((evt) => ({
        ...evt,
        price:
          typeof siteConfig.specialEventPrices?.[evt.id] === 'number'
            ? siteConfig.specialEventPrices[evt.id]
            : evt.price,
      })),
    [siteConfig.specialEventPrices]
  );

  const [selectedEventId, setSelectedEventId] = useState(resolvedCategories[0].id);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('United States');
  const [preferredDate, setPreferredDate] = useState('2027-02-14');
  const [preferredTime, setPreferredTime] = useState('20:00');
  const [eventLocation, setEventLocation] = useState('');
  const [venue, setVenue] = useState('');
  const [attendees, setAttendees] = useState('40');
  const [purpose, setPurpose] = useState('');
  const [accommodationHotel, setAccommodationHotel] = useState('');
  const [accommodationLocation, setAccommodationLocation] = useState('');
  const [transportationPlan, setTransportationPlan] = useState('');
  const [arrivalDeparturePlan, setArrivalDeparturePlan] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    referenceCode: string;
    conversationReference: string;
  } | null>(null);

  const selectedEvent =
    resolvedCategories.find((e) => e.id === selectedEventId) || resolvedCategories[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const resp = await fetch('/api/desk/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingType: 'special_event',
          campaignId: '',
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          country: country.trim(),
          preferredDate,
          preferredTime,
          hours: 1,
          hourlyRate: 0,
          specialEventCategory: selectedEvent.title,
          totalPrice: selectedEvent.price,
          isExtendedReview: true,
          eventLocation: eventLocation.trim(),
          venue: venue.trim(),
          attendees: Math.max(1, Number(attendees) || 1),
          purpose: purpose.trim(),
          accommodationHotel: accommodationHotel.trim(),
          accommodationLocation: accommodationLocation.trim(),
          transportationPlan: transportationPlan.trim(),
          arrivalDeparturePlan: arrivalDeparturePlan.trim(),
          additionalRequirements: `Pricing Tier: ${selectedEvent.pricingTier}`,
          supportingDocNames: [],
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        notify(data.error || 'Could not submit proposal.', 'error');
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

      if (user?.emailVerified) {
        try {
          await setDoc(doc(db, 'meetGreetBookings', data.booking.id), {
            ...data.booking,
            ownerUid: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch {
          // Non-fatal
        }
      }

      setConfirmation({
        referenceCode: data.booking.referenceCode,
        conversationReference: data.conversationReference,
      });
      notify(`Special Event proposal ${data.booking.referenceCode} routed to Support Desk & QV.`);
    } catch {
      notify('Network error submitting Special Event proposal.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#09090B] text-[#F4EFE6] py-14 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C9A45C]/20 pb-5">
          <div className="flex flex-wrap gap-2">
            <Link
              to="/meet-and-greet"
              className="px-4 py-2 bg-[#141418] border border-[#C9A45C]/30 text-[#B8B0A0] text-xs font-semibold uppercase tracking-wider hover:border-[#C9A45C] hover:text-[#F4EFE6]"
            >
              Standard Meet &amp; Greet (${siteConfig.hourlyRate}/hr)
            </Link>
            <Link
              to="/special-events"
              className="px-4 py-2 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider"
            >
              Special Event Appearances (Fixed)
            </Link>
          </div>
          <Link
            to="/support"
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#C9A45C]/40 text-xs font-semibold uppercase tracking-wider text-[#F4EFE6] hover:border-[#C9A45C] hover:text-[#C9A45C]"
          >
            <Headphones className="w-3.5 h-3.5 text-[#C9A45C]" />
            <span>CUSTOMER SUPPORT</span>
          </Link>
        </div>

        <div className="space-y-4">
          <p className="text-xs tracking-[0.22em] uppercase text-[#C9A45C]">
            Fixed-Rate Appearance Categories · No Google Login Required
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F4EFE6]">
            Special Event Appearances
          </h1>
          <p className="text-sm sm:text-base text-[#B8B0A0] max-w-3xl leading-relaxed">
            Special Event Appearances are priced separately from the ${siteConfig.hourlyRate} hourly
            Meet &amp; Greet schedule. All proposals route directly to Customer Support Desk &amp;
            management review.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {resolvedCategories.map((evt) => {
            const active = selectedEventId === evt.id;
            return (
              <button
                key={evt.id}
                type="button"
                onClick={() => setSelectedEventId(evt.id)}
                className={`text-left p-6 border flex flex-col justify-between space-y-4 transition-colors ${
                  active
                    ? 'bg-[#1C1C22] border-[#C9A45C]'
                    : 'bg-[#141418] border-[#C9A45C]/20 hover:border-[#C9A45C]/60'
                }`}
              >
                <div className="space-y-2">
                  <p className="text-xs text-[#C9A45C]">{evt.pricingTier}</p>
                  <h2 className="font-serif text-2xl text-[#F4EFE6]">{evt.title}</h2>
                  <p className="font-mono text-2xl text-[#C9A45C] tabular-nums">
                    ${evt.price.toLocaleString()}
                  </p>
                  <p className="text-xs text-[#B8B0A0] leading-relaxed">{evt.description}</p>
                </div>
                <p className="text-[11px] text-[#E5DEC9]/80 border-t border-[#C9A45C]/15 pt-3">
                  {evt.includedScope}
                </p>
              </button>
            );
          })}
        </div>

        {confirmation ? (
          <div className="bg-[#141418] border border-[#C9A45C]/40 p-8 space-y-4">
            <h3 className="font-serif text-3xl text-[#F4EFE6]">
              Special Event Request Logged:{' '}
              <span className="font-mono text-[#C9A45C]">{confirmation.referenceCode}</span>
            </h3>
            <p className="text-xs font-mono text-[#E5DEC9]">
              Linked Private Support Chat: {confirmation.conversationReference}
            </p>
            <p className="text-sm text-[#B8B0A0]">
              Category: {selectedEvent.title} (${selectedEvent.price.toLocaleString()}). Management
              will review availability and respond directly inside your private support thread.
            </p>
            <button
              type="button"
              onClick={() => navigate('/support')}
              className="px-6 py-2.5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider"
            >
              Open Private Support Chat
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-[#141418] border border-[#C9A45C]/25 p-6 sm:p-8 space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#C9A45C]/15 pb-4">
              <div>
                <p className="text-xs text-[#C9A45C]">Selected Category</p>
                <h3 className="font-serif text-2xl text-[#F4EFE6]">{selectedEvent.title}</h3>
              </div>
              <p className="font-mono text-2xl text-[#C9A45C] tabular-nums">
                ${selectedEvent.price.toLocaleString()}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs text-[#B8B0A0] mb-1.5">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#B8B0A0] mb-1.5">Email Address *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#B8B0A0] mb-1.5">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#B8B0A0] mb-1.5">Country *</label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                >
                  {SUPPORTED_COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#B8B0A0] mb-1.5">Preferred Date *</label>
                <input
                  type="date"
                  required
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#B8B0A0] mb-1.5">Preferred Time *</label>
                <input
                  type="time"
                  required
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#B8B0A0] mb-1.5">Event Location *</label>
                <input
                  type="text"
                  required
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#B8B0A0] mb-1.5">Venue *</label>
                <input
                  type="text"
                  required
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#B8B0A0] mb-1.5">Expected Attendees *</label>
                <input
                  type="number"
                  min={1}
                  max={10000}
                  required
                  value={attendees}
                  onChange={(e) => setAttendees(e.target.value)}
                  className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm font-mono text-[#F4EFE6]"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs text-[#B8B0A0] mb-1.5">
                  Event Brief &amp; Purpose *
                </label>
                <textarea
                  rows={2}
                  required
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#B8B0A0] mb-1.5">
                  Proposed Accommodation Hotel *
                </label>
                <input
                  type="text"
                  required
                  value={accommodationHotel}
                  onChange={(e) => setAccommodationHotel(e.target.value)}
                  className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#B8B0A0] mb-1.5">
                  Accommodation City / Security Notes *
                </label>
                <input
                  type="text"
                  required
                  value={accommodationLocation}
                  onChange={(e) => setAccommodationLocation(e.target.value)}
                  className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#B8B0A0] mb-1.5">
                  Transportation &amp; Arrival Plan *
                </label>
                <input
                  type="text"
                  required
                  value={transportationPlan}
                  onChange={(e) => {
                    setTransportationPlan(e.target.value);
                    setArrivalDeparturePlan(e.target.value);
                  }}
                  className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-[#C9A45C]/20">
              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3.5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B] disabled:opacity-50"
              >
                {submitting ? 'Submitting Proposal...' : 'Submit Special Event Proposal'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
