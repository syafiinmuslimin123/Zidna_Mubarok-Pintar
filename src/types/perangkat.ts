export type Jenjang = 'SD / MI' | 'SMP / MTs' | 'SMA / MA' | 'SMK';

export type ModelPembelajaran =
  | 'Problem Based Learning (PBL)'
  | 'Project Based Learning (PjBL)'
  | 'Discovery Learning'
  | 'Inquiry Learning'
  | 'Cooperative Learning';

export type DocumentPartKey = 'modulAjar' | 'cp' | 'protaPromes' | 'lkpd' | 'asesmen';

export type ActiveTabKey = DocumentPartKey | 'lengkap';

export interface PerangkatFormData {
  judul: string;
  jenjang: Jenjang;
  fase: string;
  kelas: string;
  mataPelajaran: string;
  alokasiWaktu: string;
  jumlahPertemuan: number;
  modelPembelajaran: ModelPembelajaran;
  semester: 'Ganjil' | 'Genap';
  tahunAjaran: string;
  namaPenyusun: string;
  nipPenyusun: string;
  namaSekolah: string;
  namaKepalaSekolah: string;
  nipKepalaSekolah: string;
  kotaTanggal: string;
  catatanKhusus: string;
  selectedParts: Record<DocumentPartKey, boolean>;
}

export interface ProfilPelajarItem {
  dimensi: string;
  deskripsi: string;
}

export interface TahapKegiatan {
  tahap: string;
  durasi: string;
  aktivitasGuru: string[];
  aktivitasSiswa: string[];
}

export interface PertemuanKegiatan {
  pertemuanKe: number;
  fokusTopik: string;
  pendahuluan: TahapKegiatan;
  kegiatanInti: TahapKegiatan[];
  penutup: TahapKegiatan;
}

export interface ModulAjarData {
  elemen: string;
  topikUtama: string;
  kompetensiAwal: string[];
  profilPelajarPancasila: ProfilPelajarItem[];
  saranaPrasarana: string[];
  targetPesertaDidik: string[];
  pendekatanPembelajaran: string;
  metodePembelajaran: string[];
  tujuanPembelajaran: string[];
  pemahamanBermakna: string[];
  pertanyaanPemantik: string[];
  persiapanPembelajaran: string[];
  diferensiasi: {
    konten: string;
    proses: string;
    produk: string;
  };
  kegiatanPembelajaran: PertemuanKegiatan[];
  refleksiPesertaDidik: string[];
  refleksiPendidik: string[];
  bahanBacaan: {
    ringkasanKonsep: string;
    poinPenting: string[];
    pengayaanMateri: string;
  };
  glosarium: Array<{ istilah: string; definisi: string }>;
  daftarPustaka: string[];
}

export interface AnalisisCPItem {
  kompetensi: string;
  kontenEsensial: string;
  deskripsi: string;
}

export interface TujuanPembelajaranItem {
  kode: string;
  rumusan: string;
  levelKognitif: string;
  indikatorKetercapaian: string;
}

export interface AtpRow {
  kodeTp: string;
  tujuanPembelajaran: string;
  materiEsensial: string;
  pertemuanKe: string;
  alokasiJp: string;
  profilPelajar: string;
  bentukAsesmen: string;
}

export interface KktpRow {
  kriteria: string;
  perluBimbingan: string;
  cukup: string;
  baik: string;
  sangatBaik: string;
}

export interface CpData {
  elemenCp: string;
  deskripsiFase: string;
  rumusanCp: string;
  catatanVerifikasiBskap: string;
  analisisCp: AnalisisCPItem[];
  tujuanPembelajaran: TujuanPembelajaranItem[];
  alurTujuanPembelajaran: AtpRow[];
  kktp: KktpRow[];
}

export interface ProtaRow {
  no: number;
  semester: string;
  kodeTp: string;
  tujuanPembelajaran: string;
  materiPokok: string;
  alokasiJp: number;
  keterangan: string;
}

export interface PromesRow {
  kodeTp: string;
  materiPokok: string;
  alokasiJp: number;
  bulanDistribusi: string;
  mingguKe: string;
  metodeAsesmen: string;
}

export interface ProtaPromesData {
  ringkasanKalender: {
    totalMingguSetahun: number;
    mingguEfektifGanjil: number;
    mingguEfektifGenap: number;
    jpPerMinggu: number;
    totalJpSetahun: number;
    catatanKalender: string;
  };
  prota: ProtaRow[];
  promes: PromesRow[];
  catatanPengembangan: string[];
}

export interface LkpdLangkah {
  nomor: number;
  judulLangkah: string;
  instruksi: string;
  pertanyaanPanduan: string[];
  jumlahBarisJawab: number;
}

export interface LkpdData {
  judulLkpd: string;
  petunjukBelajar: string[];
  tujuanKegiatan: string[];
  alatDanBahan: string[];
  stimulusKontekstual: {
    judulKasus: string;
    narasi: string;
    sumberInspirasi: string;
  };
  langkahKegiatan: LkpdLangkah[];
  tabelPengamatan: {
    judulTabel: string;
    petunjukTabel: string;
    kolomHeader: string[];
    jumlahBarisKosong: number;
  };
  pertanyaanDiskusi: string[];
  ruangKesimpulan: string;
  ceklisRefleksiSiswa: string[];
}

