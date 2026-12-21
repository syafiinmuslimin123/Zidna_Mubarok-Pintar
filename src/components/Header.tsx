export type AppSection = 'workspace' | 'riwayat' | 'panduan';

interface HeaderProps {
  activeSection: AppSection;
  hasDocument: boolean;
  onNavigate: (section: AppSection, focusTarget?: 'form' | 'preview') => void;
  onNewPackage: () => void;
}

export function Header({
  activeSection,
  hasDocument,
  onNavigate,
  onNewPackage,
}: HeaderProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#DFE3DE] bg-[#FFFFFF]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between gap-8 px-5 sm:px-8">
        <button
          type="button"
          onClick={() => onNavigate('workspace', 'form')}
          className="cursor-pointer whitespace-nowrap shrink-0 text-lg font-bold tracking-tight text-[#141E1B] hover:text-[#0F5C4D] transition-colors"
        >
          Guru Pintar
        </button>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4C5A55]">
          <button
            type="button"
            onClick={() => onNavigate('workspace', 'form')}
            className={`cursor-pointer whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
              activeSection === 'workspace' && !hasDocument
                ? 'border-[#0F5C4D] text-[#141E1B]'
                : 'border-transparent hover:text-[#141E1B]'
            }`}
          >
            Generator
          </button>
          <button
            type="button"
            onClick={() => onNavigate('workspace', 'preview')}
            className={`cursor-pointer whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
              activeSection === 'workspace' && hasDocument
                ? 'border-[#0F5C4D] text-[#141E1B]'
                : 'border-transparent hover:text-[#141E1B]'
            }`}
          >
            Pratinjau
          </button>
          <button
            type="button"
            onClick={() => onNavigate('riwayat')}
            className={`cursor-pointer whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
              activeSection === 'riwayat'
                ? 'border-[#0F5C4D] text-[#141E1B]'
                : 'border-transparent hover:text-[#141E1B]'
            }`}
          >
            Riwayat
          </button>
          <button
            type="button"
            onClick={() => onNavigate('panduan')}
            className={`cursor-pointer whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
              activeSection === 'panduan'
                ? 'border-[#0F5C4D] text-[#141E1B]'
                : 'border-transparent hover:text-[#141E1B]'
            }`}
          >
            Panduan
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onNewPackage}
            className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg bg-[#0F5C4D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B4A3E]"
          >
            Buat Baru
          </button>
        </div>
      </div>

      <nav className="flex md:hidden items-center gap-5 overflow-x-auto border-t border-[#EFEFE9] px-5 py-2.5 text-xs font-medium text-[#4C5A55]">
        <button
          type="button"
          onClick={() => onNavigate('workspace', 'form')}
          className={`whitespace-nowrap shrink-0 ${
            activeSection === 'workspace' ? 'text-[#0F5C4D] font-semibold' : ''
          }`}
        >
          Generator
        </button>
        <button
          type="button"
          onClick={() => onNavigate('workspace', 'preview')}
          className="whitespace-nowrap shrink-0"
        >
          Pratinjau
        </button>
        <button
          type="button"
          onClick={() => onNavigate('riwayat')}
          className={`whitespace-nowrap shrink-0 ${
            activeSection === 'riwayat' ? 'text-[#0F5C4D] font-semibold' : ''
          }`}
        >
          Riwayat
        </button>
        <button
          type="button"
          onClick={() => onNavigate('panduan')}
          className={`whitespace-nowrap shrink-0 ${
            activeSection === 'panduan' ? 'text-[#0F5C4D] font-semibold' : ''
          }`}
        >
          Panduan
        </button>
      </nav>
    </header>
  );
}
