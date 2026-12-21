import { useMemo, useState } from 'react';
import { Download, FolderOpen, Search, Trash2 } from 'lucide-react';
import { PART_META, PART_ORDER } from '../data/curriculum';
import { BankSoalPackage, MateriAjarPackage, PerangkatPackage } from '../types/perangkat';
import { downloadBankSoalWord } from '../utils/bankSoalExporter';
import { downloadWordDoc } from '../utils/exporters';
import { downloadMateriPptx } from '../utils/pptExporter';

type ArchiveCategory = 'semua' | 'perangkat' | 'materi' | 'bankSoal';

interface ArchiveViewProps {
  perangkatItems: PerangkatPackage[];
  materiItems: MateriAjarPackage[];
  bankSoalItems: BankSoalPackage[];
  isCloudSynced: boolean;
  onOpenPerangkat: (pkg: PerangkatPackage) => void;
  onDeletePerangkat: (id: string) => void;
  onOpenMateri: (pkg: MateriAjarPackage) => void;
  onDeleteMateri: (id: string) => void;
  onOpenBankSoal: (pkg: BankSoalPackage) => void;
  onDeleteBankSoal: (id: string) => void;
  onStartNew: () => void;
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

type UnifiedItem =
  | { kind: 'perangkat'; id: string; title: string; meta: string; detail: string; jenjang: string; updatedAt: string; data: PerangkatPackage }
  | { kind: 'materi'; id: string; title: string; meta: string; detail: string; jenjang: string; updatedAt: string; data: MateriAjarPackage }
  | { kind: 'bankSoal'; id: string; title: string; meta: string; detail: string; jenjang: string; updatedAt: string; data: BankSoalPackage };

export function ArchiveView({
  perangkatItems,
  materiItems,
  bankSoalItems,
  isCloudSynced,
  onOpenPerangkat,
  onDeletePerangkat,
  onOpenMateri,
  onDeleteMateri,
  onOpenBankSoal,
  onDeleteBankSoal,
  onStartNew,
}: ArchiveViewProps) {
  const [category, setCategory] = useState<ArchiveCategory>('semua');
  const [query, setQuery] = useState('');
  const [jenjangFilter, setJenjangFilter] = useState<string>('Semua');

  const unified = useMemo<UnifiedItem[]>(() => {
    const p: UnifiedItem[] = perangkatItems.map((pkg) => ({
      kind: 'perangkat',
      id: pkg.id,
      title: pkg.formData.judul,
      meta: `${pkg.formData.jenjang} · ${pkg.formData.fase} (${pkg.formData.kelas}) · ${pkg.formData.mataPelajaran}`,
      detail: `Perangkat Ajar · ${
        PART_ORDER.filter((k) => Boolean(pkg[k]))
          .map((k) => PART_META[k].shortLabel)
          .join(', ') || 'Kosong'
      }`,
      jenjang: pkg.formData.jenjang,
      updatedAt: pkg.updatedAt,
      data: pkg,
    }));
    const m: UnifiedItem[] = materiItems.map((pkg) => ({
      kind: 'materi',
      id: pkg.id,
      title: pkg.formData.judul,
      meta: `${pkg.formData.jenjang} · ${pkg.formData.fase} (${pkg.formData.kelas}) · ${pkg.formData.mataPelajaran}`,
      detail: `Materi Ajar PPT · ${pkg.slides.length} slide`,
      jenjang: pkg.formData.jenjang,
      updatedAt: pkg.updatedAt,
      data: pkg,
    }));
    const b: UnifiedItem[] = bankSoalItems.map((pkg) => ({
      kind: 'bankSoal',
      id: pkg.id,
      title: pkg.formData.judul,
      meta: `${pkg.formData.jenjang} · ${pkg.formData.fase} (${pkg.formData.kelas}) · ${pkg.formData.mataPelajaran}`,
      detail: `Bank Soal · ${pkg.formData.jenisEvaluasi} · ${pkg.pilihanGanda.length} PG & ${pkg.uraian.length} Uraian`,
      jenjang: pkg.formData.jenjang,
      updatedAt: pkg.updatedAt,
      data: pkg,
    }));
    return [...p, ...m, ...b].sort((a, bItem) => bItem.updatedAt.localeCompare(a.updatedAt));
  }, [perangkatItems, materiItems, bankSoalItems]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return unified.filter((item) => {
      if (category !== 'semua' && item.kind !== category) return false;
      if (jenjangFilter !== 'Semua' && item.jenjang !== jenjangFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q) ||
        item.detail.toLowerCase().includes(q)
      );
    });
  }, [unified, category, query, jenjangFilter]);

  return (
    <div className="mx-auto max-w-[1080px] space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#141E1B]">
            Riwayat Dokumen Tersimpan
          </h1>
          <p className="mt-1 text-sm text-[#4C5A55]">
            {isCloudSynced
              ? 'Tersinkronisasi otomatis ke akun Anda agar dapat dibuka dan diunduh ulang dari perangkat mana saja.'
              : 'Tersimpan sementara di peramban ini. Masuk ke akun untuk menyinkronkan ke cloud.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onStartNew}
          className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg bg-[#0F5C4D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B4A3E]"
        >
          Buat Dokumen Baru
        </button>
      </div>

      <div className="space-y-3 rounded-xl border border-[#DFE3DE] bg-white p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-[#EFEFE9] p-1">
            {(
              [
                ['semua', `Semua (${unified.length})`],
                ['perangkat', `Perangkat (${perangkatItems.length})`],
                ['materi', `Materi PPT (${materiItems.length})`],
                ['bankSoal', `Bank Soal (${bankSoalItems.length})`],
              ] as Array<[ArchiveCategory, string]>
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setCategory(id)}
                className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  category === id
                    ? 'bg-white text-[#141E1B] shadow-xs'
                    : 'text-[#4C5A55] hover:text-[#141E1B]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-[#EFEFE9] p-1">
            {['Semua', 'SD / MI', 'SMP / MTs', 'SMA / MA', 'SMK'].map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => setJenjangFilter(label)}
                className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  jenjangFilter === label
                    ? 'bg-white text-[#141E1B] shadow-xs'
                    : 'text-[#4C5A55] hover:text-[#141E1B]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6D7B76]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul, mata pelajaran, kelas, atau jenis dokumen..."
            className="w-full rounded-lg border border-[#DFE3DE] bg-[#FAFBF9] py-2 pr-3 pl-9 text-sm text-[#141E1B] placeholder:text-[#7E8C87] focus:border-[#0F5C4D] focus:bg-white"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#DFE3DE] bg-white px-6 py-14 text-center">
          <FolderOpen className="mx-auto h-9 w-9 text-[#9AA6A0]" />
          <h2 className="mt-3 text-base font-semibold text-[#141E1B]">
            {unified.length === 0 ? 'Belum ada dokumen tersimpan' : 'Tidak ada dokumen yang sesuai pencarian'}
          </h2>
          <p className="mt-1 text-sm text-[#6D7B76]">
            {unified.length === 0
              ? 'Mulai buat Perangkat Ajar, Materi Ajar PPT, atau Bank Soal dari menu sebelah kiri.'
              : 'Coba ubah filter kategori, jenjang, atau kata kunci.'}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#EFEFE9] overflow-hidden rounded-xl border border-[#DFE3DE] bg-white">
          {filtered.map((item) => (
            <div
              key={`${item.kind}-${item.id}`}
              className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => {
                    if (item.kind === 'perangkat') onOpenPerangkat(item.data);
                    else if (item.kind === 'materi') onOpenMateri(item.data);
                    else onOpenBankSoal(item.data);
                  }}
                  className="cursor-pointer text-left text-base font-semibold text-[#141E1B] transition-colors hover:text-[#0F5C4D]"
                >
                  {item.title}
                </button>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6D7B76]">
                  <span>{item.meta}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{formatDate(item.updatedAt)}</span>
                </div>
                <p className="mt-1 text-xs text-[#4C5A55]">{item.detail}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (item.kind === 'perangkat') onOpenPerangkat(item.data);
                    else if (item.kind === 'materi') onOpenMateri(item.data);
                    else onOpenBankSoal(item.data);
                  }}
                  className="cursor-pointer whitespace-nowrap rounded-lg border border-[#C9D0C8] bg-white px-3.5 py-2 text-xs font-semibold text-[#141E1B] hover:border-[#0F5C4D] hover:text-[#0F5C4D]"
                >
                  Buka
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (item.kind === 'perangkat') downloadWordDoc(item.data, 'lengkap');
                    else if (item.kind === 'materi') void downloadMateriPptx(item.data);
                    else downloadBankSoalWord(item.data, { includeKisi: true, includeKey: true });
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0F5C4D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0B4A3E]"
                >
                  <Download className="h-3.5 w-3.5" />
                  {item.kind === 'materi' ? 'PPTX' : 'Word'}
                </button>
                <button
                  type="button"
                  aria-label={`Hapus ${item.title}`}
                  onClick={() => {
                    if (item.kind === 'perangkat') onDeletePerangkat(item.id);
                    else if (item.kind === 'materi') onDeleteMateri(item.id);
                    else onDeleteBankSoal(item.id);
                  }}
                  className="cursor-pointer rounded-lg border border-[#DFE3DE] p-2 text-[#6D7B76] hover:border-[#B42318]/40 hover:bg-[#FEF3F2] hover:text-[#B42318]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
