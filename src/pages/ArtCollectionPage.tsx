import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Headphones, Search, ShoppingBag } from 'lucide-react';
import { ART_COLLECTION_CATALOGUE } from '../data/artCatalogue';
import { useApp } from '../context/AppContext';
import { ArtCollectionGroup, ArtworkRecord } from '../types';
import { SafeImage } from '../components/SafeImage';

const COLLECTION_TABS: { key: 'all' | ArtCollectionGroup; label: string }[] = [
  { key: 'all', label: `All Verified Works (${ART_COLLECTION_CATALOGUE.length})` },
  { key: 'bunnyman-sculpture', label: 'The Bunnyman Sculpture' },
  { key: 'bunnyman-genesis', label: 'The Bunnyman Genesis' },
  { key: 'let-the-light-in', label: 'Let the Light In' },
  { key: 'floral-series', label: "Yesterday's Flowers & Floral" },
  { key: 'documented-prints', label: 'Documented Editions' },
  { key: 'earlier-portraits', label: 'Atelier & Portrait Studies' },
];

function StatusBadge({ status }: { status: ArtworkRecord['status'] }) {
  if (status === 'SOLD OUT') {
    return (
      <span className="px-2.5 py-1 bg-[#5E1B24] border border-[#8A2A37] text-[10px] font-mono uppercase tracking-wider text-[#F4EFE6]">
        SOLD OUT
      </span>
    );
  }
  if (status === 'Available Allocation') {
    return (
      <span className="px-2.5 py-1 bg-[#1A291F] border border-[#C9A45C]/50 text-[10px] font-mono uppercase tracking-wider text-[#C9A45C]">
        Available Allocation
      </span>
    );
  }
  if (status === 'Private Archive / Not For Sale') {
    return (
      <span className="px-2.5 py-1 bg-[#141418] border border-[#C9A45C]/30 text-[10px] font-mono uppercase tracking-wider text-[#B8B0A0]">
        Private Archive
      </span>
    );
  }
  return (
    <span className="px-2.5 py-1 bg-[#09090B] border border-[#C9A45C]/40 text-[10px] font-mono uppercase tracking-wider text-[#E5DEC9]">
      Exhibition / Enquiry Only
    </span>
  );
}

