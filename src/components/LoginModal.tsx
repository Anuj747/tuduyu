import { useState } from 'react';
import { X, User } from 'lucide-react';
import { isSupabaseConfigured } from '@/lib/supabase';
import type { LoginResult } from '@/hooks/useAuth';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (emailOrUsername: string, password?: string, username?: string) => Promise<LoginResult> | LoginResult;
}

export default function LoginModal({ isOpen, onClose, onLogin }: LoginModalProps) {
  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!emailOrUsername.trim()) return;
    if (isSupabaseConfigured && password.length < 6) {
      setError('Use a password with at least 6 characters.');
      return;
    }

    setSubmitting(true);
    const result = await onLogin(emailOrUsername.trim(), password, username.trim());
    setSubmitting(false);
    if (!result.ok) {
      const message = {
        'check-email': 'Account created. Check your email, confirm it, then sign in again.',
        'invalid-password': 'Use a password with at least 6 characters.',
        failed: isSupabaseConfigured ? 'Could not sign in or create account.' : 'Enter your name.',
      }[result.reason];
      setError(message);
      return;
    }

    setEmailOrUsername('');
    setPassword('');
    setUsername('');
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-surface border border-subtle rounded-2xl shadow-card-hover animate-scale-in overflow-hidden">
        <div className="p-8 text-center">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-elevated border border-subtle flex items-center justify-center text-mutedtext hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-14 h-14 rounded-2xl bg-gradient-primary flex items-center justify-center mx-auto mb-4">
            <User className="w-6 h-6 text-void" />
          </div>

          <h2 className="font-display font-bold text-xl text-white mb-1">Welcome to tuduyu</h2>
          <p className="text-sm text-mutedtext mb-6">to do for you and yourself</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type={isSupabaseConfigured ? 'email' : 'text'}
              value={emailOrUsername}
              onChange={e => setEmailOrUsername(e.target.value)}
              placeholder={isSupabaseConfigured ? 'Email address' : 'Enter your name'}
              className="w-full bg-elevated border border-subtle rounded-xl px-4 py-3 text-sm text-white placeholder-mutedtext focus:outline-none focus:border-purple/50 transition-all text-center"
              autoFocus
            />
            {isSupabaseConfigured && (
              <>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full bg-elevated border border-subtle rounded-xl px-4 py-3 text-sm text-white placeholder-mutedtext focus:outline-none focus:border-purple/50 transition-all text-center"
                />
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="Display name for new accounts"
                  className="w-full bg-elevated border border-subtle rounded-xl px-4 py-3 text-sm text-white placeholder-mutedtext focus:outline-none focus:border-purple/50 transition-all text-center"
                />
              </>
            )}
            {error && <p className="text-xs text-redaccent">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl text-sm font-semibold text-void bg-gradient-primary hover:shadow-glow transition-all"
            >
              {submitting ? 'Working...' : 'Get Started'}
            </button>
          </form>

          <p className="text-[11px] text-mutedtext mt-4">
            {isSupabaseConfigured ? 'New emails are created automatically.' : 'No password needed. Your data stays on your device.'}
          </p>
        </div>
      </div>
    </div>
  );
}
