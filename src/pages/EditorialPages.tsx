import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Clock, Film, Headphones, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/catalog';
import { FEATURED_RELEASES, FILM_PROJECTS, UPCOMING_EVENTS } from '../data/campaigns';
import { SafeImage } from '../components/SafeImage';

function useReleaseCountdown(targetIso: string) {
  const compute = () => {
    const targetMs = new Date(`${targetIso}T00:00:00Z`.replace('T00:00:00ZT00:00:00Z', 'T00:00:00Z')).getTime();
    const diff = targetMs - Date.now();
    if (Number.isNaN(targetMs) || diff <= 0) {
      return { released: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
    }
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    return { released: false, days, hours, minutes, seconds };
  };

  const [state, setState] = useState(compute);
  useEffect(() => {
    const id = window.setInterval(() => setState(compute()), 1000);
    return () => window.clearInterval(id);
  }, [targetIso]);

  return state;
}

export function MoviesProjectsPage() {
  const { siteConfig } = useApp();
  const countdown = useReleaseCountdown(
    siteConfig.dayDrinkerReleaseDate || FEATURED_RELEASES.dayDrinker.releaseIso
  );
  const [infoModal, setInfoModal] = useState<'ebenezer' | 'day-drinker' | null>(null);

  const ebenezerCard = (
    <section className="bg-[#141418] border border-[#C9A45C]/35 grid grid-cols-1 lg:grid-cols-12 items-stretch">
      <div className="lg:col-span-5 min-h-[380px] bg-[#09090B]">
        <SafeImage
          src={FEATURED_RELEASES.ebenezer.poster}
          alt={FEATURED_RELEASES.ebenezer.title}
          className="w-full h-full object-cover"
        />
      </div>
      <div className="lg:col-span-7 p-8 lg:p-10 flex flex-col justify-between space-y-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs tracking-[0.2em] uppercase text-[#C9A45C]">
              {FEATURED_RELEASES.ebenezer.studio} · {FEATURED_RELEASES.ebenezer.status}
            </span>
            <span className="text-xs font-mono text-[#E5DEC9]">2026 Feature Film</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F4EFE6]">
            {FEATURED_RELEASES.ebenezer.title}
          </h2>
          <p className="text-xs font-mono text-[#C9A45C]">
            Directed by {FEATURED_RELEASES.ebenezer.director} ·{' '}
            {FEATURED_RELEASES.ebenezer.premiereDate}
          </p>
          <p className="text-sm text-[#B8B0A0] leading-relaxed">
            {FEATURED_RELEASES.ebenezer.synopsis}
          </p>
          {siteConfig.ebenezerPromoNote && (
            <p className="text-xs text-[#E5DEC9] bg-[#09090B] border border-[#C9A45C]/20 p-3">
              {siteConfig.ebenezerPromoNote}
            </p>
          )}
          <div className="pt-2">
            <p className="text-xs uppercase tracking-wider text-[#C9A45C] mb-1.5">
              Principal Cast
            </p>
            <p className="text-sm text-[#F4EFE6]">
              {FEATURED_RELEASES.ebenezer.cast.join(' · ')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#C9A45C]/15">
          <button
            type="button"
            onClick={() => setInfoModal('ebenezer')}
            className="px-5 py-2.5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B]"
          >
            Official Production Notes &amp; Press Info
          </button>
          <Link
            to="/store"
            className="px-5 py-2.5 border border-[#C9A45C]/40 text-xs font-semibold uppercase tracking-wider text-[#F4EFE6] hover:border-[#C9A45C]"
          >
            Collectible Poster ($45)
          </Link>
          <Link
            to="/support"
            className="px-5 py-2.5 border border-[#C9A45C]/40 text-xs font-semibold uppercase tracking-wider text-[#C9A45C] hover:border-[#C9A45C]"
          >
            CUSTOMER SUPPORT
          </Link>
        </div>
      </div>
    </section>
  );

  const dayDrinkerCard = (
    <section className="bg-[#141418] border border-[#8A2A37]/60 grid grid-cols-1 lg:grid-cols-12 items-stretch">
      <div className="lg:col-span-5 min-h-[380px] bg-[#09090B]">
        <SafeImage
          src={FEATURED_RELEASES.dayDrinker.poster}
          alt={FEATURED_RELEASES.dayDrinker.title}
          className="w-full h-full object-cover"
        />
      </div>
      <div className="lg:col-span-7 p-8 lg:p-10 flex flex-col justify-between space-y-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs tracking-[0.2em] uppercase text-[#C9A45C]">
              {FEATURED_RELEASES.dayDrinker.studio} ·{' '}
              {countdown.released ? 'Released In Theaters' : 'Upcoming Theatrical Premiere'}
            </span>
            <span className="text-xs font-mono text-[#E5DEC9]">
              {siteConfig.dayDrinkerReleaseDate || FEATURED_RELEASES.dayDrinker.releaseLabel}
            </span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F4EFE6]">
            {FEATURED_RELEASES.dayDrinker.title}
          </h2>
          <p className="text-xs font-mono text-[#C9A45C]">
            Directed by {FEATURED_RELEASES.dayDrinker.director} · Starring Johnny Depp as Kelly &amp; Penélope Cruz
          </p>
          <p className="text-sm text-[#B8B0A0] leading-relaxed">
            {FEATURED_RELEASES.dayDrinker.synopsis}
          </p>
          {siteConfig.dayDrinkerPromoNote && (
            <p className="text-xs text-[#E5DEC9] bg-[#09090B] border border-[#C9A45C]/20 p-3">
              {siteConfig.dayDrinkerPromoNote}
            </p>
          )}

          {/* Automatic Countdown (transitions cleanly to Released state on/after release date) */}
          <div className="bg-[#09090B] border border-[#C9A45C]/30 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#C9A45C]">
              <Clock className="w-3.5 h-3.5" />
              <span>
                {countdown.released
                  ? 'Official Theatrical Release Window Reached'
                  : 'Countdown to Theatrical Release (March 26, 2027)'}
              </span>
            </div>
            {countdown.released ? (
              <p className="font-serif text-xl text-[#F4EFE6]">
                Now Released &amp; Screening in Participating Cinemas
              </p>
            ) : (
              <div className="grid grid-cols-4 gap-3 text-center pt-1">
                {[
                  { label: 'Days', val: countdown.days },
                  { label: 'Hours', val: countdown.hours },
                  { label: 'Mins', val: countdown.minutes },
                  { label: 'Secs', val: countdown.seconds },
                ].map((unit) => (
                  <div key={unit.label} className="bg-[#141418] border border-[#C9A45C]/20 py-2">
                    <p className="font-mono text-xl sm:text-2xl text-[#C9A45C] tabular-nums">
                      {String(unit.val).padStart(2, '0')}
                    </p>
                    <p className="text-[11px] uppercase tracking-wider text-[#B8B0A0]">
                      {unit.label}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-1">
            <p className="text-xs uppercase tracking-wider text-[#C9A45C] mb-1">Principal Cast</p>
            <p className="text-sm text-[#F4EFE6]">
              {FEATURED_RELEASES.dayDrinker.cast.join(' · ')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#C9A45C]/15">
          <button
            type="button"
            onClick={() => setInfoModal('day-drinker')}
            className="px-5 py-2.5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B]"
          >
            Official Production Dossier
          </button>
          <Link
            to="/store"
            className="px-5 py-2.5 border border-[#C9A45C]/40 text-xs font-semibold uppercase tracking-wider text-[#F4EFE6] hover:border-[#C9A45C]"
          >
            Advance Lithograph ($48)
          </Link>
        </div>
      </div>
    </section>
  );

  const orderedPromos =
    siteConfig.featuredMovieFocus === 'day-drinker'
      ? [dayDrinkerCard, ebenezerCard]
      : [ebenezerCard, dayDrinkerCard];

  return (
    <div className="bg-[#09090B] text-[#F4EFE6] py-14 lg:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#C9A45C]/20 pb-8">
          <div className="space-y-3">
            <p className="text-xs tracking-[0.22em] uppercase text-[#C9A45C]">
              Cinema &amp; Entertainment Spotlight
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F4EFE6]">
              Movies &amp; Projects
            </h1>
            <p className="text-sm sm:text-base text-[#B8B0A0] max-w-3xl">
              Featuring dedicated promotional spotlights for{' '}
              <strong className="text-[#F4EFE6]">Ebenezer: A Christmas Carol</strong> and{' '}
              <strong className="text-[#F4EFE6]">Day Drinker</strong>, plus directorial and
              archival filmography.
            </p>
          </div>
          <Link
            to="/support"
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#C9A45C]/40 text-xs font-semibold uppercase tracking-wider text-[#F4EFE6] hover:border-[#C9A45C] whitespace-nowrap self-start"
          >
            <Headphones className="w-3.5 h-3.5 text-[#C9A45C]" />
            <span>CUSTOMER SUPPORT</span>
          </Link>
        </div>

        <div className="space-y-10">
          {orderedPromos.map((card, i) => (
            <div key={i}>{card}</div>
          ))}
        </div>

        <div className="space-y-8 pt-6 border-t border-[#C9A45C]/20">
          <div className="flex items-center gap-2 text-[#C9A45C]">
            <Film className="w-4 h-4" />
            <span className="text-xs uppercase tracking-widest">Complete Slate Archive</span>
          </div>
          {FILM_PROJECTS.slice(2).map((project) => (
            <article
              key={project.title}
              className="grid grid-cols-1 lg:grid-cols-12 bg-[#141418] border border-[#C9A45C]/25 items-stretch"
            >
              <div className="lg:col-span-5 min-h-[260px] bg-[#09090B]">
                <SafeImage
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="lg:col-span-7 p-8 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-mono text-[#C9A45C]">
                    {project.year} · {project.status}
                  </p>
                  <h2 className="font-serif text-3xl text-[#F4EFE6]">{project.title}</h2>
                  <p className="text-xs text-[#B8B0A0]">
                    Role: <span className="text-[#F4EFE6]">{project.role}</span> · Directed by{' '}
                    <span className="text-[#F4EFE6]">{project.director}</span>
                  </p>
                  <p className="text-sm text-[#B8B0A0] leading-relaxed pt-2">{project.synopsis}</p>
                </div>
                <div className="pt-4 border-t border-[#C9A45C]/15">
                  <Link
                    to="/store"
                    className="text-xs font-semibold uppercase tracking-wider text-[#C9A45C] inline-flex items-center gap-1.5 hover:text-[#DFBE7B]"
                  >
                    <span>Explore Archival Memorabilia</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {infoModal && (
        <div
          role="dialog"
          aria-label="Production Details"
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
        >
          <div className="max-w-xl w-full bg-[#141418] border border-[#C9A45C]/40 p-7 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-[#C9A45C]/20 pb-3">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#C9A45C]">
                  {infoModal === 'ebenezer'
                    ? FEATURED_RELEASES.ebenezer.studio
                    : FEATURED_RELEASES.dayDrinker.studio}
                </p>
                <h3 className="font-serif text-2xl text-[#F4EFE6]">
                  {infoModal === 'ebenezer'
                    ? FEATURED_RELEASES.ebenezer.title
                    : FEATURED_RELEASES.dayDrinker.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close production modal"
                onClick={() => setInfoModal(null)}
                className="p-1.5 text-[#B8B0A0] hover:text-[#F4EFE6]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[#E5DEC9] leading-relaxed">
              {infoModal === 'ebenezer'
                ? FEATURED_RELEASES.ebenezer.synopsis
                : FEATURED_RELEASES.dayDrinker.synopsis}
            </p>
            <ul className="space-y-2 text-xs text-[#B8B0A0] list-disc pl-5">
              {(infoModal === 'ebenezer'
                ? FEATURED_RELEASES.ebenezer.highlights
                : FEATURED_RELEASES.dayDrinker.highlights
              ).map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            <div className="flex justify-end gap-3 pt-3 border-t border-[#C9A45C]/15">
              <Link
                to="/support"
                onClick={() => setInfoModal(null)}
                className="px-4 py-2 border border-[#C9A45C]/40 text-xs font-semibold uppercase tracking-wider text-[#F4EFE6]"
              >
                CUSTOMER SUPPORT
              </Link>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="px-5 py-2 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function NewsUpdatesPage() {
  const { siteConfig } = useApp();
  return (
    <div className="bg-[#09090B] text-[#F4EFE6] py-14 lg:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="space-y-4 border-b border-[#C9A45C]/20 pb-8">
          <p className="text-xs tracking-[0.22em] uppercase text-[#C9A45C]">
            Editorial Dispatches
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F4EFE6]">
            News &amp; Updates
          </h1>
          <p className="text-sm sm:text-base text-[#B8B0A0] max-w-3xl">
            Announcements on seasonal hospitality campaigns, cinema releases, fine art editions,
            and Three Hearts Rum allocations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {siteConfig.newsItems.map((item) => (
            <article
              key={item.id}
              className="bg-[#141418] border border-[#C9A45C]/20 flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/10] bg-[#09090B] overflow-hidden">
                  <SafeImage
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-3">
                  <p className="text-xs text-[#C9A45C]">
                    {item.date} · {item.category}
                  </p>
                  <h2 className="font-serif text-2xl text-[#F4EFE6]">{item.title}</h2>
                  <p className="text-sm text-[#B8B0A0] leading-relaxed">{item.excerpt}</p>
                </div>
              </div>
              <div className="px-6 pb-5 pt-3 border-t border-[#C9A45C]/15">
                <Link
                  to="/upcoming-events"
                  className="text-xs font-semibold uppercase tracking-wider text-[#C9A45C] inline-flex items-center gap-1.5"
                >
                  <span>View Calendar</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

export function UpcomingEventsPage() {
  return (
    <div className="bg-[#09090B] text-[#F4EFE6] py-14 lg:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#C9A45C]/20 pb-8">
          <div className="space-y-3">
            <p className="text-xs tracking-[0.22em] uppercase text-[#C9A45C]">
              Hospitality, Exhibitions &amp; Premieres
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F4EFE6]">
              Upcoming Events
            </h1>
            <p className="text-sm sm:text-base text-[#B8B0A0] max-w-3xl">
              Key seasonal booking windows, scheduled theatrical premieres, and patron preview dates.
              Private appearance bookings remain subject to availability and management confirmation.
            </p>
          </div>
          <Link
            to="/support"
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#C9A45C]/40 text-xs font-semibold uppercase tracking-wider text-[#F4EFE6] hover:border-[#C9A45C] whitespace-nowrap self-start"
          >
            <Headphones className="w-3.5 h-3.5 text-[#C9A45C]" />
            <span>CUSTOMER SUPPORT</span>
          </Link>
        </div>

        <div className="divide-y divide-[#C9A45C]/20 border-y border-[#C9A45C]/20">
          {UPCOMING_EVENTS.map((evt) => (
            <div
              key={evt.id}
              className="py-7 flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-mono text-[#C9A45C] inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>
                    {evt.date} · {evt.category}
                  </span>
                </p>
                <h2 className="font-serif text-2xl text-[#F4EFE6]">{evt.title}</h2>
                <p className="text-xs text-[#E5DEC9]">{evt.location}</p>
                <p className="text-sm text-[#B8B0A0] leading-relaxed">{evt.summary}</p>
              </div>
              <Link
                to={evt.linkTo}
                className="px-5 py-2.5 bg-[#141418] border border-[#C9A45C]/40 text-xs font-semibold uppercase tracking-wider text-[#F4EFE6] hover:border-[#C9A45C] hover:text-[#C9A45C] whitespace-nowrap self-start md:self-center"
              >
                Explore Details
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const GALLERY_PLATES = [
  {
    src: ASSETS.rumHandsHero,
    title: 'Three Hearts Rum First Edition — Emerald Bottle & Compass Seals',
    category: 'Authorized Spirits Photography',
    caption:
      '700ml 7-year aged Dominican Republic rum in the sculpted emerald triangular bottle with "Veritas Nunquam Perit" compass medallions.',
  },
  {
    src: ASSETS.rumThreePack,
    title: 'Share Your 3 Hearts — Three-Bottle Collector Package',
    category: 'Spirits Collector Allocations',
    caption: 'Three full-size 700ml First Edition emerald-green bottles ($209.97 USD).',
  },
  {
    src: ASSETS.bunnymanSculptureCourtyard,
    title: 'The Bunnyman — Monumental White-Bronze Sculpture',
    category: 'Fine Art & Sculpture',
    caption: '2-meter white-bronze sculpture realized with Sigg Art Foundation & Pantheon Art.',
  },
  {
    src: ASSETS.artLetTheLightDiptych,
    title: 'Let the Light In — Signed Framed Exhibition Diptych',
    category: 'Fine Art Editions',
    caption: '2025 signed pairing of "Add the Light" and "A Rose Is a Rose Is a Rose".',
  },
  {
    src: ASSETS.artStudyIIOchre,
    title: "Study II — Yesterday's Flowers (Ochre Botanical Canvas)",
    category: 'Fine Art Archive',
    caption: 'Ochre rose & foliage impasto study from the Yesterday’s Flowers collection.',
  },
  {
    src: ASSETS.artBeretPortrait,
    title: 'Self-Portrait in Beret (Turquoise Studio Study)',
    category: 'Atelier Portraits',
    caption: 'Expressive palette-knife self-portrait against luminous turquoise tones.',
  },
  {
    src: ASSETS.jdfcBanner,
    title: "Johnny Depp's Fan Club — Official Branded Capsule",
    category: "Johnny Depp's Fan Club",
    caption: "T-shirts, hoodies, caps, mugs, frames, posters, lapel pins, and gift boxes bearing JOHNNY DEPP'S FAN CLUB branding.",
  },
  {
    src: ASSETS.hvStoreBanner,
    title: 'Hollywood Vampires — Official Tour & Band Merchandise',
    category: 'Band Archive',
    caption: 'Nosferatu hoodies, Bite Logo apparel, stage portrait mugs, and guitar collectibles.',
  },
  {
    src: ASSETS.posterEbenezer,
    title: 'Ebenezer: A Christmas Carol (2026)',
    category: 'Motion Picture Release',
    caption: 'Ti West’s Victorian gothic adaptation starring Johnny Depp as Ebenezer Scrooge.',
  },
  {
    src: ASSETS.posterDayDrinker,
    title: 'Day Drinker (Scheduled March 26, 2027)',
    category: 'Upcoming Cinema',
    caption: 'Marc Webb & Lionsgate maritime noir thriller starring Johnny Depp and Penélope Cruz.',
  },
  {
    src: ASSETS.jewelleryRings,
    title: 'Sterling Skull Rings, Turquoise Feather & Leather Cuffs',
    category: 'Silversmith Craftsmanship',
    caption: 'Curated 925 sterling silver pieces, turquoise stone pendants, and leather bands.',
  },
  {
    src: ASSETS.christmasVip,
    title: 'Winter Holiday Candlelit Salon 2026',
    category: 'Seasonal Campaigns',
    caption: 'Holiday hospitality suite prepared for Christmas Meet & Greet Experience 2026.',
  },
];

export function GalleryPage() {
  const [lightbox, setLightbox] = useState<(typeof GALLERY_PLATES)[number] | null>(null);

  return (
    <div className="bg-[#09090B] text-[#F4EFE6] py-14 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="space-y-4 border-b border-[#C9A45C]/20 pb-8">
          <p className="text-xs tracking-[0.22em] uppercase text-[#C9A45C]">
            Curated Plates &amp; Archive
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F4EFE6]">
            Photographic Gallery
          </h1>
          <p className="text-sm sm:text-base text-[#B8B0A0] max-w-3xl">
            Authorized product photography, cinema posters, exhibition installations, and
            hospitality plates. Select any plate to inspect in full view.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {GALLERY_PLATES.map((plate, i) => (
            <button
              key={plate.title}
              type="button"
              onClick={() => setLightbox(plate)}
              className="group bg-[#141418] border border-[#C9A45C]/20 text-left hover:border-[#C9A45C]/60 transition-colors"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#09090B]">
                <SafeImage
                  src={plate.src}
                  alt={plate.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
              </div>
              <div className="p-5 space-y-1.5">
                <p className="text-xs font-mono text-[#C9A45C]">
                  Plate {String(i + 1).padStart(2, '0')} · {plate.category}
                </p>
                <h2 className="font-serif text-xl text-[#F4EFE6]">{plate.title}</h2>
                <p className="text-xs text-[#B8B0A0]">{plate.caption}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {lightbox && (
        <div
          role="dialog"
          aria-label={lightbox.title}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
        >
          <div className="max-w-4xl w-full bg-[#141418] border border-[#C9A45C]/40 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#C9A45C]/20">
              <div>
                <p className="text-xs text-[#C9A45C]">{lightbox.category}</p>
                <h3 className="font-serif text-xl text-[#F4EFE6]">{lightbox.title}</h3>
              </div>
              <button
                type="button"
                aria-label="Close lightbox"
                onClick={() => setLightbox(null)}
                className="p-2 text-[#B8B0A0] hover:text-[#F4EFE6]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-[70vh] bg-[#09090B] flex items-center justify-center overflow-hidden">
              <SafeImage
                src={lightbox.src}
                alt={lightbox.title}
                className="max-h-[70vh] w-auto object-contain"
              />
            </div>
            <p className="px-6 py-4 text-sm text-[#B8B0A0]">{lightbox.caption}</p>
          </div>
        </div>
      )}
    </div>
  );
}
