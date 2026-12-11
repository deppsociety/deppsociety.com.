import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCheck,
  Download,
  FileText,
  KeyRound,
  Lock,
  LogOut,
  Paperclip,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  PAYMENT_METHODS,
  SEASONAL_CAMPAIGNS,
  SPECIAL_EVENT_CATEGORIES,
  SUPPORT_DESK_CATEGORIES,
} from '../data/campaigns';
import {
  Product,
  ProductCategory,
  ServerBooking,
  ServerFanClubApp,
  ServerOrder,
  SiteConfigData,
  SupportConversation,
} from '../types';

type QvTab =
  | 'dashboard'
  | 'support'
  | 'orders'
  | 'fan_club'
  | 'bookings'
  | 'catalog'
  | 'website_ai';

interface DashboardKpis {
  totalVisitors: number;
  newFanRegistrations: number;
  totalApplications: number;
  activeMemberships: number;
  pendingMemberships: number;
  membershipRenewals: number;
  pendingApplications: number;
  bookingEnquiries: number;
  meetGreetBookings: number;
  specialEventRequests: number;
  merchandiseOrders: number;
  threeHeartsRumOrders: number;
  pendingPayments: number;
  verifiedPayments: number;
  salesTotals: number;
  unreadCustomerMessages: number;
  productInventoryUnits: number;
  activeCampaigns: number;
  upcomingEvents: number;
}

interface PendingUpload {
  fileName: string;
  mimeType: string;
  dataBase64: string;
  previewUrl?: string;
}

const CATEGORY_LABELS: Record<ProductCategory, string> = {
  'three-hearts-rum': 'Three Hearts Rum',
  'hollywood-vampires': 'Hollywood Vampires',
  jewellery: 'Jewellery',
  'bunnyman-never-fear-truth': 'The Bunnyman & Collectibles',
  'fan-club-merch': "Johnny Depp's Fan Club",
  'art-collection': 'Art Collection',
  memorabilia: 'Memorabilia',
};

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

function compressImageFileToDataUrl(file: File, maxWidth = 720): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / Math.max(img.width, 1));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result || ''));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => reject(new Error('Unable to read image.'));
    reader.readAsDataURL(file);
  });
}

