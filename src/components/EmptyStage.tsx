import { useState } from 'react';
import { BookOpen, ClipboardCheck, FileSpreadsheet, FileText } from 'lucide-react';
import { SAMPLE_TOPICS } from '../data/curriculum';

interface EmptyStageProps {
  onPickSample: (sample: (typeof SAMPLE_TOPICS)[number]) => void;
}

const DELIVERABLES = [
  {
    index: '01',
    title: 'Modul Ajar',
    icon: BookOpen,
    detail:
      'Informasi umum, kompetensi awal, Profil Pelajar Pancasila, sintaks pertemuan, diferensiasi konten-proses-produk, refleksi, bahan bacaan, dan glosarium.',
  },
  {
    index: '02',
    title: 'CP, TP & ATP',
    icon: FileText,
    detail:
      'Rumusan Capaian Pembelajaran sesuai fase, analisis kompetensi dan konten esensial, Tujuan Pembelajaran terukur, Alur Tujuan Pembelajaran, dan KKTP deskriptif.',
  },
  {
    index: '03',
    title: 'Prota & Promes',
    icon: FileSpreadsheet,
    detail:
      'Program Tahunan dan Program Semester lengkap dengan rincian minggu efektif, distribusi alokasi JP per bulan, dan rencana asesmen.',
  },
  {
    index: '04',
    title: 'LKPD & Asesmen',
    icon: ClipboardCheck,
    detail:
      'Lembar kerja siswa siap cetak, diagnostik, formatif, 10 soal pilihan ganda & 5 uraian lengkap kunci jawaban, rubrik keterampilan, serta remedial.',
  },
];

export function EmptyStage({ onPickSample }: EmptyStageProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-xl border border-[#DFE3DE] bg-white">
        <div className="relative h-56 w-full overflow-hidden bg-[#E8EFEA] sm:h-64">
          {!imgError ? (
            <img
              src="/src/assets/images/hero_guru_pintar_1797830348999.jpg"
              alt="Meja kerja guru dengan buku kurikulum dan perangkat ajar tertata rapi"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#E8F1EE] to-[#F6F7F5]">
              <BookOpen className="h-12 w-12 text-[#0F5C4D]/40" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D1A16]/80 via-[#0D1A16]/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
            <h2
              className="max-w-xl text-2xl font-bold tracking-tight text-white sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              Satu judul pembelajaran, lima perangkat Kurikulum Merdeka siap cetak.
            </h2>
            <p className="mt-2 max-w-xl text-sm text-white/85">
              Ketik topik di panel sebelah kiri, periksa pratinjau format A4, sesuaikan identitas sekolah, lalu unduh langsung dalam format Word (.doc) atau PDF.
            </p>
          </div>
        </div>

        <div className="divide-y divide-[#EFEFE9]">
          <div className="grid grid-cols-1 divide-y divide-[#EFEFE9] sm:grid-cols-2 sm:divide-y-0">
            {DELIVERABLES.map((item, idx) => {
              const Icon = item.icon;
              const borderClasses =
                idx === 0
                  ? 'sm:border-b sm:border-r sm:border-[#EFEFE9]'
                  : idx === 1
                  ? 'sm:border-b sm:border-[#EFEFE9]'
                  : idx === 2
                  ? 'sm:border-r sm:border-[#EFEFE9]'
                  : '';
              return (
                <div key={item.index} className={`p-5 sm:p-6 ${borderClasses}`}>
                  <div className="flex items-center justify-between text-xs text-[#6D7B76]">
                    <span className="font-mono tabular-nums">{item.index}.</span>
                    <Icon className="h-4 w-4 text-[#0F5C4D]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-2.5 text-base font-semibold text-[#141E1B]">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4C5A55]">{item.detail}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#DFE3DE] bg-white p-5 sm:p-6">
        <h3 className="text-sm font-semibold text-[#141E1B]">
          Mulai Cepat dari Contoh Topik
        </h3>
        <p className="mt-1 text-xs text-[#6D7B76]">
          Pilih salah satu contoh untuk mengisi formulir otomatis, lalu tekan Generate Perangkat Lengkap.
        </p>
        <div className="mt-4 divide-y divide-[#EFEFE9]">
          {SAMPLE_TOPICS.map((sample) => (
            <button
              key={sample.judul}
              type="button"
              onClick={() => onPickSample(sample)}
              className="flex w-full cursor-pointer flex-col gap-1 py-3 text-left transition-colors hover:text-[#0F5C4D] sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="text-sm font-medium text-[#141E1B]">{sample.judul}</span>
              <span className="shrink-0 text-xs text-[#6D7B76]">
                {sample.jenjang} · {sample.kelas} · {sample.mataPelajaran}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
