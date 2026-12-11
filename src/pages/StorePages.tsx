import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpDown, Headphones, Search, ShieldAlert, ShoppingBag, X } from 'lucide-react';
import { ASSETS } from '../data/catalog';
import { useApp } from '../context/AppContext';
import { Product, ProductCategory } from '../types';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';

export function StoreNavStrip({ active }: { active: 'all' | ProductCategory }) {
  const tabs: { key: 'all' | ProductCategory; label: string; to: string }[] = [
    { key: 'all', label: 'All Merchandise', to: '/store' },
    { key: 'three-hearts-rum', label: 'Three Hearts Rum', to: '/three-hearts-rum' },
    { key: 'hollywood-vampires', label: 'Hollywood Vampires', to: '/hollywood-vampires' },
    { key: 'jewellery', label: 'Jewellery', to: '/jewellery' },
    { key: 'bunnyman-never-fear-truth', label: 'The Bunnyman', to: '/bunnyman' },
    { key: 'fan-club-merch', label: "Johnny Depp's Fan Club", to: '/fan-club' },
    { key: 'art-collection', label: 'Art Collection', to: '/art-collection' },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C9A45C]/20 pb-5">
      <div className="flex flex-wrap items-center gap-2">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            to={tab.to}
            className={`px-3.5 py-2 text-xs font-medium uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 ${
              active === tab.key
                ? 'bg-[#C9A45C] text-[#09090B]'
                : 'bg-[#141418] text-[#B8B0A0] border border-[#C9A45C]/20 hover:border-[#C9A45C] hover:text-[#F4EFE6]'
            }`}
          >
            {tab.label}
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

export function ProductDetailModal({
  product,
  onClose,
}: {
  product: Product | null;
  onClose: () => void;
}) {
  const { addToCart, notify } = useApp();
  const [variant, setVariant] = useState(product?.variants?.[0] || 'Standard');
  const [qty, setQty] = useState(1);
  const [ageVerified, setAgeVerified] = useState(false);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  useEffect(() => {
    if (product) {
      setVariant(product.variants?.[0] || 'Standard');
      setQty(1);
      setAgeVerified(false);
      setActivePhotoIdx(0);
    }
  }, [product?.id]);

  if (!product) return null;

  const photos =
    product.galleryImages && product.galleryImages.length > 0
      ? product.galleryImages
      : [product.image];
  const currentPhoto = photos[activePhotoIdx] || product.image;
  const isOutOfStock = typeof product.stock === 'number' && product.stock <= 0;
  const hasDiscount = typeof product.discountPercent === 'number' && product.discountPercent > 0;
  const effectivePrice = hasDiscount
    ? Math.round(product.price * (1 - (product.discountPercent || 0) / 100) * 100) / 100
    : product.price;

  const supportCategory =
    product.category === 'three-hearts-rum'
      ? 'Three Hearts Rum Orders'
      : product.category === 'jewellery'
        ? 'Jewellery Orders'
        : product.category === 'art-collection'
          ? 'Artwork Orders'
          : 'Merchandise Orders';

  return (
    <div
      role="dialog"
      aria-label={product.title}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="max-w-4xl w-full bg-[#141418] border border-[#C9A45C]/40 grid grid-cols-1 md:grid-cols-2 overflow-hidden my-6">
        <div className="bg-[#09090B] flex flex-col justify-between">
          <div className="aspect-[4/3] w-full overflow-hidden">
            <SafeImage
              src={currentPhoto}
              alt={product.title}
              className="w-full h-full object-cover"
              fallbackTitle={product.categoryLabel}
            />
          </div>
          {photos.length > 1 && (
            <div className="flex items-center gap-2 p-3 border-t border-[#C9A45C]/15 bg-[#09090B] overflow-x-auto">
              {photos.map((src, idx) => (
                <button
                  key={`${product.id}-img-${idx}`}
                  type="button"
                  onClick={() => setActivePhotoIdx(idx)}
                  className={`w-16 h-12 shrink-0 overflow-hidden border transition-colors ${
                    idx === activePhotoIdx
                      ? 'border-[#C9A45C]'
                      : 'border-[#C9A45C]/20 opacity-70 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={src}
                    alt={`${product.title} view ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#C9A45C]">
                  {product.categoryLabel}
                  {product.subCategory ? ` · ${product.subCategory}` : ''}
                </p>
                <h2 className="font-serif text-2xl text-[#F4EFE6] mt-1">{product.title}</h2>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={onClose}
                className="p-1.5 text-[#B8B0A0] hover:text-[#F4EFE6]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-baseline justify-between gap-3">
              <div className="flex items-baseline gap-3">
                <p className="font-mono text-2xl text-[#C9A45C] tabular-nums">
                  ${effectivePrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
                {hasDiscount && (
                  <p className="font-mono text-sm text-[#B8B0A0] line-through tabular-nums">
                    ${product.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </p>
                )}
              </div>
              <span className="text-xs font-mono text-[#E5DEC9]">
                {isOutOfStock
                  ? 'Out of Stock'
                  : typeof product.stock === 'number'
                    ? `${product.availability} · ${product.stock} available`
                    : product.availability}
              </span>
            </div>

            {product.regionalNote && (
              <p className="text-xs font-mono text-[#E5DEC9]">{product.regionalNote}</p>
            )}
            <p className="text-sm text-[#B8B0A0] leading-relaxed">{product.description}</p>

            <ul className="space-y-1.5 text-xs text-[#E5DEC9] border-t border-[#C9A45C]/15 pt-3">
              {product.details.map((d) => (
                <li key={d}>{d}</li>
              ))}
              {product.dimensions && <li>Dimensions: {product.dimensions}</li>}
              {product.editionInfo && <li>Edition: {product.editionInfo}</li>}
              {product.authenticityInfo && <li>Authenticity: {product.authenticityInfo}</li>}
              {product.authorizedSeller && <li>Authorized Source: {product.authorizedSeller}</li>}
            </ul>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#C9A45C]/15">
            {product.variants && product.variants.length > 0 && (
              <select
                value={variant}
                onChange={(e) => setVariant(e.target.value)}
                className="w-full bg-[#09090B] border border-[#C9A45C]/30 px-3 py-2 text-xs text-[#F4EFE6]"
              >
                {product.variants.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            )}

            {product.requiresAgeVerification && (
              <label className="flex items-start gap-2 text-xs text-[#E5DEC9] cursor-pointer">
                <input
                  type="checkbox"
                  checked={ageVerified}
                  onChange={(e) => setAgeVerified(e.target.checked)}
                  className="mt-0.5 accent-[#C9A45C]"
                />
                <span>I confirm I am 21+ years old (or legal drinking age in my country).</span>
              </label>
            )}

            <div className="flex items-center gap-3">
              <input
                type="number"
                min={1}
                max={20}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                aria-label="Quantity"
                className="w-20 bg-[#09090B] border border-[#C9A45C]/30 px-3 py-2.5 text-sm font-mono text-[#F4EFE6]"
              />
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => {
                  if (product.requiresAgeVerification && !ageVerified) {
                    notify(
                      'Please verify you are 21+ before adding Three Hearts Rum to your bag.',
                      'error'
                    );
                    return;
                  }
                  if (isOutOfStock) return;
                  addToCart(product, qty, variant);
                  onClose();
                }}
                className="flex-1 py-3 px-5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B] disabled:opacity-50"
              >
                {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
              </button>
            </div>

            <Link
              to={`/support?category=${encodeURIComponent(supportCategory)}&subject=${encodeURIComponent(`Product Enquiry: ${product.title}`)}`}
              onClick={onClose}
              className="flex items-center justify-center gap-2 w-full py-2.5 border border-[#C9A45C]/30 text-xs uppercase tracking-wider text-[#E5DEC9] hover:border-[#C9A45C] hover:text-[#C9A45C]"
            >
              <Headphones className="w-3.5 h-3.5 text-[#C9A45C]" />
              <span>CUSTOMER SUPPORT</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

type SortMode = 'featured' | 'price-asc' | 'price-desc' | 'alpha';

export function MerchandiseStorePage() {
  const { catalogProducts } = useApp();
  const [selected, setSelected] = useState<Product | null>(null);
  const [filter, setFilter] = useState<'all' | ProductCategory>('all');
  const [subCategory, setSubCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortMode>('featured');

  const categoryPool = useMemo(() => {
    if (filter === 'all') return catalogProducts;
    return catalogProducts.filter((p) => p.category === filter);
  }, [catalogProducts, filter]);

  const availableSubCategories = useMemo(() => {
    const subs = Array.from(
      new Set(categoryPool.map((p) => p.subCategory).filter((s): s is string => Boolean(s)))
    );
    return subs;
  }, [categoryPool]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = categoryPool.filter((p) => {
      if (subCategory !== 'ALL' && p.subCategory !== subCategory) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        (p.subCategory || '').toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === 'alpha') sorted.sort((a, b) => a.title.localeCompare(b.title));
    else sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));

    return sorted;
  }, [categoryPool, subCategory, searchQuery, sortBy]);

  return (
    <div className="bg-[#09090B] text-[#F4EFE6] py-14 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-4">
            <p className="text-xs tracking-[0.22em] uppercase text-[#C9A45C]">
              Verified &amp; Authentic Editions · {catalogProducts.length} Unique Releases
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F4EFE6]">
              Depp Society Merchandise Store
            </h1>
            <p className="text-sm sm:text-base text-[#B8B0A0] max-w-3xl leading-relaxed">
              Every single product features dedicated individual photography, complete variant
              selection, transparent pricing, and 100% in-site checkout routed directly to our
              Customer Support Desk.
            </p>
          </div>
          <Link
            to="/cart"
            className="inline-flex items-center gap-2 px-5 py-3 bg-[#141418] border border-[#C9A45C]/45 text-xs font-semibold uppercase tracking-wider text-[#F4EFE6] hover:border-[#C9A45C] self-start"
          >
            <ShoppingBag className="w-4 h-4 text-[#C9A45C]" />
            <span>Open Shopping Cart</span>
          </Link>
        </div>

        <StoreNavStrip active="all" />

        {/* Search, Department Filter & Sort Bar */}
        <div className="bg-[#141418] border border-[#C9A45C]/20 p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 text-[#B8B0A0] absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tees, hoodies, caps, mugs, guitar picks, jewellery, rum, or prints..."
                className="w-full pl-10 pr-4 py-2.5 bg-[#09090B] border border-[#C9A45C]/25 text-sm text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
              />
            </div>
            <div className="md:col-span-3">
              <select
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
                aria-label="Filter by product type"
                className="w-full px-3.5 py-2.5 bg-[#09090B] border border-[#C9A45C]/25 text-xs text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
              >
                <option value="ALL">All Product Types</option>
                {availableSubCategories.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-3 relative">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#C9A45C] absolute left-3 top-3 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortMode)}
                aria-label="Sort products"
                className="w-full pl-9 pr-3 py-2.5 bg-[#09090B] border border-[#C9A45C]/25 text-xs text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
              >
                <option value="featured">Sort: Featured Editions</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="alpha">Name: A – Z</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs text-[#B8B0A0] mr-1">Collection:</span>
            {(
              [
                ['all', 'All Collections'],
                ['hollywood-vampires', 'Hollywood Vampires'],
                ['jewellery', 'Jewellery'],
                ['bunnyman-never-fear-truth', 'The Bunnyman & Collectibles'],
                ['fan-club-merch', "Johnny Depp's Fan Club"],
                ['three-hearts-rum', 'Three Hearts Rum'],
                ['art-collection', 'Fine Art Editions'],
                ['memorabilia', 'Movies & Memorabilia'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setFilter(key);
                  setSubCategory('ALL');
                }}
                className={`px-3 py-1.5 text-xs transition-colors ${
                  filter === key
                    ? 'bg-[#5E1B24] text-[#F4EFE6] border border-[#8A2A37]'
                    : 'bg-[#09090B] text-[#B8B0A0] border border-[#C9A45C]/15 hover:text-[#F4EFE6]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-[#B8B0A0]">
          <span>
            Showing <strong className="text-[#F4EFE6] font-mono">{filtered.length}</strong> unique
            merchandise editions
          </span>
          {(filter !== 'all' || subCategory !== 'ALL' || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setSubCategory('ALL');
                setSearchQuery('');
              }}
              className="text-[#C9A45C] hover:underline"
            >
              Reset All Filters
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="bg-[#141418] border border-[#C9A45C]/20 p-12 text-center space-y-3">
            <p className="font-serif text-2xl text-[#F4EFE6]">No matching items found</p>
            <p className="text-sm text-[#B8B0A0]">
              Try clearing your search filter or exploring another collection above.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} onInspect={setSelected} />
            ))}
          </div>
        )}
      </div>

      <ProductDetailModal product={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

export function ThreeHeartsRumPage() {
  const { catalogProducts, addToCart, notify } = useApp();
  const [selected, setSelected] = useState<Product | null>(null);
  const [ageVerified, setAgeVerified] = useState(false);

  const rumProducts = catalogProducts.filter((p) => p.category === 'three-hearts-rum');
  const singleBottle = rumProducts[0];

  return (
    <div className="bg-[#09090B] text-[#F4EFE6] py-14 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <StoreNavStrip active="three-hearts-rum" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-[#141418] border border-[#C9A45C]/30">
          <div className="lg:col-span-6 min-h-[360px] bg-[#09090B]">
            <SafeImage
              src={ASSETS.rumHandsHero}
              alt="Three Hearts Rum First Edition emerald-green triangular bottle with compass neck medallions"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 p-8 lg:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <p className="text-xs tracking-[0.22em] uppercase text-[#C9A45C]">
                First Edition · Aged 7 Years · Dominican Republic
              </p>
              <h1 className="font-serif text-4xl font-semibold text-[#F4EFE6]">
                Three Hearts Rum
              </h1>
              <p className="text-sm text-[#B8B0A0] leading-relaxed">
                Presented in the authentic dark emerald-green triangular glass First Edition bottle
                bearing the raised skull, crossed bones, three ruby-red hearts, and braided neck
                medallions inscribed &ldquo;Veritas Nunquam Perit&rdquo;. Aged 7 years in the
                Dominican Republic at 40% ABV (700ml). Order Single Bottles ($69.99), the Share Your
                3 Hearts Three-Bottle Package ($209.97), or the Six-Bottle Collector Case ($419.94)
                directly inside DEPP SOCIETY.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-[#C9A45C]/20 text-xs">
                <div>
                  <span className="text-[#B8B0A0]">Bottle Size</span>
                  <p className="font-mono text-base text-[#F4EFE6] mt-1">700 ml</p>
                </div>
                <div>
                  <span className="text-[#B8B0A0]">Strength</span>
                  <p className="font-mono text-base text-[#F4EFE6] mt-1">40% ABV</p>
                </div>
                <div>
                  <span className="text-[#B8B0A0]">Age &amp; Origin</span>
                  <p className="text-sm text-[#F4EFE6] mt-1">7 Yrs · Dom. Rep.</p>
                </div>
                <div>
                  <span className="text-[#B8B0A0]">Single / 3-Pack / 6-Pack</span>
                  <p className="font-mono text-sm text-[#C9A45C] mt-1 tabular-nums">
                    $69.99 / $209.97 / $419.94
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-[#09090B] border border-[#8A2A37]/50 p-4 space-y-3">
              <div className="flex items-start gap-2.5 text-xs text-[#E5DEC9]">
                <ShieldAlert className="w-4 h-4 text-[#C9A45C] shrink-0 mt-0.5" />
                <p>
                  Direct DEPP SOCIETY Fulfillment (100% In-Site Checkout): All orders submit cleanly
                  to our Customer Support Desk with no external redirection. Confirm 21+ legal age
                  below to add directly to your shopping cart.
                </p>
              </div>
              <label className="flex items-center gap-2 text-xs text-[#B8B0A0] cursor-pointer">
                <input
                  type="checkbox"
                  checked={ageVerified}
                  onChange={(e) => setAgeVerified(e.target.checked)}
                  className="accent-[#C9A45C]"
                />
                <span>I confirm I am at least 21 years of age (or legal drinking age).</span>
              </label>
              <div className="flex flex-wrap gap-3">
                {singleBottle && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!ageVerified) {
                        notify('Please verify you are 21+ to add Three Hearts Rum.', 'error');
                        return;
                      }
                      addToCart(singleBottle, 1, singleBottle.variants?.[0]);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B]"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Add Single Bottle — $69.99</span>
                  </button>
                )}
                <Link
                  to="/support"
                  className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#C9A45C]/40 text-xs font-semibold uppercase tracking-wider text-[#F4EFE6] hover:border-[#C9A45C]"
                >
                  <span>CUSTOMER SUPPORT</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {rumProducts.map((p) => (
            <ProductCard key={p.id} product={p} onInspect={setSelected} />
          ))}
        </div>
      </div>

      <ProductDetailModal product={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

export function HollywoodVampiresPage() {
  const { catalogProducts } = useApp();
  const [selected, setSelected] = useState<Product | null>(null);
  const [subFilter, setSubFilter] = useState('ALL');

  const items = catalogProducts.filter((p) => p.category === 'hollywood-vampires');
  const filtered =
    subFilter === 'ALL' ? items : items.filter((p) => p.subCategory === subFilter);

  return (
    <div className="bg-[#09090B] text-[#F4EFE6] py-14 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <StoreNavStrip active="hollywood-vampires" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-[#141418] border border-[#C9A45C]/30">
          <div className="lg:col-span-6 min-h-[320px] bg-[#09090B]">
            <SafeImage
              src={ASSETS.hvStoreBanner}
              alt="Hollywood Vampires official band apparel and tour merchandise"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 p-8 lg:p-10 flex flex-col justify-center space-y-4">
            <p className="text-xs tracking-[0.22em] uppercase text-[#C9A45C]">
              Official Band Merchandise Catalogue · {items.length} Distinct Releases
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F4EFE6]">
              Hollywood Vampires
            </h1>
            <p className="text-sm sm:text-base text-[#B8B0A0] leading-relaxed">
              Verified official Hollywood Vampires band merchandise: Nosferatu and Bite Logo
              T-shirts, Trio &amp; Nosferatu pullover hoodies, studio portrait coffee mugs, guitar
              pick collector pendant boxes, and laminated VIP credential lanyard sets.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['ALL', 'Apparel', 'Headwear & Accessories', 'Drinkware & Prints', 'Guitar & Accessories'].map(
            (sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubFilter(sub)}
                className={`px-3.5 py-1.5 text-xs transition-colors ${
                  subFilter === sub
                    ? 'bg-[#C9A45C] text-[#09090B] font-semibold'
                    : 'bg-[#141418] text-[#B8B0A0] border border-[#C9A45C]/20 hover:text-[#F4EFE6]'
                }`}
              >
                {sub === 'ALL' ? `All Band Items (${items.length})` : sub}
              </button>
            )
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} onInspect={setSelected} />
          ))}
        </div>
      </div>

      <ProductDetailModal product={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

export function JewelleryPage() {
  const { catalogProducts } = useApp();
  const [selected, setSelected] = useState<Product | null>(null);
  const [subFilter, setSubFilter] = useState('ALL');

  const items = catalogProducts.filter((p) => p.category === 'jewellery');
  const filtered =
    subFilter === 'ALL' ? items : items.filter((p) => p.subCategory === subFilter);

  return (
    <div className="bg-[#09090B] text-[#F4EFE6] py-14 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <StoreNavStrip active="jewellery" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-[#141418] border border-[#C9A45C]/30">
          <div className="lg:col-span-6 min-h-[320px] bg-[#09090B]">
            <SafeImage
              src={ASSETS.silverJewellery}
              alt="925 sterling silver rings, feather pendants, and leather cuff stacks"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 p-8 flex flex-col justify-center space-y-4">
            <p className="text-xs tracking-[0.22em] uppercase text-[#C9A45C]">
              Hallmarked 925 Sterling Silver &amp; Turquoise · {items.length} Pieces
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F4EFE6]">
              Artisan Jewellery Collection
            </h1>
            <p className="text-sm sm:text-base text-[#B8B0A0] leading-relaxed">
              Individually photographed sterling silver signet rings, crowned gothic bands, Kingman
              turquoise feather pendants, heavy oxidized curb chains, engraved cuffs, and layered
              bridle-leather wristwear.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['ALL', 'Rings', 'Necklaces', 'Bracelets'].map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSubFilter(sub)}
              className={`px-3.5 py-1.5 text-xs transition-colors ${
                subFilter === sub
                  ? 'bg-[#C9A45C] text-[#09090B] font-semibold'
                  : 'bg-[#141418] text-[#B8B0A0] border border-[#C9A45C]/20 hover:text-[#F4EFE6]'
              }`}
            >
              {sub === 'ALL' ? `All Jewellery (${items.length})` : sub}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} onInspect={setSelected} />
          ))}
        </div>
      </div>

      <ProductDetailModal product={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

export function BunnymanCollectionPage() {
  const { catalogProducts } = useApp();
  const [selected, setSelected] = useState<Product | null>(null);
  const items = catalogProducts.filter((p) => p.category === 'bunnyman-never-fear-truth');

  return (
    <div className="bg-[#09090B] text-[#F4EFE6] py-14 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <StoreNavStrip active="bunnyman-never-fear-truth" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-[#141418] border border-[#C9A45C]/30">
          <div className="lg:col-span-6 min-h-[320px] bg-[#09090B]">
            <SafeImage
              src={ASSETS.bunnymanSculptureCourtyard}
              alt="The Bunnyman white-bronze sculpture and official collectibles"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 p-8 flex flex-col justify-center space-y-4">
            <p className="text-xs tracking-[0.22em] uppercase text-[#C9A45C]">
              The Bunnyman Collectibles &amp; Parlour Goods
            </p>
            <h1 className="font-serif text-4xl font-semibold text-[#F4EFE6]">
              The Bunnyman &amp; Collectibles
            </h1>
            <p className="text-sm text-[#B8B0A0] leading-relaxed">
              Sculpted sterling silver Bunnyman pendant necklace, cobalt-and-crimson brick framed
              silkscreen edition, Monumental Sculpture exhibition monograph, gilt-edge correspondence
              stationery, and cut-crystal parlour spirits decanters.
            </p>
            <div>
              <Link
                to="/art-collection"
                className="inline-block px-5 py-2.5 border border-[#C9A45C]/45 text-xs font-semibold uppercase tracking-wider text-[#C9A45C] hover:border-[#C9A45C]"
              >
                Explore Bunnyman Fine Art &amp; Sculpture Gallery
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} onInspect={setSelected} />
          ))}
        </div>
      </div>

      <ProductDetailModal product={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
