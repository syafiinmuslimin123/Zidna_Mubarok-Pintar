import { useState } from 'react';
import {
  AlertCircle,
  ClipboardList,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Loader2,
  Printer,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  FASE_BY_JENJANG,
  JENIS_EVALUASI_OPTIONS,
  JENJANG_OPTIONS,
  MAPEL_BY_JENJANG,
  SAMPLE_TOPICS,
} from '../data/curriculum';
import { createSampleBankSoalPackage } from '../data/samples';
import { BankSoalFormData, BankSoalPackage, Jenjang, JenisEvaluasi } from '../types/perangkat';
import { downloadBankSoalCsv, downloadBankSoalWord } from '../utils/bankSoalExporter';
import { computeCognitiveDistribution, validateTopicTitle } from '../utils/validators';

type BankSoalTab = 'kisi' | 'pg' | 'uraian' | 'kunci' | 'lengkap';

interface BankSoalViewProps {
  formData: BankSoalFormData;
  currentPackage: BankSoalPackage | null;
  onFormChange: (next: BankSoalFormData) => void;
  onPackageChange: (pkg: BankSoalPackage) => void;
  onToast: (msg: string) => void;
}

export function BankSoalView({
  formData,
  currentPackage,
  onFormChange,
  onPackageChange,
  onToast,
}: BankSoalViewProps) {
  const [activeTab, setActiveTab] = useState<BankSoalTab>('kisi');
  const [generating, setGenerating] = useState(false);
  const [showKeyInline, setShowKeyInline] = useState(true);
  const [error, setError] = useState('');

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
      const res = await fetch('/api/generate-bank-soal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formData }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || 'Gagal menyusun Bank Soal.');

      const now = new Date().toISOString();
      const newPkg: BankSoalPackage = {
        id:
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `bs-${Date.now()}`,
        createdAt: now,
        updatedAt: now,
        formData: { ...formData },
        petunjukUmum: json.data.petunjukUmum || '',
        kisiKisi: json.data.kisiKisi || [],
        pilihanGanda: json.data.pilihanGanda || [],
        uraian: json.data.uraian || [],
        rumusNilaiAkhir: json.data.rumusNilaiAkhir || '',
      };
      onPackageChange(newPkg);
      setActiveTab('kisi');
      onToast('Bank Soal & Kisi-kisi siap digunakan.');
    } catch (errObj) {
      setError(errObj instanceof Error ? errObj.message : 'Gagal menyusun Bank Soal.');
    } finally {
      setGenerating(false);
    }
  };

  const handleLoadSample = () => {
    const sample = createSampleBankSoalPackage();
    onFormChange(sample.formData);
    onPackageChange(sample);
    setActiveTab('kisi');
    setError('');
    onToast('Contoh Bank Soal lengkap (Kisi-kisi, PG, Uraian) dimuat.');
  };

  const dist = currentPackage ? computeCognitiveDistribution(currentPackage) : null;

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)] xl:grid-cols-[360px_minmax(0,1fr)]">
      <aside className="no-print lg:sticky lg:top-24">
        <form
          onSubmit={handleGenerate}
          className="rounded-xl border border-[#DFE3DE] bg-white p-5 sm:p-6"
        >
          <div className="mb-5">
            <h1 className="text-xl font-bold tracking-tight text-[#141E1B]">
              Susun Bank Soal
            </h1>
            <p className="mt-1 text-sm text-[#4C5A55]">
              Buat Kisi-kisi Soal, butir Pilihan Ganda, Uraian HOTS, serta kunci jawaban dan pedoman penskoran.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="bs-judul" className="mb-1.5 block text-sm font-semibold text-[#141E1B]">
                Topik / Cakupan Materi
              </label>
              <textarea
                id="bs-judul"
                rows={2}
                value={formData.judul}
                onChange={(e) => {
                  onFormChange({ ...formData, judul: e.target.value });
                  if (error) setError('');
                }}
                placeholder="Contoh: Sistem Pencernaan Manusia dan Zat Makanan"
                className="w-full resize-none rounded-lg border border-[#C9D0C8] bg-[#FAFBF9] px-3.5 py-2.5 text-sm focus:border-[#0F5C4D] focus:bg-white"
              />
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6D7B76]">
                <span>Contoh:</span>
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
                <label htmlFor="bs-jenjang" className="mb-1 block text-xs font-semibold text-[#33403B]">
                  Jenjang
                </label>
                <select
                  id="bs-jenjang"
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
                <label htmlFor="bs-kelas" className="mb-1 block text-xs font-semibold text-[#33403B]">
                  Fase &amp; Kelas
                </label>
                <select
                  id="bs-kelas"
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
              <label htmlFor="bs-mapel" className="mb-1 block text-xs font-semibold text-[#33403B]">
                Mata Pelajaran
              </label>
              <input
                id="bs-mapel"
                type="text"
                list="bs-mapel-list"
                value={formData.mataPelajaran}
                onChange={(e) => onFormChange({ ...formData, mataPelajaran: e.target.value })}
                className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3 py-2 text-sm"
              />
              <datalist id="bs-mapel-list">
                {mapelPresets.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            </div>

            <div>
              <label htmlFor="bs-jenis" className="mb-1 block text-xs font-semibold text-[#33403B]">
                Jenis Evaluasi
              </label>
              <select
                id="bs-jenis"
                value={formData.jenisEvaluasi}
                onChange={(e) =>
                  onFormChange({ ...formData, jenisEvaluasi: e.target.value as JenisEvaluasi })
                }
                className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3 py-2 text-sm"
              >
                {JENIS_EVALUASI_OPTIONS.map((j) => (
                  <option key={j} value={j}>
                    {j}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="bs-pg" className="mb-1 block text-xs font-semibold text-[#33403B]">
                  Jumlah PG
                </label>
                <select
                  id="bs-pg"
                  value={formData.jumlahPg}
                  onChange={(e) => onFormChange({ ...formData, jumlahPg: Number(e.target.value) })}
                  className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3 py-2 text-sm tabular-nums"
                >
                  {[5, 10, 15, 20].map((n) => (
                    <option key={n} value={n}>
                      {n} Butir PG
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="bs-uraian" className="mb-1 block text-xs font-semibold text-[#33403B]">
                  Jumlah Uraian
                </label>
                <select
                  id="bs-uraian"
                  value={formData.jumlahUraian}
                  onChange={(e) => onFormChange({ ...formData, jumlahUraian: Number(e.target.value) })}
                  className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3 py-2 text-sm tabular-nums"
                >
                  {[3, 5, 8, 10].map((n) => (
                    <option key={n} value={n}>
                      {n} Uraian
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="bs-hots" className="mb-1 block text-xs font-semibold text-[#33403B]">
                Komposisi Level Kognitif
              </label>
              <select
                id="bs-hots"
                value={formData.komposisiHots}
                onChange={(e) =>
                  onFormChange({
                    ...formData,
                    komposisiHots: e.target.value as BankSoalFormData['komposisiHots'],
                  })
                }
                className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3 py-2 text-sm"
              >
                <option value="Seimbang (L1 30% / L2 40% / L3 30%)">
                  Seimbang (L1 30% / L2 40% / L3 30%)
                </option>
                <option value="Penguasaan Konsep (L1 50% / L2 35% / L3 15%)">
                  Penguasaan Konsep (L1 50% / L2 35% / L3 15%)
                </option>
                <option value="Berbasis HOTS (L1 20% / L2 35% / L3 45%)">
                  Berbasis HOTS (L1 20% / L2 35% / L3 45%)
                </option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="bs-waktu" className="mb-1 block text-xs text-[#4C5A55]">
                  Alokasi Waktu
                </label>
                <input
                  id="bs-waktu"
                  type="text"
                  value={formData.alokasiWaktu}
                  onChange={(e) => onFormChange({ ...formData, alokasiWaktu: e.target.value })}
                  className="w-full rounded-lg border border-[#C9D0C8] px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="bs-sekolah" className="mb-1 block text-xs text-[#4C5A55]">
                  Nama Sekolah
                </label>
                <input
                  id="bs-sekolah"
                  type="text"
                  value={formData.namaSekolah}
                  onChange={(e) => onFormChange({ ...formData, namaSekolah: e.target.value })}
                  placeholder="Opsional"
                  className="w-full rounded-lg border border-[#C9D0C8] px-3 py-1.5 text-sm"
                />
              </div>
            </div>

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
                  Menyusun Bank Soal...
                </>
              ) : (
                <>
                  <Wand2 className="h-4 w-4" />
                  Generate Bank Soal &amp; Kisi-kisi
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
              <ClipboardList className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 className="mt-5 text-xl font-bold text-[#141E1B]">
              Bank Soal, Kisi-kisi, PG &amp; Uraian Siap Cetak
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#4C5A55]">
              Susun paket evaluasi lengkap mulai dari matriks Kisi-kisi Soal, butir Pilihan Ganda, Uraian berbasis stimulus, hingga kunci jawaban dan pedoman penskoran.
            </p>
            <button
              type="button"
              onClick={handleLoadSample}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0F5C4D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B4A3E]"
            >
              <Sparkles className="h-4 w-4" />
              Muat Contoh Bank Soal
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Toolbar */}
            <div className="no-print space-y-3 rounded-xl border border-[#DFE3DE] bg-white p-4">
              <div
                role="tablist"
                aria-label="Tampilan Bank Soal"
                className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EFEFE9] p-1"
              >
                {(
                  [
                    ['kisi', 'Kisi-Kisi'],
                    ['pg', `Soal PG (${currentPackage.pilihanGanda.length})`],
                    ['uraian', `Uraian (${currentPackage.uraian.length})`],
                    ['kunci', 'Kunci & Skor'],
                    ['lengkap', 'Lengkap'],
                  ] as Array<[BankSoalTab, string]>
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === id}
                    onClick={() => setActiveTab(id)}
                    className={`cursor-pointer whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      activeTab === id
                        ? 'bg-white text-[#141E1B] shadow-xs'
                        : 'text-[#4C5A55] hover:text-[#141E1B]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-3 border-t border-[#EFEFE9] pt-3 xl:flex-row xl:items-center xl:justify-between">
                {dist && (
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6D7B76] tabular-nums">
                    <span className="font-medium text-[#33403B]">Total: {dist.total} soal</span>
                    <span aria-hidden="true">·</span>
                    <span>L1: {dist.l1}</span>
                    <span aria-hidden="true">·</span>
                    <span>L2: {dist.l2}</span>
                    <span aria-hidden="true">·</span>
                    <span>L3/HOTS: {dist.l3}</span>
                    <span aria-hidden="true">·</span>
                    <span>Skor Uraian: {dist.totalSkorUraian}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowKeyInline((v) => !v)}
                    className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#C9D0C8] bg-white px-3 py-1.5 text-xs font-medium text-[#33403B] hover:border-[#0F5C4D]"
                  >
                    {showKeyInline ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {showKeyInline ? 'Sembunyikan Kunci' : 'Tampilkan Kunci'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      downloadBankSoalCsv(currentPackage);
                      onToast('CSV Kisi-kisi berhasil diunduh.');
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#C9D0C8] bg-white px-3 py-1.5 text-xs font-medium text-[#33403B] hover:border-[#0F5C4D]"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5" />
                    CSV Kisi-kisi
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#C9D0C8] bg-white px-3 py-1.5 text-xs font-medium text-[#33403B] hover:border-[#0F5C4D]"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Cetak
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      downloadBankSoalWord(currentPackage, {
                        includeKisi: true,
                        includeKey: showKeyInline,
                      });
                      onToast(
                        showKeyInline
                          ? 'Word Bank Soal lengkap kunci berhasil diunduh.'
                          : 'Word Naskah Siswa (tanpa kunci) berhasil diunduh.'
                      );
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0F5C4D] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0B4A3E]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Unduh Word (.doc)
                  </button>
                </div>
              </div>
            </div>

            {/* Paper preview */}
            <article className="print-sheet doc-paper rounded-xl border border-[#DFE3DE] bg-white p-6 sm:p-10">
              <div className="mb-6 border-b-2 border-[#0F5C4D] pb-4 text-center">
                <p className="font-sans text-xs font-semibold tracking-[0.1em] text-[#0F5C4D]">
                  {currentPackage.formData.jenisEvaluasi}
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#141E1B] sm:text-2xl">
                  {currentPackage.formData.judul}
                </h2>
                <p className="mt-1 font-sans text-xs text-[#4C5A55]">
                  {currentPackage.formData.namaSekolah || 'Satuan Pendidikan'} ·{' '}
                  {currentPackage.formData.mataPelajaran} · {currentPackage.formData.fase} (
                  {currentPackage.formData.kelas}) · {currentPackage.formData.alokasiWaktu}
                </p>
              </div>

              {(activeTab === 'kisi' || activeTab === 'lengkap') && (
                <div className="mb-8">
                  <h3 className="mb-3 border-b border-[#DFE3DE] pb-1.5 font-sans text-base font-bold text-[#0F5C4D]">
                    Kisi-Kisi Penulisan Soal
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="doc-table">
                      <thead>
                        <tr>
                          <th className="w-[6%] text-center">No</th>
                          <th className="w-[10%]">Kode TP</th>
                          <th className="w-[18%]">Materi Pokok</th>
                          <th className="w-[34%]">Indikator Soal</th>
                          <th className="w-[14%]">Level</th>
                          <th className="w-[11%]">Bentuk</th>
                          <th className="w-[7%] text-center">No.</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentPackage.kisiKisi.map((row) => (
                          <tr key={`${row.nomor}-${row.bentukSoal}`}>
                            <td className="text-center font-mono text-xs tabular-nums">
                              {row.nomor}
                            </td>
                            <td className="font-mono text-xs font-semibold">{row.kodeTp}</td>
                            <td>{row.materiPokok}</td>
                            <td>{row.indikatorSoal}</td>
                            <td className="text-xs">{row.levelKognitif}</td>
                            <td className="text-xs">{row.bentukSoal}</td>
                            <td className="text-center font-mono text-xs tabular-nums">
                              {row.nomorSoal}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {(activeTab === 'pg' || activeTab === 'lengkap') && (
                <div className="mb-8">
                  <h3 className="mb-2 border-b border-[#DFE3DE] pb-1.5 font-sans text-base font-bold text-[#0F5C4D]">
                    A. Soal Pilihan Ganda
                  </h3>
                  <p className="mb-4 font-sans text-xs text-[#4C5A55]">
                    <strong>Petunjuk:</strong> {currentPackage.petunjukUmum}
                  </p>
                  <div className="space-y-5">
                    {currentPackage.pilihanGanda.map((q) => (
                      <div key={q.nomor} className="print-avoid-break">
                        {q.stimulus && (
                          <p className="mb-2 rounded-lg border border-[#DFE3DE] bg-[#F7FAF8] p-3 text-sm italic text-[#2D3834]">
                            {q.stimulus}
                          </p>
                        )}
                        <p className="text-[15px]">
                          <strong className="font-sans tabular-nums">{q.nomor}.</strong>{' '}
                          {q.pertanyaan}{' '}
                          <span className="font-sans text-xs text-[#6D7B76]">
                            ({q.levelKognitif})
                          </span>
                        </p>
                        <div className="mt-1.5 grid grid-cols-1 gap-1 pl-6 font-sans text-sm text-[#2D3834]">
                          {q.opsi.map((o) => {
                            const isCorrect = showKeyInline && o.label === q.kunciJawaban;
                            return (
                              <p
                                key={o.label}
                                className={
                                  isCorrect ? 'font-semibold text-[#0F5C4D]' : undefined
                                }
                              >
                                <span className="font-semibold">{o.label}.</span> {o.teks}
                                {isCorrect && ' (Kunci)'}
                              </p>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(activeTab === 'uraian' || activeTab === 'lengkap') && (
                <div className="mb-8">
                  <h3 className="mb-3 border-b border-[#DFE3DE] pb-1.5 font-sans text-base font-bold text-[#0F5C4D]">
                    B. Soal Uraian / Esai
                  </h3>
                  <div className="space-y-5">
                    {currentPackage.uraian.map((q) => (
                      <div key={q.nomor} className="print-avoid-break">
                        {q.stimulus && (
                          <p className="mb-2 rounded-lg border border-[#DFE3DE] bg-[#F7FAF8] p-3 text-sm italic text-[#2D3834]">
                            {q.stimulus}
                          </p>
                        )}
                        <p className="text-[15px]">
                          <strong className="font-sans tabular-nums">{q.nomor}.</strong>{' '}
                          {q.pertanyaan}{' '}
                          <span className="font-sans text-xs text-[#6D7B76] tabular-nums">
                            ({q.levelKognitif} · Skor maks. {q.bobotSkor})
                          </span>
                        </p>
                        {showKeyInline && (
                          <div className="mt-2 rounded-lg border border-[#DCE6DF] bg-[#F7FAF8] p-3 font-sans text-xs text-[#33403B]">
                            <p>
                              <strong>Kunci Jawaban:</strong> {q.kunciJawaban}
                            </p>
                            <p className="mt-1">
                              <strong>Pedoman Penskoran:</strong> {q.pedomanPenskoran}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(activeTab === 'kunci' || activeTab === 'lengkap') && (
                <div>
                  <h3 className="mb-3 border-b border-[#DFE3DE] pb-1.5 font-sans text-base font-bold text-[#0F5C4D]">
                    Kunci Jawaban &amp; Pedoman Penskoran
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="doc-table mb-5">
                      <thead>
                        <tr>
                          <th className="w-[7%] text-center">No</th>
                          <th className="w-[10%] text-center">Kunci</th>
                          <th className="w-[17%]">Level</th>
                          <th>Pembahasan</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentPackage.pilihanGanda.map((q) => (
                          <tr key={q.nomor}>
                            <td className="text-center font-mono text-xs tabular-nums">
                              {q.nomor}
                            </td>
                            <td className="text-center font-mono text-xs font-bold text-[#0F5C4D]">
                              {q.kunciJawaban}
                            </td>
                            <td className="text-xs">{q.levelKognitif}</td>
                            <td>{q.pembahasan}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="doc-table">
                      <thead>
                        <tr>
                          <th className="w-[7%] text-center">No</th>
                          <th className="w-[10%] text-center">Skor</th>
                          <th className="w-[44%]">Kunci Jawaban Uraian</th>
                          <th>Pedoman Penskoran</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentPackage.uraian.map((q) => (
                          <tr key={q.nomor}>
                            <td className="text-center font-mono text-xs tabular-nums">
                              {q.nomor}
                            </td>
                            <td className="text-center font-mono text-xs tabular-nums">
                              {q.bobotSkor}
                            </td>
                            <td>{q.kunciJawaban}</td>
                            <td>{q.pedomanPenskoran}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="mt-4 rounded-lg border border-[#DFE3DE] bg-[#F7FAF8] p-3 font-sans text-xs text-[#141E1B]">
                    <strong>Rumus Nilai Akhir:</strong> {currentPackage.rumusNilaiAkhir}
                  </p>
                </div>
              )}
            </article>
          </div>
        )}
      </section>
    </div>
  );
}
