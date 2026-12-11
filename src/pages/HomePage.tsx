import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, ChevronLeft, ChevronRight, Headphones, ShoppingBag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/catalog';
import {
  FEATURED_RELEASES,
  FILM_PROJECTS,
  resolveCurrentCampaign,
  UPCOMING_EVENTS,
} from '../data/campaigns';
import { SafeImage } from '../components/SafeImage';

const CAROUSEL_SLIDES = [
  {
    src: ASSETS.bunnymanSculptureCourtyard,
    title: 'The Bunnyman — White-Bronze Monumental Sculpture',
    caption:
      'Johnny Depp’s two-meter white-bronze sculpture realized with Sigg Art Foundation, Pantheon Art, and Fonderia Artistica Battaglia.',
    linkTo: '/art-collection',
    linkLabel: 'Explore Art Collection',
  },
  {
    src: ASSETS.rumHandsHero,
    title: 'Three Hearts Rum First Edition — Emerald Triangular Bottle',
    caption:
      '7-year aged Dominican Republic rum in sculpted emerald glass with raised skull crest & compass medallions ($69.99 single, $209.97 3-pack, $419.94 case).',
    linkTo: '/three-hearts-rum',
    linkLabel: 'Order Three Hearts Rum',
  },
  {
    src: ASSETS.jdfcBanner,
    title: "Johnny Depp's Fan Club — Official Branded Capsule",
    caption:
      "Exclusive obsidian and antique-gold merchandise carrying official JOHNNY DEPP'S FAN CLUB insignia across tees, hoodies, caps, mugs, frames, and pins.",
    linkTo: '/fan-club',
    linkLabel: 'Explore Fan Club Merch',
  },
  {
    src: ASSETS.hvStoreBanner,
    title: 'Hollywood Vampires — Official Band Merchandise',
    caption:
      'Official Nosferatu and Bat-crest tees, tour pullover hoodies, stage photography mugs, VIP lanyard credential kits, and brass guitar picks.',
    linkTo: '/hollywood-vampires',
    linkLabel: 'Browse Band Merch',
  },
  {
    src: ASSETS.artLetTheLightDiptych,
    title: "Let the Light In & Yesterday's Flowers — Fine Art",
    caption:
      'Signed framed editions pairing "Add the Light" with crimson rose botanical studies and The Bunnyman Genesis silkscreens.',
    linkTo: '/art-collection',
    linkLabel: 'View Fine Art Archive',
  },
  {
    src: ASSETS.posterEbenezer,
    title: 'Ebenezer: A Christmas Carol — Now In Theaters',
    caption:
      'Directed by Ti West. Starring Johnny Depp as Ebenezer Scrooge alongside Ian McKellen, Rupert Grint, Daisy Ridley, and Sam Claflin.',
    linkTo: '/movies-and-projects',
    linkLabel: 'Explore Cinema Slate',
  },
  {
    src: ASSETS.christmasVip,
    title: 'Christmas Meet & Greet Experience 2026',
    caption: 'Seasonal private hospitality requests open for management consideration at $346/hr.',
    linkTo: '/meet-and-greet',
    linkLabel: 'View Seasonal Campaign',
  },
  {
    src: ASSETS.jewelleryRings,
    title: 'Artisan 925 Sterling Silver & Turquoise Jewellery',
    caption: 'Anatomical skull signets, turquoise feather pendants, and oxidized sterling cuffs.',
    linkTo: '/jewellery',
    linkLabel: 'Explore Jewellery',
  },
];

