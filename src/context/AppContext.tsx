import React, { Component, createContext, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isAdminEmail,
  OperationType,
  testConnection,
} from '../firebase';
import { DEFAULT_SITE_CONFIG } from '../data/campaigns';
import { PRODUCTS } from '../data/catalog';
import { CartItem, Product, SiteConfigData } from '../types';

const CART_STORAGE_KEY = 'depp_society_cart_v1';
const VISIT_TRACKED_KEY = 'depp_society_visit_logged_v1';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'gold' | 'error';
}

interface AppContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number, variant?: string) => void;
  updateQuantity: (productId: string, variant: string | undefined, quantity: number) => void;
  removeFromCart: (productId: string, variant?: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  catalogProducts: Product[];
  siteConfig: SiteConfigData;
  refreshSiteConfig: () => Promise<void>;
  notify: (text: string, tone?: 'gold' | 'error') => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function mergeSettings(raw: Partial<SiteConfigData> | undefined): SiteConfigData {
  if (!raw) return DEFAULT_SITE_CONFIG;
  const initialFee =
    typeof raw.initialApplicationFee === 'number'
      ? raw.initialApplicationFee
      : typeof raw.membershipInitialFee === 'number'
        ? raw.membershipInitialFee
        : 3750;
  const monthlyFee =
    typeof raw.monthlyRenewalFee === 'number'
      ? raw.monthlyRenewalFee
      : typeof raw.recurringAmount === 'number' && raw.recurringAmount > 0
        ? raw.recurringAmount
        : 200;

  return {
    ...DEFAULT_SITE_CONFIG,
    ...raw,
    initialApplicationFee: initialFee,
    monthlyRenewalFee: monthlyFee,
    membershipInitialFee: initialFee,
    recurringAmount: monthlyFee,
    recurringConfirmed: true,
    hourlyRate: typeof raw.hourlyRate === 'number' ? raw.hourlyRate : 346,
    exclusiveBenefits:
      Array.isArray(raw.exclusiveBenefits) && raw.exclusiveBenefits.length > 0
        ? raw.exclusiveBenefits
        : DEFAULT_SITE_CONFIG.exclusiveBenefits,
    membershipTerms:
      Array.isArray(raw.membershipTerms) && raw.membershipTerms.length > 0
        ? raw.membershipTerms
        : DEFAULT_SITE_CONFIG.membershipTerms,
    specialEventPrices: {
      ...DEFAULT_SITE_CONFIG.specialEventPrices,
      ...(raw.specialEventPrices || {}),
    },
    seasonalCampaignOverrides: {
      ...(DEFAULT_SITE_CONFIG.seasonalCampaignOverrides || {}),
      ...(raw.seasonalCampaignOverrides || {}),
    },
    newsItems:
      Array.isArray(raw.newsItems) && raw.newsItems.length > 0
        ? raw.newsItems
        : DEFAULT_SITE_CONFIG.newsItems,
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [siteConfig, setSiteConfig] = useState<SiteConfigData>(DEFAULT_SITE_CONFIG);
  const [catalogProducts, setCatalogProducts] = useState<Product[]>(PRODUCTS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore invalid local storage
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  const notify = (text: string, tone: 'gold' | 'error' = 'gold') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const refreshSiteConfig = async () => {
    try {
      const resp = await fetch('/api/public/bootstrap');
      if (resp.ok) {
        const data = (await resp.json()) as {
          settings?: Partial<SiteConfigData>;
          products?: Product[];
        };
        if (data.settings) {
          setSiteConfig(mergeSettings(data.settings));
        }
        if (Array.isArray(data.products) && data.products.length > 0) {
          setCatalogProducts(
            data.products.map((p) => ({
              ...p,
              allowDirectBag: true,
            }))
          );
        }
        return;
      }
    } catch {
      // Fall through to Firestore check
    }

    try {
      const ref = doc(db, 'siteConfig', 'global');
      const snap = await getDoc(ref);
      if (snap.exists()) {
        setSiteConfig(mergeSettings(snap.data() as Partial<SiteConfigData>));
      }
    } catch {
      // Fallback to defaults
    }
  };

  useEffect(() => {
    testConnection();
    refreshSiteConfig();

    if (!sessionStorage.getItem(VISIT_TRACKED_KEY)) {
      sessionStorage.setItem(VISIT_TRACKED_KEY, '1');
      fetch('/api/public/visit', { method: 'POST' }).catch(() => {});
    }

    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser && currentUser.emailVerified) {
        try {
          const userRef = doc(db, 'users', currentUser.uid);
          const existingSnap = await getDoc(userRef);
          if (!existingSnap.exists()) {
            await setDoc(userRef, {
              uid: currentUser.uid,
              displayName: (currentUser.displayName || 'Depp Society Patron').slice(0, 120),
              email: (currentUser.email || '').slice(0, 200),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          console.warn('Profile sync skipped:', err);
        }
      }
    });

    return () => unsub();
  }, []);

  const signInWithGoogle = async (): Promise<User | null> => {
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      notify(`Signed in as ${result.user.displayName || result.user.email}`);
      return result.user;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to complete Google sign-in.';
      setAuthError(msg);
      notify(msg, 'error');
      return null;
    }
  };

  const signOutUser = async () => {
    try {
      await signOut(auth);
      notify('Signed out of Depp Society.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'auth/signOut');
    }
  };

  const addToCart = (product: Product, quantity = 1, variant?: string) => {
    const resolvedVariant = variant || product.variants?.[0] || 'Standard';
    const effectivePrice =
      product.discountPercent && product.discountPercent > 0
        ? Math.round(product.price * (1 - product.discountPercent / 100) * 100) / 100
        : product.price;

    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === product.id && item.variant === resolvedVariant
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          quantity: Math.min(20, updated[idx].quantity + quantity),
        };
        return updated;
      }
      return [
        ...prev,
        {
          productId: product.id,
          title: product.title,
          category: product.category,
          categoryLabel: product.categoryLabel,
          unitPrice: effectivePrice,
          quantity: Math.max(1, Math.min(20, quantity)),
          image: product.image,
          variant: resolvedVariant,
        },
      ];
    });
    notify(`Added ${product.title} to your bag.`);
  };

  const updateQuantity = (productId: string, variant: string | undefined, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, variant);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId && item.variant === variant
          ? { ...item, quantity: Math.min(20, quantity) }
          : item
      )
    );
  };

  const removeFromCart = (productId: string, variant?: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variant === variant))
    );
  };

  const clearCart = () => setCart([]);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const isAdmin = Boolean(user?.emailVerified && isAdminEmail(user.email));

  return (
    <AppContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        authError,
        signInWithGoogle,
        signOutUser,
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartSubtotal,
        catalogProducts,
        siteConfig,
        refreshSiteConfig,
        notify,
      }}
    >
      {children}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-sm"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`px-4 py-3 text-sm border shadow-xl transition-all duration-200 ${
                toast.tone === 'error'
                  ? 'bg-[#5E1B24] border-[#8A2A37] text-[#F4EFE6]'
                  : 'bg-[#141418] border-[#C9A45C]/50 text-[#F4EFE6]'
              }`}
            >
              {toast.text}
            </div>
          ))}
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#09090B] text-[#F4EFE6] flex items-center justify-center p-8">
          <div className="max-w-lg w-full bg-[#141418] border border-[#C9A45C]/30 p-8 space-y-4">
            <p className="text-xs tracking-widest text-[#C9A45C] uppercase">System Notice</p>
            <h1 className="text-3xl font-serif text-[#F4EFE6]">Unable to Load View</h1>
            <p className="text-sm text-[#B8B0A0] leading-relaxed">
              An unexpected data or permission error occurred while communicating with the service.
            </p>
            <button
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.href = '/';
              }}
              className="px-5 py-2.5 bg-[#C9A45C] text-[#09090B] text-sm font-medium hover:bg-[#DFBE7B] transition-colors"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
