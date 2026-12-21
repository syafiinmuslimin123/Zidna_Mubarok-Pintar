import { useEffect, useMemo, useState } from 'react';
import {
  EmailAuthProvider,
  linkWithCredential,
  reauthenticateWithPopup,
  sendPasswordResetEmail,
  updatePassword,
} from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Loader2,
  Mail,
  RotateCcw,
  Search,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { UserProfile, UserStatus } from '../types/perangkat';
import { listAllUsersForAdmin, updateUserStatusForAdmin } from '../utils/firestoreRepo';
import { normalizeUserStatus, validatePasswordChange } from '../utils/validators';

interface AdminPanelViewProps {
  currentUser: UserProfile;
  counts: {
    perangkat: number;
    materi: number;
    bankSoal: number;
  };
  onToast?: (msg: string) => void;
}

type StatusFilter = 'all' | UserStatus;

function formatDate(iso?: string): string {
  if (!iso) return '-';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '-';
  }
}

function mapPasswordError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';
  switch (code) {
    case 'auth/operation-not-allowed':
      return 'Provider Email/Password belum diaktifkan di Firebase Console (Authentication → Sign-in method). Aktifkan terlebih dahulu agar admin dapat menyetel kata sandi.';
    case 'auth/weak-password':
      return 'Kata sandi terlalu lemah. Gunakan minimal 6 karakter yang kuat.';
    case 'auth/requires-recent-login':
      return 'Demi keamanan, silakan konfirmasi ulang login Google Anda lalu coba simpan kata sandi kembali.';
    case 'auth/provider-already-linked':
      return 'Kata sandi email sudah tertaut pada akun ini. Gunakan form untuk memperbarui kata sandi.';
    case 'auth/popup-closed-by-user':
      return 'Konfirmasi ulang login Google dibatalkan.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan. Tunggu beberapa saat lalu coba kembali.';
    default:
      return err instanceof Error ? err.message : 'Gagal memperbarui kata sandi.';
  }
}