export function HomePage() {
  const { siteConfig, catalogProducts, addToCart, notify } = useApp();
  const [slideIdx, setSlideIdx] = useState(0);
  const [calcHours, setCalcHours] = useState(2);

  const activeCampaign = resolveCurrentCampaign(
    siteConfig.activeCampaignOverride,
    siteConfig.pausedCampaignIds,
    siteConfig
  );

  const currentSlide = CAROUSEL_SLIDES[slideIdx];

  const featuredProducts = useMemo(
    () =>
      [
        catalogProducts.find((p) => p.category === 'three-hearts-rum'),
        catalogProducts.find((p) => p.category === 'fan-club-merch'),
        catalogProducts.find((p) => p.category === 'hollywood-vampires'),
        catalogProducts.find((p) => p.category === 'art-collection'),
      ].filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [catalogProducts]
  );

  const seasonalProducts = useMemo(() => {
    const ids = activeCampaign.featuredProductIds || [];
    const matched = ids
      .map((id) => catalogProducts.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
    return matched.length > 0 ? matched.slice(0, 3) : featuredProducts.slice(0, 3);
  }, [activeCampaign.featuredProductIds, catalogProducts, featuredProducts]);

  const campaignSurfaceTone =
    activeCampaign.accentTone === 'burgundy' || activeCampaign.accentTone === 'crimson'
      ? 'border-[#8A2A37]/60 bg-gradient-to-br from-[#2B0E14]/55 via-[#141418] to-[#141418]'
      : activeCampaign.accentTone === 'noir'
        ? 'border-[#C9A45C]/35 bg-gradient-to-br from-[#121216] via-[#09090B] to-[#141418]'
        : 'border-[#C9A45C]/45 bg-gradient-to-br from-[#221A10]/40 via-[#141418] to-[#141418]';

  const focusMovie =
    siteConfig.featuredMovieFocus === 'day-drinker'
      ? FEATURED_RELEASES.dayDrinker
      : FEATURED_RELEASES.ebenezer;

  return (
    <div className="bg-[#09090B] text-[#F4EFE6]">
      {siteConfig.announcementBanner && (
        <div className="bg-[#5E1B24]/80 border-b border-[#C9A45C]/30 py-2 px-4 text-center text-xs tracking-wider text-[#F4EFE6]">
          {siteConfig.announcementBanner}
        </div>
      )}

      {/* 1. Artist's Studio Opening Entrance */}
      <section className="relative min-h-[80vh] flex items-center border-b border-[#C9A45C]/25 overflow-hidden bg-[#09090B]">
        <div className="absolute inset-0">
          <SafeImage
            src={ASSETS.studioOceanHero}
            alt="Johnny Depp in the artist studio working at canvas"
            className="w-full h-full object-cover object-center opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#09090B] via-[#09090B]/88 to-[#1D0B0F]/65" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-transparent to-[#09090B]/70" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <p className="text-xs tracking-[0.28em] uppercase text-[#C9A45C]">
                  {siteConfig.heroTagline}
                </p>
                <p className="text-[11px] font-mono tracking-[0.18em] uppercase text-[#E5DEC9]/75">
                  Atelier Archive · Studio, Cinema &amp; Collections
                </p>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#F4EFE6] leading-[1.06]">
                {siteConfig.heroTitle}
              </h1>

              {/* Subtle Gold Brushstroke Accent Rule (Non-Forged Atelier Divider) */}
              <div className="flex items-center gap-4 py-1" aria-hidden="true">
                <svg viewBox="0 0 220 14" className="w-48 h-3.5 text-[#C9A45C]">
                  <path
                    d="M2 8 C42 3, 98 11, 152 6 C178 4, 202 7, 218 5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    opacity="0.88"
                  />
                  <path
                    d="M12 11 C68 8, 128 12, 194 9"
                    fill="none"
                    stroke="#8A2A37"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    opacity="0.65"
                  />
                </svg>
                <span className="text-[11px] font-serif italic text-[#E5DEC9]/80">
                  Depp Society · The Atelier Entrance
                </span>
              </div>

              <p className="text-base sm:text-lg text-[#E5DEC9] leading-relaxed max-w-2xl">
                {siteConfig.heroWelcome}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/fan-registration"
                  className="px-6 py-3 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B] transition-colors whitespace-nowrap"
                >
                  Join Fan Club
                </Link>
                <Link
                  to="/store"
                  className="px-6 py-3 bg-[#141418]/90 border border-[#C9A45C]/50 text-[#F4EFE6] text-xs font-semibold uppercase tracking-wider hover:border-[#C9A45C] transition-colors whitespace-nowrap"
                >
                  Explore Merchandise
                </Link>
                <Link
                  to="/meet-and-greet"
                  className="px-6 py-3 bg-[#5E1B24] border border-[#8A2A37] text-[#F4EFE6] text-xs font-semibold uppercase tracking-wider hover:bg-[#74222D] transition-colors whitespace-nowrap"
                >
                  Meet &amp; Greet Booking
                </Link>
                <Link
                  to="/art-collection"
                  className="px-6 py-3 bg-transparent border border-[#F4EFE6]/30 text-[#F4EFE6] text-xs font-semibold uppercase tracking-wider hover:border-[#C9A45C] hover:text-[#C9A45C] transition-colors whitespace-nowrap"
                >
                  Discover Artwork
                </Link>
                <Link
                  to="/support"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#141418]/90 border border-[#C9A45C] text-[#C9A45C] text-xs font-semibold uppercase tracking-wider hover:bg-[#C9A45C] hover:text-[#09090B] transition-colors whitespace-nowrap"
                >
                  <Headphones className="w-3.5 h-3.5" />
                  <span>CUSTOMER SUPPORT</span>
                </Link>
              </div>
            </div>

            {/* Right Studio Framed Composition */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-[#141418]/90 border border-[#C9A45C]/35 p-3 shadow-2xl">
                <div className="aspect-[4/3] overflow-hidden bg-[#09090B]">
                  <SafeImage
                    src={ASSETS.studioOceanHero}
                    alt="Johnny Depp painting a seascape inside the studio"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pt-3 px-1 flex items-center justify-between gap-2 text-xs">
                  <span className="font-serif italic text-[#E5DEC9]">Studio Atelier &amp; Easel</span>
                  <Link
                    to="/art-collection"
                    className="text-[11px] font-semibold uppercase tracking-wider text-[#C9A45C] hover:underline"
                  >
                    Enter Art Collection →
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Link
                  to="/art-collection"
                  className="bg-[#141418]/90 border border-[#C9A45C]/25 p-2 hover:border-[#C9A45C]/65 transition-colors"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#09090B]">
                    <SafeImage
                      src={ASSETS.bunnymanSculptureCourtyard}
                      alt="The Bunnyman White-Bronze Sculpture"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-[11px] font-mono text-[#C9A45C] mt-2 truncate">
                    The Bunnyman Sculpture
                  </p>
                </Link>
                <Link
                  to="/three-hearts-rum"
                  className="bg-[#141418]/90 border border-[#C9A45C]/25 p-2 hover:border-[#C9A45C]/65 transition-colors"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#09090B]">
                    <SafeImage
                      src={ASSETS.rumHandsHero}
                      alt="Three Hearts Rum First Edition Emerald Bottle"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-[11px] font-mono text-[#C9A45C] mt-2 truncate">
                    Three Hearts First Edition
                  </p>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Photographic Showcase Carousel */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 border-b border-[#C9A45C]/15">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-[#C9A45C] mb-2">
              Curated Visual Showcase
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F4EFE6]">
              Authorized Collections &amp; Hospitality
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() =>
                setSlideIdx((i) => (i - 1 + CAROUSEL_SLIDES.length) % CAROUSEL_SLIDES.length)
              }
              className="p-2.5 bg-[#141418] border border-[#C9A45C]/30 text-[#F4EFE6] hover:border-[#C9A45C] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 text-xs font-mono tabular-nums text-[#B8B0A0]">
              {String(slideIdx + 1).padStart(2, '0')} / {String(CAROUSEL_SLIDES.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => setSlideIdx((i) => (i + 1) % CAROUSEL_SLIDES.length)}
              className="p-2.5 bg-[#141418] border border-[#C9A45C]/30 text-[#F4EFE6] hover:border-[#C9A45C] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 bg-[#141418] border border-[#C9A45C]/25 items-stretch">
          <div className="lg:col-span-8 aspect-[16/9] lg:aspect-auto lg:min-h-[420px] bg-[#09090B] overflow-hidden">
            <SafeImage
              src={currentSlide.src}
              alt={currentSlide.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-4 p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-mono text-[#C9A45C] tabular-nums">
                Archive Plate {slideIdx + 1}
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F4EFE6]">
                {currentSlide.title}
              </h3>
              <p className="text-sm text-[#B8B0A0] leading-relaxed">{currentSlide.caption}</p>
            </div>

            <div className="space-y-4 pt-4 border-t border-[#C9A45C]/15">
              <Link
                to={currentSlide.linkTo}
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C9A45C] hover:text-[#DFBE7B]"
              >
                <span>{currentSlide.linkLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <div className="flex items-center gap-2">
                {CAROUSEL_SLIDES.map((s, idx) => (
                  <button
                    key={s.title}
                    type="button"
                    aria-label={`Select slide ${idx + 1}: ${s.title}`}
                    onClick={() => setSlideIdx(idx)}
                    className={`h-1.5 transition-all ${
                      idx === slideIdx ? 'w-8 bg-[#C9A45C]' : 'w-3 bg-[#C9A45C]/25 hover:bg-[#C9A45C]/50'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Spotlight Cinema Feature (Ebenezer 2026 & Day Drinker 2027) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 border-b border-[#C9A45C]/15">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-[#141418] border border-[#C9A45C]/25">
          <div className="lg:col-span-5 min-h-[340px] bg-[#09090B]">
            <SafeImage
              src={focusMovie.poster}
              alt={focusMovie.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-7 p-8 lg:p-12 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <p className="text-xs tracking-[0.2em] uppercase text-[#C9A45C]">
                Featured Motion Picture · {focusMovie.studio}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F4EFE6]">
                {focusMovie.title}
              </h2>
              <p className="text-xs font-mono text-[#E5DEC9]">
                Directed by {focusMovie.director} · Starring {focusMovie.cast.slice(0, 3).join(', ')}
              </p>
              <p className="text-sm text-[#B8B0A0] leading-relaxed">{focusMovie.synopsis}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#C9A45C]/15">
              <Link
                to="/movies-and-projects"
                className="px-6 py-3 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B]"
              >
                Explore Movies &amp; Release Countdown
              </Link>
              <Link
                to="/support"
                className="px-5 py-3 border border-[#C9A45C]/40 text-[#F4EFE6] text-xs font-semibold uppercase tracking-wider hover:border-[#C9A45C]"
              >
                CUSTOMER SUPPORT
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Upgraded Seasonal Wishes, Calendar Campaign & Interactive Gift Suite */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 border-b border-[#C9A45C]/15 space-y-8">
        <div className={`grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch border ${campaignSurfaceTone}`}>
          <div className="lg:col-span-7 p-8 lg:p-12 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[#C9A45C]">
                <Calendar className="w-3.5 h-3.5" />
                <span>{activeCampaign.seasonLabel}</span>
              </div>
              <p className="text-xs tracking-[0.2em] uppercase text-[#E5DEC9]">
                {activeCampaign.greetingTitle}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F4EFE6]">
                {activeCampaign.headline}
              </h2>
              <p className="text-sm text-[#B8B0A0] leading-relaxed">{activeCampaign.message}</p>
            </div>

            {activeCampaign.showMeetGreetCalculator ? (
              <div className="bg-[#09090B]/85 border border-[#C9A45C]/25 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="uppercase tracking-wider text-[#C9A45C] font-semibold">
                    {activeCampaign.title} Estimator
                  </span>
                  <span className="font-mono text-[#E5DEC9]">
                    ${siteConfig.hourlyRate.toLocaleString()} / hr
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex-1 space-y-1.5">
                    <div className="flex justify-between text-xs text-[#B8B0A0]">
                      <span>Selected Duration:</span>
                      <span className="font-mono text-[#F4EFE6]">
                        {calcHours} {calcHours === 1 ? 'Hour' : 'Hours'}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={24}
                      value={calcHours}
                      onChange={(e) => setCalcHours(Number(e.target.value))}
                      aria-label="Select holiday Meet & Greet duration in hours"
                      className="w-full accent-[#C9A45C]"
                    />
                  </div>
                  <div className="sm:text-right border-t sm:border-t-0 sm:border-l border-[#C9A45C]/20 pt-3 sm:pt-0 sm:pl-5">
                    <p className="text-[11px] text-[#B8B0A0]">Calculated Fee</p>
                    <p className="font-mono text-2xl text-[#C9A45C] tabular-nums">
                      ${(siteConfig.hourlyRate * calcHours).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 py-4 border-y border-[#C9A45C]/20">
                <div>
                  <p className="text-xs text-[#B8B0A0]">Hospitality Rate</p>
                  <p className="font-mono text-2xl text-[#C9A45C] tabular-nums mt-1">
                    ${siteConfig.hourlyRate.toLocaleString()} / hr
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#B8B0A0]">Season Window</p>
                  <p className="text-sm text-[#F4EFE6] mt-1.5">Verified Collector Availability</p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/meet-and-greet"
                className="px-6 py-3 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B] transition-colors"
              >
                Request Seasonal Meet &amp; Greet
              </Link>
              <Link
                to="/special-events"
                className="px-6 py-3 border border-[#C9A45C]/40 text-[#F4EFE6] text-xs font-semibold uppercase tracking-wider hover:border-[#C9A45C]"
              >
                Special Event Appearances
              </Link>
              <Link
                to="/store"
                className="px-6 py-3 border border-[#F4EFE6]/25 text-[#E5DEC9] text-xs font-semibold uppercase tracking-wider hover:border-[#C9A45C]"
              >
                Seasonal Gift Store
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 min-h-[320px] bg-[#09090B]">
            <SafeImage
              src={activeCampaign.bannerImage}
              alt={activeCampaign.title}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Seasonal Curated Merchandise Row */}
        {seasonalProducts.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-serif text-2xl text-[#F4EFE6]">
                Seasonal Collector Gifts · {activeCampaign.title}
              </h3>
              <Link
                to="/store"
                className="text-xs font-semibold uppercase tracking-wider text-[#C9A45C] hover:underline"
              >
                Browse Full Store
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {seasonalProducts.map((sp) => (
                <div
                  key={sp.id}
                  className="bg-[#141418] border border-[#C9A45C]/25 flex items-center gap-4 p-4"
                >
                  <SafeImage
                    src={sp.image}
                    alt={sp.title}
                    className="w-24 h-20 object-cover bg-[#09090B] shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <p className="text-[11px] text-[#C9A45C] truncate">{sp.categoryLabel}</p>
                    <p className="font-serif text-base text-[#F4EFE6] truncate">{sp.title}</p>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="font-mono text-sm text-[#F4EFE6] tabular-nums">
                        ${sp.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                      {sp.requiresAgeVerification ? (
                        <Link
                          to="/three-hearts-rum"
                          className="text-[11px] font-semibold uppercase tracking-wider text-[#C9A45C] hover:underline"
                        >
                          Verify 21+ &amp; Order
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(sp, 1, sp.variants?.[0]);
                            notify(`Added ${sp.title} to your bag.`);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#C9A45C] text-[#09090B] text-[10px] font-semibold uppercase tracking-wider hover:bg-[#DFBE7B]"
                        >
                          <ShoppingBag className="w-3 h-3" />
                          <span>Add</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 5. Featured Divisions */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 border-b border-[#C9A45C]/15">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-[#C9A45C] mb-2">
              Curated Storefronts
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F4EFE6]">
              Spirits, Sound, Fan Editions &amp; Fine Art
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/bunnyman"
              className="text-xs font-semibold uppercase tracking-wider text-[#B8B0A0] hover:text-[#C9A45C]"
            >
              The Bunnyman &amp; Collectibles
            </Link>
            <Link
              to="/store"
              className="text-xs font-semibold uppercase tracking-wider text-[#C9A45C] hover:text-[#DFBE7B] inline-flex items-center gap-1.5"
            >
              <span>Enter Merchandise Store</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map((item) => {
            const targetRoute =
              item.category === 'three-hearts-rum'
                ? '/three-hearts-rum'
                : item.category === 'hollywood-vampires'
                  ? '/hollywood-vampires'
                  : item.category === 'fan-club-merch'
                    ? '/fan-club'
                    : item.category === 'jewellery'
                      ? '/jewellery'
                      : item.category === 'bunnyman-never-fear-truth'
                        ? '/bunnyman'
                        : '/art-collection';
            return (
              <Link
                key={item.id}
                to={targetRoute}
                className="group bg-[#141418] border border-[#C9A45C]/20 hover:border-[#C9A45C]/60 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] overflow-hidden bg-[#09090B]">
                    <SafeImage
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5 space-y-2">
                    <p className="text-xs text-[#C9A45C]">{item.categoryLabel}</p>
                    <h3 className="font-serif text-xl text-[#F4EFE6] group-hover:text-[#C9A45C] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#B8B0A0] line-clamp-2">{item.description}</p>
                  </div>
                </div>
                <div className="px-5 pb-4 pt-3 border-t border-[#C9A45C]/15 flex items-center justify-between text-xs">
                  <span className="font-mono text-[#F4EFE6] tabular-nums">
                    ${item.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                  <span className="text-[#C9A45C] inline-flex items-center gap-1">
                    Explore <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 6. Fan Club Membership + Projects + Upcoming Events + News */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-16">
        <div className="bg-[#141418] border border-[#C9A45C]/30 p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <p className="text-xs tracking-[0.2em] uppercase text-[#C9A45C]">
              Johnny Depp&apos;s Fan Club Community
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F4EFE6]">
              Johnny Depp&apos;s Fan Club Membership
            </h2>
            <p className="text-sm text-[#B8B0A0] leading-relaxed max-w-2xl">
              Apply for official membership with a one-time application fee of $
              {siteConfig.initialApplicationFee.toLocaleString()}, transparent automatic monthly
              renewal of ${siteConfig.monthlyRenewalFee.toLocaleString()}/month, an optional
              charity pledge, and access to our official Johnny Depp&apos;s Fan Club Merchandise
              collection.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-center gap-3">
            <div className="text-left lg:text-right">
              <p className="text-xs text-[#B8B0A0]">One-Time Application Fee</p>
              <p className="font-mono text-3xl text-[#C9A45C] tabular-nums">
                ${siteConfig.initialApplicationFee.toLocaleString()}
              </p>
              <p className="text-xs font-mono text-[#E5DEC9] mt-0.5">
                Then ${siteConfig.monthlyRenewalFee.toLocaleString()} / month
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/fan-registration"
                className="px-5 py-2.5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B]"
              >
                Apply Now
              </Link>
              <Link
                to="/fan-club"
                className="px-5 py-2.5 border border-[#C9A45C]/40 text-[#F4EFE6] text-xs font-semibold uppercase tracking-wider hover:border-[#C9A45C]"
              >
                Fan Club &amp; Merch
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="bg-[#141418] border border-[#C9A45C]/20 p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <p className="text-xs tracking-[0.18em] uppercase text-[#C9A45C]">Latest Projects</p>
              <h3 className="font-serif text-2xl text-[#F4EFE6]">Cinema &amp; Directing</h3>
              <ul className="space-y-4 divide-y divide-[#C9A45C]/15">
                {FILM_PROJECTS.slice(0, 3).map((proj) => (
                  <li key={proj.title} className="pt-3 first:pt-0">
                    <p className="text-xs text-[#B8B0A0] font-mono">
                      {proj.year} · {proj.role}
                    </p>
                    <p className="font-serif text-lg text-[#F4EFE6] mt-0.5">{proj.title}</p>
                    <p className="text-xs text-[#B8B0A0] mt-1">{proj.status}</p>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              to="/movies-and-projects"
              className="text-xs font-semibold uppercase tracking-wider text-[#C9A45C] inline-flex items-center gap-1.5"
            >
              <span>All Movies &amp; Projects</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-[#141418] border border-[#C9A45C]/20 p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <p className="text-xs tracking-[0.18em] uppercase text-[#C9A45C]">Upcoming Calendar</p>
              <h3 className="font-serif text-2xl text-[#F4EFE6]">Upcoming Events</h3>
              <ul className="space-y-4 divide-y divide-[#C9A45C]/15">
                {UPCOMING_EVENTS.slice(0, 3).map((evt) => (
                  <li key={evt.id} className="pt-3 first:pt-0">
                    <p className="text-xs text-[#B8B0A0]">
                      {evt.date} · {evt.category}
                    </p>
                    <p className="font-serif text-lg text-[#F4EFE6] mt-0.5">{evt.title}</p>
                    <p className="text-xs text-[#B8B0A0] mt-1">{evt.location}</p>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              to="/upcoming-events"
              className="text-xs font-semibold uppercase tracking-wider text-[#C9A45C] inline-flex items-center gap-1.5"
            >
              <span>View Event Schedule</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-[#141418] border border-[#C9A45C]/20 p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <p className="text-xs tracking-[0.18em] uppercase text-[#C9A45C]">Dispatches</p>
              <h3 className="font-serif text-2xl text-[#F4EFE6]">Latest News</h3>
              <ul className="space-y-4 divide-y divide-[#C9A45C]/15">
                {siteConfig.newsItems.slice(0, 3).map((item) => (
                  <li key={item.id} className="pt-3 first:pt-0">
                    <p className="text-xs text-[#B8B0A0]">
                      {item.date} · {item.category}
                    </p>
                    <p className="font-serif text-lg text-[#F4EFE6] mt-0.5">{item.title}</p>
                    <p className="text-xs text-[#B8B0A0] mt-1 line-clamp-2">{item.excerpt}</p>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              to="/news"
              className="text-xs font-semibold uppercase tracking-wider text-[#C9A45C] inline-flex items-center gap-1.5"
            >
              <span>Read All Dispatches</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
