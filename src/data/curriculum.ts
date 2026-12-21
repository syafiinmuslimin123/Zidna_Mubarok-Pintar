import {
  BankSoalFormData,
  DocumentPartKey,
  Jenjang,
  JenisEvaluasi,
  MateriFormData,
  MateriTheme,
  ModelPembelajaran,
  PerangkatFormData,
} from '../types/perangkat';

export const JENJANG_OPTIONS: Jenjang[] = ['SD / MI', 'SMP / MTs', 'SMA / MA', 'SMK'];

export const FASE_BY_JENJANG: Record<Jenjang, Array<{ fase: string; kelas: string; durasiJp: string }>> = {
  'SD / MI': [
    { fase: 'Fase A', kelas: 'Kelas 1', durasiJp: '2 JP (2 × 35 menit)' },
    { fase: 'Fase A', kelas: 'Kelas 2', durasiJp: '2 JP (2 × 35 menit)' },
    { fase: 'Fase B', kelas: 'Kelas 3', durasiJp: '2 JP (2 × 35 menit)' },
    { fase: 'Fase B', kelas: 'Kelas 4', durasiJp: '2 JP (2 × 35 menit)' },
    { fase: 'Fase C', kelas: 'Kelas 5', durasiJp: '2 JP (2 × 35 menit)' },
    { fase: 'Fase C', kelas: 'Kelas 6', durasiJp: '2 JP (2 × 35 menit)' },
  ],
  'SMP / MTs': [
    { fase: 'Fase D', kelas: 'Kelas 7', durasiJp: '2 JP (2 × 40 menit)' },
    { fase: 'Fase D', kelas: 'Kelas 8', durasiJp: '2 JP (2 × 40 menit)' },
    { fase: 'Fase D', kelas: 'Kelas 9', durasiJp: '2 JP (2 × 40 menit)' },
  ],
  'SMA / MA': [
    { fase: 'Fase E', kelas: 'Kelas 10', durasiJp: '2 JP (2 × 45 menit)' },
    { fase: 'Fase F', kelas: 'Kelas 11', durasiJp: '2 JP (2 × 45 menit)' },
    { fase: 'Fase F', kelas: 'Kelas 12', durasiJp: '2 JP (2 × 45 menit)' },
  ],
  SMK: [
    { fase: 'Fase E', kelas: 'Kelas 10', durasiJp: '4 JP (4 × 45 menit)' },
    { fase: 'Fase F', kelas: 'Kelas 11', durasiJp: '4 JP (4 × 45 menit)' },
    { fase: 'Fase F', kelas: 'Kelas 12', durasiJp: '4 JP (4 × 45 menit)' },
  ],
};

export const MAPEL_BY_JENJANG: Record<Jenjang, string[]> = {
  'SD / MI': [
    'IPAS',
    'Matematika',
    'Bahasa Indonesia',
    'Pendidikan Pancasila',
    'Seni Rupa',
    'Bahasa Inggris',
    'PAI dan Budi Pekerti',
    'PJOK',
  ],
  'SMP / MTs': [
    'Ilmu Pengetahuan Alam (IPA)',
    'Matematika',
    'Bahasa Indonesia',
    'Bahasa Inggris',
    'Ilmu Pengetahuan Sosial (IPS)',
    'Informatika',
    'Pendidikan Pancasila',
    'PAI dan Budi Pekerti',
    'Seni Budaya',
    'PJOK',
  ],
  'SMA / MA': [
    'Biologi',
    'Fisika',
    'Kimia',
    'Matematika',
    'Bahasa Indonesia',
    'Bahasa Inggris',
    'Sejarah',
    'Geografi',
    'Ekonomi',
    'Sosiologi',
    'Informatika',
    'Pendidikan Pancasila',
  ],
  SMK: [
    'Projek IPAS',
    'Informatika',
    'Dasar-Dasar Program Keahlian',
    'Produk Kreatif dan Kewirausahaan',
    'Matematika',
    'Bahasa Indonesia',
    'Bahasa Inggris',
    'Pendidikan Pancasila',
  ],
};

export const MODEL_PEMBELAJARAN_OPTIONS: ModelPembelajaran[] = [
  'Problem Based Learning (PBL)',
  'Project Based Learning (PjBL)',
  'Discovery Learning',
  'Inquiry Learning',
  'Cooperative Learning',
];

export const PART_ORDER: DocumentPartKey[] = ['modulAjar', 'cp', 'protaPromes', 'lkpd', 'asesmen'];

export const PART_META: Record<
  DocumentPartKey,
  { label: string; shortLabel: string; description: string }
> = {
  modulAjar: {
    label: 'Modul Ajar',
    shortLabel: 'Modul Ajar',
    description: 'Informasi umum, sintaks kegiatan, diferensiasi, refleksi, bahan bacaan, dan glosarium.',
  },
  cp: {
    label: 'CP, TP & ATP',
    shortLabel: 'CP / TP / ATP',
    description: 'Rumusan Capaian Pembelajaran, pemetaan TP terukur, tabel ATP, dan rubrik KKTP.',
  },
  protaPromes: {
    label: 'Prota & Promes',
    shortLabel: 'Prota / Promes',
    description: 'Program Tahunan, alokasi minggu efektif, dan Program Semester terstruktur.',
  },
  lkpd: {
    label: 'LKPD',
    shortLabel: 'LKPD',
    description: 'Lembar kerja siswa siap cetak dengan kasus kontekstual, tabel pengamatan, dan ruang jawab.',
  },
  asesmen: {
    label: 'Asesmen & Rubrik',
    shortLabel: 'Asesmen',
    description: 'Diagnostik, formatif, 10 soal PG & 5 uraian lengkap kunci jawaban, rubrik, dan remedial.',
  },
};

