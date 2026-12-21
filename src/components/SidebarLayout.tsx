import { ReactNode, useState } from 'react';
import {
  BookOpen,
  ClipboardList,
  FolderArchive,
  GraduationCap,
  HelpCircle,
  LogOut,
  Menu,
  Presentation,
  ShieldCheck,
  X,
} from 'lucide-react';
import { UserProfile } from '../types/perangkat';

export type AppSection =
  | 'perangkat'
  | 'materi'
  | 'bankSoal'
  | 'riwayat'
  | 'admin'
  | 'panduan';

interface SidebarLayoutProps {
  activeSection: AppSection;
  user: UserProfile;
  onNavigate: (section: AppSection) => void;
  onLogout: () => void;
  children: ReactNode;
}

const NAV_ITEMS: Array<{
  id: AppSection;
  label: string;
  icon: typeof BookOpen;
  adminOnly?: boolean;
}> = [
  { id: 'perangkat', label: 'Perangkat Ajar', icon: BookOpen },
  { id: 'materi', label: 'Materi Ajar (PPT)', icon: Presentation },
  { id: 'bankSoal', label: 'Bank Soal', icon: ClipboardList },
  { id: 'riwayat', label: 'Riwayat', icon: FolderArchive },
  { id: 'admin', label: 'Panel Admin', icon: ShieldCheck, adminOnly: true },
  { id: 'panduan', label: 'Panduan', icon: HelpCircle },
];

const SECTION_TITLES: Record<AppSection, string> = {
  perangkat: 'Perangkat Pembelajaran',
  materi: 'Materi Ajar & Generator PPT',
  bankSoal: 'Bank Soal & Kisi-kisi',
  riwayat: 'Riwayat Dokumen',
  admin: 'Panel Administrator',
  panduan: 'Panduan Penggunaan',
};

export function SidebarLayout({
  activeSection,
  user,
  onNavigate,
  onLogout,
  children,
}: SidebarLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleNav = NAV_ITEMS.filter((item) => !item.adminOnly || user.role === 'admin');

  const handleSelect = (id: AppSection) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F6F7F5] text-[#141E1B]">
      {/* Desktop Sidebar */}
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-[244px] flex-col border-r border-[#DFE3DE] bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-[#EFEFE9] px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F5C4D] text-white">
            <GraduationCap className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <span className="whitespace-nowrap text-base font-bold tracking-tight text-[#141E1B]">
            Guru Pintar
          </span>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Menu utama">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#E8F1EE] text-[#0F5C4D] font-semibold'
                    : 'text-[#4C5A55] hover:bg-[#F6F7F5] hover:text-[#141E1B]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#EFEFE9] p-4">
          <div className="mb-3 min-w-0">
            <p className="truncate text-sm font-semibold text-[#141E1B]">{user.displayName}</p>
            <p className="truncate text-xs text-[#6D7B76]">
              {user.isDemo ? 'Mode Pratinjau Lokal' : user.role === 'admin' ? 'Administrator' : 'Guru'}
              {user.email ? ` · ${user.email}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#C9D0C8] bg-white px-3 py-2 text-xs font-semibold text-[#33403B] transition-colors hover:border-[#B42318]/40 hover:bg-[#FEF3F2] hover:text-[#B42318]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{user.isDemo ? 'Ke Halaman Login' : 'Keluar'}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-[#141E1B]/40 backdrop-blur-[1px]"
          />
          <aside className="fixed inset-y-0 left-0 flex w-[264px] flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-[#EFEFE9] px-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F5C4D] text-white">
                  <GraduationCap className="h-4.5 w-4.5" aria-hidden="true" />
                </div>
                <span className="text-base font-bold text-[#141E1B]">Guru Pintar</span>
              </div>
              <button
                type="button"
                aria-label="Tutup navigasi"
                onClick={() => setMobileOpen(false)}
                className="cursor-pointer rounded-lg p-1.5 text-[#4C5A55] hover:bg-[#F6F7F5]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Menu utama seluler">
              {visibleNav.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#E8F1EE] text-[#0F5C4D] font-semibold'
                        : 'text-[#4C5A55] hover:bg-[#F6F7F5]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="border-t border-[#EFEFE9] p-4">
              <p className="truncate text-sm font-semibold text-[#141E1B]">{user.displayName}</p>
              <p className="mb-3 truncate text-xs text-[#6D7B76]">
                {user.isDemo ? 'Mode Pratinjau Lokal' : user.role === 'admin' ? 'Administrator' : 'Guru'}
              </p>
              <button
                type="button"
                onClick={onLogout}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#C9D0C8] bg-white px-3 py-2 text-xs font-semibold text-[#33403B]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{user.isDemo ? 'Ke Halaman Login' : 'Keluar'}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="lg:pl-[244px]">
        <header className="no-print sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#DFE3DE] bg-white/95 px-4 backdrop-blur-sm sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Buka menu navigasi"
              onClick={() => setMobileOpen(true)}
              className="cursor-pointer rounded-lg p-2 text-[#4C5A55] hover:bg-[#F6F7F5] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <p className="truncate text-sm font-semibold text-[#141E1B] sm:text-base">
              {SECTION_TITLES[activeSection]}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-4 text-xs text-[#6D7B76]">
            <span className="hidden sm:inline whitespace-nowrap">
              {user.displayName} · {user.isDemo ? 'Pratinjau Lokal' : user.role === 'admin' ? 'Admin' : 'Guru'}
            </span>
            {user.isDemo && (
              <button
                type="button"
                onClick={onLogout}
                className="cursor-pointer whitespace-nowrap rounded-lg bg-[#0F5C4D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0B4A3E]"
              >
                Login / Daftar
              </button>
            )}
          </div>
        </header>

        <main className="mx-auto max-w-[1320px] px-4 py-6 sm:px-8 sm:py-8">{children}</main>

        <footer className="no-print mt-10 border-t border-[#DFE3DE] bg-white/70">
          <div className="mx-auto flex max-w-[1320px] flex-col gap-2 px-5 py-5 text-xs text-[#6D7B76] sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p>Guru Pintar · Perangkat Pembelajaran, Materi Ajar PPT &amp; Bank Soal</p>
            <p>Tinjau kembali kesesuaian dokumen dengan SK BSKAP terbaru serta kondisi kelas Anda.</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
