import React, { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Product } from '../types';
import { SafeImage } from './SafeImage';

export function ProductCard({
  product,
  onInspect,
}: {
  product: Product;
  onInspect?: (product: Product) => void;
}) {
  const { addToCart, notify } = useApp();
  const [qty, setQty] = useState(1);
  const [variant, setVariant] = useState(product.variants?.[0] || 'Standard');
  const [ageConfirmed, setAgeConfirmed] = useState(false);

  useEffect(() => {
    setVariant(product.variants?.[0] || 'Standard');
    setQty(1);
    setAgeConfirmed(false);
  }, [product.id]);

  const isOutOfStock = typeof product.stock === 'number' && product.stock <= 0;
  const hasDiscount = typeof product.discountPercent === 'number' && product.discountPercent > 0;
  const effectivePrice = hasDiscount
    ? Math.round(product.price * (1 - (product.discountPercent || 0) / 100) * 100) / 100
    : product.price;
  const galleryCount = product.galleryImages?.length || 1;

  const handleDirectAdd = () => {
    if (product.requiresAgeVerification && !ageConfirmed) {
      notify(
        'Please confirm you are 21+ (or legal drinking age) before adding Three Hearts Rum.',
        'error'
      );
      return;
    }
    if (isOutOfStock) return;
    addToCart(product, qty, variant);
  };

  return (
    <article className="bg-[#141418] border border-[#C9A45C]/20 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#C9A45C]/50">
      <div>
        <button
          type="button"
          onClick={() => onInspect?.(product)}
          className="relative block w-full aspect-[4/3] overflow-hidden bg-[#09090B] text-left focus-visible:outline-2 focus-visible:outline-[#C9A45C]"
        >
          <SafeImage
            src={product.image}
            alt={product.title}
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
            fallbackTitle={product.categoryLabel}
          />
          {hasDiscount && (
            <span className="absolute top-3 left-3 bg-[#5E1B24] border border-[#C9A45C]/50 px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider text-[#F4EFE6]">
              Save {product.discountPercent}%
            </span>
          )}
          {galleryCount > 1 && (
            <span className="absolute bottom-2.5 right-2.5 bg-[#09090B]/85 border border-[#C9A45C]/30 px-2 py-0.5 text-[10px] font-mono text-[#E5DEC9]">
              {galleryCount} Photos
            </span>
          )}
        </button>

        <div className="p-5 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#B8B0A0]">
            <span className="truncate">
              {product.categoryLabel}
              {product.subCategory ? ` · ${product.subCategory}` : ''}
            </span>
            <span className="text-[#C9A45C] whitespace-nowrap font-mono text-[11px] tabular-nums">
              {isOutOfStock
                ? 'Out of Stock'
                : typeof product.stock === 'number'
                  ? `${product.availability} (${product.stock})`
                  : product.availability}
            </span>
          </div>

          <h3 className="font-serif text-xl font-semibold text-[#F4EFE6] leading-snug">
            <button
              type="button"
              onClick={() => onInspect?.(product)}
              className="text-left hover:text-[#C9A45C] transition-colors"
            >
              {product.title}
            </button>
          </h3>

          <p className="text-sm text-[#B8B0A0] leading-relaxed line-clamp-3">
            {product.description}
          </p>

          {product.regionalNote && (
            <p className="text-[11px] font-mono text-[#C9A45C]/90">{product.regionalNote}</p>
          )}
          {product.dimensions && (
            <p className="text-xs text-[#B8B0A0]">
              Dimensions: <span className="text-[#F4EFE6]">{product.dimensions}</span>
            </p>
          )}
          {product.authorizedSeller && (
            <p className="text-xs text-[#B8B0A0]">
              Source: <span className="text-[#F4EFE6]">{product.authorizedSeller}</span>
            </p>
          )}
        </div>
      </div>

      <div className="px-5 pb-5 pt-3 border-t border-[#C9A45C]/15 space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-lg font-medium text-[#F4EFE6] tabular-nums">
              ${effectivePrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
            {hasDiscount && (
              <span className="font-mono text-xs text-[#B8B0A0] line-through tabular-nums">
                ${product.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            )}
          </div>
          {onInspect && (
            <button
              type="button"
              onClick={() => onInspect(product)}
              className="text-xs text-[#C9A45C] hover:underline underline-offset-4"
            >
              Product Details
            </button>
          )}
        </div>

        {product.variants && product.variants.length > 1 && (
          <div>
            <label className="sr-only" htmlFor={`variant-${product.id}`}>
              Select option
            </label>
            <select
              id={`variant-${product.id}`}
              value={variant}
              onChange={(e) => setVariant(e.target.value)}
              className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3 py-2 text-xs text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
            >
              {product.variants.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        )}

        {product.requiresAgeVerification && (
          <label className="flex items-start gap-2 text-xs text-[#E5DEC9] cursor-pointer">
            <input
              type="checkbox"
              checked={ageConfirmed}
              onChange={(e) => setAgeConfirmed(e.target.checked)}
              className="mt-0.5 accent-[#C9A45C]"
            />
            <span>I confirm I am 21+ (or legal drinking age in my jurisdiction).</span>
          </label>
        )}

        <div className="flex items-center gap-2">
          <div className="flex items-center border border-[#C9A45C]/30 bg-[#09090B]">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="p-2 text-[#B8B0A0] hover:text-[#F4EFE6]"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="px-2.5 text-xs font-mono tabular-nums text-[#F4EFE6]">{qty}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => setQty((q) => Math.min(20, q + 1))}
              className="p-2 text-[#B8B0A0] hover:text-[#F4EFE6]"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleDirectAdd}
            className="flex-1 py-2.5 px-4 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