export interface SoalPilihanGanda {
  nomor: number;
  indikator: string;
  levelKognitif: string;
  stimulus?: string;
  pertanyaan: string;
  opsi: Array<{ label: string; teks: string }>;
  kunciJawaban: string;
  pembahasan: string;
}

export interface SoalUraian {
  nomor: number;
  indikator: string;
  levelKognitif: string;
  stimulus?: string;
  pertanyaan: string;
  bobotSkor: number;
  kunciJawaban: string;
  pedomanPenskoran: string;
}

export interface RubrikRow {
  aspek: string;
  sangatBaik: string;
  baik: string;
  cukup: string;
  perluBimbingan: string;
}

export interface AsesmenData {
  diagnostik: {
    nonKognitif: string[];
    kognitif: Array<{ pertanyaan: string; tindakLanjut: string }>;
  };
  formatif: {
    teknikPenilaian: string;
    indikatorSikapP5: Array<{ dimensi: string; indikator: string }>;
    pertanyaanCekPemahaman: string[];
  };
  sumatif: {
    kisiKisiRingkas: string;
    petunjukUmum: string;
    pilihanGanda: SoalPilihanGanda[];
    uraian: SoalUraian[];
    rumusNilaiAkhir: string;
  };
  rubrikKeterampilan: {
    judulRubrik: string;
    kriteria: RubrikRow[];
  };
  remedialPengayaan: {
    remedial: string[];
    pengayaan: string[];
  };
}

export interface PerangkatPackage {
  id: string;
  createdAt: string;
  updatedAt: string;
  formData: PerangkatFormData;
  modulAjar?: ModulAjarData;
  cp?: CpData;
  protaPromes?: ProtaPromesData;
  lkpd?: LkpdData;
  asesmen?: AsesmenData;
}

export interface PartGenerationState {
  status: 'idle' | 'loading' | 'success' | 'error';
  error?: string;
}

/* ===========================
 * Materi Ajar (PPT Generator)
 * =========================== */

export type MateriTheme = 'emerald' | 'sky' | 'slate' | 'ochre';

export type MateriSlideLayout = 'title' | 'bullets' | 'two-column' | 'activity' | 'summary';

export interface MateriSlide {
  nomor: number;
  judul: string;
  tipe: MateriSlideLayout;
  subjudul?: string;
  poin: string[];
  kolomKanan?: string[];
  aktivitasKelas?: string;
  contohKontekstual?: string;
  catatanGuru: string;
  saranGambar?: string;
  imageDataUrl?: string;
  imageName?: string;
  imageCaption?: string;
  imagePosition?: 'right' | 'left';
}

export interface MateriFormData {
  judul: string;
  jenjang: Jenjang;
  fase: string;
  kelas: string;
  mataPelajaran: string;
  jumlahSlide: number;
  theme: MateriTheme;
  gayaBahasa: 'Interaktif & Menarik' | 'Ringkas & Padat' | 'Akademik & Mendalam';
  namaPenyusun: string;
  namaSekolah: string;
  autoDownloadPpt: boolean;
}

export interface MateriAjarPackage {
  id: string;
  createdAt: string;
  updatedAt: string;
  formData: MateriFormData;
  subjudul: string;
  tujuanPembelajaran: string[];
  slides: MateriSlide[];
}

/* ===========================
 * Bank Soal & Kisi-kisi
 * =========================== */

export type JenisEvaluasi =
  | 'Ulangan Harian (UH)'
  | 'Penilaian Tengah Semester (PTS)'
  | 'Penilaian Akhir Semester (PAS)'
  | 'Asesmen Sumatif Akhir Tahun (ASAT)'
  | 'Latihan / Tryout Ujian';

export interface KisiKisiRow {
  nomor: number;
  kodeTp: string;
  materiPokok: string;
  indikatorSoal: string;
  levelKognitif: string;
  bentukSoal: 'Pilihan Ganda' | 'Uraian';
  nomorSoal: string;
}

export interface BankSoalFormData {
  judul: string;
  jenjang: Jenjang;
  fase: string;
  kelas: string;
  mataPelajaran: string;
  jenisEvaluasi: JenisEvaluasi;
  jumlahPg: number;
  jumlahUraian: number;
  komposisiHots: 'Seimbang (L1 30% / L2 40% / L3 30%)' | 'Penguasaan Konsep (L1 50% / L2 35% / L3 15%)' | 'Berbasis HOTS (L1 20% / L2 35% / L3 45%)';
  alokasiWaktu: string;
  namaSekolah: string;
  namaPenyusun: string;
  tahunAjaran: string;
  semester: 'Ganjil' | 'Genap';
}

export interface BankSoalPackage {
  id: string;
  createdAt: string;
  updatedAt: string;
  formData: BankSoalFormData;
  petunjukUmum: string;
  kisiKisi: KisiKisiRow[];
  pilihanGanda: SoalPilihanGanda[];
  uraian: SoalUraian[];
  rumusNilaiAkhir: string;
}

/* ===========================
 * Auth & User Profile
 * =========================== */

export type UserRole = 'guru' | 'admin';

export type UserStatus = 'pending' | 'approved' | 'rejected';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  schoolName?: string;
  role: UserRole;
  status?: UserStatus;
  createdAt?: string;
  updatedAt?: string;
  isDemo?: boolean;
}
