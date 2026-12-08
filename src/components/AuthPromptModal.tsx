import React from 'react';
import { Lock, LogIn, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

interface AuthPromptModalProps {
  open: boolean;
  actionDescription: string;
  onClose: () => void;
}

export function AuthPromptModal({
  open,
  actionDescription,
  onClose,
}: AuthPromptModalProps) {
  const { signInWithGoogle, signingIn, authError, clearAuthError } = useAuth();

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-zinc-950/55 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in required"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="w-10 h-10 rounded-xl bg-[#0066CC]/10 dark:bg-[#3B9EFF]/15 text-[#0066CC] dark:text-[#6BB5FF] flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <button
            type="button"
            onClick={() => {
              clearAuthError();
              onClose();
            }}
            aria-label="Close sign-in dialog"
            className="p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white mt-4">
          Sign in to save changes
        </h3>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
          {actionDescription || 'Authenticate with your Google account to persist updates, track modular progress, and manage library records.'}
        </p>

        {authError && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-700 dark:text-rose-300">
            {authError}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer"
          >
            Continue Browsing
          </button>
          <button
            type="button"
            disabled={signingIn}
            onClick={async () => {
              const ok = await signInWithGoogle();
              if (ok) onClose();
            }}
            className="px-4 py-2 rounded-xl bg-[#0066CC] hover:bg-[#0055B3] text-white text-sm font-medium flex items-center gap-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