function formatDateTime(iso: string) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function QvAdminPage() {
  const { notify, refreshSiteConfig } = useApp();

  // Strictly memory-only token (never saved to localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState('');
  const [authStatus, setAuthStatus] = useState<{
    adminEmail: string;
    needsBootstrap: boolean;
    authenticated: boolean;
  } | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'recover'>('login');
  const [emailInput, setEmailInput] = useState('inspirationalsam67@gmail.com');
  const [passwordInput, setPasswordInput] = useState('');
  const [recoveryCodeInput, setRecoveryCodeInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [issuedRecoveryCode, setIssuedRecoveryCode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Dashboard payload
  const [activeTab, setActiveTab] = useState<QvTab>('dashboard');
  const [loadingDash, setLoadingDash] = useState(false);
  const [kpis, setKpis] = useState<DashboardKpis | null>(null);
  const [settingsDraft, setSettingsDraft] = useState<SiteConfigData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [conversations, setConversations] = useState<SupportConversation[]>([]);
  const [orders, setOrders] = useState<ServerOrder[]>([]);
  const [fanApps, setFanApps] = useState<ServerFanClubApp[]>([]);
  const [bookings, setBookings] = useState<ServerBooking[]>([]);

  // Customer Support Desk filters & composer
  const [convSearch, setConvSearch] = useState('');
  const [convCategoryFilter, setConvCategoryFilter] = useState('ALL');
  const [convStatusFilter, setConvStatusFilter] = useState('ALL');
  const [selectedConvId, setSelectedConvId] = useState('');
  const [replyText, setReplyText] = useState('');
  const [pendingAttachments, setPendingAttachments] = useState<PendingUpload[]>([]);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [sendingReply, setSendingReply] = useState(false);
  const [chatError, setChatError] = useState('');
  const chatInputRef = useRef<HTMLInputElement | null>(null);

  // Embedded Gemini Desk AI
  const [aiTask, setAiTask] = useState('draft_reply');
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiResult, setAiResult] = useState('');
  const [aiBusy, setAiBusy] = useState(false);

  // Orders & Verification filters/notes
  const [orderSearch, setOrderSearch] = useState('');
  const [orderPaymentFilter, setOrderPaymentFilter] = useState('ALL');
  const [orderNoteMap, setOrderNoteMap] = useState<Record<string, string>>({});

  // Fan Club & Bookings notes/signatures
  const [mgmtSigMap, setMgmtSigMap] = useState<Record<string, string>>({});
  const [renewalNoteMap, setRenewalNoteMap] = useState<Record<string, string>>({});
  const [bookingNoteMap, setBookingNoteMap] = useState<Record<string, string>>({});
  const [editCampaignId, setEditCampaignId] = useState<string>(SEASONAL_CAMPAIGNS[0].id);

  // Catalogue management
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [newProduct, setNewProduct] = useState<{
    title: string;
    category: ProductCategory;
    price: string;
    discountPercent: string;
    stock: string;
    availability: 'In Stock' | 'Allocated' | 'Limited Edition';
    featured: boolean;
    regionalNote: string;
    image: string;
    description: string;
    variantsText: string;
  }>({
    title: '',
    category: 'hollywood-vampires',
    price: '',
    discountPercent: '',
    stock: '25',
    availability: 'In Stock',
    featured: false,
    regionalNote: '',
    image: '',
    description: '',
    variantsText: 'Standard',
  });
  const [productEditDraft, setProductEditDraft] = useState<Partial<Product>>({});

  // Copywriter inside Website & Cinema tab
  const [copyTask, setCopyTask] = useState('Merchandise Description');
  const [copyPrompt, setCopyPrompt] = useState('');
  const [copyOutput, setCopyOutput] = useState('');
  const [copyBusy, setCopyBusy] = useState(false);

  const authHeaders = useMemo(
    () => ({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    }),
    [adminToken]
  );

  const checkAuthStatus = useCallback(async () => {
    try {
      const resp = await fetch('/api/qv/auth/status');
      if (resp.ok) {
        const data = await resp.json();
        setAuthStatus(data);
        if (data.adminEmail) setEmailInput(data.adminEmail);
      }
    } catch {
      setAuthError('Unable to reach administration authentication service.');
    }
  }, []);

  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  const fetchDashboard = useCallback(
    async (silent = false) => {
      if (!adminToken) return;
      if (!silent) setLoadingDash(true);
      try {
        const resp = await fetch('/api/qv/dashboard', {
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        if (resp.status === 401) {
          setAdminToken('');
          setAuthError('Administration session expired. Sign in again.');
          return;
        }
        if (!resp.ok) throw new Error('Unable to load QV administration data.');
        const data = await resp.json();
        setKpis(data.kpis);
        setSettingsDraft(data.settings);
        setProducts(data.products || []);
        setConversations(data.conversations || []);
        setOrders(data.orders || []);
        setFanApps(data.fanClubApplications || []);
        setBookings(data.bookings || []);
        setSelectedConvId((prev) =>
          prev && (data.conversations || []).some((c: SupportConversation) => c.id === prev)
            ? prev
            : data.conversations?.[0]?.id || ''
        );
      } catch (err) {
        if (!silent) {
          notify(err instanceof Error ? err.message : 'Dashboard refresh failed.', 'error');
        }
      } finally {
        if (!silent) setLoadingDash(false);
      }
    },
    [adminToken, notify]
  );

  useEffect(() => {
    if (!adminToken) return;
    fetchDashboard(false);
    const interval = setInterval(() => {
      fetchDashboard(true);
    }, 6500);
    return () => clearInterval(interval);
  }, [adminToken, fetchDashboard]);

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const resp = await fetch('/api/qv/auth/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput.trim(), password: passwordInput }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Initialization failed.');
      setIssuedRecoveryCode(data.recoveryCode || '');
      setAdminToken(data.token || '');
      setPasswordInput('');
      await checkAuthStatus();
      notify('QV Administration password created.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Initialization failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const resp = await fetch('/api/qv/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput.trim(), password: passwordInput }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Sign-in failed.');
      setAdminToken(data.token || '');
      setPasswordInput('');
      notify('QV Administration authenticated.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleRecover = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const resp = await fetch('/api/qv/auth/recover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailInput.trim(),
          recoveryCode: recoveryCodeInput.trim(),
          newPassword: newPasswordInput,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Account recovery failed.');
      setIssuedRecoveryCode(data.recoveryCode || '');
      setAdminToken(data.token || '');
      setRecoveryCodeInput('');
      setNewPasswordInput('');
      setAuthMode('login');
      notify('Password reset complete. Save your new recovery code.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Recovery failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLockQv = () => {
    setAdminToken('');
    setIssuedRecoveryCode('');
    setKpis(null);
    notify('QV Administration locked.');
  };

  const filteredConversations = useMemo(() => {
    const q = convSearch.trim().toLowerCase();
    return conversations.filter((c) => {
      if (convCategoryFilter !== 'ALL' && c.category !== convCategoryFilter) return false;
      if (convStatusFilter !== 'ALL' && c.status !== convStatusFilter) return false;
      if (!q) return true;
      return (
        c.customerName.toLowerCase().includes(q) ||
        c.customerEmail.toLowerCase().includes(q) ||
        c.referenceCode.toLowerCase().includes(q) ||
        c.subject.toLowerCase().includes(q) ||
        (c.linkedRef || '').toLowerCase().includes(q)
      );
    });
  }, [conversations, convCategoryFilter, convStatusFilter, convSearch]);

  const activeConv = useMemo(
    () => conversations.find((c) => c.id === selectedConvId) || filteredConversations[0] || null,
    [conversations, selectedConvId, filteredConversations]
  );

  const handleSelectConv = async (conv: SupportConversation) => {
    setSelectedConvId(conv.id);
    setChatError('');
    if (conv.unreadForAdmin > 0) {
      try {
        await fetch(`/api/qv/conversations/${conv.id}/status`, {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({ markRead: true }),
        });
        await fetchDashboard(true);
      } catch {
        // Ignore silent read update failure
      }
    }
  };

  const handleConvStatusUpdate = async (
    convId: string,
    payload: { status?: string; category?: string; markRead?: boolean }
  ) => {
    try {
      const resp = await fetch(`/api/qv/conversations/${convId}/status`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify(payload),
      });
      if (!resp.ok) throw new Error('Unable to update conversation status.');
      await fetchDashboard(true);
      notify('Conversation updated.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const handleAdminFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    setChatError('');
    if (files.length === 0) return;

    const slotsLeft = Math.max(0, 5 - pendingAttachments.length);
    const chosen = files.slice(0, slotsLeft);
    setUploadProgress(15);

    const added: PendingUpload[] = [];
    for (let i = 0; i < chosen.length; i++) {
      const file = chosen[i];
      if (file.size > 4 * 1024 * 1024) {
        setChatError(`"${file.name}" exceeds the 4 MB limit.`);
        continue;
      }
      try {
        const dataBase64 = await fileToBase64(file);
        added.push({
          fileName: file.name,
          mimeType: file.type || 'application/octet-stream',
          dataBase64,
          previewUrl: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
        });
        setUploadProgress(Math.round(((i + 1) / chosen.length) * 100));
      } catch {
        setChatError(`Could not process "${file.name}".`);
      }
    }
    setPendingAttachments((prev) => [...prev, ...added]);
    setTimeout(() => setUploadProgress(null), 500);
    if (chatInputRef.current) chatInputRef.current.value = '';
  };

  const handleSendAdminReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv) return;
    if (!replyText.trim() && pendingAttachments.length === 0) return;
    setSendingReply(true);
    setChatError('');
    try {
      const resp = await fetch(`/api/support/conversations/${activeConv.id}/messages`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          text: replyText.trim(),
          attachments: pendingAttachments.map((a) => ({
            fileName: a.fileName,
            mimeType: a.mimeType,
            dataBase64: a.dataBase64,
          })),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Failed to send reply.');
      setReplyText('');
      setPendingAttachments([]);
      await fetchDashboard(true);
      notify('Reply delivered to customer thread.');
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Unable to send reply.');
    } finally {
      setSendingReply(false);
    }
  };

  const handleRunDeskGemini = async () => {
    if (!activeConv) return;
    setAiBusy(true);
    setChatError('');
    try {
      const resp = await fetch('/api/qv/ai/assist', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          task: aiTask,
          prompt: aiPrompt,
          conversationId: activeConv.id,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Gemini request failed.');
      setAiResult(data.text || '');
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Gemini assistant unavailable.');
    } finally {
      setAiBusy(false);
    }
  };

  const handleSaveConfig = async (overrideUpdates?: Partial<SiteConfigData>) => {
    if (!settingsDraft && !overrideUpdates) return;
    const payload = overrideUpdates || settingsDraft;
    try {
      const resp = await fetch('/api/qv/config', {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify(payload),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Unable to save settings.');
      setSettingsDraft(data.settings);
      await refreshSiteConfig();
      notify('Site configuration updated across Depp Society.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    }
  };

  const handleOrderDecision = async (
    orderId: string,
    paymentStatus: ServerOrder['paymentStatus'],
    orderStatus: ServerOrder['orderStatus']
  ) => {
    try {
      const resp = await fetch(`/api/qv/orders/${orderId}/verify`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          paymentStatus,
          orderStatus,
          note: orderNoteMap[orderId] || '',
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Order update failed.');
      await fetchDashboard(true);
      notify(`Order ${data.order.orderReference} updated & customer notified.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const handleFanClubDecision = async (
    appId: string,
    payload: {
      status?: ServerFanClubApp['status'];
      managementSignature?: string;
      logRenewalNote?: string;
    }
  ) => {
    try {
      const resp = await fetch(`/api/qv/fan-club/${appId}/decision`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify(payload),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Membership update failed.');
      if (payload.logRenewalNote) {
        setRenewalNoteMap((prev) => ({ ...prev, [appId]: '' }));
      }
      await fetchDashboard(true);
      notify(`Application ${data.application.referenceCode} updated.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const handleBookingDecision = async (
    bookingId: string,
    status: ServerBooking['status']
  ) => {
    try {
      const resp = await fetch(`/api/qv/bookings/${bookingId}/decision`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          status,
          note: bookingNoteMap[bookingId] || '',
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Booking update failed.');
      await fetchDashboard(true);
      notify(`Booking ${data.booking.referenceCode} updated & customer notified.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.title.trim() || !newProduct.price) {
      notify('Product title and price are required.', 'error');
      return;
    }
    try {
      const resp = await fetch('/api/qv/products', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          title: newProduct.title.trim(),
          category: newProduct.category,
          categoryLabel: CATEGORY_LABELS[newProduct.category],
          price: Number(newProduct.price),
          discountPercent: newProduct.discountPercent ? Number(newProduct.discountPercent) : undefined,
          stock: Number(newProduct.stock || 20),
          availability: newProduct.availability,
          featured: newProduct.featured,
          regionalNote: newProduct.regionalNote.trim() || undefined,
          image: newProduct.image.trim() || undefined,
          description: newProduct.description.trim(),
          variants: newProduct.variantsText
            .split(',')
            .map((v) => v.trim())
            .filter(Boolean),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Unable to add product.');
      setNewProduct({
        title: '',
        category: 'hollywood-vampires',
        price: '',
        discountPercent: '',
        stock: '25',
        availability: 'In Stock',
        featured: false,
        regionalNote: '',
        image: '',
        description: '',
        variantsText: 'Standard',
      });
      await fetchDashboard(true);
      await refreshSiteConfig();
      notify(`Added "${data.product.title}" to catalogue.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Product creation failed.', 'error');
    }
  };

  const handleSaveEditedProduct = async (productId: string) => {
    try {
      const resp = await fetch(`/api/qv/products/${productId}`, {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify(productEditDraft),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Product update failed.');
      setEditingProductId(null);
      setProductEditDraft({});
      await fetchDashboard(true);
      await refreshSiteConfig();
      notify(`Updated "${data.product.title}".`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const handleDeleteProduct = async (productId: string, title: string) => {
    try {
      const resp = await fetch(`/api/qv/products/${productId}`, {
        method: 'DELETE',
        headers: authHeaders,
      });
      if (!resp.ok) throw new Error('Delete failed.');
      await fetchDashboard(true);
      await refreshSiteConfig();
      notify(`Removed "${title}" from catalogue.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to delete product.', 'error');
    }
  };

  const handleRunCopywriter = async () => {
    setCopyBusy(true);
    try {
      const resp = await fetch('/api/qv/ai/assist', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          task: copyTask,
          prompt: copyPrompt,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Gemini Copywriter failed.');
      setCopyOutput(data.text || '');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gemini unavailable.', 'error');
    } finally {
      setCopyBusy(false);
    }
  };

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderPaymentFilter !== 'ALL' && o.paymentStatus !== orderPaymentFilter) return false;
      if (!q) return true;
      return (
        o.orderReference.toLowerCase().includes(q) ||
        o.paymentReference.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.email.toLowerCase().includes(q)
      );
    });
  }, [orders, orderSearch, orderPaymentFilter]);

  // -------------------------------------------------------------------------
  // Unauthenticated QV Authentication Gate
  // -------------------------------------------------------------------------
  if (!adminToken) {
    const needsBootstrap = Boolean(authStatus?.needsBootstrap);
    return (
      <div className="min-h-screen bg-[#09090B] py-16 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="w-full max-w-md bg-[#141418] border border-[#C9A45C]/30 p-8 space-y-6">
          <div className="space-y-2 border-b border-[#27272E] pb-5">
            <div className="flex items-center gap-2 text-[#C9A45C]">
              <Lock className="w-4 h-4" />
              <span className="text-[11px] font-mono uppercase tracking-[0.22em]">
                Private Management Console
              </span>
            </div>
            <h1 className="text-3xl font-serif text-[#F4EFE6]">QV Administration</h1>
            <p className="text-xs text-[#9E978B] leading-relaxed">
              Restricted to verified administration email ({authStatus?.adminEmail || 'inspirationalsam67@gmail.com'}). Session tokens are held strictly in volatile memory.
            </p>
          </div>

          {authError && (
            <div className="p-3 bg-[#5E1B24]/70 border border-[#8A2A37] text-xs text-[#F4EFE6]">
              {authError}
            </div>
          )}

          {needsBootstrap ? (
            <form onSubmit={handleBootstrap} className="space-y-4">
              <div className="p-3 bg-[#09090B] border border-[#C9A45C]/30 text-xs text-[#E4DEC9] leading-relaxed">
                First-time setup: create the QV administrator password (minimum 8 characters) to generate your encrypted credentials and one-time recovery code.
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-widest text-[#9E978B] mb-1.5">
                  Authorized Email
                </label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-widest text-[#9E978B] mb-1.5">
                  Create Administrator Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full px-3.5 py-2.5 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-3 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#DFBE7B] transition-colors disabled:opacity-50"
              >
                {authSubmitting ? 'Initializing...' : 'Initialize QV Administration'}
              </button>
            </form>
          ) : authMode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-widest text-[#9E978B] mb-1.5">
                  Administrator Email
                </label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-widest text-[#9E978B] mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter QV password"
                  className="w-full px-3.5 py-2.5 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-3 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#DFBE7B] transition-colors disabled:opacity-50"
              >
                {authSubmitting ? 'Verifying...' : 'Enter QV Administration'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('recover');
                  setAuthError('');
                }}
                className="w-full text-center text-xs text-[#9E978B] hover:text-[#C9A45C] transition-colors pt-1"
              >
                Reset password with Recovery Code
              </button>
            </form>
          ) : (
            <form onSubmit={handleRecover} className="space-y-4">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-widest text-[#9E978B] mb-1.5">
                  Administrator Email
                </label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-widest text-[#9E978B] mb-1.5">
                  One-Time Recovery Code
                </label>
                <input
                  type="text"
                  required
                  value={recoveryCodeInput}
                  onChange={(e) => setRecoveryCodeInput(e.target.value)}
                  placeholder="QV-REC-XXXXXXXX"
                  className="w-full px-3.5 py-2.5 bg-[#09090B] border border-[#27272E] text-sm font-mono text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-widest text-[#9E978B] mb-1.5">
                  New Password (8+ characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-3 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#DFBE7B] transition-colors disabled:opacity-50"
              >
                {authSubmitting ? 'Rotating Credentials...' : 'Recover & Sign In'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                }}
                className="w-full text-center text-xs text-[#9E978B] hover:text-[#C9A45C] transition-colors"
              >
                Back to Password Sign-In
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Authenticated QV Workspace
  // -------------------------------------------------------------------------
  const tabs: { id: QvTab; label: string; badge?: number }[] = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'support', label: 'Customer Support Desk', badge: kpis?.unreadCustomerMessages },
    { id: 'orders', label: 'Orders & Payments', badge: orders.filter((o) => o.paymentStatus === 'awaiting_verification').length },
    { id: 'fan_club', label: 'Fan Club & Renewals', badge: kpis?.pendingApplications },
    { id: 'bookings', label: 'Bookings & Events', badge: bookings.filter((b) => b.status === 'pending_availability').length },
    { id: 'catalog', label: 'Catalogue Management' },
    { id: 'website_ai', label: 'Website, Cinema & AI' },
  ];

  const kpiCards = kpis
    ? [
        { label: 'Total Visitors', value: kpis.totalVisitors.toLocaleString() },
        { label: 'New Fan Registrations', value: kpis.newFanRegistrations.toLocaleString() },
        { label: 'Total Applications', value: kpis.totalApplications.toLocaleString() },
        { label: 'Active Memberships', value: kpis.activeMemberships.toLocaleString() },
        { label: 'Pending Memberships', value: kpis.pendingMemberships.toLocaleString() },
        { label: 'Membership Renewals', value: kpis.membershipRenewals.toLocaleString() },
        { label: 'Pending Applications', value: kpis.pendingApplications.toLocaleString() },
        { label: 'Booking Enquiries', value: kpis.bookingEnquiries.toLocaleString() },
        { label: 'Meet & Greet Bookings', value: kpis.meetGreetBookings.toLocaleString() },
        { label: 'Special Event Requests', value: kpis.specialEventRequests.toLocaleString() },
        { label: 'Merchandise Orders', value: kpis.merchandiseOrders.toLocaleString() },
        { label: 'Three Hearts Rum Orders', value: kpis.threeHeartsRumOrders.toLocaleString() },
        { label: 'Pending Payments', value: kpis.pendingPayments.toLocaleString() },
        { label: 'Verified Payments', value: kpis.verifiedPayments.toLocaleString() },
        { label: 'Sales Totals (Verified)', value: `$${kpis.salesTotals.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
        { label: 'Unread Support Msgs', value: kpis.unreadCustomerMessages.toLocaleString() },
        { label: 'Total Conversations', value: conversations.length.toLocaleString() },
        { label: 'Catalogue Inventory Units', value: kpis.productInventoryUnits.toLocaleString() },
        { label: 'Active Campaigns', value: kpis.activeCampaigns.toLocaleString() },
        { label: 'Upcoming Events', value: kpis.upcomingEvents.toLocaleString() },
      ]
    : [];

  return (
    <div className="min-h-screen bg-[#09090B] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Bar */}
        <header className="bg-[#141418] border border-[#C9A45C]/30 p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[#C9A45C]">
              <ShieldCheck className="w-4 h-4" />
              <span className="text-[11px] font-mono uppercase tracking-[0.22em]">
                QV Private Administration · {authStatus?.adminEmail}
              </span>
            </div>
            <h1 className="text-3xl font-serif text-[#F4EFE6] mt-1">
              DEPP SOCIETY Operations Command
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => fetchDashboard(false)}
              disabled={loadingDash}
              className="px-4 py-2 border border-[#27272E] text-xs font-mono uppercase tracking-wider text-[#E4DEC9] hover:border-[#C9A45C] flex items-center gap-2 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingDash ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLockQv}
              className="px-4 py-2 bg-[#5E1B24] border border-[#8A2A37] text-xs font-mono uppercase tracking-wider text-[#F4EFE6] hover:bg-[#73232E] flex items-center gap-2 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Lock QV
            </button>
          </div>
        </header>

        {/* Recovery Code Banner (shown once right after bootstrap/recover) */}
        {issuedRecoveryCode && (
          <div className="bg-[#1B1810] border border-[#C9A45C] p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <KeyRound className="w-5 h-5 text-[#C9A45C] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-xs font-mono uppercase tracking-widest text-[#C9A45C]">
                  Save Your One-Time Recovery Code Now
                </p>
                <p className="text-sm text-[#F4EFE6]">
                  Recovery Code:{' '}
                  <span className="font-mono font-semibold text-[#C9A45C] px-2 py-0.5 bg-[#09090B] border border-[#27272E]">
                    {issuedRecoveryCode}
                  </span>{' '}
                  — store this offline; it cannot be displayed again.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIssuedRecoveryCode('')}
              className="px-4 py-2 border border-[#C9A45C] text-xs text-[#C9A45C] hover:bg-[#C9A45C] hover:text-[#09090B] transition-colors"
            >
              I Have Saved This Code
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <nav className="flex flex-wrap gap-1.5 border-b border-[#27272E] pb-3">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 text-xs font-mono uppercase tracking-wider border transition-colors flex items-center gap-2 ${
                  active
                    ? 'bg-[#C9A45C] text-[#09090B] border-[#C9A45C] font-semibold'
                    : 'bg-[#141418] text-[#B8B0A0] border-[#27272E] hover:border-[#C9A45C]/50 hover:text-[#F4EFE6]'
                }`}
              >
                <span>{tab.label}</span>
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.5 text-[10px] tabular-nums ${
                      active ? 'bg-[#09090B] text-[#C9A45C]' : 'bg-[#5E1B24] text-[#F4EFE6]'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* TAB 1: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {kpiCards.map((kpi) => (
                <div
                  key={kpi.label}
                  className="bg-[#141418] border border-[#27272E] p-4 flex flex-col justify-between gap-2"
                >
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[#9E978B]">
                    {kpi.label}
                  </p>
                  <p className="text-2xl font-serif text-[#F4EFE6] tabular-nums">{kpi.value}</p>
                </div>
              ))}
            </div>

            {/* Live Customer Support Queue Summary */}
            <div className="bg-[#141418] border border-[#27272E] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-serif text-[#F4EFE6]">
                    Recent Customer Support Desk Activity
                  </h2>
                  <p className="text-xs text-[#9E978B]">
                    All chat enquiries, orders, Fan Club submissions, and bookings routed centrally.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('support')}
                  className="px-4 py-2 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B] transition-colors"
                >
                  Open Support Desk
                </button>
              </div>
              <div className="divide-y divide-[#27272E]">
                {conversations.slice(0, 6).map((c) => (
                  <div
                    key={c.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-[#C9A45C]">{c.referenceCode}</span>
                        <span className="text-[#F4EFE6] font-medium">{c.customerName}</span>
                        <span className="text-xs text-[#9E978B]">· {c.category}</span>
                      </div>
                      <p className="text-xs text-[#B8B0A0] line-clamp-1">{c.subject}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      {c.unreadForAdmin > 0 && (
                        <span className="px-2 py-0.5 bg-[#5E1B24] text-[#F4EFE6] text-[10px] font-mono tabular-nums">
                          {c.unreadForAdmin} UNREAD
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          handleSelectConv(c);
                          setActiveTab('support');
                        }}
                        className="px-3 py-1.5 border border-[#27272E] text-xs text-[#E4DEC9] hover:border-[#C9A45C]"
                      >
                        Open Thread
                      </button>
                    </div>
                  </div>
                ))}
                {conversations.length === 0 && (
                  <p className="py-6 text-sm text-[#9E978B]">No conversations recorded yet.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CUSTOMER SUPPORT DESK */}
        {activeTab === 'support' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Rail */}
            <aside className="lg:col-span-4 bg-[#141418] border border-[#27272E] p-4 space-y-4">
              <div className="relative">
                <Search className="w-4 h-4 text-[#9E978B] absolute left-3 top-3" />
                <input
                  type="text"
                  value={convSearch}
                  onChange={(e) => setConvSearch(e.target.value)}
                  placeholder="Search patron, email, ref..."
                  className="w-full pl-9 pr-3 py-2 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                <select
                  value={convCategoryFilter}
                  onChange={(e) => setConvCategoryFilter(e.target.value)}
                  className="w-full px-3 py-2 bg-[#09090B] border border-[#27272E] text-xs text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                >
                  <option value="ALL">All 12 Desk Categories</option>
                  {SUPPORT_DESK_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <select
                  value={convStatusFilter}
                  onChange={(e) => setConvStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 bg-[#09090B] border border-[#27272E] text-xs text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="open">Open</option>
                  <option value="in_review">In Review</option>
                  <option value="awaiting_customer">Awaiting Customer</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div className="divide-y divide-[#27272E] max-h-[620px] overflow-y-auto">
                {filteredConversations.map((c) => {
                  const isActive = activeConv?.id === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectConv(c)}
                      className={`w-full text-left p-3 transition-colors space-y-1 ${
                        isActive ? 'bg-[#1D1B17] border-l-2 border-[#C9A45C]' : 'hover:bg-[#1A1A20]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono text-[#C9A45C]">{c.referenceCode}</span>
                        <div className="flex items-center gap-1.5">
                          {c.unreadForAdmin > 0 && (
                            <span className="px-1.5 py-0.5 bg-[#5E1B24] text-[#F4EFE6] text-[10px] font-mono tabular-nums">
                              {c.unreadForAdmin}
                            </span>
                          )}
                          <span className="text-[10px] font-mono uppercase text-[#9E978B]">
                            {c.status.replace('_', ' ')}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-[#F4EFE6] font-medium truncate">{c.customerName}</p>
                      <p className="text-[11px] text-[#9E978B] truncate">{c.category}</p>
                      <p className="text-xs text-[#B8B0A0] truncate">{c.subject}</p>
                    </button>
                  );
                })}
                {filteredConversations.length === 0 && (
                  <p className="py-8 text-center text-xs text-[#9E978B]">
                    No conversations match this filter.
                  </p>
                )}
              </div>
            </aside>

            {/* Right Pane */}
            <section className="lg:col-span-8 space-y-4">
              {activeConv ? (
                <>
                  <div className="bg-[#141418] border border-[#27272E] p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#27272E] pb-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-mono text-[#C9A45C]">
                            {activeConv.referenceCode}
                          </span>
                          {activeConv.linkedRef && (
                            <span className="text-xs font-mono px-2 py-0.5 bg-[#09090B] border border-[#27272E] text-[#E4DEC9]">
                              Linked: {activeConv.linkedRef}
                            </span>
                          )}
                        </div>
                        <h2 className="text-2xl font-serif text-[#F4EFE6]">
                          {activeConv.customerName}
                        </h2>
                        <p className="text-xs text-[#B8B0A0]">
                          Phone: {activeConv.customerPhone} · Email: {activeConv.customerEmail}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={activeConv.category}
                          onChange={(e) =>
                            handleConvStatusUpdate(activeConv.id, { category: e.target.value })
                          }
                          className="px-2.5 py-1.5 bg-[#09090B] border border-[#27272E] text-xs text-[#F4EFE6]"
                        >
                          {SUPPORT_DESK_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            handleConvStatusUpdate(activeConv.id, { markRead: true })
                          }
                          className="px-3 py-1.5 border border-[#27272E] text-xs text-[#E4DEC9] hover:border-[#C9A45C]"
                        >
                          Mark Read
                        </button>
                        {activeConv.status !== 'closed' ? (
                          <button
                            type="button"
                            onClick={() =>
                              handleConvStatusUpdate(activeConv.id, { status: 'closed' })
                            }
                            className="px-3 py-1.5 border border-[#8A2A37] text-xs text-[#E4DEC9] hover:bg-[#5E1B24]"
                          >
                            Close
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              handleConvStatusUpdate(activeConv.id, { status: 'open' })
                            }
                            className="px-3 py-1.5 border border-[#C9A45C] text-xs text-[#C9A45C] hover:bg-[#C9A45C] hover:text-[#09090B]"
                          >
                            Reopen
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Message Thread */}
                    <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                      {activeConv.messages.map((msg) => {
                        const isCustomer = msg.senderRole === 'customer';
                        const isAi = msg.senderRole === 'ai_auto';
                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${isCustomer ? 'items-start' : 'items-end'}`}
                          >
                            <div
                              className={`max-w-[85%] p-4 border space-y-2 ${
                                isCustomer
                                  ? 'bg-[#09090B] border-[#27272E] text-[#E4DEC9]'
                                  : isAi
                                    ? 'bg-[#191610] border-[#C9A45C]/40 text-[#F4EFE6]'
                                    : 'bg-[#1E1A14] border-[#C9A45C]/60 text-[#F4EFE6]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-4 text-[11px] font-mono text-[#9E978B]">
                                <span className={!isCustomer ? 'text-[#C9A45C]' : ''}>
                                  {msg.senderName}
                                </span>
                                <span className="flex items-center gap-1.5">
                                  {formatDateTime(msg.createdAt)}
                                  {!isCustomer &&
                                    (msg.readByCustomer ? (
                                      <CheckCheck className="w-3.5 h-3.5 text-[#C9A45C]" />
                                    ) : (
                                      <Check className="w-3.5 h-3.5 text-[#9E978B]" />
                                    ))}
                                </span>
                              </div>
                              {msg.text && (
                                <p className="text-sm whitespace-pre-wrap leading-relaxed">
                                  {msg.text}
                                </p>
                              )}
                              {msg.attachments.length > 0 && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                                  {msg.attachments.map((att) => {
                                    const viewUrl = `/api/support/attachments/${encodeURIComponent(
                                      att.storedName
                                    )}?adminToken=${encodeURIComponent(adminToken)}`;
                                    const dlUrl = `${viewUrl}&download=1`;
                                    return (
                                      <div
                                        key={att.id}
                                        className="border border-[#27272E] bg-[#09090B] p-2 space-y-1.5"
                                      >
                                        {att.isImage ? (
                                          <img
                                            src={viewUrl}
                                            alt={att.fileName}
                                            className="w-full max-h-44 object-contain bg-black"
                                          />
                                        ) : (
                                          <div className="flex items-center gap-2 py-2 px-1 text-xs text-[#E4DEC9]">
                                            <FileText className="w-4 h-4 text-[#C9A45C] shrink-0" />
                                            <span className="truncate">{att.fileName}</span>
                                          </div>
                                        )}
                                        <div className="flex items-center justify-between text-[11px] text-[#9E978B]">
                                          <span className="truncate max-w-[140px]">
                                            {att.fileName}
                                          </span>
                                          <a
                                            href={dlUrl}
                                            download={att.fileName}
                                            className="inline-flex items-center gap-1 text-[#C9A45C] hover:underline"
                                          >
                                            <Download className="w-3 h-3" />
                                            Download
                                          </a>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {chatError && (
                      <div className="p-3 bg-[#5E1B24]/70 border border-[#8A2A37] text-xs text-[#F4EFE6]">
                        {chatError}
                      </div>
                    )}

                    {/* Pending Upload Previews */}
                    {pendingAttachments.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {pendingAttachments.map((att, idx) => (
                          <div
                            key={`${att.fileName}-${idx}`}
                            className="flex items-center gap-2 px-2.5 py-1.5 bg-[#09090B] border border-[#C9A45C]/40 text-xs text-[#E4DEC9]"
                          >
                            {att.previewUrl && (
                              <img
                                src={att.previewUrl}
                                alt={att.fileName}
                                className="w-7 h-7 object-cover"
                              />
                            )}
                            <span className="max-w-[140px] truncate">{att.fileName}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setPendingAttachments((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="text-[#9E978B] hover:text-[#F4EFE6]"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {uploadProgress !== null && (
                      <div className="w-full h-1 bg-[#27272E]">
                        <div
                          className="h-full bg-[#C9A45C] transition-all"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    )}

                    {/* Reply Composer */}
                    <form onSubmit={handleSendAdminReply} className="space-y-3 pt-2 border-t border-[#27272E]">
                      <textarea
                        rows={3}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Write official QV response to customer..."
                        className="w-full p-3 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <label className="px-3.5 py-2 border border-[#27272E] text-xs text-[#E4DEC9] hover:border-[#C9A45C] cursor-pointer inline-flex items-center gap-2">
                          <Paperclip className="w-3.5 h-3.5 text-[#C9A45C]" />
                          Attach Photo / Document
                          <input
                            ref={chatInputRef}
                            type="file"
                            multiple
                            accept="image/jpeg,image/png,image/webp,application/pdf,.txt,.doc,.docx"
                            onChange={handleAdminFileSelect}
                            className="hidden"
                          />
                        </label>
                        <button
                          type="submit"
                          disabled={sendingReply || (!replyText.trim() && pendingAttachments.length === 0)}
                          className="px-5 py-2.5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B] transition-colors inline-flex items-center gap-2 disabled:opacity-50"
                        >
                          <Send className="w-3.5 h-3.5" />
                          {sendingReply ? 'Sending...' : 'Send Reply'}
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Embedded Gemini Desk Concierge & Auto-Reply Toggle */}
                  <div className="bg-[#141418] border border-[#C9A45C]/30 p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-[#C9A45C]" />
                        <h3 className="text-lg font-serif text-[#F4EFE6]">
                          QV Gemini AI Concierge & Automated Responses
                        </h3>
                      </div>
                      {settingsDraft && (
                        <label className="flex items-center gap-2 text-xs text-[#E4DEC9] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={settingsDraft.autoReplyEnabled}
                            onChange={(e) => {
                              const next = e.target.checked;
                              setSettingsDraft((prev) =>
                                prev ? { ...prev, autoReplyEnabled: next } : prev
                              );
                              handleSaveConfig({ autoReplyEnabled: next });
                            }}
                            className="accent-[#C9A45C]"
                          />
                          Automated Initial Replies ({settingsDraft.autoReplyEnabled ? 'ON' : 'OFF'})
                        </label>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <select
                        value={aiTask}
                        onChange={(e) => setAiTask(e.target.value)}
                        className="px-3 py-2 bg-[#09090B] border border-[#27272E] text-xs text-[#F4EFE6]"
                      >
                        <option value="Draft Reply">Draft Customer Reply</option>
                        <option value="Improve Grammar & Spelling">Improve Grammar & Spelling</option>
                        <option value="Summarize Conversation">Summarize Conversation</option>
                        <option value="Suggest Follow-Up Questions">Suggest Follow-Up Questions</option>
                      </select>
                      <input
                        type="text"
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                        placeholder="Optional instruction or draft text..."
                        className="sm:col-span-2 px-3 py-2 bg-[#09090B] border border-[#27272E] text-xs text-[#F4EFE6]"
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={handleRunDeskGemini}
                        disabled={aiBusy}
                        className="px-4 py-2 border border-[#C9A45C] text-xs font-mono uppercase tracking-wider text-[#C9A45C] hover:bg-[#C9A45C] hover:text-[#09090B] transition-colors disabled:opacity-50"
                      >
                        {aiBusy ? 'Generating...' : 'Run Gemini Assistant'}
                      </button>
                      {aiResult && (
                        <button
                          type="button"
                          onClick={() => setReplyText(aiResult)}
                          className="px-4 py-2 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider"
                        >
                          Insert Into Reply Box
                        </button>
                      )}
                    </div>
                    {aiResult && (
                      <div className="p-3 bg-[#09090B] border border-[#27272E] text-xs text-[#E4DEC9] whitespace-pre-wrap leading-relaxed">
                        {aiResult}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="bg-[#141418] border border-[#27272E] p-10 text-center text-sm text-[#9E978B]">
                  Select a conversation from the left panel to review messages and respond.
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 3: ORDERS & PAYMENTS */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="bg-[#141418] border border-[#27272E] p-4 flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-[#9E978B] absolute left-3 top-3" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search order ref, payment ref, patron, or email..."
                  className="w-full pl-9 pr-3 py-2 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6]"
                />
              </div>
              <select
                value={orderPaymentFilter}
                onChange={(e) => setOrderPaymentFilter(e.target.value)}
                className="px-3 py-2 bg-[#09090B] border border-[#27272E] text-xs text-[#F4EFE6]"
              >
                <option value="ALL">All Payment States</option>
                <option value="awaiting_verification">Awaiting Verification</option>
                <option value="verified">Verified</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <div className="space-y-4">
              {filteredOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="bg-[#141418] border border-[#27272E] p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#27272E] pb-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm text-[#C9A45C]">{ord.orderReference}</span>
                        <span className="font-mono text-xs text-[#9E978B]">
                          Pay Ref: {ord.paymentReference}
                        </span>
                        {ord.hasThreeHeartsRum && (
                          <span className="px-2 py-0.5 bg-[#5E1B24] text-[#F4EFE6] text-[10px] font-mono uppercase">
                            Three Hearts Rum · 21+ {ord.ageVerified21 ? 'Confirmed' : 'Pending'}
                          </span>
                        )}
                      </div>
                      <p className="text-base font-medium text-[#F4EFE6]">
                        {ord.customerName} · {ord.email} · {ord.phone}
                      </p>
                      <p className="text-xs text-[#9E978B]">
                        Ship to: {ord.deliveryAddress}, {ord.country} · Method: {ord.paymentMethod}
                      </p>
                    </div>
                    <div className="text-right space-y-1">
                      <p className="text-2xl font-serif text-[#F4EFE6] tabular-nums">
                        ${ord.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </p>
                      <p className="text-[11px] font-mono uppercase text-[#C9A45C]">
                        Payment: {ord.paymentStatus.replace('_', ' ')} · Order: {ord.orderStatus.replace('_', ' ')}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-[#B8B0A0]">
                    {ord.items.map((item, idx) => (
                      <div
                        key={`${ord.id}-item-${idx}`}
                        className="p-2 bg-[#09090B] border border-[#27272E] flex justify-between"
                      >
                        <span>
                          {item.quantity}× {item.title} ({item.variant})
                        </span>
                        <span className="tabular-nums text-[#F4EFE6]">
                          ${(item.unitPrice * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={orderNoteMap[ord.id] || ''}
                      onChange={(e) =>
                        setOrderNoteMap((prev) => ({ ...prev, [ord.id]: e.target.value }))
                      }
                      placeholder="Optional tracking or verification note to patron..."
                      className="flex-1 min-w-[220px] px-3 py-2 bg-[#09090B] border border-[#27272E] text-xs text-[#F4EFE6]"
                    />
                    <button
                      type="button"
                      onClick={() => handleOrderDecision(ord.id, 'verified', 'processing')}
                      className="px-3 py-2 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider"
                    >
                      Verify Payment & Process
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOrderDecision(ord.id, 'verified', 'shipped')}
                      className="px-3 py-2 border border-[#C9A45C] text-xs text-[#C9A45C] uppercase tracking-wider"
                    >
                      Mark Shipped
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOrderDecision(ord.id, 'verified', 'delivered')}
                      className="px-3 py-2 border border-[#27272E] text-xs text-[#E4DEC9] uppercase tracking-wider"
                    >
                      Delivered
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOrderDecision(ord.id, 'rejected', 'cancelled')}
                      className="px-3 py-2 border border-[#8A2A37] text-xs text-[#E4DEC9] uppercase tracking-wider hover:bg-[#5E1B24]"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
              {filteredOrders.length === 0 && (
                <div className="bg-[#141418] border border-[#27272E] p-8 text-center text-sm text-[#9E978B]">
                  No orders found.
                </div>
              )}
            </div>

            {/* Payment Instructions Override Editor */}
            {settingsDraft && (
              <div className="bg-[#141418] border border-[#27272E] p-6 space-y-4">
                <h3 className="text-xl font-serif text-[#F4EFE6]">
                  Payment Method Instructions Override
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {PAYMENT_METHODS.map((pm) => (
                    <div key={pm.id} className="space-y-1.5">
                      <label className="block text-xs font-mono uppercase text-[#C9A45C]">
                        {pm.label}
                      </label>
                      <textarea
                        rows={2}
                        value={
                          settingsDraft.paymentInstructionsOverride?.[pm.id] ??
                          pm.instructionSummary
                        }
                        onChange={(e) => {
                          const val = e.target.value;
                          setSettingsDraft((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  paymentInstructionsOverride: {
                                    ...prev.paymentInstructionsOverride,
                                    [pm.id]: val,
                                  },
                                }
                              : prev
                          );
                        }}
                        className="w-full p-2.5 bg-[#09090B] border border-[#27272E] text-xs text-[#F4EFE6]"
                      />
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleSaveConfig({
                      paymentInstructionsOverride: settingsDraft.paymentInstructionsOverride,
                    })
                  }
                  className="px-5 py-2.5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider"
                >
                  Save Payment Instructions
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: FAN CLUB & RENEWALS */}
        {activeTab === 'fan_club' && (
          <div className="space-y-6">
            <div className="space-y-4">
              {fanApps.map((app) => (
                <div
                  key={app.id}
                  className="bg-[#141418] border border-[#27272E] p-5 space-y-4"
                >
                  <div className="flex flex-col md:flex-row gap-5">
                    {/* Private 2x2 Passport Portrait */}
                    <div className="w-28 h-28 shrink-0 bg-[#09090B] border border-[#27272E] flex items-center justify-center overflow-hidden">
                      {app.photoDataUrl ? (
                        <img
                          src={app.photoDataUrl}
                          alt={`${app.firstName} ${app.lastName}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-[10px] font-mono text-[#9E978B] text-center px-2">
                          No Photo Uploaded
                        </span>
                      )}
                    </div>

                    <div className="flex-1 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-mono text-xs text-[#C9A45C]">
                            {app.referenceCode}
                          </span>
                          <h3 className="text-xl font-serif text-[#F4EFE6]">
                            {app.firstName} {app.lastName}
                          </h3>
                        </div>
                        <span className="px-2.5 py-1 bg-[#09090B] border border-[#C9A45C]/40 text-xs font-mono uppercase text-[#C9A45C]">
                          {app.status.replace('_', ' ')}
                        </span>
                      </div>

                      <p className="text-xs text-[#B8B0A0]">
                        {app.email} · {app.contactNumber} · DOB: {app.dateOfBirth} · {app.city},{' '}
                        {app.provinceState}, {app.country}
                      </p>
                      <p className="text-xs text-[#E4DEC9]">
                        One-Time Application Fee:{' '}
                        <span className="text-[#C9A45C] tabular-nums">
                          ${app.initialApplicationFee.toLocaleString()}
                        </span>{' '}
                        · Monthly Renewal:{' '}
                        <span className="text-[#C9A45C] tabular-nums">
                          ${app.monthlyRenewalFee}/mo
                        </span>{' '}
                        · Monthly Charity Pledge:{' '}
                        <span className="text-[#C9A45C] tabular-nums">
                          ${app.charityPledgeAmount}/mo
                        </span>{' '}
                        · Next Renewal: {app.nextRenewalDate}
                      </p>
                      <p className="text-xs text-[#9E978B]">Purpose: {app.purpose}</p>
                      <p className="text-[11px] font-mono text-[#9E978B]">
                        Applicant Signature: {app.applicantSignature}
                        {app.managementSignature
                          ? ` · Management Counter-Signed: ${app.managementSignature}`
                          : ''}
                      </p>
                    </div>
                  </div>

                  {app.renewalHistory.length > 0 && (
                    <div className="bg-[#09090B] border border-[#27272E] p-3 text-xs text-[#B8B0A0] space-y-1">
                      <p className="font-mono text-[10px] uppercase text-[#C9A45C]">
                        Renewal History ({app.renewalHistory.length})
                      </p>
                      {app.renewalHistory.map((r, i) => (
                        <p key={`${app.id}-ren-${i}`}>
                          {r.date} — ${r.amount} ({r.status}) — {r.note}
                        </p>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-2 border-t border-[#27272E]">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={mgmtSigMap[app.id] || ''}
                        onChange={(e) =>
                          setMgmtSigMap((prev) => ({ ...prev, [app.id]: e.target.value }))
                        }
                        placeholder="Management signature for approval..."
                        className="flex-1 min-w-[180px] px-3 py-2 bg-[#09090B] border border-[#27272E] text-xs text-[#F4EFE6]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          handleFanClubDecision(app.id, {
                            status: 'approved',
                            managementSignature:
                              mgmtSigMap[app.id] || 'Depp Society Authorized Management',
                          })
                        }
                        className="px-3 py-2 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase"
                      >
                        Approve & Counter-Sign
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleFanClubDecision(app.id, { status: 'info_requested' })
                        }
                        className="px-3 py-2 border border-[#27272E] text-xs text-[#E4DEC9] uppercase"
                      >
                        Request Info
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFanClubDecision(app.id, { status: 'rejected' })}
                        className="px-3 py-2 border border-[#8A2A37] text-xs text-[#E4DEC9] uppercase hover:bg-[#5E1B24]"
                      >
                        Reject
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={renewalNoteMap[app.id] || ''}
                        onChange={(e) =>
                          setRenewalNoteMap((prev) => ({ ...prev, [app.id]: e.target.value }))
                        }
                        placeholder="Monthly $200 renewal confirmation note..."
                        className="flex-1 min-w-[180px] px-3 py-2 bg-[#09090B] border border-[#27272E] text-xs text-[#F4EFE6]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          handleFanClubDecision(app.id, {
                            logRenewalNote:
                              renewalNoteMap[app.id] || 'Monthly $200 renewal recorded in QV.',
                          })
                        }
                        className="px-3 py-2 border border-[#C9A45C] text-xs text-[#C9A45C] uppercase"
                      >
                        Log Monthly Renewal
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {fanApps.length === 0 && (
                <div className="bg-[#141418] border border-[#27272E] p-8 text-center text-sm text-[#9E978B]">
                  No Fan Club applications submitted yet.
                </div>
              )}
            </div>

            {/* Fan Club Fee & Terms Config */}
            {settingsDraft && (
              <div className="bg-[#141418] border border-[#27272E] p-6 space-y-4">
                <h3 className="text-xl font-serif text-[#F4EFE6]">
                  Membership Pricing, Charity & Terms Configuration
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#9E978B] mb-1">
                      One-Time Application Fee ($)
                    </label>
                    <input
                      type="number"
                      value={settingsDraft.initialApplicationFee}
                      onChange={(e) =>
                        setSettingsDraft((prev) =>
                          prev
                            ? {
                                ...prev,
                                initialApplicationFee: Number(e.target.value),
                                membershipInitialFee: Number(e.target.value),
                              }
                            : prev
                        )
                      }
                      className="w-full px-3 py-2 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#9E978B] mb-1">
                      Monthly Renewal Fee ($)
                    </label>
                    <input
                      type="number"
                      value={settingsDraft.monthlyRenewalFee}
                      onChange={(e) =>
                        setSettingsDraft((prev) =>
                          prev
                            ? {
                                ...prev,
                                monthlyRenewalFee: Number(e.target.value),
                                recurringAmount: Number(e.target.value),
                              }
                            : prev
                        )
                      }
                      className="w-full px-3 py-2 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#9E978B] mb-1">
                      Verified Charity Name
                    </label>
                    <input
                      type="text"
                      value={settingsDraft.verifiedCharityName}
                      onChange={(e) =>
                        setSettingsDraft((prev) =>
                          prev ? { ...prev, verifiedCharityName: e.target.value } : prev
                        )
                      }
                      className="w-full px-3 py-2 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#9E978B] mb-1">
                      Exclusive Benefits (one per line)
                    </label>
                    <textarea
                      rows={5}
                      value={settingsDraft.exclusiveBenefits.join('\n')}
                      onChange={(e) =>
                        setSettingsDraft((prev) =>
                          prev
                            ? {
                                ...prev,
                                exclusiveBenefits: e.target.value
                                  .split('\n')
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              }
                            : prev
                        )
                      }
                      className="w-full p-2.5 bg-[#09090B] border border-[#27272E] text-xs text-[#F4EFE6]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#9E978B] mb-1">
                      Membership Terms (one per line)
                    </label>
                    <textarea
                      rows={5}
                      value={settingsDraft.membershipTerms.join('\n')}
                      onChange={(e) =>
                        setSettingsDraft((prev) =>
                          prev
                            ? {
                                ...prev,
                                membershipTerms: e.target.value
                                  .split('\n')
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              }
                            : prev
                        )
                      }
                      className="w-full p-2.5 bg-[#09090B] border border-[#27272E] text-xs text-[#F4EFE6]"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleSaveConfig({
                      initialApplicationFee: settingsDraft.initialApplicationFee,
                      membershipInitialFee: settingsDraft.initialApplicationFee,
                      monthlyRenewalFee: settingsDraft.monthlyRenewalFee,
                      recurringAmount: settingsDraft.monthlyRenewalFee,
                      verifiedCharityName: settingsDraft.verifiedCharityName,
                      exclusiveBenefits: settingsDraft.exclusiveBenefits,
                      membershipTerms: settingsDraft.membershipTerms,
                    })
                  }
                  className="px-5 py-2.5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider"
                >
                  Save Fan Club Configuration
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: BOOKINGS & SPECIAL EVENTS */}
        {activeTab === 'bookings' && (
          <div className="space-y-6">
            <div className="space-y-4">
              {bookings.map((bk) => (
                <div
                  key={bk.id}
                  className="bg-[#141418] border border-[#27272E] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#27272E] pb-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-[#C9A45C]">{bk.referenceCode}</span>
                        <span className="text-xs font-mono uppercase text-[#9E978B]">
                          {bk.bookingType === 'special_event'
                            ? bk.specialEventCategory
                            : `Standard Meet & Greet (${bk.hours} hrs @ $${bk.hourlyRate}/hr)`}
                        </span>
                      </div>
                      <h3 className="text-xl font-serif text-[#F4EFE6]">
                        {bk.fullName} · {bk.preferredDate} {bk.preferredTime}
                      </h3>
                      <p className="text-xs text-[#B8B0A0]">
                        {bk.email} · {bk.phone} · Venue: {bk.venue}, {bk.eventLocation} ({bk.country})
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-serif text-[#F4EFE6] tabular-nums">
                        ${bk.totalPrice.toLocaleString()}
                      </p>
                      <p className="text-[11px] font-mono uppercase text-[#C9A45C]">
                        {bk.status.replace('_', ' ')}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-[#B8B0A0]">
                    <div className="p-3 bg-[#09090B] border border-[#27272E] space-y-1">
                      <p className="font-mono text-[10px] uppercase text-[#C9A45C]">
                        Accommodation & Logistics
                      </p>
                      <p>
                        Hotel: {bk.accommodationHotel} ({bk.accommodationLocation})
                      </p>
                      <p>Transportation: {bk.transportationPlan}</p>
                      <p>Arrival/Departure: {bk.arrivalDeparturePlan}</p>
                    </div>
                    <div className="p-3 bg-[#09090B] border border-[#27272E] space-y-1">
                      <p className="font-mono text-[10px] uppercase text-[#C9A45C]">
                        Purpose & Supporting Notes
                      </p>
                      <p>Guests: {bk.attendees} · Purpose: {bk.purpose}</p>
                      {bk.additionalRequirements && <p>Notes: {bk.additionalRequirements}</p>}
                      {bk.supportingDocNames.length > 0 && (
                        <p>Docs: {bk.supportingDocNames.join(', ')}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={bookingNoteMap[bk.id] || ''}
                      onChange={(e) =>
                        setBookingNoteMap((prev) => ({ ...prev, [bk.id]: e.target.value }))
                      }
                      placeholder="Management availability or travel approval note..."
                      className="flex-1 min-w-[220px] px-3 py-2 bg-[#09090B] border border-[#27272E] text-xs text-[#F4EFE6]"
                    />
                    <button
                      type="button"
                      onClick={() => handleBookingDecision(bk.id, 'approved')}
                      className="px-3 py-2 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBookingDecision(bk.id, 'info_requested')}
                      className="px-3 py-2 border border-[#27272E] text-xs text-[#E4DEC9] uppercase"
                    >
                      Request Logistics Info
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBookingDecision(bk.id, 'declined')}
                      className="px-3 py-2 border border-[#8A2A37] text-xs text-[#E4DEC9] uppercase hover:bg-[#5E1B24]"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
              {bookings.length === 0 && (
                <div className="bg-[#141418] border border-[#27272E] p-8 text-center text-sm text-[#9E978B]">
                  No Meet & Greet or Special Event bookings submitted yet.
                </div>
              )}
            </div>

            {/* Hourly Rate, Special Event Pricing & Campaign Controls */}
            {settingsDraft && (
              <div className="bg-[#141418] border border-[#27272E] p-6 space-y-5">
                <h3 className="text-xl font-serif text-[#F4EFE6]">
                  Hourly Rate, Special Event Rates & Seasonal Campaigns
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#9E978B] mb-1">
                      Meet & Greet Hourly Rate ($/hr)
                    </label>
                    <input
                      type="number"
                      value={settingsDraft.hourlyRate}
                      onChange={(e) =>
                        setSettingsDraft((prev) =>
                          prev ? { ...prev, hourlyRate: Number(e.target.value) } : prev
                        )
                      }
                      className="w-full px-3 py-2 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#9E978B] mb-1">
                      Active Seasonal Campaign Override
                    </label>
                    <select
                      value={settingsDraft.activeCampaignOverride || ''}
                      onChange={(e) =>
                        setSettingsDraft((prev) =>
                          prev ? { ...prev, activeCampaignOverride: e.target.value } : prev
                        )
                      }
                      className="w-full px-3 py-2 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6]"
                    >
                      <option value="">Automatic Calendar Schedule</option>
                      {SEASONAL_CAMPAIGNS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {SPECIAL_EVENT_CATEGORIES.map((cat) => (
                    <div key={cat.id} className="space-y-1">
                      <label className="block text-[11px] text-[#B8B0A0]">{cat.title} ($)</label>
                      <input
                        type="number"
                        value={settingsDraft.specialEventPrices[cat.id] ?? cat.price}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setSettingsDraft((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  specialEventPrices: {
                                    ...prev.specialEventPrices,
                                    [cat.id]: val,
                                  },
                                }
                              : prev
                          );
                        }}
                        className="w-full px-3 py-1.5 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6] tabular-nums"
                      />
                    </div>
                  ))}
                </div>

                <div className="space-y-4 pt-3 border-t border-[#27272E]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-mono uppercase text-[#C9A45C]">
                        Seasonal Campaign Content, Schedule &amp; Image Manager
                      </p>
                      <p className="text-xs text-[#9E978B]">
                        Edit greeting message, dates, banner photography, and pause status per holiday.
                      </p>
                    </div>
                    <select
                      value={editCampaignId}
                      onChange={(e) => setEditCampaignId(e.target.value)}
                      className="px-3 py-2 bg-[#09090B] border border-[#27272E] text-xs text-[#F4EFE6]"
                    >
                      {SEASONAL_CAMPAIGNS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {(() => {
                    const baseCamp =
                      SEASONAL_CAMPAIGNS.find((c) => c.id === editCampaignId) ||
                      SEASONAL_CAMPAIGNS[0];
                    const ov = settingsDraft.seasonalCampaignOverrides?.[baseCamp.id] || {};
                    const patchCampaign = (patch: Record<string, unknown>) => {
                      setSettingsDraft((prev) =>
                        prev
                          ? {
                              ...prev,
                              seasonalCampaignOverrides: {
                                ...(prev.seasonalCampaignOverrides || {}),
                                [baseCamp.id]: {
                                  ...(prev.seasonalCampaignOverrides?.[baseCamp.id] || {}),
                                  ...patch,
                                },
                              },
                            }
                          : prev
                      );
                    };
                    const paused = settingsDraft.pausedCampaignIds.includes(baseCamp.id);
                    return (
                      <div className="bg-[#09090B] border border-[#27272E] p-4 space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={ov.title ?? baseCamp.title}
                            onChange={(e) => patchCampaign({ title: e.target.value })}
                            placeholder="Campaign Title"
                            className="px-3 py-2 bg-[#141418] border border-[#27272E] text-xs text-[#F4EFE6]"
                          />
                          <input
                            type="text"
                            value={ov.greetingTitle ?? baseCamp.greetingTitle}
                            onChange={(e) => patchCampaign({ greetingTitle: e.target.value })}
                            placeholder="Seasonal Wishes Greeting"
                            className="px-3 py-2 bg-[#141418] border border-[#27272E] text-xs text-[#F4EFE6]"
                          />
                          <input
                            type="text"
                            value={ov.headline ?? baseCamp.headline}
                            onChange={(e) => patchCampaign({ headline: e.target.value })}
                            placeholder="Main Campaign Headline"
                            className="px-3 py-2 bg-[#141418] border border-[#27272E] text-xs text-[#F4EFE6]"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={ov.startDate ?? baseCamp.startDate}
                              onChange={(e) => patchCampaign({ startDate: e.target.value })}
                              placeholder="Start MM-DD"
                              className="px-3 py-2 bg-[#141418] border border-[#27272E] text-xs font-mono text-[#F4EFE6]"
                            />
                            <input
                              type="text"
                              value={ov.endDate ?? baseCamp.endDate}
                              onChange={(e) => patchCampaign({ endDate: e.target.value })}
                              placeholder="End MM-DD"
                              className="px-3 py-2 bg-[#141418] border border-[#27272E] text-xs font-mono text-[#F4EFE6]"
                            />
                          </div>
                        </div>
                        <textarea
                          rows={2}
                          value={ov.message ?? baseCamp.message}
                          onChange={(e) => patchCampaign({ message: e.target.value })}
                          placeholder="Campaign body copy..."
                          className="w-full p-2.5 bg-[#141418] border border-[#27272E] text-xs text-[#F4EFE6]"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2 flex-1">
                            <input
                              type="text"
                              value={ov.bannerImage ?? baseCamp.bannerImage}
                              onChange={(e) => patchCampaign({ bannerImage: e.target.value })}
                              placeholder="Banner image URL or upload"
                              className="flex-1 min-w-[200px] px-3 py-1.5 bg-[#141418] border border-[#27272E] text-xs text-[#F4EFE6]"
                            />
                            <label className="px-3 py-1.5 border border-[#27272E] text-xs text-[#E4DEC9] cursor-pointer hover:border-[#C9A45C]">
                              Upload Banner
                              <input
                                type="file"
                                accept="image/*"
                                onChange={async (e) => {
                                  const f = e.target.files?.[0];
                                  if (!f) return;
                                  const dataUrl = await compressImageFileToDataUrl(f, 960);
                                  patchCampaign({ bannerImage: dataUrl });
                                }}
                                className="hidden"
                              />
                            </label>
                          </div>
                          <label className="flex items-center gap-2 text-xs text-[#E4DEC9] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={paused}
                              onChange={() =>
                                setSettingsDraft((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        pausedCampaignIds: paused
                                          ? prev.pausedCampaignIds.filter((id) => id !== baseCamp.id)
                                          : [...prev.pausedCampaignIds, baseCamp.id],
                                      }
                                    : prev
                                )
                              }
                              className="accent-[#C9A45C]"
                            />
                            Pause this campaign
                          </label>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleSaveConfig({
                      hourlyRate: settingsDraft.hourlyRate,
                      activeCampaignOverride: settingsDraft.activeCampaignOverride,
                      specialEventPrices: settingsDraft.specialEventPrices,
                      pausedCampaignIds: settingsDraft.pausedCampaignIds,
                      seasonalCampaignOverrides: settingsDraft.seasonalCampaignOverrides,
                    })
                  }
                  className="px-5 py-2.5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider"
                >
                  Save Booking & Campaign Settings
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 6: CATALOGUE MANAGEMENT */}
        {activeTab === 'catalog' && (
          <div className="space-y-6">
            {/* Add New Product */}
            <form
              onSubmit={handleAddProduct}
              className="bg-[#141418] border border-[#C9A45C]/30 p-6 space-y-4"
            >
              <div className="flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#C9A45C]" />
                <h2 className="text-xl font-serif text-[#F4EFE6]">Add Catalogue Item</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  type="text"
                  required
                  value={newProduct.title}
                  onChange={(e) => setNewProduct((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Product Title"
                  className="px-3 py-2 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6]"
                />
                <select
                  value={newProduct.category}
                  onChange={(e) =>
                    setNewProduct((p) => ({
                      ...p,
                      category: e.target.value as ProductCategory,
                    }))
                  }
                  className="px-3 py-2 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6]"
                >
                  {(Object.keys(CATEGORY_LABELS) as ProductCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={newProduct.price}
                  onChange={(e) => setNewProduct((p) => ({ ...p, price: e.target.value }))}
                  placeholder="Price (USD)"
                  className="px-3 py-2 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6]"
                />
                <input
                  type="number"
                  value={newProduct.discountPercent}
                  onChange={(e) =>
                    setNewProduct((p) => ({ ...p, discountPercent: e.target.value }))
                  }
                  placeholder="Discount % (optional)"
                  className="px-3 py-2 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6]"
                />
                <input
                  type="number"
                  value={newProduct.stock}
                  onChange={(e) => setNewProduct((p) => ({ ...p, stock: e.target.value }))}
                  placeholder="Stock Qty"
                  className="px-3 py-2 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6]"
                />
                <select
                  value={newProduct.availability}
                  onChange={(e) =>
                    setNewProduct((p) => ({
                      ...p,
                      availability: e.target.value as 'In Stock' | 'Allocated' | 'Limited Edition',
                    }))
                  }
                  className="px-3 py-2 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6]"
                >
                  <option value="In Stock">In Stock</option>
                  <option value="Allocated">Allocated</option>
                  <option value="Limited Edition">Limited Edition</option>
                </select>
                <input
                  type="text"
                  value={newProduct.variantsText}
                  onChange={(e) => setNewProduct((p) => ({ ...p, variantsText: e.target.value }))}
                  placeholder="Variants (comma-separated)"
                  className="px-3 py-2 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6]"
                />
                <label className="flex items-center gap-2 px-3 py-2 bg-[#09090B] border border-[#27272E] text-xs text-[#E4DEC9] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newProduct.featured}
                    onChange={(e) =>
                      setNewProduct((p) => ({ ...p, featured: e.target.checked }))
                    }
                    className="accent-[#C9A45C]"
                  />
                  Featured on Homepage
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <input
                    type="text"
                    value={newProduct.image}
                    onChange={(e) => setNewProduct((p) => ({ ...p, image: e.target.value }))}
                    placeholder="Image path / URL or upload file below..."
                    className="w-full px-3 py-2 bg-[#09090B] border border-[#27272E] text-xs text-[#F4EFE6]"
                  />
                  <label className="inline-flex items-center gap-2 px-3 py-1.5 border border-[#27272E] text-xs text-[#E4DEC9] cursor-pointer hover:border-[#C9A45C]">
                    <Upload className="w-3.5 h-3.5 text-[#C9A45C]" />
                    Upload Product Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        try {
                          const dataUrl = await compressImageFileToDataUrl(f);
                          setNewProduct((p) => ({ ...p, image: dataUrl }));
                        } catch {
                          notify('Unable to process product image.', 'error');
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
                <textarea
                  rows={2}
                  value={newProduct.description}
                  onChange={(e) => setNewProduct((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Curated product description..."
                  className="w-full p-2.5 bg-[#09090B] border border-[#27272E] text-xs text-[#F4EFE6]"
                />
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B]"
              >
                Create Product
              </button>
            </form>

            {/* Live Catalogue List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {products.map((prod) => {
                const isEditing = editingProductId === prod.id;
                return (
                  <div
                    key={prod.id}
                    className="bg-[#141418] border border-[#27272E] p-4 space-y-3"
                  >
                    <div className="flex gap-4">
                      <img
                        src={prod.image}
                        alt={prod.title}
                        className="w-20 h-20 object-cover bg-black border border-[#27272E] shrink-0"
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <p className="text-[10px] font-mono uppercase text-[#C9A45C]">
                          {prod.categoryLabel} · {prod.availability}
                        </p>
                        <h3 className="text-base font-serif text-[#F4EFE6] truncate">{prod.title}</h3>
                        <p className="text-xs text-[#E4DEC9] tabular-nums">
                          ${prod.price.toLocaleString()}
                          {prod.discountPercent ? ` (-${prod.discountPercent}%)` : ''} · Stock:{' '}
                          {prod.stock ?? 0}
                          {prod.featured ? ' · Featured' : ''}
                        </p>
                      </div>
                    </div>

                    {isEditing ? (
                      <div className="space-y-3 pt-2 border-t border-[#27272E]">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          <input
                            type="number"
                            step="0.01"
                            value={productEditDraft.price ?? prod.price}
                            onChange={(e) =>
                              setProductEditDraft((d) => ({ ...d, price: Number(e.target.value) }))
                            }
                            placeholder="Price"
                            className="px-2.5 py-1.5 bg-[#09090B] border border-[#27272E] text-xs text-[#F4EFE6]"
                          />
                          <input
                            type="number"
                            value={productEditDraft.discountPercent ?? prod.discountPercent ?? 0}
                            onChange={(e) =>
                              setProductEditDraft((d) => ({
                                ...d,
                                discountPercent: Number(e.target.value),
                              }))
                            }
                            placeholder="Discount %"
                            className="px-2.5 py-1.5 bg-[#09090B] border border-[#27272E] text-xs text-[#F4EFE6]"
                          />
                          <input
                            type="number"
                            value={productEditDraft.stock ?? prod.stock ?? 0}
                            onChange={(e) =>
                              setProductEditDraft((d) => ({ ...d, stock: Number(e.target.value) }))
                            }
                            placeholder="Stock"
                            className="px-2.5 py-1.5 bg-[#09090B] border border-[#27272E] text-xs text-[#F4EFE6]"
                          />
                          <select
                            value={productEditDraft.availability ?? prod.availability}
                            onChange={(e) =>
                              setProductEditDraft((d) => ({
                                ...d,
                                availability: e.target.value as Product['availability'],
                              }))
                            }
                            className="px-2.5 py-1.5 bg-[#09090B] border border-[#27272E] text-xs text-[#F4EFE6]"
                          >
                            <option value="In Stock">In Stock</option>
                            <option value="Allocated">Allocated</option>
                            <option value="Limited Edition">Limited Edition</option>
                          </select>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className="flex items-center gap-2 text-xs text-[#E4DEC9]">
                            <input
                              type="checkbox"
                              checked={productEditDraft.featured ?? Boolean(prod.featured)}
                              onChange={(e) =>
                                setProductEditDraft((d) => ({ ...d, featured: e.target.checked }))
                              }
                              className="accent-[#C9A45C]"
                            />
                            Featured
                          </label>
                          <label className="text-xs text-[#C9A45C] cursor-pointer hover:underline">
                            Replace Photo
                            <input
                              type="file"
                              accept="image/*"
                              onChange={async (e) => {
                                const f = e.target.files?.[0];
                                if (!f) return;
                                const dataUrl = await compressImageFileToDataUrl(f);
                                setProductEditDraft((d) => ({ ...d, image: dataUrl }));
                              }}
                              className="hidden"
                            />
                          </label>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSaveEditedProduct(prod.id)}
                            className="px-3 py-1.5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase"
                          >
                            Save Changes
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProductId(null);
                              setProductEditDraft({});
                            }}
                            className="px-3 py-1.5 border border-[#27272E] text-xs text-[#9E978B]"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProductId(prod.id);
                            setProductEditDraft({
                              price: prod.price,
                              discountPercent: prod.discountPercent || 0,
                              stock: prod.stock ?? 0,
                              availability: prod.availability,
                              featured: Boolean(prod.featured),
                            });
                          }}
                          className="px-3 py-1.5 border border-[#27272E] text-xs text-[#E4DEC9] hover:border-[#C9A45C]"
                        >
                          Edit Price / Stock / Featured
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(prod.id, prod.title)}
                          className="p-1.5 text-[#9E978B] hover:text-[#F4EFE6]"
                          title="Delete product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 7: WEBSITE, CINEMA & GEMINI COPYWRITER */}
        {activeTab === 'website_ai' && settingsDraft && (
          <div className="space-y-6">
            <div className="bg-[#141418] border border-[#27272E] p-6 space-y-4">
              <h2 className="text-xl font-serif text-[#F4EFE6]">
                Homepage, Announcement Banner & Cinema Releases
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-[#9E978B] mb-1">
                    Hero Title
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.heroTitle}
                    onChange={(e) =>
                      setSettingsDraft((prev) =>
                        prev ? { ...prev, heroTitle: e.target.value } : prev
                      )
                    }
                    className="w-full px-3 py-2 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase text-[#9E978B] mb-1">
                    Hero Tagline
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.heroTagline}
                    onChange={(e) =>
                      setSettingsDraft((prev) =>
                        prev ? { ...prev, heroTagline: e.target.value } : prev
                      )
                    }
                    className="w-full px-3 py-2 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase text-[#9E978B] mb-1">
                  Hero Welcome Message
                </label>
                <textarea
                  rows={2}
                  value={settingsDraft.heroWelcome}
                  onChange={(e) =>
                    setSettingsDraft((prev) =>
                      prev ? { ...prev, heroWelcome: e.target.value } : prev
                    )
                  }
                  className="w-full p-2.5 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase text-[#9E978B] mb-1">
                  Announcement Banner
                </label>
                <input
                  type="text"
                  value={settingsDraft.announcementBanner}
                  onChange={(e) =>
                    setSettingsDraft((prev) =>
                      prev ? { ...prev, announcementBanner: e.target.value } : prev
                    )
                  }
                  className="w-full px-3 py-2 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-[#27272E]">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-[#9E978B] mb-1">
                    Featured Movie Focus
                  </label>
                  <select
                    value={settingsDraft.featuredMovieFocus}
                    onChange={(e) =>
                      setSettingsDraft((prev) =>
                        prev
                          ? {
                              ...prev,
                              featuredMovieFocus: e.target.value as 'ebenezer' | 'day-drinker',
                            }
                          : prev
                      )
                    }
                    className="w-full px-3 py-2 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6]"
                  >
                    <option value="ebenezer">Ebenezer: A Christmas Carol</option>
                    <option value="day-drinker">Day Drinker (March 26, 2027)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase text-[#9E978B] mb-1">
                    Day Drinker Release Date (YYYY-MM-DD)
                  </label>
                  <input
                    type="date"
                    value={settingsDraft.dayDrinkerReleaseDate}
                    onChange={(e) =>
                      setSettingsDraft((prev) =>
                        prev ? { ...prev, dayDrinkerReleaseDate: e.target.value } : prev
                      )
                    }
                    className="w-full px-3 py-2 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase text-[#9E978B] mb-1">
                    Ebenezer Promo Note
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.ebenezerPromoNote}
                    onChange={(e) =>
                      setSettingsDraft((prev) =>
                        prev ? { ...prev, ebenezerPromoNote: e.target.value } : prev
                      )
                    }
                    className="w-full px-3 py-2 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase text-[#9E978B] mb-1">
                  Day Drinker Promo Note
                </label>
                <input
                  type="text"
                  value={settingsDraft.dayDrinkerPromoNote}
                  onChange={(e) =>
                    setSettingsDraft((prev) =>
                      prev ? { ...prev, dayDrinkerPromoNote: e.target.value } : prev
                    )
                  }
                  className="w-full px-3 py-2 bg-[#09090B] border border-[#27272E] text-sm text-[#F4EFE6]"
                />
              </div>

              <button
                type="button"
                onClick={() =>
                  handleSaveConfig({
                    heroTitle: settingsDraft.heroTitle,
                    heroTagline: settingsDraft.heroTagline,
                    heroWelcome: settingsDraft.heroWelcome,
                    announcementBanner: settingsDraft.announcementBanner,
                    featuredMovieFocus: settingsDraft.featuredMovieFocus,
                    dayDrinkerReleaseDate: settingsDraft.dayDrinkerReleaseDate,
                    ebenezerPromoNote: settingsDraft.ebenezerPromoNote,
                    dayDrinkerPromoNote: settingsDraft.dayDrinkerPromoNote,
                  })
                }
                className="px-5 py-2.5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider"
              >
                Save Website & Cinema Settings
              </button>
            </div>

            {/* Gemini AI Marketing & Product Copywriter */}
            <div className="bg-[#141418] border border-[#C9A45C]/30 p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#C9A45C]" />
                <h2 className="text-xl font-serif text-[#F4EFE6]">
                  QV Gemini Marketing & Merchandise Copywriter
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <select
                  value={copyTask}
                  onChange={(e) => setCopyTask(e.target.value)}
                  className="px-3 py-2 bg-[#09090B] border border-[#27272E] text-xs text-[#F4EFE6]"
                >
                  <option value="Merchandise Description">Merchandise Description</option>
                  <option value="Seasonal Ad & Promo Copy">Seasonal Ad & Promo Copy</option>
                  <option value="Movie Campaign Announcement">Movie Campaign Announcement</option>
                  <option value="Polish Grammar & Luxury Tone">Polish Grammar & Luxury Tone</option>
                </select>
                <input
                  type="text"
                  value={copyPrompt}
                  onChange={(e) => setCopyPrompt(e.target.value)}
                  placeholder="Describe item, campaign, or draft copy to refine..."
                  className="md:col-span-2 px-3 py-2 bg-[#09090B] border border-[#27272E] text-xs text-[#F4EFE6]"
                />
              </div>
              <button
                type="button"
                onClick={handleRunCopywriter}
                disabled={copyBusy}
                className="px-4 py-2 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider disabled:opacity-50"
              >
                {copyBusy ? 'Composing...' : 'Generate Luxury Copy'}
              </button>
              {copyOutput && (
                <div className="p-4 bg-[#09090B] border border-[#27272E] text-sm text-[#E4DEC9] whitespace-pre-wrap leading-relaxed">
                  {copyOutput}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
