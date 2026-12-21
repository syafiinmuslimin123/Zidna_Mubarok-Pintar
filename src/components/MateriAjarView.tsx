import { useState } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Presentation,
  Sparkles,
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
import { Jenjang, MateriAjarPackage, MateriFormData, MateriTheme } from '../types/perangkat';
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
  const [error, setError] = useState('');
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);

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

  const handleUpdateSlideTitle = (newTitle: string) => {
    if (!currentPackage) return;
    const nextSlides = currentPackage.slides.map((s, idx) =>
      idx === safeIdx ? { ...s, judul: newTitle } : s
    );
    onPackageChange({ ...currentPackage, updatedAt: new Date().toISOString(), slides: nextSlides });
  };

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)] xl:grid-cols-[360px_minmax(0,1fr)]">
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
                  className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3 py-2 text-sm"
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
                  className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3 py-2 text-sm"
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

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="materi-slide" className="mb-1 block text-xs font-semibold text-[#33403B]">
                  Jumlah Slide
                </label>
                <select
                  id="materi-slide"
                  value={formData.jumlahSlide}
                  onChange={(e) => onFormChange({ ...formData, jumlahSlide: Number(e.target.value) })}
                  className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3 py-2 text-sm tabular-nums"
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
                  className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3 py-2 text-sm"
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
            {activeSlide && (
              <div className="overflow-hidden rounded-xl border border-[#DFE3DE] bg-white shadow-xs">
                <div
                  className="relative flex aspect-[16/9] w-full flex-col justify-between overflow-hidden p-6 sm:p-10"
                  style={{
                    backgroundColor:
                      activeSlide.tipe === 'title' || safeIdx === 0
                        ? `#${theme.primary}`
                        : `#${theme.surface}`,
                    color:
                      activeSlide.tipe === 'title' || safeIdx === 0
                        ? '#FFFFFF'
                        : `#${theme.text}`,
                  }}
                >
                  {activeSlide.tipe === 'title' || safeIdx === 0 ? (
                    <>
                      <div className="my-auto max-w-2xl">
                        <p
                          className="text-xs font-semibold tracking-wide sm:text-sm"
                          style={{ color: `#${theme.accent}` }}
                        >
                          {currentPackage.formData.jenjang} · {currentPackage.formData.fase} (
                          {currentPackage.formData.kelas}) · {currentPackage.formData.mataPelajaran}
                        </p>
                        <h3 className="mt-3 text-2xl font-bold leading-tight sm:text-4xl">
                          {activeSlide.judul}
                        </h3>
                        <p className="mt-3 text-sm text-white/90 sm:text-base">
                          {activeSlide.subjudul || currentPackage.subjudul}
                        </p>
                        {activeSlide.poin.length > 0 && (
                          <ul className="mt-5 list-disc space-y-1.5 pl-5 text-xs text-white/85 sm:text-sm">
                            {activeSlide.poin.slice(0, 3).map((pt, i) => (
                              <li key={i}>{pt}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                      <p className="text-xs" style={{ color: `#${theme.accent}` }}>
                        {[currentPackage.formData.namaPenyusun, currentPackage.formData.namaSekolah]
                          .filter(Boolean)
                          .join(' · ') || 'Guru Pintar'}
                      </p>
                    </>
                  ) : (
                    <>
                      <div>
                        <p
                          className="text-[11px] font-semibold sm:text-xs"
                          style={{ color: `#${theme.primary}` }}
                        >
                          Slide {safeIdx + 1} ·{' '}
                          {activeSlide.tipe === 'activity'
                            ? 'Aktivitas Kelas'
                            : activeSlide.tipe === 'summary'
                            ? 'Rangkuman'
                            : 'Materi Inti'}
                        </p>
                        <h3 className="mt-1 text-lg font-bold leading-snug sm:text-2xl">
                          {activeSlide.judul}
                        </h3>
                        <div
                          className="mt-2 h-0.5 w-full"
                          style={{ backgroundColor: `#${theme.accent}` }}
                        />
                      </div>

                      <div className="my-auto py-3">
                        {activeSlide.tipe === 'two-column' &&
                        activeSlide.kolomKanan &&
                        activeSlide.kolomKanan.length > 0 ? (
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                            <div
                              className="rounded-lg border bg-white p-3.5 sm:p-5"
                              style={{ borderColor: `#${theme.accent}` }}
                            >
                              <ul className="list-disc space-y-1.5 pl-4 text-xs sm:text-sm">
                                {activeSlide.poin.map((pt, i) => (
                                  <li key={i}>{pt}</li>
                                ))}
                              </ul>
                            </div>
                            <div
                              className="rounded-lg border bg-white p-3.5 sm:p-5"
                              style={{ borderColor: `#${theme.accent}` }}
                            >
                              <ul className="list-disc space-y-1.5 pl-4 text-xs sm:text-sm">
                                {activeSlide.kolomKanan.map((pt, i) => (
                                  <li key={i}>{pt}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        ) : activeSlide.tipe === 'activity' ? (
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:gap-4">
                            <div
                              className="rounded-lg border bg-white p-4 sm:col-span-8 sm:p-5"
                              style={{ borderColor: `#${theme.accent}` }}
                            >
                              <p
                                className="mb-2 text-xs font-semibold"
                                style={{ color: `#${theme.primary}` }}
                              >
                                Langkah Aktivitas
                              </p>
                              <ol className="list-decimal space-y-1.5 pl-4 text-xs sm:text-sm">
                                {activeSlide.poin.map((pt, i) => (
                                  <li key={i}>{pt}</li>
                                ))}
                              </ol>
                            </div>
                            <div
                              className="rounded-lg p-4 text-white sm:col-span-4 sm:p-5"
                              style={{ backgroundColor: `#${theme.primary}` }}
                            >
                              <p
                                className="mb-1.5 text-xs font-semibold"
                                style={{ color: `#${theme.accent}` }}
                              >
                                Petunjuk Waktu
                              </p>
                              <p className="text-xs leading-relaxed sm:text-sm">
                                {activeSlide.aktivitasKelas ||
                                  activeSlide.contohKontekstual ||
                                  'Diskusikan bersama kelompok dan sampaikan hasilnya.'}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <div
                              className="rounded-lg border bg-white p-4 sm:p-6"
                              style={{ borderColor: `#${theme.accent}` }}
                            >
                              <ul className="list-disc space-y-2 pl-5 text-xs sm:text-base">
                                {activeSlide.poin.map((pt, i) => (
                                  <li key={i}>{pt}</li>
                                ))}
                              </ul>
                            </div>
                            {activeSlide.contohKontekstual && (
                              <div
                                className="rounded-lg px-4 py-2.5 text-xs italic sm:text-sm"
                                style={{ backgroundColor: `#${theme.accent}` }}
                              >
                                {activeSlide.contohKontekstual}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <div
                        className="flex items-center justify-between border-t pt-2 text-[10px] sm:text-xs"
                        style={{
                          borderColor: `#${theme.accent}`,
                          color: `#${theme.muted}`,
                        }}
                      >
                        <span className="truncate">
                          {currentPackage.formData.mataPelajaran} · {currentPackage.formData.kelas}
                        </span>
                        <span className="tabular-nums">
                          {safeIdx + 1} / {currentPackage.slides.length}
                        </span>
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
            )}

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
                  <span className="text-[11px] font-mono text-[#6D7B76] tabular-nums">
                    Slide {idx + 1}
                  </span>
                  <span className="mt-1 line-clamp-2 text-xs font-semibold text-[#141E1B]">
                    {s.judul}
                  </span>
                </button>
              ))}
            </div>

            {/* Speaker Notes & Quick Edit */}
            {activeSlide && (
              <div className="rounded-xl border border-[#DFE3DE] bg-white p-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
