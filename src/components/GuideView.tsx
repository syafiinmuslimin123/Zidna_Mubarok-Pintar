import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface GuideViewProps {
  onStartGenerator: () => void;
}

export function GuideView({ onStartGenerator }: GuideViewProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="mx-auto max-w-[960px] space-y-6">
      <div className="overflow-hidden rounded-xl border border-[#DFE3DE] bg-white">
        <div className="relative h-52 w-full overflow-hidden bg-[#E8EFEA] sm:h-60">
          {!imgError ? (
            <img
              src="/src/assets/images/panduan_kurikulum_1797830350104.jpg"
              alt="Susunan map dokumen Kurikulum Merdeka, lembar kerja siswa, dan alat tulis"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#E8F1EE]">
              <BookOpen className="h-10 w-10 text-[#0F5C4D]/40" />
            </div>
          )}
        </div>
        <div className="p-6 sm:p-8">
          <h1 className="text-2xl font-bold tracking-tight text-[#141E1B]">
            Panduan Penggunaan Guru Pintar
          </h1>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[#4C5A55]">
            Guru Pintar membantu pendidik menyusun draf lengkap perangkat pembelajaran Kurikulum Merdeka secara cepat dan terstruktur. Seluruh hasil tetap dapat disunting identitasnya maupun dibuat ulang per bagian sesuai kebutuhan kelas nyata.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-[#DFE3DE] bg-white p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-[#141E1B]">
          Komponen Dokumen yang Dihasilkan
        </h2>
        <div className="mt-4 divide-y divide-[#EFEFE9]">
          <div className="py-4">
            <h3 className="text-base font-semibold text-[#141E1B]">01. Materi Ajar (Unduh PPT .pptx)</h3>
            <p className="mt-1 text-sm leading-relaxed text-[#4C5A55]">
              Menyusun deck presentasi kelas lengkap (slide pembuka, poin inti, perbandingan dua kolom, aktivitas kelompok, rangkuman, dan catatan guru) dengan empat pilihan tema visual. Dapat diunduh langsung menjadi file PowerPoint (.pptx) yang siap dibuka dan disunting di Microsoft PowerPoint, Google Slides, atau Canva.
            </p>
          </div>
          <div className="py-4">
            <h3 className="text-base font-semibold text-[#141E1B]">02. Perangkat Pembelajaran (Modul Ajar, CP/TP/ATP, Prota &amp; Promes, LKPD)</h3>
            <p className="mt-1 text-sm leading-relaxed text-[#4C5A55]">
              Menghasilkan Modul Ajar Kurikulum Merdeka lengkap, Capaian Pembelajaran (CP) beserta TP/ATP/KKTP, Program Tahunan (Prota) &amp; Program Semester (Promes), LKPD siap cetak dengan tabel pengamatan dan ruang jawab, serta lembar pengesahan kepala sekolah dan guru.
            </p>
          </div>
          <div className="py-4">
            <h3 className="text-base font-semibold text-[#141E1B]">03. Bank Soal (Kisi-kisi, Pilihan Ganda &amp; Uraian)</h3>
            <p className="mt-1 text-sm leading-relaxed text-[#4C5A55]">
              Membuat paket evaluasi lengkap mulai dari matriks Kisi-kisi Soal (bisa diunduh ke CSV), butir soal Pilihan Ganda dan Uraian berbasis stimulus sesuai komposisi L1/L2/L3 HOTS, hingga kunci jawaban dan pedoman penskoran. Kunci jawaban dapat disembunyikan saat mencetak naskah siswa.
            </p>
          </div>
          <div className="py-4">
            <h3 className="text-base font-semibold text-[#141E1B]">04. Akun Guru &amp; Panel Admin</h3>
            <p className="mt-1 text-sm leading-relaxed text-[#4C5A55]">
              Guru dapat masuk atau mendaftar untuk menyimpan seluruh arsip perangkat, slide PPT, dan bank soal ke penyimpanan cloud Firebase secara aman. Administrator dapat meninjau daftar akun terdaftar dan statistik ringkas melalui menu Panel Admin.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#DFE3DE] bg-white p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-[#141E1B]">Tips Unduh &amp; Administrasi Sekolah</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#4C5A55]">
          <li>
            <strong>Format Word (.doc):</strong> Dapat dibuka di Microsoft Word, Google Docs, maupun LibreOffice Writer untuk penyuntingan lanjutan, penambahan logo sekolah, atau penyesuaian tata letak.
          </li>
          <li>
            <strong>Format PDF / Cetak:</strong> Gunakan tombol <em>Cetak / PDF</em> lalu pilih tujuan printer <em>Save as PDF</em> dengan ukuran kertas A4. Seluruh menu aplikasi otomatis disembunyikan saat dicetak.
          </li>
          <li>
            <strong>Identitas Cepat:</strong> Anda dapat mengisi atau mengubah Nama Sekolah, Guru, Kepala Sekolah, NIP, dan Kota/Tanggal langsung dari panel pratinjau tanpa perlu membuat ulang isi dokumen.
          </li>
          <li>
            <strong>Penyesuaian Konteks:</strong> Tinjau kembali alokasi menit, redaksi CP terbaru, dan tingkat kesulitan soal agar selaras dengan kondisi peserta didik di satuan pendidikan Anda.
          </li>
        </ul>

        <div className="mt-6">
          <button
            type="button"
            onClick={onStartGenerator}
            className="cursor-pointer rounded-lg bg-[#0F5C4D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B4A3E]"
          >
            Kembali ke Generator
          </button>
        </div>
      </div>
    </div>
  );
}