export function AdminPanelView({ currentUser, counts, onToast }: AdminPanelViewProps) {
  const [activeTab, setActiveTab] = useState<'users' | 'security'>('users');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [busyUid, setBusyUid] = useState<string | null>(null);

  // Admin password change state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');

  const fbUser = auth.currentUser;
  const linkedProviders = fbUser?.providerData.map((p) => p.providerId) || [];
  const hasPasswordProvider = linkedProviders.includes('password');
  const hasGoogleProvider = linkedProviders.includes('google.com');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const list = await listAllUsersForAdmin();
        if (active) setUsers(list);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? 'Tidak dapat memuat daftar pengguna. Pastikan akun admin sudah terverifikasi dan terhubung ke internet.'
              : 'Gagal memuat data pengguna.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [currentUser.uid]);

  const statusCounts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rejected = 0;
    for (const u of users) {
      const s = normalizeUserStatus(u.status, u.role);
      if (s === 'pending') pending += 1;
      else if (s === 'rejected') rejected += 1;
      else approved += 1;
    }
    return { total: users.length, pending, approved, rejected };
  }, [users]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const s = normalizeUserStatus(u.status, u.role);
      if (statusFilter !== 'all' && s !== statusFilter) return false;
      if (!q) return true;
      return (
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.schoolName || '').toLowerCase().includes(q)
      );
    });
  }, [users, search, statusFilter]);

  const handleSetStatus = async (target: UserProfile, nextStatus: UserStatus) => {
    setBusyUid(target.uid);
    try {
      await updateUserStatusForAdmin(target.uid, nextStatus);
      setUsers((prev) =>
        prev.map((u) => (u.uid === target.uid ? { ...u, status: nextStatus } : u))
      );
      const label =
        nextStatus === 'approved'
          ? 'disetujui'
          : nextStatus === 'rejected'
          ? 'ditolak'
          : 'dikembalikan ke menunggu';
      onToast?.(`Akun ${target.displayName} ${label}.`);
    } catch {
      onToast?.('Gagal memperbarui status akun. Periksa koneksi atau izin admin.');
    } finally {
      setBusyUid(null);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError('');
    setPwSuccess('');

    const validationErr = validatePasswordChange(newPassword, confirmPassword);
    if (validationErr) {
      setPwError(validationErr);
      return;
    }

    const activeUser = auth.currentUser;
    if (!activeUser || !activeUser.email) {
      setPwError('Sesi akun tidak ditemukan. Silakan masuk ulang menggunakan Google/Gmail.');
      return;
    }

    setPwLoading(true);
    try {
      const alreadyHasPassword = activeUser.providerData.some((p) => p.providerId === 'password');
      const tryApply = async () => {
        if (alreadyHasPassword) {
          await updatePassword(activeUser, newPassword);
        } else {
          const cred = EmailAuthProvider.credential(activeUser.email!, newPassword);
          await linkWithCredential(activeUser, cred);
        }
      };

      try {
        await tryApply();
      } catch (err) {
        const code =
          typeof err === 'object' && err !== null && 'code' in err
            ? String((err as { code: unknown }).code)
            : '';
        if (code === 'auth/requires-recent-login' && hasGoogleProvider) {
          await reauthenticateWithPopup(activeUser, googleProvider);
          await tryApply();
        } else if (code === 'auth/provider-already-linked') {
          await updatePassword(activeUser, newPassword);
        } else {
          throw err;
        }
      }

      setNewPassword('');
      setConfirmPassword('');
      setPwSuccess(
        alreadyHasPassword
          ? 'Kata sandi admin berhasil diperbarui.'
          : 'Kata sandi berhasil ditambahkan! Sekarang Anda juga dapat login menggunakan email & kata sandi baru tersebut.'
      );
      onToast?.('Kata sandi admin berhasil disimpan.');
    } catch (err) {
      setPwError(mapPasswordError(err));
    } finally {
      setPwLoading(false);
    }
  };

  const handleSendResetEmail = async () => {
    setPwError('');
    setPwSuccess('');
    const targetEmail = auth.currentUser?.email || currentUser.email;
    if (!targetEmail) {
      setPwError('Alamat email admin tidak tersedia.');
      return;
    }
    setResetLoading(true);
    try {
      await sendPasswordResetEmail(auth, targetEmail);
      setPwSuccess(
        `Tautan atur/reset kata sandi telah dikirim ke ${targetEmail}. Periksa kotak masuk atau folder Spam.`
      );
    } catch (err) {
      setPwError(mapPasswordError(err));
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1080px] space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#141E1B]">Panel Administrator</h1>
          <p className="mt-1 text-sm text-[#4C5A55]">
            Verifikasi pendaftaran akun baru, kelola akses pengguna, dan atur kata sandi admin.
          </p>
        </div>
        <div
          role="tablist"
          aria-label="Menu Panel Admin"
          className="inline-flex rounded-lg bg-[#EFEFE9] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'users'}
            onClick={() => setActiveTab('users')}
            className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === 'users'
                ? 'bg-white text-[#141E1B] shadow-xs'
                : 'text-[#4C5A55] hover:text-[#141E1B]'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>Verifikasi Akun ({statusCounts.pending})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'security'}
            onClick={() => setActiveTab('security')}
            className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === 'security'
                ? 'bg-white text-[#141E1B] shadow-xs'
                : 'text-[#4C5A55] hover:text-[#141E1B]'
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>Kata Sandi Admin</span>
          </button>
        </div>
      </div>

      {/* Stat strip */}
      <div className="grid grid-cols-2 divide-y divide-[#EFEFE9] overflow-hidden rounded-xl border border-[#DFE3DE] bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="p-5">
          <p className="text-xs text-[#6D7B76]">Menunggu Verifikasi</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#B54708] tabular-nums">
            {loading ? '—' : statusCounts.pending}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#6D7B76]">Akun Aktif</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#0F5C4D] tabular-nums">
            {loading ? '—' : statusCounts.approved}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#6D7B76]">Akun Ditolak</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#6D7B76] tabular-nums">
            {loading ? '—' : statusCounts.rejected}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#6D7B76]">Arsip Anda</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#141E1B] tabular-nums">
            {counts.perangkat + counts.materi + counts.bankSoal}
          </p>
        </div>
      </div>

      {activeTab === 'users' && (
        <div className="overflow-hidden rounded-xl border border-[#DFE3DE] bg-white">
          <div className="flex flex-col gap-3 border-b border-[#EFEFE9] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  ['all', `Semua (${statusCounts.total})`],
                  ['pending', `Menunggu (${statusCounts.pending})`],
                  ['approved', `Aktif (${statusCounts.approved})`],
                  ['rejected', `Ditolak (${statusCounts.rejected})`],
                ] as Array<[StatusFilter, string]>
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setStatusFilter(id)}
                  className={`cursor-pointer whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    statusFilter === id
                      ? 'border-[#0F5C4D] bg-[#E8F1EE] text-[#0F5C4D]'
                      : 'border-[#DFE3DE] bg-white text-[#4C5A55] hover:bg-[#FAFBF9]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6D7B76]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama atau email..."
                className="w-full rounded-lg border border-[#DFE3DE] bg-[#FAFBF9] py-1.5 pr-3 pl-9 text-sm focus:border-[#0F5C4D] focus:bg-white"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-[#6D7B76]">
              <Loader2 className="h-4 w-4 animate-spin text-[#0F5C4D]" />
              Memuat daftar pengguna...
            </div>
          ) : error ? (
            <div className="px-6 py-10 text-center text-sm text-[#B42318]">{error}</div>
          ) : filtered.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-[#6D7B76]">
              Tidak ada akun yang cocok dengan filter ini.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#EFEFE9] bg-[#FAFBF9] text-xs font-semibold text-[#4C5A55]">
                  <tr>
                    <th className="px-5 py-3">Nama &amp; Email</th>
                    <th className="px-5 py-3">Peran</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Terdaftar</th>
                    <th className="px-5 py-3 text-right">Aksi Verifikasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEFE9]">
                  {filtered.map((u) => {
                    const status = normalizeUserStatus(u.status, u.role);
                    const isSelf = u.uid === currentUser.uid;
                    const isRowBusy = busyUid === u.uid;
                    return (
                      <tr key={u.uid} className="hover:bg-[#FAFBF9]">
                        <td className="px-5 py-3">
                          <p className="font-medium text-[#141E1B]">{u.displayName}</p>
                          <p className="text-xs text-[#6D7B76]">{u.email}</p>
                        </td>
                        <td className="px-5 py-3 text-xs text-[#4C5A55]">
                          {u.role === 'admin' ? 'Administrator' : 'Guru'}
                        </td>
                        <td className="px-5 py-3 text-xs font-medium">
                          {status === 'approved' ? (
                            <span className="text-[#0F5C4D]">Aktif / Terverifikasi</span>
                          ) : status === 'rejected' ? (
                            <span className="text-[#B42318]">Ditolak</span>
                          ) : (
                            <span className="text-[#B54708]">Menunggu Verifikasi</span>
                          )}
                        </td>
                        <td className="px-5 py-3 font-mono text-xs text-[#6D7B76] tabular-nums">
                          {formatDate(u.createdAt)}
                        </td>
                        <td className="px-5 py-3 text-right">
                          {isSelf || u.role === 'admin' ? (
                            <span className="text-xs text-[#6D7B76]">Akun Admin</span>
                          ) : (
                            <div className="inline-flex items-center justify-end gap-1.5">
                              {status !== 'approved' && (
                                <button
                                  type="button"
                                  disabled={isRowBusy}
                                  onClick={() => handleSetStatus(u, 'approved')}
                                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#0F5C4D] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0B4A3E] disabled:opacity-60"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  Setujui
                                </button>
                              )}
                              {status !== 'rejected' && (
                                <button
                                  type="button"
                                  disabled={isRowBusy}
                                  onClick={() => handleSetStatus(u, 'rejected')}
                                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#F5C6C3] bg-white px-2.5 py-1.5 text-xs font-medium text-[#B42318] hover:bg-[#FEF3F2] disabled:opacity-60"
                                >
                                  <XCircle className="h-3.5 w-3.5" />
                                  Tolak
                                </button>
                              )}
                              {status !== 'pending' && (
                                <button
                                  type="button"
                                  disabled={isRowBusy}
                                  onClick={() => handleSetStatus(u, 'pending')}
                                  title="Kembalikan ke menunggu verifikasi"
                                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#DFE3DE] bg-white px-2 py-1.5 text-xs text-[#4C5A55] hover:bg-[#F6F7F5] disabled:opacity-60"
                                >
                                  <RotateCcw className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'security' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-[#DFE3DE] bg-white p-6 lg:col-span-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#141E1B]">
              <ShieldCheck className="h-4.5 w-4.5 text-[#0F5C4D]" />
              <span>Status Autentikasi Admin</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#4C5A55]">
              Setelah masuk menggunakan akun <strong>Gmail (Google)</strong>, Anda dapat
              menambahkan atau mengganti kata sandi login agar akun admin memiliki opsi masuk
              Email &amp; Password.
            </p>
            <dl className="mt-4 space-y-2.5 border-t border-[#EFEFE9] pt-4 text-xs">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#6D7B76]">Email Admin</dt>
                <dd className="truncate font-medium text-[#141E1B]">{currentUser.email}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#6D7B76]">Login Gmail (Google)</dt>
                <dd className="font-semibold text-[#0F5C4D]">
                  {hasGoogleProvider ? 'Terhubung' : 'Tidak terhubung'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#6D7B76]">Kata Sandi Email</dt>
                <dd className="font-semibold text-[#141E1B]">
                  {hasPasswordProvider ? 'Sudah diatur' : 'Belum diatur'}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-[#DFE3DE] bg-white p-6 lg:col-span-7">
            <h2 className="text-base font-bold text-[#141E1B]">
              {hasPasswordProvider ? 'Ganti Kata Sandi Admin' : 'Atur Kata Sandi Baru Admin'}
            </h2>
            <p className="mt-1 text-xs text-[#4C5A55]">
              Minimal 6 karakter. Jika diminta, jendela konfirmasi ulang Google akan muncul demi
              keamanan akun.
            </p>

            <form onSubmit={handleSavePassword} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="admin-new-pw"
                  className="mb-1 block text-xs font-semibold text-[#33403B]"
                >
                  Kata Sandi Baru
                </label>
                <input
                  id="admin-new-pw"
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3.5 py-2 text-sm focus:border-[#0F5C4D]"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-confirm-pw"
                  className="mb-1 block text-xs font-semibold text-[#33403B]"
                >
                  Konfirmasi Kata Sandi Baru
                </label>
                <input
                  id="admin-confirm-pw"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi kata sandi baru"
                  className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3.5 py-2 text-sm focus:border-[#0F5C4D]"
                />
              </div>

              {pwError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg bg-[#FEF3F2] px-3.5 py-2.5 text-xs text-[#B42318]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{pwError}</span>
                </div>
              )}

              {pwSuccess && (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-lg bg-[#E8F1EE] px-3.5 py-2.5 text-xs text-[#0F5C4D]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{pwSuccess}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="submit"
                  disabled={pwLoading || resetLoading}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0F5C4D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B4A3E] disabled:opacity-65"
                >
                  {pwLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <KeyRound className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {hasPasswordProvider ? 'Simpan Kata Sandi Baru' : 'Aktifkan & Simpan Password'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleSendResetEmail}
                  disabled={pwLoading || resetLoading}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#C9D0C8] bg-white px-4 py-2 text-xs font-medium text-[#33403B] hover:border-[#0F5C4D] disabled:opacity-65"
                >
                  {resetLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Mail className="h-3.5 w-3.5" />
                  )}
                  <span>Kirim Tautan Reset ke Gmail</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
