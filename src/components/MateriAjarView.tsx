import { useRef, useState } from 'react';
import {
  AlertCircle,
  AlignLeft,
  AlignRight,
  ChevronLeft,
  ChevronRight,
  Download,
  ImagePlus,
  Loader2,
  Presentation,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import {
  FASE_BY_JENJANG,
  JENJANG_OPTIONS,
  MAPEL_BY_JENJANG,
  MATERI_THEMES,
  SAMPLE_TOPICS,
} from '../data/curriculum';
import { createSampleMateriPackage } from '../data/samples';
import { Jenjang, MateriAjarPackage, MateriFormData, MateriSlide, MateriTheme } from '../types/perangkat';
import { readAndResizeSlideImage } from '../utils/imageUtils';
import { downloadMateriPptx } from '../utils/pptExporter';
import { sanitizeSlideNumber, validateTopicTitle } from '../utils/validators';

interface MateriAjarViewProps {
  formData: MateriFormData;
  currentPackage: MateriAjarPackage | null;
  onFormChange: (next: MateriFormData) => void;
  onPackageChange: (pkg: MateriAjarPackage) => void;
  onToast: (msg: string) => void;
}

export function MateriAjarView({
  formData,
  currentPackage,
  onFormChange,
  onPackageChange,
  onToast,
}: MateriAjarViewProps) {
  const [generating, setGenerating] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [error, setError] = useState('');
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const faseOptions = FASE_BY_JENJANG[formData.jenjang];
  const mapelPresets = MAPEL_BY_JENJANG[formData.jenjang];

  const handleJenjangChange = (jenjang: Jenjang) => {
    const first = FASE_BY_JENJANG[jenjang][0];
    onFormChange({
      ...formData,
      jenjang,
      fase: first.fase,
      kelas: first.kelas,
      mataPelajaran: MAPEL_BY_JENJANG[jenjang][0],
    });
  };

  const handleKelasChange = (kelasValue: string) => {
    const match = faseOptions.find((x) => x.kelas === kelasValue);
    if (!match) return;
    onFormChange({ ...formData, kelas: match.kelas, fase: match.fase });
  };

  const handleDownloadPpt = async (pkg: MateriAjarPackage) => {
    setDownloading(true);
    try {
      const fileName = await downloadMateriPptx(pkg);
      onToast(`File ${fileName} berhasil diunduh.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat file PowerPoint.');
    } finally {
      setDownloading(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateTopicTitle(formData.judul, 3);
    if (err) {
      setError(err);
      return;
    }

    setError('');
    setGenerating(true);
    try {
      const res = await fetch('/api/generate-materi-ppt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formData }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json?.error || 'Gagal menyusun materi ajar.');
      }

      const now = new Date().toISOString();
      const newPkg: MateriAjarPackage = {
        id:
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `mat-${Date.now()}`,
        createdAt: now,
        updatedAt: now,
        formData: { ...formData },
        subjudul: json.data.subjudul || '',
        tujuanPembelajaran: json.data.tujuanPembelajaran || [],
        slides: json.data.slides || [],
      };
      onPackageChange(newPkg);
      setActiveSlideIdx(0);

      if (formData.autoDownloadPpt && newPkg.slides.length > 0) {
        await handleDownloadPpt(newPkg);
      } else {
        onToast('Slide materi ajar siap ditinjau dan diunduh sebagai PPT.');
      }
    } catch (errObj) {
      setError(errObj instanceof Error ? errObj.message : 'Gagal menyusun materi ajar.');
    } finally {
      setGenerating(false);
    }
  };

  const handleLoadSample = () => {
    const sample = createSampleMateriPackage();
    onFormChange({ ...sample.formData, autoDownloadPpt: formData.autoDownloadPpt });
    onPackageChange(sample);
    setActiveSlideIdx(0);
    setError('');
    onToast('Contoh slide materi ajar dimuat. Anda bisa langsung mengunduh file .pptx.');
  };

  const safeIdx = currentPackage ? sanitizeSlideNumber(activeSlideIdx, currentPackage.slides) : 0;
  const activeSlide = currentPackage?.slides[safeIdx];
  const theme =
    MATERI_THEMES.find((t) => t.id === (currentPackage?.formData.theme || formData.theme)) ||
    MATERI_THEMES[1];

  const updateActiveSlide = (patch: Partial<MateriSlide>) => {
    if (!currentPackage) return;
    const nextSlides = currentPackage.slides.map((s, idx) =>
      idx === safeIdx ? { ...s, ...patch } : s
    );
    onPackageChange({ ...currentPackage, updatedAt: new Date().toISOString(), slides: nextSlides });
  };

  const handleUpdateSlideTitle = (newTitle: string) => {
    updateActiveSlide({ judul: newTitle });
  };

  const handleImageFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !currentPackage) return;
    setError('');
    setImageUploading(true);
    try {
      const processed = await readAndResizeSlideImage(file);
      updateActiveSlide({
        imageDataUrl: processed.dataUrl,
        imageName: processed.name,
        imagePosition: activeSlide?.imagePosition || 'right',
      });
      onToast(`Gambar "${processed.name}" ditambahkan ke Slide ${safeIdx + 1}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat gambar.');
    } finally {
      setImageUploading(false);
    }
  };

  const handleRemoveImage = () => {
    updateActiveSlide({
      imageDataUrl: undefined,
      imageName: undefined,
      imageCaption: undefined,
    });
    onToast(`Gambar pada Slide ${safeIdx + 1} dihapus.`);
  };

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[356px_minmax(0,1fr)] xl:grid-cols-[392px_minmax(0,1fr)]">
      <aside className="no-print lg:sticky lg:top-24">
        <form
          onSubmit={handleGenerate}
          className="rounded-xl border border-[#DFE3DE] bg-white p-5 sm:p-6"
        >
          <div className="mb-5">
            <h1 className="text-xl font-bold tracking-tight text-[#141E1B]">
              Buat Materi Ajar (PPT)
            </h1>
            <p className="mt-1 text-sm text-[#4C5A55]">
              Susun slide presentasi siap mengajar dan unduh langsung sebagai file PowerPoint (.pptx).
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="materi-judul" className="mb-1.5 block text-sm font-semibold text-[#141E1B]">
                Judul / Topik Materi
              </label>
              <textarea
                id="materi-judul"
                rows={2}
                value={formData.judul}
                onChange={(e) => {
                  onFormChange({ ...formData, judul: e.target.value });
                  if (error) setError('');
                }}
                placeholder="Contoh: Sistem Pencernaan Manusia dan Pola Hidup Sehat"
                className="w-full resize-none rounded-lg border border-[#C9D0C8] bg-[#FAFBF9] px-3.5 py-2.5 text-sm text-[#141E1B] placeholder:text-[#7E8C87] focus:border-[#0F5C4D] focus:bg-white"
              />
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6D7B76]">
                <span>Isi cepat:</span>
                {SAMPLE_TOPICS.slice(0, 3).map((s, i) => (
                  <span key={s.judul} className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onFormChange({
                          ...formData,
                          judul: s.judul,
                          jenjang: s.jenjang,
                          fase: s.fase,
                          kelas: s.kelas,
                          mataPelajaran: s.mataPelajaran,
                        })
                      }
                      className="cursor-pointer text-[#0F5C4D] hover:underline"
                    >
                      {s.jenjang.split(' ')[0]} · {s.mataPelajaran.split(' (')[0]}
                    </button>
                    {i < 2 && <span aria-hidden="true">/</span>}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="materi-jenjang" className="mb-1 block text-xs font-semibold text-[#33403B]">
                  Jenjang
                </label>
                <select
                  id="materi-jenjang"
                  value={formData.jenjang}
                  onChange={(e) => handleJenjangChange(e.target.value as Jenjang)}
                  className="w-full rounded-lg border border-[#C9D0C8] bg-white px-2.5 py-2 text-sm"
                >
                  {JENJANG_OPTIONS.map((j) => (
                    <option key={j} value={j}>
                      {j}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="materi-kelas" className="mb-1 block text-xs font-semibold text-[#33403B]">
                  Fase &amp; Kelas
                </label>
                <select
                  id="materi-kelas"
                  value={formData.kelas}
                  onChange={(e) => handleKelasChange(e.target.value)}
                  className="w-full rounded-lg border border-[#C9D0C8] bg-white px-2.5 py-2 text-sm"
                >
                  {faseOptions.map((item) => (
                    <option key={item.kelas} value={item.kelas}>
                      {item.fase} — {item.kelas}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="materi-mapel" className="mb-1 block text-xs font-semibold text-[#33403B]">
                Mata Pelajaran
              </label>
              <input
                id="materi-mapel"
                type="text"
                list="materi-mapel-list"
                value={formData.mataPelajaran}
                onChange={(e) => onFormChange({ ...formData, mataPelajaran: e.target.value })}
                className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3 py-2 text-sm"
              />
              <datalist id="materi-mapel-list">
                {mapelPresets.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[120px_minmax(0,1fr)]">
              <div>
                <label htmlFor="materi-slide" className="mb-1 block text-xs font-semibold text-[#33403B]">
                  Jumlah Slide
                </label>
                <select
                  id="materi-slide"
                  value={formData.jumlahSlide}
                  onChange={(e) => onFormChange({ ...formData, jumlahSlide: Number(e.target.value) })}
                  className="w-full rounded-lg border border-[#C9D0C8] bg-white px-2.5 py-2 text-sm tabular-nums"
                >
                  {[6, 8, 10, 12, 15].map((n) => (
                    <option key={n} value={n}>
                      {n} Slide
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="materi-gaya" className="mb-1 block text-xs font-semibold text-[#33403B]">
                  Gaya Penyampaian
                </label>
                <select
                  id="materi-gaya"
                  value={formData.gayaBahasa}
                  onChange={(e) =>
                    onFormChange({
                      ...formData,
                      gayaBahasa: e.target.value as MateriFormData['gayaBahasa'],
                    })
                  }
                  className="w-full rounded-lg border border-[#C9D0C8] bg-white px-2.5 py-2 text-sm"
                >
                  <option value="Interaktif & Menarik">Interaktif &amp; Menarik</option>
                  <option value="Ringkas & Padat">Ringkas &amp; Padat</option>
                  <option value="Akademik & Mendalam">Akademik &amp; Mendalam</option>
                </select>
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-semibold text-[#33403B]">
                Tema Desain Slide
              </span>
              <div className="grid grid-cols-2 gap-2">
                {MATERI_THEMES.map((t) => {
                  const selected = formData.theme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        onFormChange({ ...formData, theme: t.id as MateriTheme });
                        if (currentPackage) {
                          onPackageChange({
                            ...currentPackage,
                            formData: { ...currentPackage.formData, theme: t.id as MateriTheme },
                          });
                        }
                      }}
                      className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors ${
                        selected
                          ? 'border-[#0F5C4D] bg-[#E8F1EE]/60 text-[#141E1B]'
                          : 'border-[#DFE3DE] bg-white text-[#4C5A55] hover:bg-[#FAFBF9]'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/10"
                        style={{ backgroundColor: `#${t.primary}` }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="materi-guru" className="mb-1 block text-xs text-[#4C5A55]">
                  Nama Guru (Opsional)
                </label>
                <input
                  id="materi-guru"
                  type="text"
                  value={formData.namaPenyusun}
                  onChange={(e) => onFormChange({ ...formData, namaPenyusun: e.target.value })}
                  placeholder="Nama & gelar"
                  className="w-full rounded-lg border border-[#C9D0C8] px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="materi-sekolah" className="mb-1 block text-xs text-[#4C5A55]">
                  Nama Sekolah (Opsional)
                </label>
                <input
                  id="materi-sekolah"
                  type="text"
                  value={formData.namaSekolah}
                  onChange={(e) => onFormChange({ ...formData, namaSekolah: e.target.value })}
                  placeholder="SMPN 1 Nusantara"
                  className="w-full rounded-lg border border-[#C9D0C8] px-3 py-1.5 text-sm"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-[#DFE3DE] bg-[#F8FAF9] px-3 py-2.5 text-xs font-medium text-[#141E1B]">
              <input
                type="checkbox"
                checked={formData.autoDownloadPpt}
                onChange={(e) => onFormChange({ ...formData, autoDownloadPpt: e.target.checked })}
                className="h-4 w-4 accent-[#0F5C4D]"
              />
              <span>Generate &amp; langsung unduh file PPT (.pptx)</span>
            </label>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg bg-[#FEF3F2] px-3 py-2 text-xs text-[#B42318]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={generating}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0F5C4D] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0B4A3E] disabled:opacity-65"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menyusun Slide PPT...
                </>
              ) : (
                <>
                  <Wand2 className="h-4 w-4" />
                  {formData.autoDownloadPpt ? 'Generate & Unduh PPT' : 'Generate Slide Materi'}
                </>
              )}
            </button>
          </div>
        </form>
      </aside>

      <section className="min-w-0">
        {!currentPackage ? (
          <div className="rounded-xl border border-[#DFE3DE] bg-white px-6 py-16 text-center sm:px-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8F1EE] text-[#0F5C4D]">
              <Presentation className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 className="mt-5 text-xl font-bold text-[#141E1B]">
              Presentasi Materi Ajar Siap Unduh (.pptx)
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#4C5A55]">
              Isi topik materi di panel kiri untuk menyusun deck PowerPoint lengkap berisi slide pembuka, poin inti, perbandingan dua kolom, aktivitas diskusi, rangkuman, dan catatan pembicara guru.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleLoadSample}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0F5C4D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B4A3E]"
              >
                <Sparkles className="h-4 w-4" />
                Muat Contoh Materi Ajar
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Toolbar */}
            <div className="flex flex-col gap-3 rounded-xl border border-[#DFE3DE] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h2 className="truncate text-base font-bold text-[#141E1B]">
                  {currentPackage.formData.judul}
                </h2>
                <p className="mt-0.5 text-xs text-[#6D7B76] tabular-nums">
                  {currentPackage.formData.mataPelajaran} · {currentPackage.formData.kelas} ·{' '}
                  {currentPackage.slides.length} slide
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadPpt(currentPackage)}
                  disabled={downloading}
                  className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[#0F5C4D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B4A3E] disabled:opacity-60"
                >
                  {downloading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  Unduh PPT (.pptx)
                </button>
              </div>
            </div>

            {/* Active 16:9 Slide Canvas Preview */}
            {activeSlide && (() => {
              const isTitleSlide = activeSlide.tipe === 'title' || safeIdx === 0;
              const hasImg = Boolean(activeSlide.imageDataUrl);
              const imgLeft = activeSlide.imagePosition === 'left';
              const slideNo = String(safeIdx + 1).padStart(2, '0');
              const kickerLabel =
                activeSlide.tipe === 'activity'
                  ? 'AKTIVITAS KELAS'
                  : activeSlide.tipe === 'summary'
                  ? 'RANGKUMAN & REFLEKSI'
                  : activeSlide.tipe === 'two-column'
                  ? 'PERBANDINGAN KONSEP'
                  : 'MATERI INTI';

              return (
                <div className="overflow-hidden rounded-2xl border border-[#DFE3DE] bg-white shadow-sm">
                  <div
                    className="relative flex aspect-[16/9] w-full flex-col justify-between overflow-hidden"
                    style={{
                      backgroundColor: isTitleSlide ? `#${theme.primary}` : `#${theme.surface}`,
                      color: isTitleSlide ? '#FFFFFF' : `#${theme.text}`,
                    }}
                  >
                    {isTitleSlide ? (
                      <>
                        {/* Modern layered cover accents */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-white/10"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -right-10 -bottom-24 h-56 w-56 rounded-full"
                          style={{ backgroundColor: `#${theme.accent}`, opacity: 0.16 }}
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 left-0 w-2.5"
                          style={{ backgroundColor: `#${theme.accent}` }}
                        />

                        <div
                          className={`relative z-10 grid flex-1 items-center gap-6 px-7 py-6 sm:px-11 sm:py-9 ${
                            hasImg ? 'grid-cols-12' : 'grid-cols-1'
                          }`}
                        >
                          <div className={hasImg ? 'col-span-7' : 'max-w-2xl'}>
                            <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-[10px] font-semibold tracking-wide text-white sm:text-xs">
                              {currentPackage.formData.jenjang} · {currentPackage.formData.fase} (
                              {currentPackage.formData.kelas}) · {currentPackage.formData.mataPelajaran}
                            </span>
                            <h3 className={`mt-3 font-bold leading-tight ${hasImg ? 'text-xl sm:text-3xl' : 'text-2xl sm:text-4xl'}`}>
                              {activeSlide.judul}
                            </h3>
                            <div
                              className="mt-3 h-1 w-16 rounded-full"
                              style={{ backgroundColor: `#${theme.accent}` }}
                            />
                            <p className="mt-3 text-xs text-white/90 sm:text-sm">
                              {activeSlide.subjudul || currentPackage.subjudul}
                            </p>
                            {activeSlide.poin.length > 0 && (
                              <ul className="mt-4 list-disc space-y-1 pl-4 text-[11px] text-white/85 sm:text-xs">
                                {activeSlide.poin.slice(0, 3).map((pt, i) => (
                                  <li key={i}>{pt}</li>
                                ))}
                              </ul>
                            )}
                          </div>

                          {hasImg && (
                            <div className="col-span-5 flex h-full max-h-[260px] flex-col overflow-hidden rounded-xl border border-white/40 bg-white/95 p-2 shadow-lg">
                              <img
                                src={activeSlide.imageDataUrl}
                                alt={activeSlide.imageCaption || activeSlide.judul}
                                className="min-h-0 flex-1 rounded-lg object-contain"
                              />
                              {activeSlide.imageCaption && (
                                <p className="mt-1.5 truncate text-center text-[10px] italic text-[#4C5A55]">
                                  {activeSlide.imageCaption}
                                </p>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="relative z-10 px-7 pb-4 text-[11px] font-semibold sm:px-11 sm:pb-6 sm:text-xs" style={{ color: `#${theme.accent}` }}>
                          {[currentPackage.formData.namaPenyusun, currentPackage.formData.namaSekolah]
                            .filter(Boolean)
                            .join(' · ') || 'Guru Pintar'}
                        </div>
                      </>
                    ) : (
                      <>
                        {/* Top slim accent bar */}
                        <div
                          aria-hidden="true"
                          className="h-1.5 w-full shrink-0"
                          style={{ backgroundColor: `#${theme.primary}` }}
                        />
                        {/* Subtle corner decorative arc */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-14 -right-14 h-36 w-36 rounded-full"
                          style={{ backgroundColor: `#${theme.accent}`, opacity: 0.45 }}
                        />

                        <div className="relative z-10 flex flex-1 flex-col justify-between px-6 pt-4 pb-3 sm:px-9 sm:pt-5 sm:pb-4">
                          {/* Modern Header */}
                          <div>
                            <div className="flex items-center gap-2.5">
                              <span
                                className="inline-flex h-6 min-w-[28px] items-center justify-center rounded-md px-1.5 font-mono text-[10px] font-bold text-white sm:text-[11px]"
                                style={{ backgroundColor: `#${theme.primary}` }}
                              >
                                {slideNo}
                              </span>
                              <span
                                className="text-[10px] font-bold tracking-[0.14em] sm:text-[11px]"
                                style={{ color: `#${theme.primary}` }}
                              >
                                {kickerLabel}
                              </span>
                            </div>
                            <h3 className="mt-1.5 text-lg font-bold leading-snug sm:text-2xl">
                              {activeSlide.judul}
                            </h3>
                            <div className="mt-2 flex items-center">
                              <div
                                className="h-1 w-16 rounded-l-full"
                                style={{ backgroundColor: `#${theme.primary}` }}
                              />
                              <div
                                className="h-0.5 flex-1 rounded-r-full"
                                style={{ backgroundColor: `#${theme.accent}` }}
                              />
                            </div>
                          </div>

                          {/* Body Area */}
                          <div className="my-auto py-3">
                            {hasImg ? (
                              <div className="grid grid-cols-12 items-center gap-3 sm:gap-4">
                                {imgLeft && (
                                  <div
                                    className="col-span-5 flex max-h-[215px] flex-col overflow-hidden rounded-xl border bg-white p-2 shadow-xs"
                                    style={{ borderColor: `#${theme.accent}` }}
                                  >
                                    <img
                                      src={activeSlide.imageDataUrl}
                                      alt={activeSlide.imageCaption || activeSlide.judul}
                                      className="min-h-0 flex-1 rounded-lg object-contain"
                                    />
                                    {activeSlide.imageCaption && (
                                      <p className="mt-1 truncate text-center text-[10px] italic text-[#4C5A55]">
                                        {activeSlide.imageCaption}
                                      </p>
                                    )}
                                  </div>
                                )}

                                <div className="col-span-7 flex flex-col justify-center gap-2">
                                  <div
                                    className="relative overflow-hidden rounded-xl border bg-white py-2.5 pr-3.5 pl-4.5 shadow-xs sm:py-3 sm:pr-4 sm:pl-5"
                                    style={{ borderColor: `#${theme.accent}` }}
                                  >
                                    <div
                                      aria-hidden="true"
                                      className="absolute inset-y-0 left-0 w-1.5"
                                      style={{ backgroundColor: `#${theme.primary}` }}
                                    />
                                    <ul className="list-disc space-y-1 pl-4 text-[11px] leading-snug sm:text-xs">
                                      {(activeSlide.tipe === 'two-column' && activeSlide.kolomKanan?.length
                                        ? [...activeSlide.poin, ...activeSlide.kolomKanan].slice(0, 6)
                                        : activeSlide.poin
                                      ).map((pt, i) => (
                                        <li key={i}>{pt}</li>
                                      ))}
                                    </ul>
                                  </div>
                                  {(activeSlide.contohKontekstual || activeSlide.aktivitasKelas) && (
                                    <div
                                      className="rounded-lg px-3 py-1.5 text-[10px] italic leading-snug sm:text-[11px]"
                                      style={{ backgroundColor: `#${theme.accent}` }}
                                    >
                                      {activeSlide.contohKontekstual || activeSlide.aktivitasKelas}
                                    </div>
                                  )}
                                </div>

                                {!imgLeft && (
                                  <div
                                    className="col-span-5 flex max-h-[215px] flex-col overflow-hidden rounded-xl border bg-white p-2 shadow-xs"
                                    style={{ borderColor: `#${theme.accent}` }}
                                  >
                                    <img
                                      src={activeSlide.imageDataUrl}
                                      alt={activeSlide.imageCaption || activeSlide.judul}
                                      className="min-h-0 flex-1 rounded-lg object-contain"
                                    />
                                    {activeSlide.imageCaption && (
                                      <p className="mt-1 truncate text-center text-[10px] italic text-[#4C5A55]">
                                        {activeSlide.imageCaption}
                                      </p>
                                    )}
                                  </div>
                                )}
                              </div>
                            ) : activeSlide.tipe === 'two-column' &&
                              activeSlide.kolomKanan &&
                              activeSlide.kolomKanan.length > 0 ? (
                              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                                {[
                                  { label: 'ASPEK PERTAMA', items: activeSlide.poin, topColor: `#${theme.primary}` },
                                  { label: 'ASPEK PEMBANDING', items: activeSlide.kolomKanan, topColor: `#${theme.muted}` },
                                ].map((col, cIdx) => (
                                  <div
                                    key={cIdx}
                                    className="overflow-hidden rounded-xl border bg-white shadow-xs"
                                    style={{ borderColor: `#${theme.accent}` }}
                                  >
                                    <div className="h-1.5 w-full" style={{ backgroundColor: col.topColor }} />
                                    <div className="p-3.5 sm:p-4">
                                      <p className="mb-2 text-[10px] font-bold tracking-[0.12em]" style={{ color: col.topColor }}>
                                        {col.label}
                                      </p>
                                      <ul className="list-disc space-y-1.5 pl-4 text-xs sm:text-[13px]">
                                        {col.items.map((pt, i) => (
                                          <li key={i}>{pt}</li>
                                        ))}
                                      </ul>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : activeSlide.tipe === 'activity' ? (
                              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:gap-4">
                                <div
                                  className="rounded-xl border bg-white p-4 shadow-xs sm:col-span-8 sm:p-5"
                                  style={{ borderColor: `#${theme.accent}` }}
                                >
                                  <p
                                    className="mb-3 text-[10px] font-bold tracking-[0.12em]"
                                    style={{ color: `#${theme.primary}` }}
                                  >
                                    LANGKAH AKTIVITAS SISWA
                                  </p>
                                  <ol className="space-y-2.5 text-xs sm:text-[13px]">
                                    {activeSlide.poin.map((pt, i) => (
                                      <li key={i} className="flex items-start gap-2.5">
                                        <span
                                          className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                                          style={{ backgroundColor: `#${theme.primary}` }}
                                        >
                                          {i + 1}
                                        </span>
                                        <span>{pt}</span>
                                      </li>
                                    ))}
                                  </ol>
                                </div>
                                <div
                                  className="flex flex-col justify-center rounded-xl p-4 text-white sm:col-span-4 sm:p-5"
                                  style={{ backgroundColor: `#${theme.primary}` }}
                                >
                                  <p
                                    className="mb-1.5 text-[10px] font-bold tracking-[0.12em]"
                                    style={{ color: `#${theme.accent}` }}
                                  >
                                    WAKTU &amp; PETUNJUK GURU
                                  </p>
                                  <div
                                    className="mb-2.5 h-0.5 w-10 rounded-full"
                                    style={{ backgroundColor: `#${theme.accent}` }}
                                  />
                                  <p className="text-xs leading-relaxed sm:text-[13px]">
                                    {activeSlide.aktivitasKelas ||
                                      activeSlide.contohKontekstual ||
                                      'Diskusikan bersama kelompok dan sampaikan hasilnya.'}
                                  </p>
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-3">
                                <div
                                  className="relative overflow-hidden rounded-xl border bg-white py-4 pr-5 pl-6 shadow-xs sm:py-5 sm:pr-6 sm:pl-7"
                                  style={{ borderColor: `#${theme.accent}` }}
                                >
                                  <div
                                    aria-hidden="true"
                                    className="absolute inset-y-0 left-0 w-1.5"
                                    style={{ backgroundColor: `#${theme.primary}` }}
                                  />
                                  <ul className="list-disc space-y-2 pl-4 text-xs sm:text-[15px]">
                                    {activeSlide.poin.map((pt, i) => (
                                      <li key={i}>{pt}</li>
                                    ))}
                                  </ul>
                                </div>
                                {activeSlide.contohKontekstual && (
                                  <div
                                    className="rounded-xl px-4 py-2.5 text-xs italic sm:text-[13px]"
                                    style={{ backgroundColor: `#${theme.accent}` }}
                                  >
                                    {activeSlide.contohKontekstual}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Modern Footer */}
                          <div
                            className="flex items-center justify-between border-t pt-2 text-[10px] sm:text-xs"
                            style={{
                              borderColor: `#${theme.accent}`,
                              color: `#${theme.muted}`,
                            }}
                          >
                            <span className="truncate">
                              {currentPackage.formData.mataPelajaran} · {currentPackage.formData.kelas} ·{' '}
                              {currentPackage.formData.namaSekolah || 'Guru Pintar'}
                            </span>
                            <span
                              className="shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold tabular-nums"
                              style={{
                                backgroundColor: `#${theme.accent}`,
                                color: `#${theme.primary}`,
                              }}
                            >
                              {safeIdx + 1} / {currentPackage.slides.length}
                            </span>
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Slide navigation controls */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EFEFE9] bg-[#FAFBF9] px-4 py-3">
                    <button
                      type="button"
                      disabled={safeIdx === 0}
                      onClick={() => setActiveSlideIdx((v) => Math.max(0, v - 1))}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#C9D0C8] bg-white px-3 py-1.5 text-xs font-medium text-[#141E1B] hover:border-[#0F5C4D] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Sebelumnya
                    </button>
                    <span className="text-xs font-medium text-[#4C5A55] tabular-nums">
                      Slide {safeIdx + 1} dari {currentPackage.slides.length}
                    </span>
                    <button
                      type="button"
                      disabled={safeIdx >= currentPackage.slides.length - 1}
                      onClick={() =>
                        setActiveSlideIdx((v) => Math.min(currentPackage.slides.length - 1, v + 1))
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#C9D0C8] bg-white px-3 py-1.5 text-xs font-medium text-[#141E1B] hover:border-[#0F5C4D] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      Berikutnya
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* Thumbnail Strip */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {currentPackage.slides.map((s, idx) => (
                <button
                  key={`${s.nomor}-${idx}`}
                  type="button"
                  onClick={() => setActiveSlideIdx(idx)}
                  className={`flex w-36 shrink-0 cursor-pointer flex-col rounded-lg border p-2.5 text-left transition-colors ${
                    idx === safeIdx
                      ? 'border-[#0F5C4D] bg-[#E8F1EE]/60'
                      : 'border-[#DFE3DE] bg-white hover:border-[#9AA6A0]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#6D7B76] tabular-nums">
                    <span>Slide {idx + 1}</span>
                    {s.imageDataUrl && <ImagePlus className="h-3 w-3 text-[#0F5C4D]" aria-label="Berisi gambar" />}
                  </div>
                  <span className="mt-1 line-clamp-2 text-xs font-semibold text-[#141E1B]">
                    {s.judul}
                  </span>
                </button>
              ))}
            </div>

            {/* Optional Slide Image + Title Edit + Speaker Notes */}
            {activeSlide && (
              <div className="space-y-4 rounded-xl border border-[#DFE3DE] bg-white p-5">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label
                      htmlFor="quick-slide-title"
                      className="mb-1 block text-xs font-semibold text-[#33403B]"
                    >
                      Sunting Judul Slide Ini
                    </label>
                    <input
                      id="quick-slide-title"
                      type="text"
                      value={activeSlide.judul}
                      onChange={(e) => handleUpdateSlideTitle(e.target.value)}
                      className="w-full rounded-lg border border-[#C9D0C8] px-3 py-2 text-sm text-[#141E1B]"
                    />
                  </div>
                  <div>
                    <p className="mb-1 text-xs font-semibold text-[#33403B]">
                      Catatan Guru (Speaker Notes PPT)
                    </p>
                    <p className="rounded-lg border border-[#EFEFE9] bg-[#FAFBF9] px-3 py-2 text-xs leading-relaxed text-[#4C5A55]">
                      {activeSlide.catatanGuru || 'Tidak ada catatan khusus untuk slide ini.'}
                    </p>
                  </div>
                </div>

                {/* Optional Image Upload Panel */}
                <div className="border-t border-[#EFEFE9] pt-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold text-[#141E1B]">
                        Gambar Slide (Opsional)
                      </p>
                      <p className="mt-0.5 text-xs text-[#6D7B76]">
                        {activeSlide.saranGambar
                          ? `Saran visual: ${activeSlide.saranGambar}`
                          : 'Tambahkan foto, diagram, atau ilustrasi (PNG, JPG, WebP) bila dibutuhkan pada slide ini.'}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleImageFileSelected}
                        className="hidden"
                        aria-label="Pilih file gambar untuk slide"
                      />
                      <button
                        type="button"
                        disabled={imageUploading}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#0F5C4D] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F5C4D] transition-colors hover:bg-[#E8F1EE] disabled:opacity-60"
                      >
                        {imageUploading ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <ImagePlus className="h-3.5 w-3.5" />
                        )}
                        <span>{activeSlide.imageDataUrl ? 'Ganti Gambar' : 'Tambah Gambar'}</span>
                      </button>
                      {activeSlide.imageDataUrl && (
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#F5C6C3] bg-white px-2.5 py-1.5 text-xs font-medium text-[#B42318] hover:bg-[#FEF3F2]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Hapus</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {activeSlide.imageDataUrl && (
                    <div className="mt-3 grid grid-cols-1 items-center gap-3 rounded-lg border border-[#EFEFE9] bg-[#FAFBF9] p-3 sm:grid-cols-12">
                      <div className="flex items-center gap-3 sm:col-span-4">
                        <img
                          src={activeSlide.imageDataUrl}
                          alt="Pratinjau gambar slide"
                          className="h-14 w-20 shrink-0 rounded-md border border-[#DFE3DE] bg-white object-contain"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-[#141E1B]">
                            {activeSlide.imageName || 'gambar-slide.jpg'}
                          </p>
                          <p className="text-[11px] text-[#6D7B76]">
                            Tertanam di .pptx
                          </p>
                        </div>
                      </div>
                      <div className="sm:col-span-5">
                        <label htmlFor="slide-img-caption" className="mb-1 block text-[11px] font-medium text-[#4C5A55]">
                          Keterangan Gambar (Opsional)
                        </label>
                        <input
                          id="slide-img-caption"
                          type="text"
                          value={activeSlide.imageCaption || ''}
                          onChange={(e) => updateActiveSlide({ imageCaption: e.target.value })}
                          placeholder="Contoh: Diagram organ"
                          className="w-full rounded-lg border border-[#C9D0C8] bg-white px-2.5 py-1.5 text-xs text-[#141E1B]"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <span className="mb-1 block text-[11px] font-medium text-[#4C5A55]">
                          Posisi Gambar
                        </span>
                        <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#EFEFE9] p-0.5">
                          <button
                            type="button"
                            onClick={() => updateActiveSlide({ imagePosition: 'left' })}
                            className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-md py-1 text-[11px] font-medium ${
                              activeSlide.imagePosition === 'left'
                                ? 'bg-white text-[#141E1B] shadow-xs'
                                : 'text-[#4C5A55]'
                            }`}
                          >
                            <AlignLeft className="h-3 w-3" />
                            Kiri
                          </button>
                          <button
                            type="button"
                            onClick={() => updateActiveSlide({ imagePosition: 'right' })}
                            className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-md py-1 text-[11px] font-medium ${
                              activeSlide.imagePosition !== 'left'
                                ? 'bg-white text-[#141E1B] shadow-xs'
                                : 'text-[#4C5A55]'
                            }`}
                          >
                            <AlignRight className="h-3 w-3" />
                            Kanan
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
