import { useState } from 'react';
import { ChevronDown, ChevronUp, FileCheck2, Loader2, Wand2 } from 'lucide-react';
import {
  FASE_BY_JENJANG,
  JENJANG_OPTIONS,
  MAPEL_BY_JENJANG,
  MODEL_PEMBELAJARAN_OPTIONS,
  PART_META,
  SAMPLE_TOPICS,
} from '../data/curriculum';
import { DocumentPartKey, Jenjang, ModelPembelajaran, PerangkatFormData } from '../types/perangkat';

interface GeneratorFormProps {
  formData: PerangkatFormData;
  isGenerating: boolean;
  onChange: (next: PerangkatFormData) => void;
  onSubmit: () => void;
}

const PART_ORDER: DocumentPartKey[] = ['modulAjar', 'cp', 'protaPromes', 'lkpd', 'asesmen'];

export function GeneratorForm({
  formData,
  isGenerating,
  onChange,
  onSubmit,
}: GeneratorFormProps) {
  const [showIdentity, setShowIdentity] = useState(false);
  const [validationError, setValidationError] = useState('');

  const faseOptions = FASE_BY_JENJANG[formData.jenjang];
  const mapelPresets = MAPEL_BY_JENJANG[formData.jenjang];
  const selectedCount = PART_ORDER.filter((k) => formData.selectedParts[k]).length;

  const handleJenjangChange = (jenjang: Jenjang) => {
    const firstFase = FASE_BY_JENJANG[jenjang][0];
    const firstMapel = MAPEL_BY_JENJANG[jenjang][0];
    onChange({
      ...formData,
      jenjang,
      fase: firstFase.fase,
      kelas: firstFase.kelas,
      alokasiWaktu: firstFase.durasiJp,
      mataPelajaran: firstMapel,
    });
  };

  const handleKelasChange = (kelasValue: string) => {
    const match = faseOptions.find((item) => item.kelas === kelasValue);
    if (!match) return;
    onChange({
      ...formData,
      kelas: match.kelas,
      fase: match.fase,
      alokasiWaktu: match.durasiJp,
    });
  };

  const togglePart = (key: DocumentPartKey) => {
    onChange({
      ...formData,
      selectedParts: {
        ...formData.selectedParts,
        [key]: !formData.selectedParts[key],
      },
    });
  };

  const applySample = (sample: (typeof SAMPLE_TOPICS)[number]) => {
    const faseMatch = FASE_BY_JENJANG[sample.jenjang].find((x) => x.kelas === sample.kelas);
    onChange({
      ...formData,
      judul: sample.judul,
      jenjang: sample.jenjang,
      fase: sample.fase,
      kelas: sample.kelas,
      mataPelajaran: sample.mataPelajaran,
      modelPembelajaran: sample.modelPembelajaran,
      alokasiWaktu: faseMatch?.durasiJp || formData.alokasiWaktu,
    });
    setValidationError('');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.judul.trim().length < 3) {
      setValidationError('Masukkan judul atau topik pembelajaran terlebih dahulu.');
      return;
    }
    if (selectedCount === 0) {
      setValidationError('Pilih minimal satu dokumen yang akan dibuat.');
      return;
    }
    setValidationError('');
    onSubmit();
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      className="no-print rounded-xl border border-[#DFE3DE] bg-white p-5 sm:p-6"
    >
      <div className="mb-5">
        <h1 className="text-xl font-bold tracking-tight text-[#141E1B]">
          Susun Perangkat Pembelajaran
        </h1>
        <p className="mt-1 text-sm text-[#4C5A55]">
          Masukkan judul topik, atur jenjang, lalu buat dokumen lengkap siap unduh.
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label
            htmlFor="judul-pembelajaran"
            className="mb-1.5 block text-sm font-semibold text-[#141E1B]"
          >
            Judul / Topik Pembelajaran
          </label>
          <textarea
            id="judul-pembelajaran"
            rows={2}
            value={formData.judul}
            onChange={(e) => {
              onChange({ ...formData, judul: e.target.value });
              if (validationError) setValidationError('');
            }}
            placeholder="Contoh: Sistem Pencernaan Manusia dan Pola Hidup Sehat"
            className="w-full resize-none rounded-lg border border-[#C9D0C8] bg-[#FAFBF9] px-3.5 py-2.5 text-[15px] text-[#141E1B] placeholder:text-[#7E8C87] transition-colors focus:border-[#0F5C4D] focus:bg-white"
          />
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6D7B76]">
            <span>Contoh cepat:</span>
            {SAMPLE_TOPICS.map((sample, idx) => (
              <span key={sample.judul} className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => applySample(sample)}
                  className="cursor-pointer text-left text-[#0F5C4D] underline-offset-2 hover:underline"
                >
                  {sample.jenjang.split(' ')[0]} · {sample.mataPelajaran.split(' (')[0]}
                </button>
                {idx < SAMPLE_TOPICS.length - 1 && (
                  <span aria-hidden="true" className="text-[#C9D0C8]">
                    /
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="jenjang" className="mb-1 block text-xs font-semibold text-[#33403B]">
              Jenjang Pendidikan
            </label>
            <select
              id="jenjang"
              value={formData.jenjang}
              onChange={(e) => handleJenjangChange(e.target.value as Jenjang)}
              className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3 py-2 text-sm text-[#141E1B]"
            >
              {JENJANG_OPTIONS.map((j) => (
                <option key={j} value={j}>
                  {j}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="kelas" className="mb-1 block text-xs font-semibold text-[#33403B]">
              Fase &amp; Kelas
            </label>
            <select
              id="kelas"
              value={formData.kelas}
              onChange={(e) => handleKelasChange(e.target.value)}
              className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3 py-2 text-sm text-[#141E1B]"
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
          <label htmlFor="mapel" className="mb-1 block text-xs font-semibold text-[#33403B]">
            Mata Pelajaran
          </label>
          <input
            id="mapel"
            type="text"
            list="mapel-presets"
            value={formData.mataPelajaran}
            onChange={(e) => onChange({ ...formData, mataPelajaran: e.target.value })}
            placeholder="Ketik atau pilih mata pelajaran"
            className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3 py-2 text-sm text-[#141E1B]"
          />
          <datalist id="mapel-presets">
            {mapelPresets.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </div>

        <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="alokasi" className="mb-1 block text-xs font-semibold text-[#33403B]">
              Alokasi Waktu
            </label>
            <input
              id="alokasi"
              type="text"
              value={formData.alokasiWaktu}
              onChange={(e) => onChange({ ...formData, alokasiWaktu: e.target.value })}
              className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3 py-2 text-sm text-[#141E1B]"
            />
          </div>

          <div>
            <label htmlFor="pertemuan" className="mb-1 block text-xs font-semibold text-[#33403B]">
              Jumlah Pertemuan
            </label>
            <select
              id="pertemuan"
              value={formData.jumlahPertemuan}
              onChange={(e) =>
                onChange({ ...formData, jumlahPertemuan: Number(e.target.value) })
              }
              className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3 py-2 text-sm text-[#141E1B] tabular-nums"
            >
              {[1, 2, 3, 4].map((num) => (
                <option key={num} value={num}>
                  {num} Pertemuan
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label htmlFor="model" className="mb-1 block text-xs font-semibold text-[#33403B]">
              Model Pembelajaran
            </label>
            <select
              id="model"
              value={formData.modelPembelajaran}
              onChange={(e) =>
                onChange({
                  ...formData,
                  modelPembelajaran: e.target.value as ModelPembelajaran,
                })
              }
              className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3 py-2 text-sm text-[#141E1B]"
            >
              {MODEL_PEMBELAJARAN_OPTIONS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="semester" className="mb-1 block text-xs font-semibold text-[#33403B]">
              Semester
            </label>
            <select
              id="semester"
              value={formData.semester}
              onChange={(e) =>
                onChange({
                  ...formData,
                  semester: e.target.value as 'Ganjil' | 'Genap',
                })
              }
              className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3 py-2 text-sm text-[#141E1B]"
            >
              <option value="Ganjil">Ganjil</option>
              <option value="Genap">Genap</option>
            </select>
          </div>
        </div>

        <div className="border-t border-[#EFEFE9] pt-4">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold text-[#33403B]">Dokumen yang Dihasilkan</span>
            <span className="text-[#6D7B76] tabular-nums">{selectedCount} dari 5 dipilih</span>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {PART_ORDER.map((key) => {
              const checked = formData.selectedParts[key];
              return (
                <label
                  key={key}
                  className={`flex cursor-pointer items-center justify-between gap-2.5 rounded-lg border px-3 py-2 text-sm transition-colors ${
                    checked
                      ? 'border-[#0F5C4D] bg-[#E8F1EE]/60 font-medium text-[#141E1B]'
                      : 'border-[#DFE3DE] bg-white text-[#4C5A55] hover:bg-[#FAFBF9]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePart(key)}
                      className="h-4 w-4 shrink-0 rounded accent-[#0F5C4D]"
                    />
                    <span>{PART_META[key].label}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="border-t border-[#EFEFE9] pt-3">
          <button
            type="button"
            onClick={() => setShowIdentity((v) => !v)}
            className="flex w-full cursor-pointer items-center justify-between py-1 text-left text-xs font-semibold text-[#33403B] hover:text-[#0F5C4D]"
          >
            <span className="inline-flex items-center gap-1.5">
              <FileCheck2 className="h-3.5 w-3.5 text-[#6D7B76]" />
              Identitas Sekolah &amp; Guru (Opsional untuk Kop &amp; Tanda Tangan)
            </span>
            {showIdentity ? (
              <ChevronUp className="h-4 w-4 text-[#6D7B76]" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#6D7B76]" />
            )}
          </button>

          {showIdentity && (
            <div className="mt-3 space-y-3 pt-1">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="sekolah" className="mb-1 block text-xs text-[#4C5A55]">
                    Nama Sekolah / Madrasah
                  </label>
                  <input
                    id="sekolah"
                    type="text"
                    value={formData.namaSekolah}
                    onChange={(e) => onChange({ ...formData, namaSekolah: e.target.value })}
                    placeholder="SMP Negeri 1 Nusantara"
                    className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="ta" className="mb-1 block text-xs text-[#4C5A55]">
                    Tahun Ajaran
                  </label>
                  <input
                    id="ta"
                    type="text"
                    value={formData.tahunAjaran}
                    onChange={(e) => onChange({ ...formData, tahunAjaran: e.target.value })}
                    placeholder="2026/2027"
                    className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3 py-1.5 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="guru" className="mb-1 block text-xs text-[#4C5A55]">
                    Nama Guru Penyusun
                  </label>
                  <input
                    id="guru"
                    type="text"
                    value={formData.namaPenyusun}
                    onChange={(e) => onChange({ ...formData, namaPenyusun: e.target.value })}
                    placeholder="Budi Santoso, S.Pd."
                    className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="nip-guru" className="mb-1 block text-xs text-[#4C5A55]">
                    NIP Guru
                  </label>
                  <input
                    id="nip-guru"
                    type="text"
                    value={formData.nipPenyusun}
                    onChange={(e) => onChange({ ...formData, nipPenyusun: e.target.value })}
                    placeholder="Opsional"
                    className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3 py-1.5 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="kepsek" className="mb-1 block text-xs text-[#4C5A55]">
                    Nama Kepala Sekolah
                  </label>
                  <input
                    id="kepsek"
                    type="text"
                    value={formData.namaKepalaSekolah}
                    onChange={(e) =>
                      onChange({ ...formData, namaKepalaSekolah: e.target.value })
                    }
                    placeholder="Opsional"
                    className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="nip-kepsek" className="mb-1 block text-xs text-[#4C5A55]">
                    NIP Kepala Sekolah
                  </label>
                  <input
                    id="nip-kepsek"
                    type="text"
                    value={formData.nipKepalaSekolah}
                    onChange={(e) =>
                      onChange({ ...formData, nipKepalaSekolah: e.target.value })
                    }
                    placeholder="Opsional"
                    className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3 py-1.5 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="kota-tgl" className="mb-1 block text-xs text-[#4C5A55]">
                  Kota &amp; Tanggal Pengesahan
                </label>
                <input
                  id="kota-tgl"
                  type="text"
                  value={formData.kotaTanggal}
                  onChange={(e) => onChange({ ...formData, kotaTanggal: e.target.value })}
                  placeholder="Jakarta, 20 Desember 2026"
                  className="w-full rounded-lg border border-[#C9D0C8] bg-white px-3 py-1.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="catatan" className="mb-1 block text-xs text-[#4C5A55]">
                  Catatan Khusus / Fokus Pembelajaran (Opsional)
                </label>
                <textarea
                  id="catatan"
                  rows={2}
                  value={formData.catatanKhusus}
                  onChange={(e) => onChange({ ...formData, catatanKhusus: e.target.value })}
                  placeholder="Misalnya: kaitkan dengan konteks pertanian lokal, tanpa proyektor, atau tekankan kolaborasi kelompok."
                  className="w-full resize-none rounded-lg border border-[#C9D0C8] bg-white px-3 py-1.5 text-sm"
                />
              </div>
            </div>
          )}
        </div>

        {validationError && (
          <p role="alert" className="rounded-lg bg-[#FEF3F2] px-3 py-2 text-xs font-medium text-[#B42318]">
            {validationError}
          </p>
        )}

        <button
          type="submit"
          disabled={isGenerating}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0F5C4D] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0B4A3E] disabled:cursor-not-allowed disabled:opacity-65"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Menyusun Perangkat...
            </>
          ) : (
            <>
              <Wand2 className="h-4 w-4" />
              Generate Perangkat Lengkap
            </>
          )}
        </button>

        <p className="text-center text-xs text-[#6D7B76]">
          Hasil tersimpan otomatis di peramban dan dapat diunduh sebagai Word (.doc), PDF, atau Markdown.
        </p>
      </div>
    </form>
  );
}
