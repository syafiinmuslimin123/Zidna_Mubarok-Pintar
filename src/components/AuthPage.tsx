import { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail, User, Users } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { UserProfile } from '../types/perangkat';
import { ensureUserProfile } from '../utils/firestoreRepo';
import { validateAuthForm } from '../utils/validators';

interface AuthPageProps {
  onAuthenticated: (profile: UserProfile) => void;
  onEnterPreview: () => void;
}

function mapAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email atau kata sandi tidak sesuai. Periksa kembali lalu coba lagi.';
    case 'auth/email-already-in-use':
      return 'Email ini sudah terdaftar. Silakan pindah ke tab Login.';
    case 'auth/weak-password':
      return 'Kata sandi terlalu lemah. Gunakan minimal 6 karakter.';
    case 'auth/invalid-email':
      return 'Format alamat email tidak valid.';
    case 'auth/popup-closed-by-user':
      return 'Login Google dibatalkan sebelum selesai.';
    case 'auth/operation-not-allowed':
      return 'Login Email/Password belum diaktifkan di Firebase Console (Authentication → Sign-in method). Anda dapat langsung masuk menggunakan tombol Google di bawah atau mengaktifkan Email/Password terlebih dahulu.';
    case 'auth/network-request-failed':
      return 'Gagal terhubung ke layanan autentikasi. Periksa koneksi internet Anda.';
    default:
      return err instanceof Error ? err.message : 'Gagal memproses autentikasi.';
  }
}

