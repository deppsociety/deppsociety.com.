import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function AuthGateBanner({
  actionDescription,
}: {
  actionDescription: string;
}) {
  const { user, signInWithGoogle, signOutUser } = useApp();

  if (user && user.emailVerified) {
    return (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#141418] border border-[#C9A45C]/30 px-5 py-3.5 text-sm">
        <div className="flex items-center gap-2.5 text-[#F4EFE6]">
          <ShieldCheck className="w-4 h-4 text-[#C9A45C] shrink-0" />
          <span>
            Verified Patron Account: <strong className="font-medium">{user.email}</strong>
          </span>
        </div>
        <button
          type="button"
          onClick={signOutUser}
          className="text-xs text-[#B8B0A0] hover:text-[#C9A45C] underline underline-offset-4 self-start sm:self-auto"
        >
          Switch Account
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#141418] border border-[#C9A45C]/40 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1">
        <p className="text-sm font-medium text-[#F4EFE6]">
          Sign in with Google to {actionDescription}
        </p>
        <p className="text-xs text-[#B8B0A0]">
          Your records, private photographs, bookings, and order statuses remain strictly private to
          your verified account.
        </p>
      </div>
      <button
        type="button"
        onClick={() => signInWithGoogle()}
        className="px-5 py-2.5 bg-[#C9A45C] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#DFBE7B] transition-colors whitespace-nowrap shrink-0"
      >
        Sign In with Google
      </button>
    </div>
  );
}
