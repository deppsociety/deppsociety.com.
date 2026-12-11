import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  CheckCircle2,
  Headphones,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { PAYMENT_METHODS, SUPPORTED_COUNTRIES } from '../data/campaigns';
import {
  FanClubApplicationRecord,
  MeetGreetBookingRecord,
  NonCardPaymentMethod,
  OrderRecord,
  ServerOrder,
} from '../types';
import { SafeImage } from '../components/SafeImage';
import { SUPPORT_SESSION_KEY } from './SupportAndContactPages';

const SHIPPING_OPTIONS = {
  standard_insured: { label: 'Standard Insured Courier (5–8 Business Days)', fee: 25 },
  express_courier: { label: 'Express Priority Courier (2–3 Business Days)', fee: 65 },
  white_glove_art: { label: 'White-Glove Fine Art Crated Freight', fee: 185 },
} as const;

export function CartPage() {
  const { cart, cartSubtotal, updateQuantity, removeFromCart } = useApp();
  const navigate = useNavigate();

  const [shippingPref, setShippingPref] =
    useState<keyof typeof SHIPPING_OPTIONS>('standard_insured');
  const shippingFee = cart.length > 0 ? SHIPPING_OPTIONS[shippingPref].fee : 0;
  const taxAmount = Math.round(cartSubtotal * 0.0825 * 100) / 100;
  const totalAmount = cartSubtotal + shippingFee + taxAmount;

  return (
    <div className="bg-[#09090B] text-[#F4EFE6] py-14 lg:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#C9A45C]/20 pb-6">
          <div>
            <p className="text-xs tracking-[0.22em] uppercase text-[#C9A45C]">Curated Bag</p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F4EFE6]">
              Shopping Cart
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/support"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#F4EFE6] hover:text-[#C9A45C]"
            >
              <Headphones className="w-3.5 h-3.5 text-[#C9A45C]" />
              <span>CUSTOMER SUPPORT</span>
            </Link>
            <Link to="/store" className="text-xs text-[#C9A45C] hover:underline">
              Continue Shopping
            </Link>
          </div>
        </div>

        {cart.length === 0 ? (
          <div className="bg-[#141418] border border-[#C9A45C]/20 p-12 text-center space-y-4">
            <ShoppingBag className="w-8 h-8 text-[#C9A45C] mx-auto" />
            <h2 className="font-serif text-2xl text-[#F4EFE6]">Your bag is currently empty</h2>
            <p className="text-sm text-[#B8B0A0] max-w-md mx-auto">
              Explore Three Hearts Rum, Hollywood Vampires apparel, Johnny Depp&apos;s Fan Club
              merchandise, The Bunnyman collectibles, 925 sterling silver jewellery, and fine art
              editions.
            </p>
            <Link
              to="/store"
              className="inline-block px-6 py-3 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B]"
            >
              Browse Merchandise Store
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.variant}`}
                  className="bg-[#141418] border border-[#C9A45C]/20 p-5 flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-24 h-20 bg-[#09090B] shrink-0 overflow-hidden">
                      <SafeImage
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-[#C9A45C]">{item.categoryLabel}</p>
                      <h2 className="font-serif text-xl text-[#F4EFE6]">{item.title}</h2>
                      <p className="text-xs text-[#B8B0A0]">Option: {item.variant}</p>
                      <p className="font-mono text-sm text-[#F4EFE6] tabular-nums">
                        ${item.unitPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })} each
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 self-end sm:self-center">
                    <div className="flex items-center border border-[#C9A45C]/30 bg-[#09090B]">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() =>
                          updateQuantity(item.productId, item.variant, item.quantity - 1)
                        }
                        className="p-2 text-[#B8B0A0] hover:text-[#F4EFE6]"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-mono tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() =>
                          updateQuantity(item.productId, item.variant, item.quantity + 1)
                        }
                        className="p-2 text-[#B8B0A0] hover:text-[#F4EFE6]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="font-mono text-sm text-[#F4EFE6] tabular-nums min-w-[90px] text-right">
                      $
                      {(item.unitPrice * item.quantity).toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                    <button
                      type="button"
                      aria-label="Remove item"
                      onClick={() => removeFromCart(item.productId, item.variant)}
                      className="p-2 text-[#B8B0A0] hover:text-[#DFBE7B]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4 bg-[#141418] border border-[#C9A45C]/30 p-6 space-y-5">
              <h2 className="font-serif text-2xl text-[#F4EFE6] border-b border-[#C9A45C]/15 pb-3">
                Order Summary
              </h2>

              <div className="space-y-2">
                <label className="block text-xs text-[#B8B0A0]">Shipping Preference</label>
                <select
                  value={shippingPref}
                  onChange={(e) =>
                    setShippingPref(e.target.value as keyof typeof SHIPPING_OPTIONS)
                  }
                  className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3 py-2 text-xs text-[#F4EFE6]"
                >
                  {Object.entries(SHIPPING_OPTIONS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label} — ${v.fee}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2.5 text-sm border-t border-[#C9A45C]/15 pt-4">
                <div className="flex justify-between text-[#B8B0A0]">
                  <span>Subtotal</span>
                  <span className="font-mono text-[#F4EFE6] tabular-nums">
                    ${cartSubtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-[#B8B0A0]">
                  <span>Shipping</span>
                  <span className="font-mono text-[#F4EFE6] tabular-nums">
                    ${shippingFee.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-[#B8B0A0]">
                  <span>Estimated Taxes (8.25%)</span>
                  <span className="font-mono text-[#F4EFE6] tabular-nums">
                    ${taxAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-base font-semibold pt-3 border-t border-[#C9A45C]/20">
                  <span>Final Total</span>
                  <span className="font-mono text-xl text-[#C9A45C] tabular-nums">
                    ${totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/checkout', { state: { shippingPref } })}
                className="w-full py-3.5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B]"
              >
                Proceed to Checkout
              </button>
              <p className="text-[11px] text-[#B8B0A0] leading-relaxed">
                Accepted Payment Rails: PayPal, Cash App (supported countries), Chime (US),
                International Wire, and Domestic Bank Transfer. Card payments are not accepted.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function CheckoutPage() {
  const { user, cart, cartSubtotal, clearCart, siteConfig, notify } = useApp();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('United States');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [sameBilling, setSameBilling] = useState(true);
  const [billingAddress, setBillingAddress] = useState('');
  const [shippingPref, setShippingPref] =
    useState<keyof typeof SHIPPING_OPTIONS>('standard_insured');
  const [ageVerified21, setAgeVerified21] = useState(false);

  const hasThreeHeartsRum = useMemo(
    () => cart.some((item) => item.category === 'three-hearts-rum'),
    [cart]
  );

  const availablePayments = useMemo(
    () =>
      PAYMENT_METHODS.filter(
        (m) => m.countries.includes('ALL') || m.countries.includes(country)
      ).map((m) => ({
        ...m,
        instructionSummary:
          siteConfig.paymentInstructionsOverride?.[m.id] || m.instructionSummary,
      })),
    [country, siteConfig.paymentInstructionsOverride]
  );

  const [paymentMethod, setPaymentMethod] = useState<NonCardPaymentMethod>('paypal');
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [orderConfirmation, setOrderConfirmation] = useState<{
    order: ServerOrder;
    conversationReference: string;
  } | null>(null);

  useEffect(() => {
    if (!availablePayments.some((m) => m.id === paymentMethod)) {
      setPaymentMethod(availablePayments[0]?.id || 'international_wire');
    }
  }, [country, availablePayments, paymentMethod]);

  const shippingFee = cart.length > 0 ? SHIPPING_OPTIONS[shippingPref].fee : 0;
  const taxAmount = Math.round(cartSubtotal * 0.0825 * 100) / 100;
  const totalAmount = Math.round((cartSubtotal + shippingFee + taxAmount) * 100) / 100;

  const selectedPaymentMeta =
    availablePayments.find((m) => m.id === paymentMethod) || availablePayments[0];

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setOrderError('');

    if (hasThreeHeartsRum && !ageVerified21) {
      setOrderError('21+ age confirmation is mandatory for Three Hearts Rum orders.');
      return;
    }

    setSubmitting(true);
    try {
      const itemsPayload = cart.slice(0, 30).map((i) => ({
        productId: i.productId,
        title: i.title.slice(0, 120),
        category: i.categoryLabel.slice(0, 60),
        unitPrice: i.unitPrice,
        quantity: i.quantity,
        variant: (i.variant || 'Standard').slice(0, 60),
      }));

      const resp = await fetch('/api/desk/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          country: country.trim(),
          deliveryAddress: deliveryAddress.trim(),
          billingAddress: (sameBilling ? deliveryAddress : billingAddress).trim(),
          shippingPreference: shippingPref,
          paymentMethod,
          subtotal: Math.round(cartSubtotal * 100) / 100,
          shippingFee,
          taxAmount,
          totalAmount,
          items: itemsPayload,
          ageVerified21: hasThreeHeartsRum ? ageVerified21 : true,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setOrderError(data.error || 'Unable to process order.');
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
          await setDoc(doc(db, 'orders', data.order.id), {
            ...data.order,
            ownerUid: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch {
          // Non-fatal
        }
      }

      clearCart();
      setOrderConfirmation({
        order: data.order,
        conversationReference: data.conversationReference,
      });
      notify(
        `Order ${data.order.orderReference} sent to Customer Support Desk & payment queue.`
      );
    } catch {
      setOrderError('Network error submitting order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (orderConfirmation) {
    const ord = orderConfirmation.order;
    return (
      <div className="bg-[#09090B] text-[#F4EFE6] py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="bg-[#141418] border border-[#C9A45C]/40 p-8 sm:p-10 space-y-6">
            <div className="flex items-center gap-3 text-[#C9A45C]">
              <CheckCircle2 className="w-7 h-7" />
              <span className="text-xs uppercase tracking-widest">
                Order Sent to Customer Support Desk
              </span>
            </div>
            <h1 className="font-serif text-4xl text-[#F4EFE6]">
              Order Reference:{' '}
              <span className="font-mono text-[#C9A45C]">{ord.orderReference}</span>
            </h1>
            <p className="text-sm text-[#B8B0A0] leading-relaxed">
              Your order and linked private Customer Support thread ({orderConfirmation.conversationReference}) are live. Follow the non-card transfer instructions below and upload your receipt directly in Support Chat for verification.
            </p>

            <div className="bg-[#09090B] border border-[#C9A45C]/25 p-5 space-y-3 text-sm">
              <p className="text-xs uppercase tracking-wider text-[#C9A45C]">
                Secure Payment Instructions ({selectedPaymentMeta.label})
              </p>
              <p className="text-[#E5DEC9] leading-relaxed">
                {selectedPaymentMeta.instructionSummary}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#C9A45C]/15 text-xs">
                <div>
                  <span className="text-[#B8B0A0]">Payment Memo / Transaction Reference</span>
                  <p className="font-mono text-sm text-[#C9A45C] mt-0.5">{ord.paymentReference}</p>
                </div>
                <div>
                  <span className="text-[#B8B0A0]">Exact Amount Due</span>
                  <p className="font-mono text-sm text-[#F4EFE6] mt-0.5 tabular-nums">
                    ${ord.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/support')}
                className="px-6 py-3 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B]"
              >
                Open Private Support Chat
              </button>
              <Link
                to="/my-orders"
                className="px-6 py-3 border border-[#C9A45C]/40 text-[#F4EFE6] text-xs font-semibold uppercase tracking-wider"
              >
                View My Orders
              </Link>
              <Link
                to="/store"
                className="px-6 py-3 border border-[#C9A45C]/25 text-[#B8B0A0] text-xs font-semibold uppercase tracking-wider"
              >
                Return to Store
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#09090B] text-[#F4EFE6] py-14 lg:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#C9A45C]/20 pb-6">
          <div className="space-y-2">
            <p className="text-xs tracking-[0.22em] uppercase text-[#C9A45C]">
              Non-Card Verified Checkout · No Google Login Required
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F4EFE6]">
              Checkout
            </h1>
          </div>
          <Link
            to="/support"
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#C9A45C]/40 text-xs font-semibold uppercase tracking-wider text-[#F4EFE6] hover:border-[#C9A45C]"
          >
            <Headphones className="w-3.5 h-3.5 text-[#C9A45C]" />
            <span>CUSTOMER SUPPORT</span>
          </Link>
        </div>

        {cart.length === 0 ? (
          <div className="bg-[#141418] border border-[#C9A45C]/20 p-8 text-sm text-[#B8B0A0]">
            Your shopping bag is empty.{' '}
            <Link to="/store" className="text-[#C9A45C] underline">
              Return to Merchandise Store
            </Link>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-6 bg-[#141418] border border-[#C9A45C]/25 p-6 sm:p-8">
              <h2 className="font-serif text-2xl text-[#F4EFE6]">Customer &amp; Delivery Details</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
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
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">
                    Destination Country *
                  </label>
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
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">Delivery Address *</label>
                  <textarea
                    rows={2}
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-[#B8B0A0] cursor-pointer">
                <input
                  type="checkbox"
                  checked={sameBilling}
                  onChange={(e) => setSameBilling(e.target.checked)}
                  className="accent-[#C9A45C]"
                />
                <span>Billing address matches delivery address</span>
              </label>

              {!sameBilling && (
                <div>
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">Billing Address *</label>
                  <textarea
                    rows={2}
                    required
                    value={billingAddress}
                    onChange={(e) => setBillingAddress(e.target.value)}
                    className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs text-[#B8B0A0] mb-1.5">
                  Shipping Preference *
                </label>
                <select
                  value={shippingPref}
                  onChange={(e) =>
                    setShippingPref(e.target.value as keyof typeof SHIPPING_OPTIONS)
                  }
                  className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                >
                  {Object.entries(SHIPPING_OPTIONS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label} — ${v.fee}
                    </option>
                  ))}
                </select>
              </div>

              {hasThreeHeartsRum && (
                <div className="bg-[#5E1B24]/40 border border-[#8A2A37] p-4 space-y-2">
                  <p className="text-xs uppercase tracking-wider text-[#C9A45C]">
                    Three Hearts Rum — 21+ Legal Compliance
                  </p>
                  <label className="flex items-start gap-2.5 text-xs text-[#F4EFE6] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={ageVerified21}
                      onChange={(e) => setAgeVerified21(e.target.checked)}
                      className="mt-0.5 accent-[#C9A45C]"
                    />
                    <span>
                      I confirm that both the purchaser and recipient are at least 21 years old (or
                      the legal drinking age in the destination country) and will provide adult
                      signature on delivery.
                    </span>
                  </label>
                </div>
              )}

              {/* Country-Filtered Non-Card Payment Methods */}
              <div className="pt-4 border-t border-[#C9A45C]/20 space-y-4">
                <div>
                  <h3 className="font-serif text-2xl text-[#F4EFE6]">
                    Payment Method ({country})
                  </h3>
                  <p className="text-xs text-[#B8B0A0] mt-1">
                    Card payments are disabled. Available methods update automatically for your
                    country. Payments are manually verified by management—we never request banking
                    passwords.
                  </p>
                </div>

                <div className="space-y-2.5">
                  {availablePayments.map((method) => (
                    <label
                      key={method.id}
                      className={`block p-4 border cursor-pointer transition-colors ${
                        paymentMethod === method.id
                          ? 'bg-[#09090B] border-[#C9A45C]'
                          : 'bg-[#09090B]/60 border-[#C9A45C]/20 hover:border-[#C9A45C]/50'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === method.id}
                          onChange={() => setPaymentMethod(method.id)}
                          className="mt-1 accent-[#C9A45C]"
                        />
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-[#F4EFE6]">{method.label}</p>
                          <p className="text-xs text-[#C9A45C]">{method.processingWindow}</p>
                          <p className="text-xs text-[#B8B0A0]">{method.instructionSummary}</p>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#141418] border border-[#C9A45C]/30 p-6 sm:p-8 space-y-5 h-fit">
              <h2 className="font-serif text-2xl text-[#F4EFE6] border-b border-[#C9A45C]/15 pb-3">
                Review Totals
              </h2>
              <ul className="space-y-2.5 text-xs divide-y divide-[#C9A45C]/10">
                {cart.map((item) => (
                  <li
                    key={`${item.productId}-${item.variant}`}
                    className="pt-2.5 first:pt-0 flex justify-between gap-3"
                  >
                    <span className="text-[#E5DEC9]">
                      {item.quantity} × {item.title} ({item.variant})
                    </span>
                    <span className="font-mono text-[#F4EFE6] tabular-nums shrink-0">
                      ${(item.unitPrice * item.quantity).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="space-y-2 text-sm border-t border-[#C9A45C]/15 pt-4">
                <div className="flex justify-between text-[#B8B0A0]">
                  <span>Subtotal</span>
                  <span className="font-mono text-[#F4EFE6] tabular-nums">
                    ${cartSubtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-[#B8B0A0]">
                  <span>Shipping</span>
                  <span className="font-mono text-[#F4EFE6] tabular-nums">
                    ${shippingFee.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-[#B8B0A0]">
                  <span>Estimated Taxes</span>
                  <span className="font-mono text-[#F4EFE6] tabular-nums">
                    ${taxAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between items-baseline pt-3 border-t border-[#C9A45C]/20">
                  <span className="font-medium">Total Due</span>
                  <span className="font-mono text-2xl text-[#C9A45C] tabular-nums">
                    ${totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {orderError && <p className="text-xs text-[#DFBE7B]">{orderError}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B] disabled:opacity-50"
              >
                {submitting ? 'Submitting to Desk...' : 'Place Order & View Payment Steps'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export function MyOrdersPage() {
  const { user, authReady } = useApp();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [bookings, setBookings] = useState<MeetGreetBookingRecord[]>([]);
  const [applications, setApplications] = useState<FanClubApplicationRecord[]>([]);
  const [loading, setLoading] = useState(false);

  // Order lookup for customers without Google sign-in
  const [lookupRef, setLookupRef] = useState('');
  const [lookupEmail, setLookupEmail] = useState('');
  const [lookupError, setLookupError] = useState('');
  const [lookingUp, setLookingUp] = useState(false);
  const [foundOrder, setFoundOrder] = useState<{
    order: ServerOrder;
    conversationReference?: string;
  } | null>(null);

  const loadRecords = async () => {
    if (!user || !user.emailVerified) return;
    setLoading(true);
    try {
      const [oSnap, bSnap, aSnap] = await Promise.all([
        getDocs(
          query(
            collection(db, 'orders'),
            where('ownerUid', '==', user.uid),
            orderBy('createdAt', 'desc'),
            limit(25)
          )
        ),
        getDocs(
          query(
            collection(db, 'meetGreetBookings'),
            where('ownerUid', '==', user.uid),
            orderBy('createdAt', 'desc'),
            limit(25)
          )
        ),
        getDocs(
          query(
            collection(db, 'fanClubApplications'),
            where('ownerUid', '==', user.uid),
            orderBy('createdAt', 'desc'),
            limit(25)
          )
        ),
      ]);

      setOrders(oSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) })));
      setBookings(
        bSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<MeetGreetBookingRecord, 'id'>),
        }))
      );
      setApplications(
        aSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<FanClubApplicationRecord, 'id'>),
        }))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'my-orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authReady && user?.emailVerified) {
      loadRecords();
    }
  }, [authReady, user?.uid]);

  const handleLookupOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    setLookingUp(true);
    try {
      const resp = await fetch('/api/desk/order-lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderReference: lookupRef.trim(),
          email: lookupEmail.trim(),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setLookupError(data.error || 'Order not found.');
        return;
      }
      if (data.conversation && data.customerToken) {
        sessionStorage.setItem(
          SUPPORT_SESSION_KEY,
          JSON.stringify({
            conversationId: data.conversation.id,
            customerToken: data.customerToken,
            referenceCode: data.conversation.referenceCode,
          })
        );
      }
      setFoundOrder({
        order: data.order,
        conversationReference: data.conversation?.referenceCode,
      });
    } catch {
      setLookupError('Network error looking up order.');
    } finally {
      setLookingUp(false);
    }
  };

  return (
    <div className="bg-[#09090B] text-[#F4EFE6] py-14 lg:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#C9A45C]/20 pb-6">
          <div>
            <p className="text-xs tracking-[0.22em] uppercase text-[#C9A45C]">
              Patron Activity &amp; Status
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F4EFE6]">
              My Orders &amp; Requests
            </h1>
          </div>
          <Link
            to="/support"
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#C9A45C]/40 text-xs font-semibold uppercase tracking-wider text-[#F4EFE6] hover:border-[#C9A45C] self-start"
          >
            <Headphones className="w-3.5 h-3.5 text-[#C9A45C]" />
            <span>CUSTOMER SUPPORT</span>
          </Link>
        </div>

        {/* Public Order Lookup (No Google Sign-In Required) */}
        <section className="bg-[#141418] border border-[#C9A45C]/25 p-6 sm:p-8 space-y-5">
          <div className="space-y-1">
            <h2 className="font-serif text-2xl text-[#F4EFE6]">
              Order Status &amp; Support Thread Lookup
            </h2>
            <p className="text-xs text-[#B8B0A0]">
              Check payment verification, shipment progress, and jump directly into your private
              Customer Support thread using your Order Reference (e.g. DS-ORD-XXXXXX) and Email.
            </p>
          </div>
          <form
            onSubmit={handleLookupOrder}
            className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
          >
            <div>
              <label className="block text-xs text-[#B8B0A0] mb-1.5">Order Reference *</label>
              <input
                type="text"
                required
                placeholder="DS-ORD-..."
                value={lookupRef}
                onChange={(e) => setLookupRef(e.target.value)}
                className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 font-mono text-sm text-[#F4EFE6]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#B8B0A0] mb-1.5">Email Address *</label>
              <input
                type="email"
                required
                value={lookupEmail}
                onChange={(e) => setLookupEmail(e.target.value)}
                className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
              />
            </div>
            <button
              type="submit"
              disabled={lookingUp}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B] disabled:opacity-50"
            >
              <Search className="w-3.5 h-3.5" />
              <span>{lookingUp ? 'Searching...' : 'Find Order'}</span>
            </button>
          </form>

          {lookupError && <p className="text-xs text-[#DFBE7B]">{lookupError}</p>}

          {foundOrder && (
            <div className="bg-[#09090B] border border-[#C9A45C]/30 p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#C9A45C]/15 pb-3">
                <div>
                  <p className="font-mono text-xs text-[#C9A45C]">
                    {foundOrder.order.orderReference} · Payment Ref:{' '}
                    {foundOrder.order.paymentReference}
                  </p>
                  <h3 className="font-serif text-xl text-[#F4EFE6]">
                    {foundOrder.order.customerName} ({foundOrder.order.country})
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2 text-xs font-mono">
                  <span className="px-3 py-1 bg-[#141418] border border-[#C9A45C]/30">
                    Payment: {foundOrder.order.paymentStatus.replace('_', ' ')}
                  </span>
                  <span className="px-3 py-1 bg-[#141418] border border-[#C9A45C]/30">
                    Order: {foundOrder.order.orderStatus.replace('_', ' ')}
                  </span>
                </div>
              </div>
              <p className="text-xs text-[#B8B0A0]">
                Items:{' '}
                {foundOrder.order.items.map((i) => `${i.quantity}× ${i.title}`).join(', ')} ·
                Total: ${foundOrder.order.totalAmount.toFixed(2)}
              </p>
              <button
                type="button"
                onClick={() => navigate('/support')}
                className="px-5 py-2 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider"
              >
                Open Linked Private Support Chat ({foundOrder.conversationReference})
              </button>
            </div>
          )}
        </section>

        {/* Optional Google Patron History */}
        {user?.emailVerified && (
          <div className="space-y-10">
            {loading ? (
              <p className="text-sm text-[#B8B0A0]">Loading synced patron records...</p>
            ) : (
              <>
                {orders.length > 0 && (
                  <section className="space-y-4">
                    <h2 className="font-serif text-2xl text-[#F4EFE6]">Synced Merchandise Orders</h2>
                    <div className="space-y-3">
                      {orders.map((ord) => (
                        <div
                          key={ord.id}
                          className="bg-[#141418] border border-[#C9A45C]/20 p-5 flex flex-col sm:flex-row justify-between gap-3 text-xs"
                        >
                          <div>
                            <p className="font-mono text-[#C9A45C]">{ord.orderReference}</p>
                            <p className="text-sm text-[#F4EFE6] mt-0.5">
                              {ord.items.map((i) => `${i.quantity}× ${i.title}`).join(', ')}
                            </p>
                          </div>
                          <div className="font-mono text-right">
                            <p className="text-[#C9A45C]">
                              ${ord.totalAmount.toFixed(2)} · {ord.paymentStatus.replace('_', ' ')}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
                {bookings.length > 0 && (
                  <section className="space-y-4">
                    <h2 className="font-serif text-2xl text-[#F4EFE6]">Synced Booking Requests</h2>
                    <div className="space-y-3">
                      {bookings.map((bk) => (
                        <div
                          key={bk.id}
                          className="bg-[#141418] border border-[#C9A45C]/20 p-5 flex justify-between text-xs"
                        >
                          <div>
                            <p className="font-mono text-[#C9A45C]">{bk.referenceCode}</p>
                            <p className="text-sm text-[#F4EFE6]">
                              {bk.eventLocation} — {bk.venue}
                            </p>
                          </div>
                          <span className="font-mono">{bk.status.replace('_', ' ')}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
                {applications.length > 0 && (
                  <section className="space-y-4">
                    <h2 className="font-serif text-2xl text-[#F4EFE6]">
                      Synced Fan Club Applications
                    </h2>
                    <div className="space-y-3">
                      {applications.map((app) => (
                        <div
                          key={app.id}
                          className="bg-[#141418] border border-[#C9A45C]/20 p-5 flex justify-between text-xs"
                        >
                          <div>
                            <p className="font-mono text-[#C9A45C]">{app.referenceCode}</p>
                            <p className="text-sm text-[#F4EFE6]">
                              {app.firstName} {app.lastName}
                            </p>
                          </div>
                          <span className="font-mono">{app.status.replace('_', ' ')}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
