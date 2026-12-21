import { useEffect, useMemo, useState } from 'react';
import { Loader2, Search, Users } from 'lucide-react';
import { UserProfile } from '../types/perangkat';
import { listAllUsersForAdmin } from '../utils/firestoreRepo';

interface AdminPanelViewProps {
  currentUser: UserProfile;
  counts: {
    perangkat: number;
    materi: number;
    bankSoal: number;
  };
}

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

export function AdminPanelView({ currentUser, counts }: AdminPanelViewProps) {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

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
              ? 'Tidak dapat memuat daftar pengguna. Pastikan akun admin sudah terverifikasi.'
              : 'Gagal memuat data pengguna.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [currentUser.uid]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.schoolName || '').toLowerCase().includes(q)
    );
  }, [users, search]);

  return (
    <div className="mx-auto max-w-[1080px] space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#141E1B]">Panel Administrator</h1>
        <p className="mt-1 text-sm text-[#4C5A55]">
          Ringkasan akun terdaftar dan dokumen pembelajaran yang tersimpan di akun Anda.
        </p>
      </div>

      {/* Flat single-elevation stat strip */}
      <div className="grid grid-cols-2 divide-y divide-[#EFEFE9] overflow-hidden rounded-xl border border-[#DFE3DE] bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="p-5">
          <p className="text-xs text-[#6D7B76]">Pengguna Terdaftar</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#141E1B] tabular-nums">
            {loading ? '—' : users.length}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#6D7B76]">Perangkat Ajar Anda</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#141E1B] tabular-nums">
            {counts.perangkat}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#6D7B76]">Materi PPT Anda</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#141E1B] tabular-nums">
            {counts.materi}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#6D7B76]">Bank Soal Anda</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#141E1B] tabular-nums">
            {counts.bankSoal}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#DFE3DE] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#EFEFE9] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#141E1B]">
            <Users className="h-4 w-4 text-[#0F5C4D]" />
            <span>Daftar Akun Guru &amp; Admin</span>
          </div>
          <div className="relative w-full sm:w-72">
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
            Tidak ada pengguna yang cocok dengan pencarian.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#EFEFE9] bg-[#FAFBF9] text-xs font-semibold text-[#4C5A55]">
                <tr>
                  <th className="px-5 py-3">Nama Lengkap</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Peran</th>
                  <th className="px-5 py-3 text-right">Terdaftar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFE9]">
                {filtered.map((u) => (
                  <tr key={u.uid} className="hover:bg-[#FAFBF9]">
                    <td className="px-5 py-3 font-medium text-[#141E1B]">{u.displayName}</td>
                    <td className="px-5 py-3 text-[#4C5A55]">{u.email}</td>
                    <td className="px-5 py-3 text-xs text-[#4C5A55]">
                      {u.role === 'admin' ? 'Administrator' : 'Guru'}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs text-[#6D7B76] tabular-nums">
                      {formatDate(u.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
