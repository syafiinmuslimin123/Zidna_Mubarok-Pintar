import { Clock, Loader2, LogOut, RefreshCw, ShieldAlert } from 'lucide-react';
import { UserProfile } from '../types/perangkat';

interface PendingApprovalViewProps {
  user: UserProfile;
  checking: boolean;
  onRefreshStatus: () => void;
  onLogout: () => void;
}

export function PendingApprovalView({
  user,
  checking,
  onRefreshStatus,
  onLogout,
}: PendingApprovalViewProps) {
  const isRejected = user.status === 'rejected';

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#D5EAF8] via-[#EBF5FC] to-[#F4F9FD] px-4 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -left-24 h-80 w-80 rounded-full bg-[#B5D8F2]/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-[#C3E1F7]/50 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-[460px]">
        <div className="relative pt-11">
          <div
            className={`absolute top-0 left-1/2 z-20 flex h-[84px] w-[84px] -translate-x-1/2 items-center justify-center rounded-full border-[5px] border-white shadow-[0_8px_24px_rgba(62,118,171,0.16)] ${
              isRejected
                ? 'bg-gradient-to-b from-[#FEE4E2] to-[#FECACA]'
                : 'bg-gradient-to-b from-[#DDEEFB] to-[#C8E1F6]'
            }`}
          >
            {isRejected ? (
              <ShieldAlert className="h-9 w-9 text-[#B42318]" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Clock className="h-9 w-9 text-[#3C7DB8]" strokeWidth={1.75} aria-hidden="true" />
            )}
          </div>

          <div className="rounded-[28px] border border-white/80 bg-white/95 px-7 pt-14 pb-8 text-center shadow-[0_18px_48px_rgba(44,94,142,0.14)] backdrop-blur-sm sm:px-9">
            <h1 className="text-xl font-bold text-[#1E3A5F]">
              {isRejected ? 'Pendaftaran Belum Disetujui' : 'Menunggu Verifikasi Admin'}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#4A6885]">
              {isRejected
                ? 'Maaf, permintaan akses untuk akun ini ditolak oleh administrator. Hubungi admin sekolah jika Anda memerlukan peninjauan ulang.'
                : 'Akun Anda telah berhasil didaftarkan. Demi keamanan, pendaftaran dari pihak lain perlu diverifikasi terlebih dahulu oleh administrator sebelum dapat menggunakan aplikasi.'}
            </p>

            <div className="mt-5 rounded-2xl border border-[#DCE6F0] bg-[#F2F6FA] px-4 py-3 text-left text-xs text-[#244363]">
              <p className="font-semibold text-[#14283D]">{user.displayName}</p>
              <p className="mt-0.5 text-[#52657A]">{user.email}</p>
              <p className="mt-1.5 font-medium text-[#3C7DB8]">
                Status: {isRejected ? 'Ditolak' : 'Menunggu Persetujuan Admin'}
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onRefreshStatus}
                disabled={checking}
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#8DB9E6] to-[#659DD8] text-sm font-semibold text-[#0D2742] shadow-[0_6px_18px_rgba(101,157,216,0.34)] transition-all hover:from-[#7DAEE2] hover:to-[#5690CE] disabled:opacity-65"
              >
                {checking ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
                <span>{checking ? 'Memeriksa status...' : 'Periksa Status Verifikasi'}</span>
              </button>

              <button
                type="button"
                onClick={onLogout}
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#D4E2EE] bg-white text-sm font-medium text-[#1E3A5F] transition-colors hover:bg-[#F4F9FD]"
              >
                <LogOut className="h-4 w-4" />
                <span>Keluar &amp; Kembali ke Login</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