export function AuthPage({ onAuthenticated, onEnterPreview }: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErr = validateAuthForm(mode, { name, email, password });
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        const profile = await ensureUserProfile({
          uid: cred.user.uid,
          email: cred.user.email || email.trim(),
          displayName: cred.user.displayName || email.trim().split('@')[0],
          emailVerified: cred.user.emailVerified,
        });
        onAuthenticated(profile);
      } else {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(cred.user, { displayName: name.trim() });
        const profile = await ensureUserProfile({
          uid: cred.user.uid,
          email: cred.user.email || email.trim(),
          displayName: name.trim(),
          emailVerified: cred.user.emailVerified,
        });
        onAuthenticated(profile);
      }
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const profile = await ensureUserProfile({
        uid: cred.user.uid,
        email: cred.user.email || '',
        displayName: cred.user.displayName || cred.user.email?.split('@')[0] || 'Guru',
        emailVerified: cred.user.emailVerified,
      });
      onAuthenticated(profile);
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#D5EAF8] via-[#EBF5FC] to-[#F4F9FD] px-4 py-12">
      {/* Subtle decorative sky waves echoing the reference backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -left-24 h-80 w-80 rounded-full bg-[#B5D8F2]/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-[#C3E1F7]/50 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-[440px]">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-[#1E3A5F]">Guru Pintar</h1>
          <p className="mt-1.5 text-sm text-[#4A6885]">
            Perangkat Pembelajaran, Materi PPT &amp; Bank Soal
          </p>
        </div>

        <div className="relative pt-11">
          {/* Overlapping circular icon badge inspired by the user's attached reference */}
          <div className="absolute top-0 left-1/2 z-20 flex h-[86px] w-[86px] -translate-x-1/2 items-center justify-center rounded-full border-[5px] border-white bg-gradient-to-b from-[#DDEEFB] to-[#C8E1F6] shadow-[0_8px_24px_rgba(62,118,171,0.16)]">
            <Users className="h-9 w-9 text-[#5C8EBD]" strokeWidth={1.75} aria-hidden="true" />
          </div>

          <div className="rounded-[28px] border border-white/80 bg-white/95 px-7 pt-14 pb-8 shadow-[0_18px_48px_rgba(44,94,142,0.14)] backdrop-blur-sm sm:px-9">
            {/* Pill segmented toggle: Login | Register */}
            <div
              role="tablist"
              aria-label="Pilih mode autentikasi"
              className="mx-auto mb-7 grid grid-cols-2 rounded-full bg-[#F1F5F9] p-1 shadow-[inset_0_1px_3px_rgba(15,23,42,0.06)]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => switchMode('login')}
                className={`cursor-pointer whitespace-nowrap rounded-full py-2.5 text-sm font-semibold transition-all ${
                  mode === 'login'
                    ? 'bg-gradient-to-r from-[#92BDE7] to-[#6DA3DC] text-[#0F2B47] shadow-[0_3px_10px_rgba(109,163,220,0.4)]'
                    : 'text-[#52657A] hover:text-[#1E3A5F]'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => switchMode('register')}
                className={`cursor-pointer whitespace-nowrap rounded-full py-2.5 text-sm font-semibold transition-all ${
                  mode === 'register'
                    ? 'bg-gradient-to-r from-[#92BDE7] to-[#6DA3DC] text-[#0F2B47] shadow-[0_3px_10px_rgba(109,163,220,0.4)]'
                    : 'text-[#52657A] hover:text-[#1E3A5F]'
                }`}
              >
                Register
              </button>
            </div>

            <div className="mb-4 rounded-2xl border border-[#DCE6F0] bg-[#F2F6FA] px-4 py-3 text-xs leading-relaxed text-[#244363]">
              <p className="font-semibold text-[#14283D]">
                {mode === 'login' ? 'Masuk Admin & Guru' : 'Pendaftaran Akun Baru'}
              </p>
              <p className="mt-0.5 text-[#4A6885]">
                {mode === 'login'
                  ? 'Admin masuk menggunakan Gmail (Google), lalu dapat mengatur atau mengganti kata sandi di Panel Admin.'
                  : 'Pendaftaran dari pihak lain akan diverifikasi terlebih dahulu oleh Admin sebelum akun aktif.'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading || googleLoading}
              className="flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#B8D2EC] bg-white text-sm font-semibold text-[#14283D] shadow-[0_3px_12px_rgba(62,118,171,0.12)] transition-colors hover:bg-[#F4F9FD] disabled:cursor-not-allowed disabled:opacity-65"
            >
              {googleLoading ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#4A80B8]" />
              ) : (
                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              )}
              <span>Lanjutkan dengan Gmail (Google)</span>
            </button>

            <div className="my-5 flex items-center gap-3 text-xs text-[#70869B]">
              <div className="h-px flex-1 bg-[#E2EBF3]" />
              <span>atau dengan email &amp; password</span>
              <div className="h-px flex-1 bg-[#E2EBF3]" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {mode === 'register' && (
                <div className="relative">
                  <label htmlFor="auth-name" className="sr-only">
                    Nama Lengkap
                  </label>
                  <User
                    className="pointer-events-none absolute top-1/2 left-4 h-[18px] w-[18px] -translate-y-1/2 text-[#244363]"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama Lengkap"
                    className="h-12 w-full rounded-full border border-[#DCE6F0] bg-[#F2F6FA] pr-4 pl-12 text-sm text-[#14283D] placeholder:text-[#6B8299] transition-colors focus:border-[#6DA3DC] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#92BDE7]/35"
                  />
                </div>
              )}

              <div className="relative">
                <label htmlFor="auth-email" className="sr-only">
                  Email
                </label>
                <Mail
                  className="pointer-events-none absolute top-1/2 left-4 h-[18px] w-[18px] -translate-y-1/2 text-[#244363]"
                  aria-hidden="true"
                />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  className="h-12 w-full rounded-full border border-[#DCE6F0] bg-[#F2F6FA] pr-4 pl-12 text-sm text-[#14283D] placeholder:text-[#6B8299] transition-colors focus:border-[#6DA3DC] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#92BDE7]/35"
                />
              </div>

              <div className="relative">
                <label htmlFor="auth-password" className="sr-only">
                  Password
                </label>
                <Lock
                  className="pointer-events-none absolute top-1/2 left-4 h-[18px] w-[18px] -translate-y-1/2 text-[#244363]"
                  aria-hidden="true"
                />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="h-12 w-full rounded-full border border-[#DCE6F0] bg-[#F2F6FA] pr-11 pl-12 text-sm text-[#14283D] placeholder:text-[#6B8299] transition-colors focus:border-[#6DA3DC] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#92BDE7]/35"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  className="absolute top-1/2 right-3.5 -translate-y-1/2 cursor-pointer rounded-full p-1 text-[#5A7590] hover:text-[#1E3A5F]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-2xl border border-[#F5C6C3] bg-[#FEF3F2] px-4 py-2.5 text-xs leading-relaxed text-[#9F1D14]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || googleLoading}
                className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#8DB9E6] to-[#659DD8] text-sm font-semibold text-[#0D2742] shadow-[0_6px_18px_rgba(101,157,216,0.38)] transition-all hover:from-[#7DAEE2] hover:to-[#5690CE] disabled:cursor-not-allowed disabled:opacity-65"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Memproses...
                  </>
                ) : mode === 'login' ? (
                  'Login'
                ) : (
                  'Daftar (Perlu Verifikasi Admin)'
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-[#4A647D]">
              {mode === 'login' ? (
                <>
                  Belum punya akun?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('register')}
                    className="cursor-pointer font-semibold text-[#3C7DB8] hover:underline"
                  >
                    Register
                  </button>
                </>
              ) : (
                <>
                  Sudah punya akun?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="cursor-pointer font-semibold text-[#3C7DB8] hover:underline"
                  >
                    Login
                  </button>
                </>
              )}
            </p>
          </div>
        </div>

        <div className="mt-5 text-center">
          <button
            type="button"
            onClick={onEnterPreview}
            className="cursor-pointer text-xs font-medium text-[#3C6A94] underline-offset-4 hover:text-[#1E3A5F] hover:underline"
          >
            Jelajahi aplikasi tanpa login (mode pratinjau lokal)
          </button>
        </div>
      </div>
    </div>
  );
}
