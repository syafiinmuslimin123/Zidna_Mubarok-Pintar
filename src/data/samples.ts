import {
  BankSoalPackage,
  MateriAjarPackage,
  PerangkatPackage,
} from '../types/perangkat';
import { getDefaultKotaTanggal } from './curriculum';

export function createSampleMateriPackage(): MateriAjarPackage {
  const now = new Date().toISOString();
  return {
    id: 'sample-materi-pencernaan',
    createdAt: now,
    updatedAt: now,
    formData: {
      judul: 'Sistem Pencernaan Manusia dan Pola Hidup Sehat',
      jenjang: 'SMP / MTs',
      fase: 'Fase D',
      kelas: 'Kelas 8',
      mataPelajaran: 'Ilmu Pengetahuan Alam (IPA)',
      jumlahSlide: 8,
      theme: 'sky',
      gayaBahasa: 'Interaktif & Menarik',
      namaPenyusun: 'Contoh Guru Pintar',
      namaSekolah: 'SMP Negeri 1 Nusantara',
      autoDownloadPpt: true,
    },
    subjudul: 'Memahami alur kerja organ pencernaan dan menjaga nutrisi harian tubuh',
    tujuanPembelajaran: [
      'Mengidentifikasi urutan organ utama dan organ tambahan dalam sistem pencernaan manusia.',
      'Membedakan pencernaan mekanis dan kimiawi beserta enzim yang berperan.',
      'Menganalisis gangguan pencernaan umum serta merancang pola makan bergizi seimbang.',
    ],
    slides: [
      {
        nomor: 1,
        judul: 'Sistem Pencernaan Manusia dan Pola Hidup Sehat',
        tipe: 'title',
        subjudul: 'Ilmu Pengetahuan Alam (IPA) · Fase D · Kelas 8 SMP/MTs',
        poin: [
          'Mengenal perjalanan makanan dari mulut hingga penyerapan nutrisi',
          'Menjaga kesehatan organ pencernaan dalam kehidupan sehari-hari',
        ],
        catatanGuru:
          'Sapa siswa dan buka dengan pertanyaan ringan: makanan apa yang dimakan tadi pagi dan ke mana perginya energi dari makanan tersebut?',
        saranGambar: 'Ilustrasi piring gizi seimbang atau siluet tubuh manusia dengan ikon nutrisi.',
      },
      {
        nomor: 2,
        judul: 'Tujuan Pembelajaran Hari Ini',
        tipe: 'bullets',
        poin: [
          'Menyebutkan urutan saluran pencernaan manusia secara tepat.',
          'Membedakan proses pencernaan mekanis dan pencernaan kimiawi.',
          'Menjelaskan peran enzim penting seperti amilase, pepsin, dan lipase.',
          'Menyusun menu seimbang untuk mencegah gangguan pencernaan.',
        ],
        contohKontekstual:
          'Pernahkah kalian merasa lemas jika melewatkan sarapan sebelum upacara hari Senin?',
        saranGambar: 'Foto siswa sedang belajar aktif atau infografis target belajar.',
        catatanGuru:
          'Bacakan tujuan secara singkat agar siswa memahami fokus belajar dan target kompetensi.',
      },
      {
        nomor: 3,
        judul: 'Mekanis vs Kimiawi: Dua Cara Tubuh Mengolah Makanan',
        tipe: 'two-column',
        poin: [
          'Mengubah ukuran makanan menjadi potongan kecil secara fisik.',
          'Terjadi lewat kunyahan gigi, gerakan meremas lambung, dan gerak peristaltik.',
          'Tidak mengubah struktur molekul zat gizi di dalam makanan.',
        ],
        kolomKanan: [
          'Memecah molekul kompleks menjadi zat sederhana yang siap diserap.',
          'Dibantu oleh enzim pencernaan di mulut, lambung, dan usus halus.',
          'Contoh: amilase mengubah pati menjadi gula sederhana (maltosa).',
        ],
        saranGambar: 'Ilustrasi perbandingan gigi mengunyah vs molekul enzim bekerja.',
        catatanGuru:
          'Minta siswa mengunyah sepotong kecil roti tawar selama 30 detik dan rasakan perubahan rasa manisnya sebagai bukti enzim amilase.',
      },
      {
        nomor: 4,
        judul: 'Perjalanan Makanan: Dari Mulut ke Lambung',
        tipe: 'bullets',
        poin: [
          'Mulut: gigi mengunyah mekanis, lidah mencampur, enzim amilase menguraikan karbohidrat.',
          'Kerongkongan: gerak peristaltik mendorong bolus makanan menuju lambung.',
          'Lambung: asam lambung (HCl) membunuh kuman, pepsin mencerna protein menjadi pepton.',
        ],
        contohKontekstual:
          'Makan terlalu cepat membuat kerja lambung lebih berat dan memicu rasa begah.',
        saranGambar: 'Diagram berlabel saluran pencernaan: mulut, kerongkongan, dan lambung.',
        catatanGuru:
          'Tunjukkan analogi gerak peristaltik seperti meremas selang lentur untuk mendorong bola kecil.',
      },
      {
        nomor: 5,
        judul: 'Usus Halus, Usus Besar, dan Organ Pendukung',
        tipe: 'two-column',
        poin: [
          'Usus halus menyerap sari makanan melalui vili (jonjot usus) ke pembuluh darah.',
          'Usus besar menyerap kembali air dan membentuk feses bersama bakteri baik.',
          'Rektum dan anus menjadi jalur pembuangan sisa pencernaan.',
        ],
        kolomKanan: [
          'Hati menghasilkan cairan empedu untuk mengemulsi lemak.',
          'Kantong empedu menyimpan empedu sementara sebelum dialirkan ke usus.',
          'Pankreas memproduksi enzim amilase, tripsin, dan lipase.',
        ],
        saranGambar: 'Gambar anatomi hati, kantong empedu, pankreas, dan vili usus halus.',
        catatanGuru:
          'Tekankan bahwa makanan tidak melewati hati dan pankreas, melainkan keduanya menyalurkan zat ke usus halus.',
      },
      {
        nomor: 6,
        judul: 'Aktivitas Diskusi: Detektif Menu Kantin Sekolah',
        tipe: 'activity',
        poin: [
          'Bentuk kelompok beranggotakan 4 orang dan pilih 1 paket menu kantin favorit.',
          'Identifikasi kandungan karbohidrat, protein, lemak, vitamin, dan seratnya.',
          'Usulkan 1 perbaikan kecil agar menu tersebut lebih ramah bagi pencernaan.',
        ],
        aktivitasKelas:
          'Waktu diskusi 10 menit. Tiap kelompok mempresentasikan 1 temuan paling menarik dalam 60 detik.',
        catatanGuru:
          'Pantau keterlibatan tiap anggota kelompok dan beri apresiasi pada ide penggantian minuman manis dengan air putih atau buah lokal.',
      },
      {
        nomor: 7,
        judul: 'Gangguan Pencernaan & Cara Mencegahnya',
        tipe: 'bullets',
        poin: [
          'Maag (Gastritis): iritasi dinding lambung akibat pola makan tidak teratur atau stres.',
          'Diare: infeksi bakteri/virus atau makanan kurang higienis yang mengganggu penyerapan air.',
          'Sembelit (Konstipasi): kurang serat dan air putih sehingga gerak usus melambat.',
          'Pencegahan: cuci tangan pakai sabun, makan teratur, perbanyak sayur, buah, dan air putih.',
        ],
        catatanGuru:
          'Kaitkan kebiasaan jajan sembarangan tanpa mencuci tangan dengan risiko diare di musim hujan.',
      },
      {
        nomor: 8,
        judul: 'Rangkuman & Refleksi Kelas',
        tipe: 'summary',
        poin: [
          'Pencernaan bekerja secara mekanis dan kimiawi dari mulut hingga anus.',
          'Enzim dan organ pendukung memastikan zat gizi dapat diserap optimal oleh tubuh.',
          'Kebiasaan makan bergizi seimbang adalah investasi utama bagi kesehatan jangka panjang.',
        ],
        contohKontekstual:
          'Satu langkah kecil apa yang akan kamu ubah dalam kebiasaan makan minggu ini?',
        catatanGuru:
          'Tutup pembelajaran dengan exit ticket singkat di buku catatan masing-masing siswa.',
      },
    ],
  };
}

