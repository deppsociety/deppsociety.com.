import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  CheckCheck,
  Download,
  FileText,
  Headphones,
  LogOut,
  MessageSquare,
  Paperclip,
  RefreshCw,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUPPORT_DESK_CATEGORIES, SUPPORT_STARTER_SUGGESTIONS } from '../data/campaigns';
import { ChatAttachment, SupportConversation } from '../types';

export const SUPPORT_SESSION_KEY = 'depp_society_support_session_v1';

export interface StoredSupportSession {
  conversationId: string;
  customerToken: string;
  referenceCode?: string;
}

interface PendingUpload {
  fileName: string;
  mimeType: string;
  size: number;
  dataBase64: string;
  previewUrl?: string;
}

const ALLOWED_FILE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'text/plain',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function CustomerSupportChatView({ isContactRoute = false }: { isContactRoute?: boolean }) {
  const { notify } = useApp();
  const [searchParams] = useSearchParams();
  const paramCat = searchParams.get('category') || '';
  const paramSubject = searchParams.get('subject') || '';
  const forceNewEnquiry = searchParams.get('new') === '1';

  const [session, setSession] = useState<StoredSupportSession | null>(() => {
    if (forceNewEnquiry) return null;
    try {
      const raw = sessionStorage.getItem(SUPPORT_SESSION_KEY);
      if (raw) return JSON.parse(raw) as StoredSupportSession;
    } catch {
      // Ignore invalid JSON
    }
    return null;
  });

  const [conversation, setConversation] = useState<SupportConversation | null>(null);
  const [loadingConv, setLoadingConv] = useState(false);

  // Start New Private Conversation state (NO Google login required)
  const [mode, setMode] = useState<'new' | 'resume'>('new');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState(() =>
    SUPPORT_DESK_CATEGORIES.includes(paramCat) ? paramCat : SUPPORT_DESK_CATEGORIES[9]
  );
  const [subject, setSubject] = useState(paramSubject);
  const [initialMessage, setInitialMessage] = useState(() =>
    paramSubject ? `I would like to enquire regarding: ${paramSubject}` : ''
  );
  const [starting, setStarting] = useState(false);
  const [formError, setFormError] = useState('');

  // Resume state
  const [resumeRef, setResumeRef] = useState('');
  const [resumeEmail, setResumeEmail] = useState('');
  const [resuming, setResuming] = useState(false);

  // Active Chat state
  const [draftText, setDraftText] = useState('');
  const [pendingFiles, setPendingFiles] = useState<PendingUpload[]>([]);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [sendingMsg, setSendingMsg] = useState(false);
  const [chatError, setChatError] = useState('');

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const persistSession = (next: StoredSupportSession | null) => {
    setSession(next);
    if (next) {
      sessionStorage.setItem(SUPPORT_SESSION_KEY, JSON.stringify(next));
    } else {
      sessionStorage.removeItem(SUPPORT_SESSION_KEY);
    }
  };

  const fetchConversation = async (activeSession: StoredSupportSession, quiet = false) => {
    if (!quiet) setLoadingConv(true);
    try {
      const resp = await fetch(`/api/support/conversations/${activeSession.conversationId}`, {
        headers: { 'x-support-token': activeSession.customerToken },
      });
      if (!resp.ok) {
        if (resp.status === 403 || resp.status === 404) {
          persistSession(null);
          setConversation(null);
        }
        return;
      }
      const data = (await resp.json()) as { conversation: SupportConversation };
      setConversation(data.conversation);
    } catch {
      if (!quiet) setChatError('Unable to refresh conversation right now.');
    } finally {
      if (!quiet) setLoadingConv(false);
    }
  };

  useEffect(() => {
    if (forceNewEnquiry) {
      setSession(null);
      setConversation(null);
      setMode('new');
    }
    if (paramCat && SUPPORT_DESK_CATEGORIES.includes(paramCat)) {
      setCategory(paramCat);
    }
    if (paramSubject) {
      setSubject(paramSubject);
      setInitialMessage(`I would like to enquire regarding: ${paramSubject}`);
    }
  }, [forceNewEnquiry, paramCat, paramSubject]);

  useEffect(() => {
    if (!session) return;
    fetchConversation(session);
    const id = window.setInterval(() => fetchConversation(session, true), 3500);
    return () => window.clearInterval(id);
  }, [session?.conversationId, session?.customerToken]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [conversation?.messages.length]);

  const handleStartConversation = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!fullName.trim() || !phone.trim() || !email.trim()) {
      setFormError('Full Name, Phone Number, and Email Address are required.');
      return;
    }
    setStarting(true);
    try {
      const resp = await fetch('/api/support/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          category,
          subject: subject.trim() || `${category} Inquiry`,
          initialMessage: initialMessage.trim() || 'Hello, I need assistance.',
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setFormError(data.error || 'Could not start private support conversation.');
        return;
      }
      const nextSession: StoredSupportSession = {
        conversationId: data.conversation.id,
        customerToken: data.customerToken,
        referenceCode: data.conversation.referenceCode,
      };
      persistSession(nextSession);
      setConversation(data.conversation);
      notify(`Private support room ${data.conversation.referenceCode} opened.`);
    } catch {
      setFormError('Network error starting private support conversation.');
    } finally {
      setStarting(false);
    }
  };

  const handleResumeConversation = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setResuming(true);
    try {
      const resp = await fetch('/api/support/conversations/resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          referenceCode: resumeRef.trim(),
          email: resumeEmail.trim(),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setFormError(data.error || 'No matching private conversation found.');
        return;
      }
      const nextSession: StoredSupportSession = {
        conversationId: data.conversation.id,
        customerToken: data.customerToken,
        referenceCode: data.conversation.referenceCode,
      };
      persistSession(nextSession);
      setConversation(data.conversation);
      notify(`Resumed private conversation ${data.conversation.referenceCode}.`);
    } catch {
      setFormError('Network error resuming conversation.');
    } finally {
      setResuming(false);
    }
  };

  const handleSelectFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setChatError('');
    const files = Array.from(e.target.files || []).slice(0, 5 - pendingFiles.length);
    if (files.length === 0) return;

    const loaded: PendingUpload[] = [];
    for (const file of files) {
      if (!ALLOWED_FILE_TYPES.includes(file.type)) {
        setChatError(
          `Unsupported file "${file.name}". Upload JPG, PNG, WEBP, PDF, TXT, DOC, or DOCX.`
        );
        continue;
      }
      if (file.size > 4 * 1024 * 1024) {
        setChatError(`"${file.name}" exceeds the 4 MB upload limit.`);
        continue;
      }
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.readAsDataURL(file);
      });
      loaded.push({
        fileName: file.name,
        mimeType: file.type,
        size: file.size,
        dataBase64: base64,
        previewUrl: file.type.startsWith('image/') ? base64 : undefined,
      });
    }
    setPendingFiles((prev) => [...prev, ...loaded].slice(0, 5));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSendMessage = async (overrideText?: string) => {
    if (!session) return;
    const textToSend = (overrideText ?? draftText).trim();
    if (!textToSend && pendingFiles.length === 0) return;

    setSendingMsg(true);
    setChatError('');
    if (pendingFiles.length > 0) setUploadProgress(35);

    try {
      const resp = await fetch(`/api/support/conversations/${session.conversationId}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-support-token': session.customerToken,
        },
        body: JSON.stringify({
          text: textToSend,
          attachments: pendingFiles.map((f) => ({
            fileName: f.fileName,
            mimeType: f.mimeType,
            dataBase64: f.dataBase64,
          })),
        }),
      });
      if (pendingFiles.length > 0) setUploadProgress(85);
      const data = await resp.json();
      if (!resp.ok) {
        setChatError(data.error || 'Failed to send message.');
        return;
      }
      setConversation(data.conversation);
      if (!overrideText) setDraftText('');
      setPendingFiles([]);
      setUploadProgress(null);
    } catch {
      setChatError('Connection error while sending message.');
    } finally {
      setSendingMsg(false);
      setUploadProgress(null);
    }
  };

  const buildAttachmentUrl = (att: ChatAttachment, download = false) => {
    const token = encodeURIComponent(session?.customerToken || '');
    return `/api/support/attachments/${encodeURIComponent(att.storedName)}?token=${token}${
      download ? '&download=1' : ''
    }`;
  };

  return (
    <div className="bg-[#09090B] text-[#F4EFE6] py-12 lg:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#C9A45C]/20 pb-7">
          <div className="space-y-2">
            <p className="text-xs tracking-[0.22em] uppercase text-[#C9A45C] inline-flex items-center gap-2">
              <Headphones className="w-3.5 h-3.5" />
              <span>Private Patron Concierge · No Google Account Needed</span>
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F4EFE6]">
              {isContactRoute ? 'Contact Depp Society' : 'CUSTOMER SUPPORT'}
            </h1>
            <p className="text-sm text-[#B8B0A0] max-w-2xl leading-relaxed">
              {isContactRoute
                ? 'Reach our private support desk directly for hospitality arrangements, merchandise orders, Three Hearts Rum shipping, art provenance, or Fan Club questions.'
                : 'Start a confidential, real-time private conversation directly with our administration desk. Share photographs or documents securely—no Google login required.'}
            </p>
          </div>
          {isContactRoute && (
            <Link
              to="/support"
              className="px-5 py-2.5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B] whitespace-nowrap self-start"
            >
              CUSTOMER SUPPORT
            </Link>
          )}
        </div>

        {/* Active Private Conversation Room */}
        {session && conversation ? (
          <section className="bg-[#141418] border border-[#C9A45C]/35 flex flex-col">
            {/* Chat Header */}
            <div className="p-5 sm:p-6 border-b border-[#C9A45C]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#09090B]/60">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="text-[#C9A45C]">{conversation.referenceCode}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#E5DEC9] uppercase">{conversation.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="px-2 py-0.5 bg-[#141418] border border-[#C9A45C]/30 text-[#F4EFE6]">
                    {conversation.status.replace('_', ' ')}
                  </span>
                </div>
                <h2 className="font-serif text-2xl text-[#F4EFE6]">
                  {conversation.customerName} — {conversation.subject}
                </h2>
                <p className="text-xs text-[#B8B0A0]">
                  Save your reference <strong className="text-[#C9A45C]">{conversation.referenceCode}</strong>{' '}
                  and email <strong className="text-[#E5DEC9]">{conversation.customerEmail}</strong> to return anytime.
                </p>
              </div>
              <div className="flex items-center gap-2 self-start sm:self-center">
                <button
                  type="button"
                  onClick={() => fetchConversation(session)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#C9A45C]/30 text-xs text-[#E5DEC9] hover:border-[#C9A45C]"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingConv ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    persistSession(null);
                    setConversation(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#8A2A37] text-xs text-[#F4EFE6] hover:bg-[#5E1B24]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Switch Chat</span>
                </button>
              </div>
            </div>

            {/* Private Isolation Notice */}
            <div className="px-6 py-2.5 bg-[#09090B] border-b border-[#C9A45C]/15 flex items-center gap-2 text-[11px] text-[#B8B0A0]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C9A45C] shrink-0" />
              <span>
                End-to-session isolated private thread. Only you and authorized QV administration can view messages and attachments in {conversation.referenceCode}.
              </span>
            </div>

            {/* Messages Feed */}
            <div className="p-5 sm:p-6 space-y-4 max-h-[520px] overflow-y-auto bg-[#09090B]/40">
              {conversation.messages.map((msg) => {
                const isCustomer = msg.senderRole === 'customer';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isCustomer ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[88%] sm:max-w-[78%] p-4 space-y-2.5 border ${
                        isCustomer
                          ? 'bg-[#1D1B17] border-[#C9A45C]/45 text-[#F4EFE6]'
                          : msg.senderRole === 'admin'
                            ? 'bg-[#5E1B24]/35 border-[#8A2A37] text-[#F4EFE6]'
                            : 'bg-[#141418] border-[#C9A45C]/25 text-[#E5DEC9]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4 text-[11px]">
                        <span className="font-semibold text-[#C9A45C]">{msg.senderName}</span>
                        <span className="font-mono text-[#B8B0A0]">{formatTime(msg.createdAt)}</span>
                      </div>

                      {msg.text && (
                        <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                      )}

                      {msg.attachments.length > 0 && (
                        <div className="space-y-2 pt-1">
                          {msg.attachments.map((att) => (
                            <div
                              key={att.id}
                              className="bg-[#09090B] border border-[#C9A45C]/25 p-2.5 space-y-2"
                            >
                              {att.isImage ? (
                                <a
                                  href={buildAttachmentUrl(att)}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="block"
                                >
                                  <img
                                    src={buildAttachmentUrl(att)}
                                    alt={att.fileName}
                                    className="max-h-56 w-auto object-contain border border-[#C9A45C]/20"
                                  />
                                </a>
                              ) : (
                                <div className="flex items-center gap-2 text-xs text-[#E5DEC9]">
                                  <FileText className="w-4 h-4 text-[#C9A45C] shrink-0" />
                                  <span className="truncate">{att.fileName}</span>
                                </div>
                              )}
                              <div className="flex items-center justify-between gap-3 text-[11px] text-[#B8B0A0]">
                                <span>
                                  {att.fileName} ({formatBytes(att.size)})
                                </span>
                                <a
                                  href={buildAttachmentUrl(att, true)}
                                  download={att.fileName}
                                  className="inline-flex items-center gap-1 text-[#C9A45C] hover:underline"
                                >
                                  <Download className="w-3 h-3" />
                                  <span>Download</span>
                                </a>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-end gap-1.5 text-[10px] font-mono text-[#B8B0A0]">
                        {isCustomer ? (
                          msg.readByAdmin ? (
                            <>
                              <CheckCheck className="w-3 h-3 text-[#C9A45C]" />
                              <span>Read by Support</span>
                            </>
                          ) : (
                            <>
                              <Check className="w-3 h-3" />
                              <span>Delivered</span>
                            </>
                          )
                        ) : (
                          <span>{msg.readByCustomer ? 'Read' : 'New Reply'}</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            {/* Quick Clickable Conversation Starters */}
            <div className="px-5 py-3 border-t border-[#C9A45C]/15 bg-[#09090B]/70 space-y-2">
              <p className="text-[11px] uppercase tracking-wider text-[#B8B0A0]">
                Quick Topics (Click to Send or Insert)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SUPPORT_STARTER_SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={sendingMsg}
                    onClick={() => handleSendMessage(s)}
                    className="px-2.5 py-1 bg-[#141418] border border-[#C9A45C]/25 text-[11px] text-[#E5DEC9] hover:border-[#C9A45C] hover:text-[#C9A45C] transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Composer */}
            <div className="p-5 sm:p-6 border-t border-[#C9A45C]/25 space-y-3 bg-[#141418]">
              {chatError && (
                <div className="flex items-center gap-2 bg-[#5E1B24] border border-[#8A2A37] px-3.5 py-2 text-xs text-[#F4EFE6]">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{chatError}</span>
                </div>
              )}

              {uploadProgress !== null && (
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono text-[#C9A45C]">
                    <span>Uploading encrypted attachment...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#09090B]">
                    <div
                      className="h-full bg-[#C9A45C] transition-all"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {pendingFiles.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {pendingFiles.map((f, idx) => (
                    <div
                      key={`${f.fileName}-${idx}`}
                      className="flex items-center gap-2 bg-[#09090B] border border-[#C9A45C]/30 p-2 text-xs"
                    >
                      {f.previewUrl ? (
                        <img src={f.previewUrl} alt={f.fileName} className="w-9 h-9 object-cover" />
                      ) : (
                        <FileText className="w-4 h-4 text-[#C9A45C]" />
                      )}
                      <span className="max-w-[140px] truncate">{f.fileName}</span>
                      <button
                        type="button"
                        aria-label={`Remove ${f.fileName}`}
                        onClick={() =>
                          setPendingFiles((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-[#B8B0A0] hover:text-[#F4EFE6]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
                <textarea
                  rows={2}
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      void handleSendMessage();
                    }
                  }}
                  placeholder="Write your message to Depp Society Customer Support..."
                  className="flex-1 bg-[#09090B] border border-[#C9A45C]/30 px-4 py-2.5 text-sm text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                />
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-[#09090B] border border-[#C9A45C]/35 text-xs text-[#E5DEC9] hover:border-[#C9A45C] cursor-pointer whitespace-nowrap">
                    <Paperclip className="w-3.5 h-3.5 text-[#C9A45C]" />
                    <span>Photo / Doc</span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept=".jpg,.jpeg,.png,.webp,.pdf,.txt,.doc,.docx"
                      onChange={handleSelectFiles}
                      className="sr-only"
                    />
                  </label>
                  <button
                    type="button"
                    disabled={sendingMsg}
                    onClick={() => handleSendMessage()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B] disabled:opacity-50 whitespace-nowrap"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{sendingMsg ? 'Sending...' : 'Send'}</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        ) : (
          /* Start New OR Resume Private Chat */
          <section className="space-y-6">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setMode('new');
                  setFormError('');
                }}
                className={`px-5 py-2.5 text-xs font-semibold uppercase tracking-wider ${
                  mode === 'new'
                    ? 'bg-[#C9A45C] text-[#09090B]'
                    : 'bg-[#141418] text-[#B8B0A0] border border-[#C9A45C]/25'
                }`}
              >
                Start Private Conversation
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('resume');
                  setFormError('');
                }}
                className={`px-5 py-2.5 text-xs font-semibold uppercase tracking-wider ${
                  mode === 'resume'
                    ? 'bg-[#C9A45C] text-[#09090B]'
                    : 'bg-[#141418] text-[#B8B0A0] border border-[#C9A45C]/25'
                }`}
              >
                Return to Existing Conversation
              </button>
            </div>

            {mode === 'new' ? (
              <form
                onSubmit={handleStartConversation}
                className="bg-[#141418] border border-[#C9A45C]/30 p-6 sm:p-8 space-y-6"
              >
                <div className="space-y-1 border-b border-[#C9A45C]/15 pb-4">
                  <div className="flex items-center gap-2 text-[#C9A45C]">
                    <MessageSquare className="w-4 h-4" />
                    <span className="text-xs uppercase tracking-widest">Instant Private Access</span>
                  </div>
                  <h2 className="font-serif text-2xl text-[#F4EFE6]">
                    Enter Your Contact Details to Open Private Support Chat
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-xs text-[#B8B0A0] mb-1.5">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your Full Name"
                      className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#B8B0A0] mb-1.5">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#B8B0A0] mb-1.5">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6] focus:border-[#C9A45C] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs text-[#B8B0A0] mb-1.5">Department / Topic</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                    >
                      {SUPPORT_DESK_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#B8B0A0] mb-1.5">Subject (Optional)</label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Order, Rum, Membership, or Booking enquiry"
                      className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs text-[#B8B0A0]">
                    Conversation Starter Suggestions (Click to Select)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {SUPPORT_STARTER_SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setInitialMessage(s)}
                        className={`px-2.5 py-1 text-xs border transition-colors ${
                          initialMessage === s
                            ? 'bg-[#5E1B24] border-[#C9A45C] text-[#F4EFE6]'
                            : 'bg-[#09090B] border-[#C9A45C]/20 text-[#B8B0A0] hover:text-[#F4EFE6]'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#B8B0A0] mb-1.5">Your Message</label>
                  <textarea
                    rows={3}
                    value={initialMessage}
                    onChange={(e) => setInitialMessage(e.target.value)}
                    placeholder="Type your question or select a conversation starter above..."
                    className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                  />
                </div>

                {formError && (
                  <p className="text-sm text-[#DFBE7B]">{formError}</p>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={starting}
                    className="px-7 py-3 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B] disabled:opacity-50"
                  >
                    {starting ? 'Opening Private Room...' : 'Start Private Chat'}
                  </button>
                </div>
              </form>
            ) : (
              <form
                onSubmit={handleResumeConversation}
                className="bg-[#141418] border border-[#C9A45C]/30 p-6 sm:p-8 space-y-5"
              >
                <h2 className="font-serif text-2xl text-[#F4EFE6]">
                  Resume Your Private Support Thread
                </h2>
                <p className="text-xs text-[#B8B0A0]">
                  Enter the Conversation Reference Code (e.g. DS-CHAT-XXXXXX) and the Email Address
                  used when your order, application, booking, or support thread was opened.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs text-[#B8B0A0] mb-1.5">
                      Conversation Reference Code *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="DS-CHAT-..."
                      value={resumeRef}
                      onChange={(e) => setResumeRef(e.target.value)}
                      className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 font-mono text-sm text-[#F4EFE6]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#B8B0A0] mb-1.5">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={resumeEmail}
                      onChange={(e) => setResumeEmail(e.target.value)}
                      className="w-full bg-[#09090B] border border-[#C9A45C]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6]"
                    />
                  </div>
                </div>
                {formError && <p className="text-sm text-[#DFBE7B]">{formError}</p>}
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={resuming}
                    className="px-7 py-3 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B] disabled:opacity-50"
                  >
                    {resuming ? 'Verifying...' : 'Open Private Conversation'}
                  </button>
                </div>
              </form>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

export function CustomerSupportPage() {
  return <CustomerSupportChatView isContactRoute={false} />;
}

export function ContactPage() {
  return <CustomerSupportChatView isContactRoute />;
}