export const MATERI_THEMES: Array<{
  id: MateriTheme;
  label: string;
  primary: string;
  accent: string;
  surface: string;
  text: string;
  muted: string;
}> = [
  {
    id: 'emerald',
    label: 'Hijau Akademik',
    primary: '0F5C4D',
    accent: 'D9E9E3',
    surface: 'F6F9F8',
    text: '141E1B',
    muted: '4C5A55',
  },
  {
    id: 'sky',
    label: 'Biru Langit',
    primary: '2B6CB0',
    accent: 'DCECFB',
    surface: 'F3F8FD',
    text: '132238',
    muted: '4A617A',
  },
  {
    id: 'slate',
    label: 'Netral Elegan',
    primary: '1E293B',
    accent: 'E2E8F0',
    surface: 'F8FAFC',
    text: '0F172A',
    muted: '475569',
  },
  {
    id: 'ochre',
    label: 'Tanah Nusantara',
    primary: '8C5212',
    accent: 'F6E7D4',
    surface: 'FCF8F3',
    text: '261B12',
    muted: '634E3B',
  },
];

export const JENIS_EVALUASI_OPTIONS: JenisEvaluasi[] = [
  'Ulangan Harian (UH)',
  'Penilaian Tengah Semester (PTS)',
  'Penilaian Akhir Semester (PAS)',
  'Asesmen Sumatif Akhir Tahun (ASAT)',
  'Latihan / Tryout Ujian',
];

export const SAMPLE_TOPICS: Array<{
  judul: string;
  jenjang: Jenjang;
  fase: string;
  kelas: string;
  mataPelajaran: string;
  modelPembelajaran: ModelPembelajaran;
}> = [
  {
    judul: 'Perubahan Wujud Zat dan Pemanfaatannya dalam Kehidupan Sehari-hari',
    jenjang: 'SD / MI',
    fase: 'Fase B',
    kelas: 'Kelas 4',
    mataPelajaran: 'IPAS',
    modelPembelajaran: 'Discovery Learning',
  },
  {
    judul: 'Sistem Pencernaan Manusia dan Pola Hidup Sehat',
    jenjang: 'SMP / MTs',
    fase: 'Fase D',
    kelas: 'Kelas 8',
    mataPelajaran: 'Ilmu Pengetahuan Alam (IPA)',
    modelPembelajaran: 'Problem Based Learning (PBL)',
  },
  {
    judul: 'Menulis Teks Laporan Hasil Observasi Berbasis Lingkungan Sekitar',
    jenjang: 'SMA / MA',
    fase: 'Fase E',
    kelas: 'Kelas 10',
    mataPelajaran: 'Bahasa Indonesia',
    modelPembelajaran: 'Project Based Learning (PjBL)',
  },
  {
    judul: 'Peluang Usaha dan Analisis SWOT Produk Kreatif Lokal',
    jenjang: 'SMK',
    fase: 'Fase F',
    kelas: 'Kelas 11',
    mataPelajaran: 'Produk Kreatif dan Kewirausahaan',
    modelPembelajaran: 'Project Based Learning (PjBL)',
  },
];

export function getDefaultKotaTanggal(): string {
  try {
    const formatted = new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date());
    return `Jakarta, ${formatted}`;
  } catch {
    return 'Jakarta, 2026';
  }
}

export function createInitialFormData(): PerangkatFormData {
  return {
    judul: '',
    jenjang: 'SMP / MTs',
    fase: 'Fase D',
    kelas: 'Kelas 8',
    mataPelajaran: 'Ilmu Pengetahuan Alam (IPA)',
    alokasiWaktu: '2 JP (2 × 40 menit)',
    jumlahPertemuan: 2,
    modelPembelajaran: 'Problem Based Learning (PBL)',
    semester: 'Ganjil',
    tahunAjaran: '2026/2027',
    namaPenyusun: '',
    nipPenyusun: '',
    namaSekolah: '',
    namaKepalaSekolah: '',
    nipKepalaSekolah: '',
    kotaTanggal: getDefaultKotaTanggal(),
    catatanKhusus: '',
    selectedParts: {
      modulAjar: true,
      cp: true,
      protaPromes: true,
      lkpd: true,
      asesmen: true,
    },
  };
}

export function createInitialMateriFormData(): MateriFormData {
  return {
    judul: '',
    jenjang: 'SMP / MTs',
    fase: 'Fase D',
    kelas: 'Kelas 8',
    mataPelajaran: 'Ilmu Pengetahuan Alam (IPA)',
    jumlahSlide: 8,
    theme: 'sky',
    gayaBahasa: 'Interaktif & Menarik',
    namaPenyusun: '',
    namaSekolah: '',
    autoDownloadPpt: true,
  };
}

export function createInitialBankSoalFormData(): BankSoalFormData {
  return {
    judul: '',
    jenjang: 'SMP / MTs',
    fase: 'Fase D',
    kelas: 'Kelas 8',
    mataPelajaran: 'Ilmu Pengetahuan Alam (IPA)',
    jenisEvaluasi: 'Ulangan Harian (UH)',
    jumlahPg: 10,
    jumlahUraian: 5,
    komposisiHots: 'Seimbang (L1 30% / L2 40% / L3 30%)',
    alokasiWaktu: '60 Menit',
    namaSekolah: '',
    namaPenyusun: '',
    tahunAjaran: '2026/2027',
    semester: 'Ganjil',
  };
}