export function createSampleBankSoalPackage(): BankSoalPackage {
  const now = new Date().toISOString();
  return {
    id: 'sample-bank-soal-pencernaan',
    createdAt: now,
    updatedAt: now,
    formData: {
      judul: 'Sistem Pencernaan Manusia dan Zat Makanan',
      jenjang: 'SMP / MTs',
      fase: 'Fase D',
      kelas: 'Kelas 8',
      mataPelajaran: 'Ilmu Pengetahuan Alam (IPA)',
      jenisEvaluasi: 'Ulangan Harian (UH)',
      jumlahPg: 5,
      jumlahUraian: 3,
      komposisiHots: 'Seimbang (L1 30% / L2 40% / L3 30%)',
      alokasiWaktu: '60 Menit',
      namaSekolah: 'SMP Negeri 1 Nusantara',
      namaPenyusun: 'Contoh Guru Pintar',
      tahunAjaran: '2026/2027',
      semester: 'Ganjil',
    },
    petunjukUmum:
      'Berdoalah sebelum mengerjakan. Bacalah setiap stimulus dan pertanyaan dengan cermat. Pilihlah satu jawaban paling tepat pada bagian Pilihan Ganda, dan tuliskan jawaban runtut beserta alasannya pada bagian Uraian.',
    kisiKisi: [
      {
        nomor: 1,
        kodeTp: 'TP.1',
        materiPokok: 'Organ Pencernaan Utama',
        indikatorSoal: 'Disajikan urutan organ, peserta didik menentukan fungsi lambung dalam pencernaan kimiawi.',
        levelKognitif: 'L1 / C2 Memahami',
        bentukSoal: 'Pilihan Ganda',
        nomorSoal: '1',
      },
      {
        nomor: 2,
        kodeTp: 'TP.2',
        materiPokok: 'Enzim Pencernaan',
        indikatorSoal: 'Peserta didik menentukan enzim yang bekerja menguraikan karbohidrat di dalam mulut.',
        levelKognitif: 'L1 / C1 Mengingat',
        bentukSoal: 'Pilihan Ganda',
        nomorSoal: '2',
      },
      {
        nomor: 3,
        kodeTp: 'TP.2',
        materiPokok: 'Organ Pendukung Pencernaan',
        indikatorSoal: 'Disajikan kasus gangguan produksi empedu, peserta didik menganalisis zat makanan yang terganggu pencernaannya.',
        levelKognitif: 'L3 / C4 Menganalisis',
        bentukSoal: 'Pilihan Ganda',
        nomorSoal: '3',
      },
      {
        nomor: 4,
        kodeTp: 'TP.3',
        materiPokok: 'Penyerapan Nutrisi',
        indikatorSoal: 'Peserta didik mengidentifikasi struktur vili usus halus dan kaitannya dengan efisiensi penyerapan.',
        levelKognitif: 'L2 / C3 Menerapkan',
        bentukSoal: 'Pilihan Ganda',
        nomorSoal: '4',
      },
      {
        nomor: 5,
        kodeTp: 'TP.4',
        materiPokok: 'Gangguan Pencernaan',
        indikatorSoal: 'Disajikan kebiasaan makan rendah serat, peserta didik memprediksi gangguan pencernaan dan pencegahannya.',
        levelKognitif: 'L3 / C4 Menganalisis',
        bentukSoal: 'Pilihan Ganda',
        nomorSoal: '5',
      },
      {
        nomor: 6,
        kodeTp: 'TP.2',
        materiPokok: 'Pencernaan Mekanis & Kimiawi',
        indikatorSoal: 'Peserta didik membandingkan pencernaan mekanis dan kimiawi di mulut dan lambung beserta contohnya.',
        levelKognitif: 'L2 / C3 Menerapkan',
        bentukSoal: 'Uraian',
        nomorSoal: '1',
      },
      {
        nomor: 7,
        kodeTp: 'TP.4',
        materiPokok: 'Analisis Pola Makan Sehat',
        indikatorSoal: 'Disajikan menu makan harian seorang remaja, peserta didik mengevaluasi kekurangan gizi dan merancang perbaikan.',
        levelKognitif: 'L3 / C5 Mengevaluasi',
        bentukSoal: 'Uraian',
        nomorSoal: '2',
      },
      {
        nomor: 8,
        kodeTp: 'TP.3',
        materiPokok: 'Fungsi Usus Besar',
        indikatorSoal: 'Peserta didik menjelaskan mekanisme terjadinya diare dikaitkan dengan fungsi penyerapan air di usus besar.',
        levelKognitif: 'L3 / C4 Menganalisis',
        bentukSoal: 'Uraian',
        nomorSoal: '3',
      },
    ],
    pilihanGanda: [
      {
        nomor: 1,
        indikator: 'Menentukan fungsi lambung dalam pencernaan kimiawi.',
        levelKognitif: 'L1 / C2 Memahami',
        pertanyaan: 'Di dalam lambung, asam klorida (HCl) memiliki peran penting dalam proses pencernaan makanan. Fungsi utama HCl adalah ....',
        opsi: [
          { label: 'A', teks: 'mengubah amilum menjadi maltosa secara langsung' },
          { label: 'B', teks: 'membunuh kuman yang masuk bersama makanan dan mengaktifkan pepsinogen' },
          { label: 'C', teks: 'menyerap seluruh sari makanan ke dalam pembuluh darah' },
          { label: 'D', teks: 'mengemulsi lemak menjadi butiran yang lebih kecil' },
        ],
        kunciJawaban: 'B',
        pembahasan: 'Asam lambung (HCl) menciptakan suasana asam untuk membunuh mikroorganisme berbahaya dan mengaktifkan pepsinogen menjadi enzim pepsin yang mencerna protein.',
      },
      {
        nomor: 2,
        indikator: 'Menentukan enzim pencerna karbohidrat di mulut.',
        levelKognitif: 'L1 / C1 Mengingat',
        pertanyaan: 'Saat nasi dikunyah cukup lama di dalam mulut, lama-kelamaan akan terasa manis. Hal ini disebabkan oleh kerja enzim ....',
        opsi: [
          { label: 'A', teks: 'pepsin' },
          { label: 'B', teks: 'lipase' },
          { label: 'C', teks: 'amilase (ptialin)' },
          { label: 'D', teks: 'tripsin' },
        ],
        kunciJawaban: 'C',
        pembahasan: 'Enzim amilase (ptialin) yang terdapat pada air liur mengubah zat pati (amilum) menjadi gula sederhana (maltosa) sehingga timbul rasa manis.',
      },
      {
        nomor: 3,
        indikator: 'Menganalisis dampak gangguan produksi empedu terhadap pencernaan lemak.',
        levelKognitif: 'L3 / C4 Menganalisis',
        stimulus: 'Seseorang mengalami gangguan penyumbatan pada saluran empedu sehingga cairan empedu tidak dapat mengalir secara normal ke usus dua belas jari.',
        pertanyaan: 'Berdasarkan kondisi tersebut, proses pencernaan zat makanan yang paling terganggu adalah ....',
        opsi: [
          { label: 'A', teks: 'penguraian amilum menjadi glukosa di rongga mulut' },
          { label: 'B', teks: 'pemecahan protein menjadi asam amino di lambung' },
          { label: 'C', teks: 'emulsifikasi lemak sebelum dicerna lebih lanjut oleh enzim lipase' },
          { label: 'D', teks: 'penyerapan kembali air di dalam usus besar' },
        ],
        kunciJawaban: 'C',
        pembahasan: 'Cairan empedu yang dihasilkan hati berfungsi mengemulsi lemak menjadi tetesan halus agar lebih mudah dipecah oleh enzim lipase dari pankreas.',
      },
      {
        nomor: 4,
        indikator: 'Mengaitkan struktur vili usus halus dengan penyerapan nutrisi.',
        levelKognitif: 'L2 / C3 Menerapkan',
        pertanyaan: 'Dinding bagian dalam usus halus memiliki banyak lipatan halus berbentuk jonjot (vili). Tujuan utama struktur tersebut adalah ....',
        opsi: [
          { label: 'A', teks: 'mempercepat keluarnya sisa makanan menuju rektum' },
          { label: 'B', teks: 'memperluas bidang permukaan agar penyerapan sari makanan lebih maksimal' },
          { label: 'C', teks: 'menghasilkan asam kuat untuk melarutkan tulang kecil' },
          { label: 'D', teks: 'menahan udara agar tidak masuk ke pembuluh darah' },
        ],
        kunciJawaban: 'B',
        pembahasan: 'Vili dan mikrovili sangat memperluas area permukaan usus halus sehingga penyerapan glukosa, asam amino, vitamin, dan mineral berjalan efisien.',
      },
      {
        nomor: 5,
        indikator: 'Memprediksi gangguan pencernaan akibat pola makan rendah serat.',
        levelKognitif: 'L3 / C4 Menganalisis',
        stimulus: 'Dina hampir setiap hari hanya mengonsumsi mi instan dan gorengan serta jarang minum air putih dan tidak menyukai sayur maupun buah.',
        pertanyaan: 'Gangguan pencernaan yang paling mungkin dialami Dina beserta langkah pencegahan terbaiknya adalah ....',
        opsi: [
          { label: 'A', teks: 'konstipasi (sembelit); memperbanyak makanan berserat dan air putih' },
          { label: 'B', teks: 'diare; mengurangi konsumsi buah dan berhenti minum air' },
          { label: 'C', teks: 'gastritis; menambah frekuensi makan gorengan pedas' },
          { label: 'D', teks: 'sariawan; menghindari sayuran hijau segar' },
        ],
        kunciJawaban: 'A',
        pembahasan: 'Kurang serat dan cairan menyebabkan feses menjadi keras dan sulit dikeluarkan (sembelit/konstipasi). Solusinya adalah mencukupi serat, air putih, dan aktivitas fisik.',
      },
    ],
    uraian: [
      {
        nomor: 1,
        indikator: 'Membandingkan pencernaan mekanis dan kimiawi di mulut dan lambung.',
        levelKognitif: 'L2 / C3 Menerapkan',
        pertanyaan: 'Jelaskan perbedaan antara pencernaan mekanis dan pencernaan kimiawi, lalu berikan masing-masing satu contoh nyata yang terjadi di mulut dan di lambung!',
        bobotSkor: 15,
        kunciJawaban:
          'Pencernaan mekanis mengubah ukuran makanan secara fisik tanpa mengubah struktur kimia, sedangkan pencernaan kimiawi memecah molekul kompleks menjadi zat sederhana menggunakan enzim. Contoh di mulut: gigi mengunyah (mekanis) dan amilase mengurai pati (kimiawi). Contoh di lambung: otot lambung meremas makanan (mekanis) dan pepsin mencerna protein (kimiawi).',
        pedomanPenskoran:
          'Skor 5: definisi mekanis & kimiawi tepat. Skor 5: contoh mulut lengkap (mekanis + kimiawi). Skor 5: contoh lambung lengkap (mekanis + kimiawi).',
      },
      {
        nomor: 2,
        indikator: 'Mengevaluasi menu harian dan merancang perbaikan gizi seimbang.',
        levelKognitif: 'L3 / C5 Mengevaluasi',
        stimulus: 'Menu seorang siswa kelas 8 hari ini: sarapan roti putih selai cokelat, makan siang nasi putih + ayam goreng tepung + teh manis dingin, makan malam mi instan + telur.',
        pertanyaan: 'Evaluasilah kelebihan dan kekurangan gizi pada menu tersebut, lalu susun ulang satu rekomendasi menu makan siang yang lebih seimbang untuk mendukung kesehatan pencernaan!',
        bobotSkor: 20,
        kunciJawaban:
          'Kelebihan: karbohidrat dan protein sudah cukup tersedia sebagai sumber energi. Kekurangan: sangat minim serat, vitamin, mineral dari sayur/buah, tinggi lemak jenuh dan gula tambahan, serta kurang air putih. Rekomendasi makan siang seimbang: nasi merah/putih secukupnya, ikan atau ayam panggang/pepés, tumis sayur bayam/brokoli, tempe/tahu, buah pepaya atau pisang, dan air putih.',
        pedomanPenskoran:
          'Skor 6: analisis kelebihan tepat. Skor 7: identifikasi minimal 2 kekurangan (serat/vitamin/gula/lemak). Skor 7: menu perbaikan proporsional mengandung karbohidrat, protein, sayur, buah, dan air putih.',
      },
      {
        nomor: 3,
        indikator: 'Menganalisis mekanisme terjadinya diare terkait fungsi usus besar.',
        levelKognitif: 'L3 / C4 Menganalisis',
        pertanyaan: 'Mengapa penderita diare mengalami buang air besar cair dan berisiko mengalami dehidrasi? Jelaskan kaitannya dengan fungsi usus besar serta sebutkan dua langkah pertolongan awal!',
        bobotSkor: 15,
        kunciJawaban:
          'Saat terjadi infeksi di saluran cerna, gerak peristaltik usus meningkat terlalu cepat sehingga usus besar tidak sempat menyerap kembali air dari sisa makanan. Akibatnya feses menjadi cair dan tubuh kehilangan banyak cairan serta elektrolit (dehidrasi). Pertolongan awal: berikan cairan oralit/air putih lebih sering dan istirahat yang cukup serta periksakan ke fasilitas kesehatan bila berlanjut.',
        pedomanPenskoran:
          'Skor 9: penjelasan gangguan penyerapan air di usus besar dan kaitan dehidrasi runtut. Skor 6: dua langkah pertolongan awal tepat.',
      },
    ],
    rumusNilaiAkhir:
      'Nilai Akhir = ((Skor Benar PG × 10) + Total Skor Uraian) ÷ 100 × 100  (PG: 5 × 10 = 50, Uraian: 50, Total Maks. = 100)',
  };
}

