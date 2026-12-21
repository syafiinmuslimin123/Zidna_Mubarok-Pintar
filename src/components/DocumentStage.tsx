import { useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  FileDown,
  Loader2,
  Printer,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';
import { PART_META } from '../data/curriculum';
import {
  ActiveTabKey,
  DocumentPartKey,
  PartGenerationState,
  PerangkatFormData,
  PerangkatPackage,
} from '../types/perangkat';
import { buildPlainMarkdown, downloadMarkdown, downloadWordDoc } from '../utils/exporters';
import { AsesmenView, CpView, LkpdView, ModulAjarView, ProtaPromesView } from './DocumentViews';

interface DocumentStageProps {
  pkg: PerangkatPackage;
  activeTab: ActiveTabKey;
  partStates: Record<DocumentPartKey, PartGenerationState>;
  onSelectTab: (tab: ActiveTabKey) => void;
  onRegeneratePart: (part: DocumentPartKey) => void;
  onUpdateIdentity: (patch: Partial<PerangkatFormData>) => void;
}

const PART_KEYS: DocumentPartKey[] = ['modulAjar', 'cp', 'protaPromes', 'lkpd', 'asesmen'];

export function DocumentStage({
  pkg,
  activeTab,
  partStates,
  onSelectTab,
  onRegeneratePart,
  onUpdateIdentity,
}: DocumentStageProps) {
  const [copied, setCopied] = useState(false);
  const [showQuickEdit, setShowQuickEdit] = useState(false);

  const readyCount = PART_KEYS.filter((k) => Boolean(pkg[k])).length;
  const isAnyLoading = PART_KEYS.some((k) => partStates[k].status === 'loading');

  const handleCopy = async () => {
    try {
      const text = buildPlainMarkdown(pkg, activeTab);
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const renderPartContent = (key: DocumentPartKey) => {
    const state = partStates[key];
    const data = pkg[key];

    if (state.status === 'loading') {
      return (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Loader2 className="h-7 w-7 animate-spin text-[#0F5C4D]" />
          <p className="mt-3 text-sm font-semibold text-[#141E1B]">
            Menyusun {PART_META[key].label}...
          </p>
          <p className="mt-1 max-w-md text-xs text-[#6D7B76]">
            {PART_META[key].description}
          </p>
        </div>
      );
    }

    if (state.status === 'error' && !data) {
      return (
        <div className="mx-auto max-w-lg py-16 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-[#B42318]" />
          <h3 className="mt-3 text-base font-semibold text-[#141E1B]">
            Gagal membuat {PART_META[key].label}
          </h3>
          <p className="mt-1 text-sm text-[#4C5A55]">
            {state.error || 'Terjadi kendala pada server saat menyusun bagian ini.'}
          </p>
          <button
            type="button"
            onClick={() => onRegeneratePart(key)}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0F5C4D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B4A3E]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Coba Buat Ulang
          </button>
        </div>
      );
    }

    if (!data) {
      return (
        <div className="mx-auto max-w-md py-16 text-center">
          <h3 className="text-base font-semibold text-[#141E1B]">
            {PART_META[key].label} belum dibuat
          </h3>
          <p className="mt-1 text-sm text-[#6D7B76]">{PART_META[key].description}</p>
          <button
            type="button"
            onClick={() => onRegeneratePart(key)}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0F5C4D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B4A3E]"
          >
            Buat {PART_META[key].label}
          </button>
        </div>
      );
    }

    if (key === 'modulAjar' && pkg.modulAjar) {
      return <ModulAjarView data={pkg.modulAjar} formData={pkg.formData} />;
    }
    if (key === 'cp' && pkg.cp) {
      return <CpView data={pkg.cp} formData={pkg.formData} />;
    }
    if (key === 'protaPromes' && pkg.protaPromes) {
      return <ProtaPromesView data={pkg.protaPromes} formData={pkg.formData} />;
    }
    if (key === 'lkpd' && pkg.lkpd) {
      return <LkpdView data={pkg.lkpd} formData={pkg.formData} />;
    }
    if (key === 'asesmen' && pkg.asesmen) {
      return <AsesmenView data={pkg.asesmen} formData={pkg.formData} />;
    }
    return null;
  };

  return (
    <div className="space-y-4">
      <div className="no-print rounded-xl border border-[#DFE3DE] bg-white p-3.5 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-[#EFEFE9] p-1">
            {PART_KEYS.map((key) => {
              const loading = partStates[key].status === 'loading';
              const hasErr = partStates[key].status === 'error' && !pkg[key];
              const isActive = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onSelectTab(key)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-white text-[#141E1B] shadow-xs'
                      : 'text-[#4C5A55] hover:text-[#141E1B]'
                  }`}
                >
                  {loading && <Loader2 className="h-3 w-3 animate-spin text-[#0F5C4D]" />}
                  {hasErr && <AlertCircle className="h-3 w-3 text-[#B42318]" />}
                  <span>{PART_META[key].shortLabel}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => onSelectTab('lengkap')}
              className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'lengkap'
                  ? 'bg-white text-[#141E1B] shadow-xs'
                  : 'text-[#4C5A55] hover:text-[#141E1B]'
              }`}
            >
              Paket Lengkap
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeTab !== 'lengkap' && Boolean(pkg[activeTab]) && (
              <button
                type="button"
                disabled={partStates[activeTab].status === 'loading'}
                onClick={() => onRegeneratePart(activeTab)}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#C9D0C8] bg-white px-3 py-1.5 text-xs font-medium text-[#33403B] transition-colors hover:border-[#0F5C4D] hover:text-[#0F5C4D] disabled:opacity-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Buat Ulang
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowQuickEdit((v) => !v)}
              className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                showQuickEdit
                  ? 'border-[#0F5C4D] bg-[#E8F1EE] text-[#0F5C4D]'
                  : 'border-[#C9D0C8] bg-white text-[#33403B] hover:border-[#0F5C4D]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Identitas Kop
            </button>

            <button
              type="button"
              onClick={handleCopy}
              disabled={readyCount === 0}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#C9D0C8] bg-white px-3 py-1.5 text-xs font-medium text-[#33403B] transition-colors hover:border-[#0F5C4D] disabled:opacity-50"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#0F5C4D]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Tersalin' : 'Salin'}
            </button>

            <button
              type="button"
              onClick={() => downloadMarkdown(pkg, activeTab)}
              disabled={readyCount === 0}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#C9D0C8] bg-white px-3 py-1.5 text-xs font-medium text-[#33403B] transition-colors hover:border-[#0F5C4D] disabled:opacity-50"
            >
              <FileDown className="h-3.5 w-3.5" />
              .MD
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              disabled={readyCount === 0}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#C9D0C8] bg-white px-3 py-1.5 text-xs font-semibold text-[#141E1B] transition-colors hover:border-[#0F5C4D] hover:text-[#0F5C4D] disabled:opacity-50"
            >
              <Printer className="h-3.5 w-3.5" />
              Cetak / PDF
            </button>

            <button
              type="button"
              onClick={() => downloadWordDoc(pkg, activeTab)}
              disabled={readyCount === 0 || (activeTab !== 'lengkap' && !pkg[activeTab])}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0F5C4D] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0B4A3E] disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              {activeTab === 'lengkap' ? 'Unduh Paket (.doc)' : 'Unduh Word (.doc)'}
            </button>
          </div>
        </div>

        {(isAnyLoading || readyCount > 0) && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#EFEFE9] pt-2.5 text-xs text-[#6D7B76]">
            <span>
              {pkg.formData.jenjang} · {pkg.formData.fase} ({pkg.formData.kelas}) · {pkg.formData.mataPelajaran}
            </span>
            <span className="tabular-nums">
              {isAnyLoading
                ? `Menyusun dokumen (${readyCount}/${PART_KEYS.length} selesai)...`
                : `${readyCount} dari ${PART_KEYS.length} dokumen siap diunduh`}
            </span>
          </div>
        )}

        {showQuickEdit && (
          <div className="mt-3 grid grid-cols-1 gap-3 border-t border-[#EFEFE9] pt-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-[#4C5A55]">Nama Sekolah</label>
              <input
                type="text"
                value={pkg.formData.namaSekolah}
                onChange={(e) => onUpdateIdentity({ namaSekolah: e.target.value })}
                placeholder="Nama sekolah"
                className="w-full rounded-md border border-[#C9D0C8] px-2.5 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#4C5A55]">Nama Guru Penyusun</label>
              <input
                type="text"
                value={pkg.formData.namaPenyusun}
                onChange={(e) => onUpdateIdentity({ namaPenyusun: e.target.value })}
                placeholder="Nama & gelar"
                className="w-full rounded-md border border-[#C9D0C8] px-2.5 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#4C5A55]">NIP Guru</label>
              <input
                type="text"
                value={pkg.formData.nipPenyusun}
                onChange={(e) => onUpdateIdentity({ nipPenyusun: e.target.value })}
                placeholder="Opsional"
                className="w-full rounded-md border border-[#C9D0C8] px-2.5 py-1.5 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#4C5A55]">Nama Kepala Sekolah</label>
              <input
                type="text"
                value={pkg.formData.namaKepalaSekolah}
                onChange={(e) => onUpdateIdentity({ namaKepalaSekolah: e.target.value })}
                placeholder="Nama & gelar"
                className="w-full rounded-md border border-[#C9D0C8] px-2.5 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#4C5A55]">NIP Kepala Sekolah</label>
              <input
                type="text"
                value={pkg.formData.nipKepalaSekolah}
                onChange={(e) => onUpdateIdentity({ nipKepalaSekolah: e.target.value })}
                placeholder="Opsional"
                className="w-full rounded-md border border-[#C9D0C8] px-2.5 py-1.5 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#4C5A55]">Kota &amp; Tanggal</label>
              <input
                type="text"
                value={pkg.formData.kotaTanggal}
                onChange={(e) => onUpdateIdentity({ kotaTanggal: e.target.value })}
                placeholder="Jakarta, ..."
                className="w-full rounded-md border border-[#C9D0C8] px-2.5 py-1.5 text-xs"
              />
            </div>
          </div>
        )}
      </div>

      <div className="print-sheet rounded-xl border border-[#DFE3DE] bg-white p-6 shadow-[0_1px_2px_rgba(20,30,27,0.04)] sm:p-10">
        {activeTab === 'lengkap' ? (
          <div className="space-y-12">
            {PART_KEYS.filter((k) => Boolean(pkg[k]) || partStates[k].status === 'loading').map(
              (key, idx) => (
                <div key={key} className={idx > 0 ? 'print-page-break border-t border-[#DFE3DE] pt-10' : ''}>
                  {renderPartContent(key)}
                </div>
              )
            )}
            {readyCount === 0 && !isAnyLoading && (
              <p className="py-12 text-center text-sm text-[#6D7B76]">
                Belum ada dokumen yang selesai dibuat. Pilih tab di atas untuk membuat ulang.
              </p>
            )}
          </div>
        ) : (
          renderPartContent(activeTab)
        )}
      </div>
    </div>
  );
}