function ArtworkCatalogueCard({
  work,
  onSelect,
}: {
  work: ArtworkRecord;
  onSelect: (id: string) => void;
}) {
  return (
    <article className="bg-[#141418] border border-[#C9A45C]/20 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#C9A45C]/55">
      <div>
        <button
          type="button"
          onClick={() => onSelect(work.id)}
          className="relative block w-full aspect-[4/3] overflow-hidden bg-[#09090B] text-left focus-visible:outline-2 focus-visible:outline-[#C9A45C]"
        >
          <SafeImage
            src={work.image || ''}
            alt={work.title}
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
            fallbackTitle={work.collectionLabel}
          />
          <div className="absolute top-3 left-3">
            <StatusBadge status={work.status} />
          </div>
          {work.galleryImages && work.galleryImages.length > 1 && (
            <span className="absolute bottom-2.5 right-2.5 bg-[#09090B]/85 border border-[#C9A45C]/30 px-2 py-0.5 text-[10px] font-mono text-[#E5DEC9]">
              {work.galleryImages.length} Views
            </span>
          )}
        </button>

        <div className="p-5 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#B8B0A0]">
            <span className="text-[#C9A45C] truncate">{work.collectionLabel}</span>
            <span className="font-mono text-[11px] shrink-0">
              {work.accessionNumber} · {work.year}
            </span>
          </div>
          <h3 className="font-serif text-xl font-semibold text-[#F4EFE6] leading-snug">
            <button
              type="button"
              onClick={() => onSelect(work.id)}
              className="text-left hover:text-[#C9A45C] transition-colors"
            >
              {work.title}
            </button>
          </h3>
          <p className="text-xs text-[#B8B0A0] leading-relaxed line-clamp-3">{work.description}</p>
        </div>
      </div>

      <div className="px-5 pb-5 pt-3 border-t border-[#C9A45C]/15 flex items-center justify-between gap-3">
        <div className="text-xs font-mono">
          {work.status === 'SOLD OUT' ? (
            <span className="text-[#B8B0A0]">Edition Sold Out</span>
          ) : typeof work.verifiedPrice === 'number' ? (
            <span className="text-[#F4EFE6] tabular-nums">
              ${work.verifiedPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          ) : (
            <span className="text-[#E5DEC9]">Enquiry Only</span>
          )}
        </div>
        <button
          type="button"
          onClick={() => onSelect(work.id)}
          className="px-3.5 py-2 border border-[#C9A45C]/40 text-xs font-semibold uppercase tracking-wider text-[#C9A45C] hover:bg-[#C9A45C] hover:text-[#09090B] transition-colors whitespace-nowrap"
        >
          Inspect Artwork
        </button>
      </div>
    </article>
  );
}

export function ArtCollectionPage() {
  const { catalogProducts, addToCart } = useApp();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedWorkId = searchParams.get('work') || '';
  const selectedWork = useMemo(
    () => ART_COLLECTION_CATALOGUE.find((w) => w.id === selectedWorkId) || null,
    [selectedWorkId]
  );

  const [activeCollection, setActiveCollection] = useState<'all' | ArtCollectionGroup>('all');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [detailImgIdx, setDetailImgIdx] = useState(0);
  const [sculptureImgIdx, setSculptureImgIdx] = useState(0);

  const openArtworkDetail = (id: string) => {
    setDetailImgIdx(0);
    setSearchParams({ work: id });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeArtworkDetail = () => {
    setSearchParams({});
  };

  const handleEnquireArtwork = (work: ArtworkRecord) => {
    const subject = `Artwork Enquiry: ${work.title} (${work.accessionNumber})`;
    navigate(
      `/support?category=${encodeURIComponent('Artwork Orders')}&subject=${encodeURIComponent(subject)}&new=1`
    );
  };

  const bunnymanSculpture = ART_COLLECTION_CATALOGUE.find(
    (w) => w.id === 'art-cat-bunnyman-sculpture'
  )!;
  const bunnymanGenesisWorks = ART_COLLECTION_CATALOGUE.filter(
    (w) => w.collectionGroup === 'bunnyman-genesis'
  );
  const floralWorks = ART_COLLECTION_CATALOGUE.filter(
    (w) => w.collectionGroup === 'floral-series'
  );
  const featuredWorks = ART_COLLECTION_CATALOGUE.filter((w) => w.featured);
  const recentlyAddedWorks = ART_COLLECTION_CATALOGUE.filter((w) => w.recentlyAdded);

  const filteredArchive = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ART_COLLECTION_CATALOGUE.filter((w) => {
      if (activeCollection !== 'all' && w.collectionGroup !== activeCollection) return false;
      if (statusFilter !== 'ALL' && w.status !== statusFilter) return false;
      if (!q) return true;
      return (
        w.title.toLowerCase().includes(q) ||
        w.collectionLabel.toLowerCase().includes(q) ||
        w.accessionNumber.toLowerCase().includes(q) ||
        (w.subject || '').toLowerCase().includes(q) ||
        w.description.toLowerCase().includes(q)
      );
    });
  }, [activeCollection, statusFilter, searchQuery]);

  // -------------------------------------------------------------------------
  // INDIVIDUAL ARTWORK ACCESSION DETAIL VIEW (/art-collection?work=...)
  // -------------------------------------------------------------------------
  if (selectedWork) {
    const galleryList =
      selectedWork.galleryImages && selectedWork.galleryImages.length > 0
        ? selectedWork.galleryImages
        : selectedWork.image
          ? [{ src: selectedWork.image, caption: selectedWork.title }]
          : [];
    const activeSlide = galleryList[detailImgIdx] || galleryList[0] || null;
    const linkedProduct = selectedWork.linkedStoreProductId
      ? catalogProducts.find((p) => p.id === selectedWork.linkedStoreProductId)
      : undefined;

    return (
      <div className="bg-[#09090B] text-[#F4EFE6] py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C9A45C]/20 pb-5">
            <button
              type="button"
              onClick={closeArtworkDetail}
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C9A45C] hover:text-[#DFBE7B]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Art Collection Catalogue</span>
            </button>
            <div className="flex items-center gap-3 text-xs font-mono text-[#B8B0A0]">
              <span>{selectedWork.accessionNumber}</span>
              <span>·</span>
              <span>{selectedWork.collectionLabel}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-[#141418] border border-[#C9A45C]/30 aspect-[4/3] overflow-hidden">
                <SafeImage
                  src={activeSlide ? activeSlide.src : selectedWork.image || ''}
                  alt={(activeSlide && activeSlide.caption) || selectedWork.title}
                  className="w-full h-full object-cover"
                  fallbackTitle={selectedWork.collectionLabel}
                />
              </div>

              {activeSlide && (
                <p className="text-xs font-mono text-[#B8B0A0]">{activeSlide.caption}</p>
              )}

              {galleryList.length > 1 && (
                <div className="flex flex-wrap gap-3">
                  {galleryList.map((img, idx) => (
                    <button
                      key={`${selectedWork.id}-view-${idx}`}
                      type="button"
                      onClick={() => setDetailImgIdx(idx)}
                      className={`w-24 aspect-[4/3] overflow-hidden border transition-colors ${
                        idx === detailImgIdx
                          ? 'border-[#C9A45C]'
                          : 'border-[#C9A45C]/20 opacity-65 hover:opacity-100'
                      }`}
                    >
                      <SafeImage
                        src={img.src}
                        alt={img.caption}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 bg-[#141418] border border-[#C9A45C]/30 p-7 sm:p-9 space-y-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-mono uppercase tracking-wider text-[#C9A45C]">
                    {selectedWork.collectionLabel}
                  </span>
                  <StatusBadge status={selectedWork.status} />
                </div>
                <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F4EFE6]">
                  {selectedWork.title}
                </h1>
                {selectedWork.status === 'SOLD OUT' ? (
                  <p className="font-mono text-lg text-[#DFBE7B]">SOLD OUT · Primary Edition Closed</p>
                ) : typeof selectedWork.verifiedPrice === 'number' ? (
                  <p className="font-mono text-2xl text-[#C9A45C] tabular-nums">
                    ${selectedWork.verifiedPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </p>
                ) : (
                  <p className="font-mono text-sm text-[#E5DEC9]">
                    Private Provenance &amp; Availability by Enquiry Only
                  </p>
                )}
              </div>

              <p className="text-sm text-[#B8B0A0] leading-relaxed">{selectedWork.description}</p>

              <dl className="divide-y divide-[#C9A45C]/15 text-xs border-y border-[#C9A45C]/20">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#B8B0A0]">Accession No.</dt>
                  <dd className="font-mono text-[#F4EFE6] text-right">
                    {selectedWork.accessionNumber}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#B8B0A0]">Year</dt>
                  <dd className="font-mono text-[#F4EFE6] text-right">{selectedWork.year}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#B8B0A0]">Medium</dt>
                  <dd className="text-[#F4EFE6] text-right max-w-[62%]">{selectedWork.medium}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#B8B0A0]">Dimensions</dt>
                  <dd className="text-[#F4EFE6] text-right max-w-[62%]">{selectedWork.dimensions}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#B8B0A0]">Framing</dt>
                  <dd className="text-[#F4EFE6] text-right max-w-[62%]">{selectedWork.framingInfo}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#B8B0A0]">Edition</dt>
                  <dd className="text-[#F4EFE6] text-right max-w-[62%]">{selectedWork.editionInfo}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#B8B0A0]">Provenance</dt>
                  <dd className="text-[#F4EFE6] text-right max-w-[62%]">{selectedWork.provenance}</dd>
                </div>
              </dl>

              <div className="space-y-3 pt-1">
                {linkedProduct && selectedWork.status === 'Available Allocation' && (
                  <button
                    type="button"
                    onClick={() => addToCart(linkedProduct, 1, linkedProduct.variants?.[0])}
                    className="w-full py-3 px-5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B] inline-flex items-center justify-center gap-2"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>
                      Add Allocation to Cart — $
                      {linkedProduct.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleEnquireArtwork(selectedWork)}
                  className="w-full py-3 px-5 bg-[#5E1B24] border border-[#8A2A37] text-[#F4EFE6] text-xs font-semibold uppercase tracking-wider hover:bg-[#74222D] inline-flex items-center justify-center gap-2"
                >
                  <Headphones className="w-4 h-4 text-[#C9A45C]" />
                  <span>ENQUIRE ABOUT THIS ARTWORK</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // ONLINE MUSEUM ART GALLERY CATALOGUE VIEW (/art-collection)
  // -------------------------------------------------------------------------
  const sculptureViews = bunnymanSculpture.galleryImages || [];
  const activeSculptureSlide = sculptureViews[sculptureImgIdx] || sculptureViews[0];
  const sculptureTabLabels = ['Courtyard View', 'Rose Salon', 'Heroes Gallery'];

  return (
    <div className="bg-[#09090B] text-[#F4EFE6] py-14 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* 1. Museum Exhibition Header */}
        <header className="space-y-5 border-b border-[#C9A45C]/20 pb-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs tracking-[0.24em] uppercase text-[#C9A45C]">
              Verified Photographic Exhibition · {ART_COLLECTION_CATALOGUE.length} Works
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/bunnyman"
                className="px-4 py-2 border border-[#C9A45C]/35 text-xs font-semibold uppercase tracking-wider text-[#E5DEC9] hover:border-[#C9A45C]"
              >
                The Bunnyman &amp; Collectibles Store
              </Link>
              <Link
                to="/support?category=Artwork%20Orders&new=1"
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#141418] border border-[#C9A45C]/45 text-xs font-semibold uppercase tracking-wider text-[#F4EFE6] hover:border-[#C9A45C]"
              >
                <Headphones className="w-3.5 h-3.5 text-[#C9A45C]" />
                <span>CUSTOMER SUPPORT</span>
              </Link>
            </div>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#F4EFE6] max-w-4xl">
            Johnny Depp Art Collection
          </h1>
          <p className="text-sm sm:text-base text-[#B8B0A0] max-w-3xl leading-relaxed">
            Every work displayed here uses strictly verified exhibition and studio photography:
            <strong className="text-[#F4EFE6]"> The Bunnyman Sculpture</strong>,{' '}
            <strong className="text-[#F4EFE6]">The Bunnyman Genesis</strong> silkscreens,{' '}
            <strong className="text-[#F4EFE6]">Let the Light In</strong>,{' '}
            <strong className="text-[#F4EFE6]">Yesterday&apos;s Flowers</strong>, and documented
            atelier portrait studies. Historical editions lacking verified photography remain
            intentionally unpublished.
          </p>
        </header>

        {/* 2. Monumental Feature: The Bunnyman Sculpture */}
        <section className="bg-[#141418] border border-[#C9A45C]/40 grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 bg-[#09090B] flex flex-col justify-between">
            <div className="aspect-[4/5] sm:aspect-[4/3] lg:aspect-[4/4] w-full overflow-hidden">
              {activeSculptureSlide && (
                <SafeImage
                  src={activeSculptureSlide.src}
                  alt={activeSculptureSlide.caption}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            {sculptureViews.length > 1 && (
              <div className="p-3 bg-[#09090B] border-t border-[#C9A45C]/20 flex items-center gap-2.5 overflow-x-auto">
                {sculptureViews.map((sv, idx) => (
                  <button
                    key={sv.caption}
                    type="button"
                    onClick={() => setSculptureImgIdx(idx)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 border text-left transition-colors shrink-0 ${
                      idx === sculptureImgIdx
                        ? 'border-[#C9A45C] bg-[#141418]'
                        : 'border-[#C9A45C]/20 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <SafeImage src={sv.src} alt={sv.caption} className="w-10 h-10 object-cover" />
                    <span className="text-[11px] font-mono text-[#E5DEC9]">
                      {sculptureTabLabels[idx] || `View ${idx + 1}`}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 p-8 lg:p-11 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <p className="text-xs tracking-[0.22em] uppercase text-[#C9A45C]">
                Monumental Sculpture Debut · September 2026
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F4EFE6]">
                {bunnymanSculpture.title}
              </h2>
              <p className="text-sm text-[#B8B0A0] leading-relaxed">
                {bunnymanSculpture.description}
              </p>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-[#C9A45C]/20 text-xs">
                <div>
                  <dt className="text-[#B8B0A0]">Material &amp; Casting</dt>
                  <dd className="text-[#F4EFE6] mt-1 font-medium">
                    White Bronze · Lost-Wax (Fonderia Artistica Battaglia, Milan)
                  </dd>
                </div>
                <div>
                  <dt className="text-[#B8B0A0]">Scale &amp; Plinth</dt>
                  <dd className="font-mono text-[#C9A45C] mt-1">2.0 meters (~6.5 feet)</dd>
                </div>
                <div>
                  <dt className="text-[#B8B0A0]">Realized With</dt>
                  <dd className="text-[#F4EFE6] mt-1">Sigg Art Foundation &amp; Pantheon Art</dd>
                </div>
                <div>
                  <dt className="text-[#B8B0A0]">Debut Exhibition</dt>
                  <dd className="text-[#F4EFE6] mt-1">Contemporary Istanbul (Tersane Istanbul)</dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => openArtworkDetail(bunnymanSculpture.id)}
                className="px-6 py-3 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B]"
              >
                Inspect Sculpture Dossier
              </button>
              <button
                type="button"
                onClick={() => handleEnquireArtwork(bunnymanSculpture)}
                className="px-6 py-3 bg-[#5E1B24] border border-[#8A2A37] text-[#F4EFE6] text-xs font-semibold uppercase tracking-wider hover:bg-[#74222D]"
              >
                ENQUIRE ABOUT THIS ARTWORK
              </button>
            </div>
          </div>
        </section>

        {/* 3. The Bunnyman Genesis Verified Silkscreens */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#C9A45C]/20 pb-4">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[#C9A45C]">
                Castle Fine Art Silkscreens · Verified Photographic Editions
              </p>
              <h2 className="font-serif text-3xl text-[#F4EFE6] mt-1">
                The Bunnyman Genesis — Silkscreen Plates
              </h2>
            </div>
            <p className="text-xs text-[#B8B0A0]">
              Cosmic Teal &amp; Cobalt Brick framed gallery releases
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {bunnymanGenesisWorks.map((work) => (
              <ArtworkCatalogueCard key={work.id} work={work} onSelect={openArtworkDetail} />
            ))}
          </div>
        </section>

        {/* 4. Interactive Collection Catalogue Explorer */}
        <section className="space-y-8">
          <div className="bg-[#141418] border border-[#C9A45C]/25 p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-3xl text-[#F4EFE6]">
                  Complete Online Art Collection Catalogue
                </h2>
                <p className="text-xs text-[#B8B0A0] mt-1">
                  Browse all {ART_COLLECTION_CATALOGUE.length} individually photographed fine art
                  and sculptural works
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search className="w-4 h-4 text-[#B8B0A0] absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search title, subject, year..."
                    className="w-full pl-9 pr-3 py-2 bg-[#09090B] border border-[#C9A45C]/25 text-xs text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="Filter by artwork availability"
                  className="px-3 py-2 bg-[#09090B] border border-[#C9A45C]/25 text-xs text-[#F4EFE6]"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="Available Allocation">Available Allocation</option>
                  <option value="Exhibition / Enquiry Only">Exhibition / Enquiry Only</option>
                  <option value="Private Archive / Not For Sale">Private Archive</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {COLLECTION_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveCollection(tab.key)}
                  className={`px-3.5 py-2 text-xs font-medium uppercase tracking-wider transition-colors ${
                    activeCollection === tab.key
                      ? 'bg-[#C9A45C] text-[#09090B]'
                      : 'bg-[#09090B] text-[#B8B0A0] border border-[#C9A45C]/20 hover:text-[#F4EFE6]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredArchive.map((work) => (
              <ArtworkCatalogueCard key={work.id} work={work} onSelect={openArtworkDetail} />
            ))}
          </div>

          {filteredArchive.length === 0 && (
            <div className="bg-[#141418] border border-[#C9A45C]/20 p-10 text-center text-sm text-[#B8B0A0]">
              No documented works match your current search or filter.
            </div>
          )}
        </section>

        {/* 5. Botanical Focus & Highlights */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 border-t border-[#C9A45C]/15 pt-12">
          <div className="bg-[#141418] border border-[#C9A45C]/20 p-6 sm:p-8 space-y-5">
            <p className="text-xs tracking-[0.2em] uppercase text-[#C9A45C]">Botanical Focus</p>
            <h2 className="font-serif text-3xl text-[#F4EFE6]">
              Yesterday&apos;s Flowers &amp; Floral Works
            </h2>
            <div className="space-y-3 divide-y divide-[#C9A45C]/15">
              {floralWorks.map((fw) => (
                <div
                  key={fw.id}
                  className="pt-3 first:pt-0 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-serif text-lg text-[#F4EFE6]">{fw.title}</p>
                    <p className="text-xs text-[#B8B0A0]">
                      {fw.year} · {fw.medium}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openArtworkDetail(fw.id)}
                    className="px-3 py-1.5 border border-[#C9A45C]/35 text-xs text-[#C9A45C] hover:border-[#C9A45C] shrink-0"
                  >
                    Inspect
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#141418] border border-[#C9A45C]/20 p-6 sm:p-8 space-y-5">
            <p className="text-xs tracking-[0.2em] uppercase text-[#C9A45C]">
              Featured &amp; Recently Added
            </p>
            <h2 className="font-serif text-3xl text-[#F4EFE6]">Highlights &amp; Studio Works</h2>
            <div className="space-y-3 divide-y divide-[#C9A45C]/15">
              {[...featuredWorks.slice(0, 2), ...recentlyAddedWorks.slice(0, 4)].map((item, i) => (
                <div
                  key={`${item.id}-${i}`}
                  className="pt-3 first:pt-0 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-serif text-lg text-[#F4EFE6]">{item.title}</p>
                    <p className="text-xs text-[#B8B0A0]">
                      {item.collectionLabel} · {item.year}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openArtworkDetail(item.id)}
                    className="px-3 py-1.5 border border-[#C9A45C]/35 text-xs text-[#C9A45C] hover:border-[#C9A45C] shrink-0"
                  >
                    Inspect
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