export function createSamplePerangkatWithProta(): PerangkatPackage {
  const now = new Date().toISOString();
  return {
    id: 'sample-perangkat-prota',
    createdAt: now,
    updatedAt: now,
    formData: {
      judul: 'Sistem Pencernaan Manusia dan Pola Hidup Sehat',
      jenjang: 'SMP / MTs',
      fase: 'Fase D',
      kelas: 'Kelas 8',
      mataPelajaran: 'Ilmu Pengetahuan Alam (IPA)',
      alokasiWaktu: '2 JP (2 × 40 menit)',
      jumlahPertemuan: 2,
      modelPembelajaran: 'Problem Based Learning (PBL)',
      semester: 'Ganjil',
      tahunAjaran: '2026/2027',
      namaPenyusun: 'Contoh Guru Pintar',
      nipPenyusun: '198805122015031002',
      namaSekolah: 'SMP Negeri 1 Nusantara',
      namaKepalaSekolah: 'Drs. H. Ahmad Fauzi, M.Pd.',
      nipKepalaSekolah: '197003081996031004',
      kotaTanggal: getDefaultKotaTanggal(),
      catatanKhusus: 'Integrasikan contoh jajanan sehat di kantin sekolah.',
      selectedParts: {
        modulAjar: true,
        cp: true,
        protaPromes: true,
        lkpd: true,
        asesmen: true,
      },
    },
    protaPromes: {
      ringkasanKalender: {
        totalMingguSetahun: 52,
        mingguEfektifGanjil: 18,
        mingguEfektifGenap: 16,
        jpPerMinggu: 5,
        totalJpSetahun: 170,
        catatanKalender:
          'Alokasi menyesuaikan kalender pendidikan tahun ajaran 2026/2027 dengan cadangan waktu untuk asesmen sumatif, remedial, dan pengayaan.',
      },
      prota: [
        {
          no: 1,
          semester: 'Ganjil',
          kodeTp: 'TP.1',
          tujuanPembelajaran: 'Mengidentifikasi organ penyusun sistem pencernaan manusia beserta fungsinya.',
          materiPokok: 'Organ Pencernaan Utama & Pendukung',
          alokasiJp: 4,
          keterangan: 'Termasuk pengamatan model/poster anatomi',
        },
        {
          no: 2,
          semester: 'Ganjil',
          kodeTp: 'TP.2',
          tujuanPembelajaran: 'Membedakan pencernaan mekanis dan kimiawi beserta enzim yang berperan.',
          materiPokok: 'Proses Pencernaan & Enzim',
          alokasiJp: 4,
          keterangan: 'Praktikum uji amilum sederhana',
        },
        {
          no: 3,
          semester: 'Ganjil',
          kodeTp: 'TP.3',
          tujuanPembelajaran: 'Menganalisis kandungan zat makanan dan kebutuhan energi harian remaja.',
          materiPokok: 'Zat Makanan & Gizi Seimbang',
          alokasiJp: 4,
          keterangan: 'Diskusi kasus menu kantin sekolah',
        },
        {
          no: 4,
          semester: 'Ganjil',
          kodeTp: 'TP.4',
          tujuanPembelajaran: 'Menjelaskan gangguan pencernaan umum serta merancang upaya pencegahannya.',
          materiPokok: 'Gangguan & Kesehatan Sistem Pencernaan',
          alokasiJp: 4,
          keterangan: 'Termasuk kampanye poster & asesmen sumatif',
        },
      ],
      promes: [
        {
          kodeTp: 'TP.1',
          materiPokok: 'Organ Pencernaan Utama & Pendukung',
          alokasiJp: 4,
          bulanDistribusi: 'Agustus',
          mingguKe: 'Minggu 1–2',
          metodeAsesmen: 'Diagnostik & LKPD',
        },
        {
          kodeTp: 'TP.2',
          materiPokok: 'Proses Pencernaan & Enzim',
          alokasiJp: 4,
          bulanDistribusi: 'Agustus',
          mingguKe: 'Minggu 3–4',
          metodeAsesmen: 'Observasi praktikum & kuis',
        },
        {
          kodeTp: 'TP.3',
          materiPokok: 'Zat Makanan & Gizi Seimbang',
          alokasiJp: 4,
          bulanDistribusi: 'September',
          mingguKe: 'Minggu 1–2',
          metodeAsesmen: 'Penilaian proyek analisis menu',
        },
        {
          kodeTp: 'TP.4',
          materiPokok: 'Gangguan & Kesehatan Sistem Pencernaan',
          alokasiJp: 4,
          bulanDistribusi: 'September',
          mingguKe: 'Minggu 3–4',
          metodeAsesmen: 'Tes tulis (PG + Uraian) & rubrik poster',
        },
      ],
      catatanPengembangan: [
        'Sesuaikan jumlah JP dengan jadwal efektif di satuan pendidikan masing-masing.',
        'Sisipkan refleksi Profil Pelajar Pancasila (Bernalar Kritis & Mandiri) pada tiap akhir sub-unit.',
      ],
    },
  };
}
