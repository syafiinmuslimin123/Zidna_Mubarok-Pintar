import { GoogleGenAI } from '@google/genai';
import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-helium';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const SYSTEM_INSTRUCTION = `Anda adalah pakar kurikulum dan pengembang perangkat ajar resmi Kurikulum Merdeka (Kemendikbudristek Republik Indonesia) yang sangat berpengalaman di jenjang SD/MI, SMP/MTs, SMA/MA, dan SMK.
Tulislah seluruh isi dalam Bahasa Indonesia baku, formal, pedagogis, praktis, dan siap langsung digunakan guru di kelas serta siap dicetak untuk administrasi sekolah.
Pastikan materi kontekstual Indonesia, konkret (bukan kalimat umum/klise), sesuai tingkat perkembangan peserta didik pada Fase dan Kelas yang diminta, serta selaras dengan prinsip pembelajaran berdiferensiasi dan Profil Pelajar Pancasila.
Jawab HANYA dalam format JSON valid yang memenuhi skema yang diminta tanpa teks tambahan di luar JSON.`;

const SCHEMA_MODUL_AJAR = {
  type: 'object',
  properties: {
    elemen: { type: 'string', description: 'Elemen mata pelajaran sesuai Kurikulum Merdeka.' },
    topikUtama: { type: 'string', description: 'Ringkasan fokus topik atau materi pokok.' },
    kompetensiAwal: { type: 'array', items: { type: 'string' }, description: '3-4 kompetensi prasyarat peserta didik.' },
    profilPelajarPancasila: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          dimensi: { type: 'string' },
          deskripsi: { type: 'string' },
        },
        required: ['dimensi', 'deskripsi'],
      },
      description: '3-4 dimensi Profil Pelajar Pancasila yang paling relevan beserta perilaku konkret.',
    },
    saranaPrasarana: { type: 'array', items: { type: 'string' }, description: 'Alat, media, sumber belajar, dan bahan konkret.' },
    targetPesertaDidik: { type: 'array', items: { type: 'string' }, description: 'Kategori peserta didik (reguler, kesulitan belajar, pencapaian tinggi).' },
    pendekatanPembelajaran: { type: 'string', description: 'Pendekatan pembelajaran (mis. Pembelajaran Berdiferensiasi, Deep Learning/Berkesadaran-Bermakna-Menggembirakan).' },
    metodePembelajaran: { type: 'array', items: { type: 'string' }, description: 'Daftar metode (mis. diskusi kelompok, tanya jawab, eksperimen, presentasi).' },
    tujuanPembelajaran: { type: 'array', items: { type: 'string' }, description: '3-5 tujuan pembelajaran operasional dengan unsur ABCD/terukur.' },
    pemahamanBermakna: { type: 'array', items: { type: 'string' }, description: '2-3 kalimat pemahaman bermakna yang kontekstual.' },
    pertanyaanPemantik: { type: 'array', items: { type: 'string' }, description: '3-4 pertanyaan pemantik yang menggugah rasa ingin tahu.' },
    persiapanPembelajaran: { type: 'array', items: { type: 'string' }, description: '3-5 langkah persiapan guru sebelum mengajar.' },
    diferensiasi: {
      type: 'object',
      properties: {
        konten: { type: 'string' },
        proses: { type: 'string' },
        produk: { type: 'string' },
      },
      required: ['konten', 'proses', 'produk'],
    },
    kegiatanPembelajaran: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          pertemuanKe: { type: 'integer' },
          fokusTopik: { type: 'string' },
          pendahuluan: {
            type: 'object',
            properties: {
              tahap: { type: 'string' },
              durasi: { type: 'string' },
              aktivitasGuru: { type: 'array', items: { type: 'string' } },
              aktivitasSiswa: { type: 'array', items: { type: 'string' } },
            },
            required: ['tahap', 'durasi', 'aktivitasGuru', 'aktivitasSiswa'],
          },
          kegiatanInti: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                tahap: { type: 'string', description: 'Nama sintaks model pembelajaran yang dipilih.' },
                durasi: { type: 'string' },
                aktivitasGuru: { type: 'array', items: { type: 'string' } },
                aktivitasSiswa: { type: 'array', items: { type: 'string' } },
              },
              required: ['tahap', 'durasi', 'aktivitasGuru', 'aktivitasSiswa'],
            },
          },
          penutup: {
            type: 'object',
            properties: {
              tahap: { type: 'string' },
              durasi: { type: 'string' },
              aktivitasGuru: { type: 'array', items: { type: 'string' } },
              aktivitasSiswa: { type: 'array', items: { type: 'string' } },
            },
            required: ['tahap', 'durasi', 'aktivitasGuru', 'aktivitasSiswa'],
          },
        },
        required: ['pertemuanKe', 'fokusTopik', 'pendahuluan', 'kegiatanInti', 'penutup'],
      },
    },
    refleksiPesertaDidik: { type: 'array', items: { type: 'string' }, description: '3-4 pertanyaan refleksi bagi siswa.' },
    refleksiPendidik: { type: 'array', items: { type: 'string' }, description: '3-4 pertanyaan refleksi bagi guru.' },
    bahanBacaan: {
      type: 'object',
      properties: {
        ringkasanKonsep: { type: 'string', description: 'Uraian materi substantif 2-3 paragraf untuk pegangan guru dan siswa.' },
        poinPenting: { type: 'array', items: { type: 'string' }, description: '4-6 poin konsep kunci.' },
        pengayaanMateri: { type: 'string', description: 'Tambahan wawasan atau penerapan nyata di kehidupan sehari-hari.' },
      },
      required: ['ringkasanKonsep', 'poinPenting', 'pengayaanMateri'],
    },
    glosarium: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          istilah: { type: 'string' },
          definisi: { type: 'string' },
        },
        required: ['istilah', 'definisi'],
      },
      description: '5-7 istilah penting beserta definisi jelas.',
    },
    daftarPustaka: { type: 'array', items: { type: 'string' }, description: '3-5 rujukan buku/modul/sumber belajar yang masuk akal dan standar Kemendikbudristek.' },
  },
  required: [
    'elemen',
    'topikUtama',
    'kompetensiAwal',
    'profilPelajarPancasila',
    'saranaPrasarana',
    'targetPesertaDidik',
    'pendekatanPembelajaran',
    'metodePembelajaran',
    'tujuanPembelajaran',
    'pemahamanBermakna',
    'pertanyaanPemantik',
    'persiapanPembelajaran',
    'diferensiasi',
    'kegiatanPembelajaran',
    'refleksiPesertaDidik',
    'refleksiPendidik',
    'bahanBacaan',
    'glosarium',
    'daftarPustaka',
  ],
};

const SCHEMA_CP = {
  type: 'object',
  properties: {
    elemenCp: { type: 'string', description: 'Elemen Capaian Pembelajaran yang relevan.' },
    deskripsiFase: { type: 'string', description: 'Penjelasan ringkas karakteristik fase peserta didik.' },
    rumusanCp: { type: 'string', description: 'Rumusan Capaian Pembelajaran (CP) lengkap sesuai fase dan mata pelajaran.' },
    catatanVerifikasiBskap: { type: 'string', description: 'Catatan singkat bagi guru untuk memverifikasi redaksi akhir terhadap SK Kepala BSKAP terbaru.' },
    analisisCp: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          kompetensi: { type: 'string' },
          kontenEsensial: { type: 'string' },
          deskripsi: { type: 'string' },
        },
        required: ['kompetensi', 'kontenEsensial', 'deskripsi'],
      },
      description: '3-5 baris analisis kompetensi dan konten esensial dari CP.',
    },
    tujuanPembelajaran: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          kode: { type: 'string', description: 'Contoh: TP.1, TP.2, dst.' },
          rumusan: { type: 'string' },
          levelKognitif: { type: 'string', description: 'Misal: C2 Memahami, C3 Menerapkan, C4 Menganalisis.' },
          indikatorKetercapaian: { type: 'string' },
        },
        required: ['kode', 'rumusan', 'levelKognitif', 'indikatorKetercapaian'],
      },
      description: '4-6 Tujuan Pembelajaran terukur.',
    },
    alurTujuanPembelajaran: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          kodeTp: { type: 'string' },
          tujuanPembelajaran: { type: 'string' },
          materiEsensial: { type: 'string' },
          pertemuanKe: { type: 'string' },
          alokasiJp: { type: 'string' },
          profilPelajar: { type: 'string' },
          bentukAsesmen: { type: 'string' },
        },
        required: ['kodeTp', 'tujuanPembelajaran', 'materiEsensial', 'pertemuanKe', 'alokasiJp', 'profilPelajar', 'bentukAsesmen'],
      },
      description: 'Urutan ATP yang selaras dengan TP dan jumlah pertemuan.',
    },
    kktp: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          kriteria: { type: 'string' },
          perluBimbingan: { type: 'string' },
          cukup: { type: 'string' },
          baik: { type: 'string' },
          sangatBaik: { type: 'string' },
        },
        required: ['kriteria', 'perluBimbingan', 'cukup', 'baik', 'sangatBaik'],
      },
      description: '3-4 Kriteria Ketercapaian Tujuan Pembelajaran (KKTP) dalam bentuk rubrik deskripsi.',
    },
  },
  required: [
    'elemenCp',
    'deskripsiFase',
    'rumusanCp',
    'catatanVerifikasiBskap',
    'analisisCp',
    'tujuanPembelajaran',
    'alurTujuanPembelajaran',
    'kktp',
  ],
};

const SCHEMA_LKPD = {
  type: 'object',
  properties: {
    judulLkpd: { type: 'string' },
    petunjukBelajar: { type: 'array', items: { type: 'string' }, description: '4-5 petunjuk jelas bagi peserta didik.' },
    tujuanKegiatan: { type: 'array', items: { type: 'string' }, description: '2-3 tujuan kegiatan LKPD.' },
    alatDanBahan: { type: 'array', items: { type: 'string' }, description: 'Daftar alat dan bahan sederhana yang mudah ditemui.' },
    stimulusKontekstual: {
      type: 'object',
      properties: {
        judulKasus: { type: 'string' },
        narasi: { type: 'string', description: 'Cerita/masalah kontekstual 2 paragraf yang relevan dengan kehidupan siswa di Indonesia.' },
        sumberInspirasi: { type: 'string' },
      },
      required: ['judulKasus', 'narasi', 'sumberInspirasi'],
    },
    langkahKegiatan: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          nomor: { type: 'integer' },
          judulLangkah: { type: 'string' },
          instruksi: { type: 'string' },
          pertanyaanPanduan: { type: 'array', items: { type: 'string' } },
          jumlahBarisJawab: { type: 'integer', description: 'Antara 3 sampai 5.' },
        },
        required: ['nomor', 'judulLangkah', 'instruksi', 'pertanyaanPanduan', 'jumlahBarisJawab'],
      },
      description: '4 langkah kegiatan terstruktur mengikuti pendekatan saintifik/model belajar.',
    },
    tabelPengamatan: {
      type: 'object',
      properties: {
        judulTabel: { type: 'string' },
        petunjukTabel: { type: 'string' },
        kolomHeader: { type: 'array', items: { type: 'string' }, description: '3-5 judul kolom tabel siap cetak.' },
        jumlahBarisKosong: { type: 'integer', description: 'Antara 4 sampai 6 baris.' },
      },
      required: ['judulTabel', 'petunjukTabel', 'kolomHeader', 'jumlahBarisKosong'],
    },
    pertanyaanDiskusi: { type: 'array', items: { type: 'string' }, description: '4 pertanyaan analisis/diskusi kelompok.' },
    ruangKesimpulan: { type: 'string', description: 'Kalimat pemantik kesimpulan yang akan dilengkapi siswa.' },
    ceklisRefleksiSiswa: { type: 'array', items: { type: 'string' }, description: '4 pernyataan refleksi diri siswa (Ya / Perlu Belajar Lagi).' },
  },
  required: [
    'judulLkpd',
    'petunjukBelajar',
    'tujuanKegiatan',
    'alatDanBahan',
    'stimulusKontekstual',
    'langkahKegiatan',
    'tabelPengamatan',
    'pertanyaanDiskusi',
    'ruangKesimpulan',
    'ceklisRefleksiSiswa',
  ],
};

const SCHEMA_ASESMEN = {
  type: 'object',
  properties: {
    diagnostik: {
      type: 'object',
      properties: {
        nonKognitif: { type: 'array', items: { type: 'string' }, description: '4 pertanyaan non-kognitif (kesiapan, minat, gaya belajar).' },
        kognitif: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              pertanyaan: { type: 'string' },
              tindakLanjut: { type: 'string' },
            },
            required: ['pertanyaan', 'tindakLanjut'],
          },
          description: '3 pertanyaan diagnostik kognitif awal beserta tindak lanjut pembelajaran.',
        },
      },
      required: ['nonKognitif', 'kognitif'],
    },
    formatif: {
      type: 'object',
      properties: {
        teknikPenilaian: { type: 'string' },
        indikatorSikapP5: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              dimensi: { type: 'string' },
              indikator: { type: 'string' },
            },
            required: ['dimensi', 'indikator'],
          },
          description: '3-4 indikator observasi sikap Profil Pelajar Pancasila.',
        },
        pertanyaanCekPemahaman: { type: 'array', items: { type: 'string' }, description: '3 pertanyaan lisan/exit ticket selama proses belajar.' },
      },
      required: ['teknikPenilaian', 'indikatorSikapP5', 'pertanyaanCekPemahaman'],
    },
    sumatif: {
      type: 'object',
      properties: {
        kisiKisiRingkas: { type: 'string' },
        petunjukUmum: { type: 'string' },
        pilihanGanda: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              nomor: { type: 'integer' },
              indikator: { type: 'string' },
              levelKognitif: { type: 'string' },
              pertanyaan: { type: 'string' },
              opsi: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    label: { type: 'string' },
                    teks: { type: 'string' },
                  },
                  required: ['label', 'teks'],
                },
              },
              kunciJawaban: { type: 'string' },
              pembahasan: { type: 'string' },
            },
            required: ['nomor', 'indikator', 'levelKognitif', 'pertanyaan', 'opsi', 'kunciJawaban', 'pembahasan'],
          },
          description: '10 butir soal pilihan ganda lengkap dengan opsi A-D (SD/SMP) atau A-E (SMA/SMK), kunci jawaban, dan pembahasan.',
        },
        uraian: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              nomor: { type: 'integer' },
              indikator: { type: 'string' },
              levelKognitif: { type: 'string' },
              pertanyaan: { type: 'string' },
              bobotSkor: { type: 'integer' },
              kunciJawaban: { type: 'string' },
              pedomanPenskoran: { type: 'string' },
            },
            required: ['nomor', 'indikator', 'levelKognitif', 'pertanyaan', 'bobotSkor', 'kunciJawaban', 'pedomanPenskoran'],
          },
          description: '5 butir soal uraian/esai (campuran C3-C5/HOTS) lengkap dengan bobot skor, kunci jawaban, dan pedoman penskoran.',
        },
        rumusNilaiAkhir: { type: 'string' },
      },
      required: ['kisiKisiRingkas', 'petunjukUmum', 'pilihanGanda', 'uraian', 'rumusNilaiAkhir'],
    },
    rubrikKeterampilan: {
      type: 'object',
      properties: {
        judulRubrik: { type: 'string' },
        kriteria: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              aspek: { type: 'string' },
              sangatBaik: { type: 'string' },
              baik: { type: 'string' },
              cukup: { type: 'string' },
              perluBimbingan: { type: 'string' },
            },
            required: ['aspek', 'sangatBaik', 'baik', 'cukup', 'perluBimbingan'],
          },
          description: '4 aspek rubrik penilaian kinerja/produk/presentasi.',
        },
      },
      required: ['judulRubrik', 'kriteria'],
    },
    remedialPengayaan: {
      type: 'object',
      properties: {
        remedial: { type: 'array', items: { type: 'string' }, description: '3 strategi konkret remedial.' },
        pengayaan: { type: 'array', items: { type: 'string' }, description: '3 strategi konkret pengayaan.' },
      },
      required: ['remedial', 'pengayaan'],
    },
  },
  required: ['diagnostik', 'formatif', 'sumatif', 'rubrikKeterampilan', 'remedialPengayaan'],
};

const SCHEMA_PROTA_PROMES = {
  type: 'object',
  properties: {
    ringkasanKalender: {
      type: 'object',
      properties: {
        totalMingguSetahun: { type: 'integer' },
        mingguEfektifGanjil: { type: 'integer' },
        mingguEfektifGenap: { type: 'integer' },
        jpPerMinggu: { type: 'integer' },
        totalJpSetahun: { type: 'integer' },
        catatanKalender: { type: 'string' },
      },
      required: ['totalMingguSetahun', 'mingguEfektifGanjil', 'mingguEfektifGenap', 'jpPerMinggu', 'totalJpSetahun', 'catatanKalender'],
    },
    prota: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          no: { type: 'integer' },
          semester: { type: 'string' },
          kodeTp: { type: 'string' },
          tujuanPembelajaran: { type: 'string' },
          materiPokok: { type: 'string' },
          alokasiJp: { type: 'integer' },
          keterangan: { type: 'string' },
        },
        required: ['no', 'semester', 'kodeTp', 'tujuanPembelajaran', 'materiPokok', 'alokasiJp', 'keterangan'],
      },
      description: '6-10 baris Program Tahunan yang mencakup alokasi Ganjil dan Genap realistis.',
    },
    promes: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          kodeTp: { type: 'string' },
          materiPokok: { type: 'string' },
          alokasiJp: { type: 'integer' },
          bulanDistribusi: { type: 'string' },
          mingguKe: { type: 'string' },
          metodeAsesmen: { type: 'string' },
        },
        required: ['kodeTp', 'materiPokok', 'alokasiJp', 'bulanDistribusi', 'mingguKe', 'metodeAsesmen'],
      },
      description: '6-10 baris Program Semester terdistribusi ke bulan dan minggu efektif.',
    },
    catatanPengembangan: {
      type: 'array',
      items: { type: 'string' },
    },
  },
  required: ['ringkasanKalender', 'prota', 'promes', 'catatanPengembangan'],
};

const SCHEMA_MATERI_PPT = {
  type: 'object',
  properties: {
    subjudul: { type: 'string', description: 'Subjudul ringkas presentasi untuk slide pembuka.' },
    tujuanPembelajaran: {
      type: 'array',
      items: { type: 'string' },
      description: '3-4 tujuan pembelajaran yang ingin dicapai lewat materi ini.',
    },
    slides: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          nomor: { type: 'integer' },
          judul: { type: 'string' },
          tipe: { type: 'string', enum: ['title', 'bullets', 'two-column', 'activity', 'summary'] },
          subjudul: { type: 'string' },
          poin: { type: 'array', items: { type: 'string' }, description: '3-5 poin ringkas, padat, siap tampil di slide.' },
          kolomKanan: { type: 'array', items: { type: 'string' }, description: 'Hanya wajib diisi jika tipe adalah two-column (3-4 poin pembanding).' },
          aktivitasKelas: { type: 'string', description: 'Instruksi waktu dan teknis jika tipe adalah activity.' },
          contohKontekstual: { type: 'string', description: 'Satu contoh nyata Indonesia atau pertanyaan refleksi singkat.' },
          saranGambar: { type: 'string', description: 'Saran singkat gambar/ilustrasi yang cocok ditambahkan guru bila dibutuhkan (mis. diagram organ lambung).' },
          catatanGuru: { type: 'string', description: 'Speaker notes praktis untuk membantu guru memaparkan slide ini.' },
        },
        required: ['nomor', 'judul', 'tipe', 'poin', 'catatanGuru'],
      },
    },
  },
  required: ['subjudul', 'tujuanPembelajaran', 'slides'],
};

const SCHEMA_BANK_SOAL = {
  type: 'object',
  properties: {
    petunjukUmum: { type: 'string' },
    kisiKisi: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          nomor: { type: 'integer' },
          kodeTp: { type: 'string' },
          materiPokok: { type: 'string' },
          indikatorSoal: { type: 'string' },
          levelKognitif: { type: 'string' },
          bentukSoal: { type: 'string', enum: ['Pilihan Ganda', 'Uraian'] },
          nomorSoal: { type: 'string' },
        },
        required: ['nomor', 'kodeTp', 'materiPokok', 'indikatorSoal', 'levelKognitif', 'bentukSoal', 'nomorSoal'],
      },
    },
    pilihanGanda: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          nomor: { type: 'integer' },
          indikator: { type: 'string' },
          levelKognitif: { type: 'string' },
          stimulus: { type: 'string' },
          pertanyaan: { type: 'string' },
          opsi: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                label: { type: 'string' },
                teks: { type: 'string' },
              },
              required: ['label', 'teks'],
            },
          },
          kunciJawaban: { type: 'string' },
          pembahasan: { type: 'string' },
        },
        required: ['nomor', 'indikator', 'levelKognitif', 'pertanyaan', 'opsi', 'kunciJawaban', 'pembahasan'],
      },
    },
    uraian: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          nomor: { type: 'integer' },
          indikator: { type: 'string' },
          levelKognitif: { type: 'string' },
          stimulus: { type: 'string' },
          pertanyaan: { type: 'string' },
          bobotSkor: { type: 'integer' },
          kunciJawaban: { type: 'string' },
          pedomanPenskoran: { type: 'string' },
        },
        required: ['nomor', 'indikator', 'levelKognitif', 'pertanyaan', 'bobotSkor', 'kunciJawaban', 'pedomanPenskoran'],
      },
    },
    rumusNilaiAkhir: { type: 'string' },
  },
  required: ['petunjukUmum', 'kisiKisi', 'pilihanGanda', 'uraian', 'rumusNilaiAkhir'],
};

interface FormDataInput {
  judul?: unknown;
  jenjang?: unknown;
  fase?: unknown;
  kelas?: unknown;
  mataPelajaran?: unknown;
  alokasiWaktu?: unknown;
  jumlahPertemuan?: unknown;
  modelPembelajaran?: unknown;
  semester?: unknown;
  catatanKhusus?: unknown;
}

type PartKey = 'modulAjar' | 'cp' | 'protaPromes' | 'lkpd' | 'asesmen';

function sanitizeString(value: unknown, maxLen = 200): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function buildPartPrompt(part: PartKey, formData: FormDataInput): string {
  const judul = sanitizeString(formData.judul, 240);
  const jenjang = sanitizeString(formData.jenjang, 40) || 'SMP / MTs';
  const fase = sanitizeString(formData.fase, 40) || 'Fase D';
  const kelas = sanitizeString(formData.kelas, 40) || 'Kelas 7';
  const mataPelajaran = sanitizeString(formData.mataPelajaran, 100) || 'Umum';
  const alokasiWaktu = sanitizeString(formData.alokasiWaktu, 60) || '2 JP (2 × 40 menit)';
  const jumlahPertemuan = Math.min(Math.max(Number(formData.jumlahPertemuan) || 1, 1), 4);
  const modelPembelajaran = sanitizeString(formData.modelPembelajaran, 80) || 'Problem Based Learning (PBL)';
  const semester = sanitizeString(formData.semester, 20) || 'Ganjil';
  const catatanKhusus = sanitizeString(formData.catatanKhusus, 500);
  const isSmaSmk = jenjang.includes('SMA') || jenjang.includes('SMK');

  const contextBlock = [
    `Judul / Topik Pembelajaran: "${judul}"`,
    `Jenjang: ${jenjang}`,
    `Fase / Kelas: ${fase} (${kelas})`,
    `Mata Pelajaran: ${mataPelajaran}`,
    `Semester: ${semester}`,
    `Alokasi Waktu per Pertemuan: ${alokasiWaktu}`,
    `Jumlah Pertemuan: ${jumlahPertemuan}`,
    `Model Pembelajaran Utama: ${modelPembelajaran}`,
    catatanKhusus ? `Catatan / Konteks Tambahan Guru: ${catatanKhusus}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  if (part === 'modulAjar') {
    return `${contextBlock}

Susun **MODUL AJAR Kurikulum Merdeka** yang lengkap, operasional, dan kaya praktik kelas.
- Pastikan kegiatanPembelajaran memiliki tepat ${jumlahPertemuan} item (Pertemuan 1${jumlahPertemuan > 1 ? ` sampai Pertemuan ${jumlahPertemuan}` : ''}).
- Pada kegiatanInti setiap pertemuan, ikuti secara eksplisit sintaks ${modelPembelajaran} (misal untuk PBL: Orientasi pada masalah, Mengorganisasikan peserta didik, Membimbing penyelidikan, Mengembangkan dan menyajikan hasil, Menganalisis dan mengevaluasi proses).
- Sertakan durasi menit yang realistis sesuai alokasi waktu (${alokasiWaktu}).
- Tulis bahanBacaan.ringkasanKonsep secara substansial (2-3 paragraf informatif) yang langsung dapat dipakai guru mengajar topik "${judul}".`;
  }

  if (part === 'cp') {
    return `${contextBlock}

Susun dokumen **Capaian Pembelajaran (CP), Tujuan Pembelajaran (TP), Alur Tujuan Pembelajaran (ATP), dan KKTP** Kurikulum Merdeka.
- Sesuaikan rumusan CP dengan karakter ${fase} (${kelas}) mata pelajaran ${mataPelajaran} yang menaungi topik "${judul}".
- Isi catatanVerifikasiBskap secara jujur agar guru memeriksa redaksi terbaru pada SK Kepala BSKAP Kemendikbudristek.
- Pastikan tujuanPembelajaran memiliki 4-6 butir kode berurutan (TP.1 dst.) dengan level kognitif Taksonomi Bloom revisi.
- Buat alurTujuanPembelajaran yang terurut rapi mencakup ${jumlahPertemuan} pertemuan.
- Buat tabel KKTP deskriptif dengan 4 tingkat: Perlu Bimbingan, Cukup, Baik, Sangat Baik.`;
  }

  if (part === 'protaPromes') {
    return `${contextBlock}

Susun dokumen **Program Tahunan (Prota) dan Program Semester (Promes)** Kurikulum Merdeka yang realistis dan siap administrasi.
- ringkasanKalender mencantumkan minggu efektif Ganjil & Genap realistis di Indonesia (sekitar 18 dan 16 minggu efektif) serta JP per minggu yang sesuai jenjang ${jenjang}.
- Pada tabel prota, susun 6-8 baris TP/materi pokok yang selaras dengan topik utama "${judul}" dan cakupan mapel ${mataPelajaran} selama satu tahun ajaran (sertakan semester Ganjil & Genap).
- Pada tabel promes, pecah alokasi JP semester ${semester} ke bulan (mis. Juli–Desember untuk Ganjil, Januari–Juni untuk Genap) beserta minggu ke berapa dan metode asesmennya.`;
  }

  if (part === 'lkpd') {
    return `${contextBlock}

Susun **LKPD (Lembar Kerja Peserta Didik)** siap cetak yang menarik, kontekstual, dan sesuai usia siswa ${kelas} (${jenjang}).
- stimulusKontekstual harus berupa kasus/fenomena nyata di Indonesia yang akrab dengan siswa.
- langkahKegiatan terdiri atas 4 tahapan terstruktur yang mendukung ${modelPembelajaran}.
- tabelPengamatan memiliki header kolom jelas sehingga guru tinggal mencetak dan siswa mengisi baris kosong di kelas.
- Tambahkan pertanyaanDiskusi yang mendorong kolaborasi dan berpikir kritis serta ceklisRefleksiSiswa yang ramah siswa.`;
  }

  return `${contextBlock}

Susun dokumen **Asesmen, Kunci Jawaban, Rubrik, Remedial & Pengayaan** Kurikulum Merdeka yang lengkap dan siap dipakai.
- Sertakan asesmen diagnostik (non-kognitif & kognitif + tindak lanjut) dan asesmen formatif (observasi sikap Profil Pelajar Pancasila & cek pemahaman).
- Pada sumatif.pilihanGanda buat TEPAT 10 butir soal berkualitas tinggi dengan distribusi level kognitif proporsional (L1/L2/L3 HOTS), menggunakan ${isSmaSmk ? '5 opsi (A, B, C, D, E)' : '4 opsi (A, B, C, D)'}. Sertakan kunciJawaban (huruf saja misal "B") dan pembahasan jelas.
- Pada sumatif.uraian buat TEPAT 5 butir soal uraian/esai bernalar tinggi lengkap dengan bobotSkor, kunciJawaban rinci, dan pedomanPenskoran.
- Pastikan rubrikKeterampilan memiliki 4 aspek dengan deskripsi level Sangat Baik hingga Perlu Bimbingan.`;
}

function getSchemaForPart(part: PartKey): Record<string, unknown> {
  if (part === 'modulAjar') return SCHEMA_MODUL_AJAR;
  if (part === 'cp') return SCHEMA_CP;
  if (part === 'protaPromes') return SCHEMA_PROTA_PROMES;
  if (part === 'lkpd') return SCHEMA_LKPD;
  return SCHEMA_ASESMEN;
}

function parseJsonSafe(rawText: string): unknown {
  const trimmed = (rawText || '').trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  return JSON.parse(candidate);
}

function extractErrorStatus(err: unknown): number {
  if (typeof err === 'object' && err !== null) {
    const rec = err as { status?: unknown; statusCode?: unknown };
    return Number(rec.status ?? rec.statusCode ?? 0) || 0;
  }
  return 0;
}

function extractErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return String(err ?? '');
}

async function callGeminiWithRetry(part: PartKey, formData: FormDataInput): Promise<unknown> {
  const prompt = buildPartPrompt(part, formData);
  const schema = getSchemaForPart(part);

  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        input: prompt,
        system_instruction: SYSTEM_INSTRUCTION,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema,
        },
        store: false,
      });

      const text = interaction.output_text?.trim();
      if (!text) {
        throw new Error('Respons model kosong. Silakan coba beberapa saat lagi.');
      }

      return parseJsonSafe(text);
    } catch (err: unknown) {
      lastError = err;
      const status = extractErrorStatus(err);
      const isTransient = status === 429 || status >= 500 || extractErrorMessage(err).includes('JSON');
      if (!isTransient || attempt === 1) {
        break;
      }
      await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
    }
  }
  throw lastError;
}

function mapErrorMessage(err: unknown): { status: number; message: string } {
  const raw = extractErrorMessage(err);
  const status = extractErrorStatus(err);

  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 500,
      message: 'Kunci API Gemini belum tersedia di server. Silakan periksa panel Settings > Secrets.',
    };
  }
  if (status === 400 && raw.toLowerCase().includes('api key')) {
    return {
      status: 400,
      message: 'Kunci API Gemini tidak valid. Silakan periksa pengaturan di Settings > Secrets.',
    };
  }
  if (status === 403 || raw.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      message: 'Akses ke layanan AI ditolak. Silakan periksa kunci API di panel Settings > Secrets.',
    };
  }
  if (status === 429 || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Batas penggunaan sementara tercapai. Tunggu beberapa detik lalu coba ulangi pembuatan bagian ini.',
    };
  }
  if (raw.includes('JSON')) {
    return {
      status: 502,
      message: 'Format hasil penyusunan tidak lengkap. Silakan tekan tombol Buat Ulang pada bagian ini.',
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: raw || 'Terjadi kendala saat menyusun perangkat pembelajaran.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/generate-part', async (req, res) => {
    const part = req.body?.part;
    const formData = req.body?.formData;

    if (!['modulAjar', 'cp', 'protaPromes', 'lkpd', 'asesmen'].includes(part)) {
      res.status(400).json({ error: 'Jenis dokumen tidak dikenali.' });
      return;
    }

    if (!formData || typeof formData.judul !== 'string' || formData.judul.trim().length < 3) {
      res.status(400).json({ error: 'Masukkan judul atau topik pembelajaran terlebih dahulu (minimal 3 karakter).' });
      return;
    }

    try {
      const data = await callGeminiWithRetry(part, formData);
      res.json({ part, data });
    } catch (err) {
      console.error(`[generate-part:${part}]`, err);
      const mapped = mapErrorMessage(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/generate-materi-ppt', async (req, res) => {
    const formData = req.body?.formData || {};
    const judul = sanitizeString(formData.judul, 240);
    if (judul.length < 3) {
      res.status(400).json({ error: 'Masukkan judul atau topik materi ajar (minimal 3 karakter).' });
      return;
    }
    const jenjang = sanitizeString(formData.jenjang, 40) || 'SMP / MTs';
    const fase = sanitizeString(formData.fase, 40) || 'Fase D';
    const kelas = sanitizeString(formData.kelas, 40) || 'Kelas 8';
    const mataPelajaran = sanitizeString(formData.mataPelajaran, 120) || 'Umum';
    const jumlahSlide = Math.min(Math.max(Number(formData.jumlahSlide) || 8, 5), 15);
    const gayaBahasa = sanitizeString(formData.gayaBahasa, 60) || 'Interaktif & Menarik';

    const prompt = `Susun **Materi Ajar dalam format Slide Presentasi PowerPoint (.pptx)** untuk Kurikulum Merdeka:
Topik: "${judul}"
Jenjang: ${jenjang} | ${fase} (${kelas})
Mata Pelajaran: ${mataPelajaran}
Jumlah Slide TEPAT: ${jumlahSlide} slide (bernomor 1 sampai ${jumlahSlide})
Gaya Bahasa: ${gayaBahasa}

Ketentuan desain isi slide:
- Slide 1 bertipe "title" berisi judul utama, subjudul menarik, dan 2 poin pengantar singkat.
- Slide terakhir bertipe "summary" berisi rangkuman kunci dan pertanyaan refleksi singkat.
- Sertakan minimal 1 slide bertipe "two-column" (isi poin kiri dan kolomKanan yang setara, mis. perbandingan konsep atau sebab-akibat).
- Sertakan minimal 1 slide bertipe "activity" berisi aktivitas kelas/diskusi kelompok beserta kolom aktivitasKelas (durasi & instruksi).
- Slide lainnya bertipe "bullets" berisi 3-5 poin ringkas, padat, mudah dibaca di proyektor kelas (jangan menumpuk paragraf panjang di slide).
- Isi saranGambar secara ringkas pada slide yang cocok dilengkapi foto, grafik, atau diagram bila guru ingin menambahkan gambar.
- Setiap slide wajib menyertakan catatanGuru (speaker notes) yang praktis untuk guru saat menjelaskan di depan kelas.`;

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        input: prompt,
        system_instruction: SYSTEM_INSTRUCTION,
        generation_config: { thinking_level: 'low' },
        response_format: { type: 'text', mime_type: 'application/json', schema: SCHEMA_MATERI_PPT },
        store: false,
      });
      const text = interaction.output_text?.trim();
      if (!text) throw new Error('Respons model kosong. Silakan coba lagi.');
      const data = parseJsonSafe(text);
      res.json({ data });
    } catch (err) {
      console.error('[generate-materi-ppt]', err);
      const mapped = mapErrorMessage(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/generate-bank-soal', async (req, res) => {
    const formData = req.body?.formData || {};
    const judul = sanitizeString(formData.judul, 240);
    if (judul.length < 3) {
      res.status(400).json({ error: 'Masukkan cakupan materi atau topik Bank Soal (minimal 3 karakter).' });
      return;
    }
    const jenjang = sanitizeString(formData.jenjang, 40) || 'SMP / MTs';
    const fase = sanitizeString(formData.fase, 40) || 'Fase D';
    const kelas = sanitizeString(formData.kelas, 40) || 'Kelas 8';
    const mataPelajaran = sanitizeString(formData.mataPelajaran, 120) || 'Umum';
    const jenisEvaluasi = sanitizeString(formData.jenisEvaluasi, 80) || 'Ulangan Harian (UH)';
    const jumlahPg = Math.min(Math.max(Number(formData.jumlahPg) || 10, 3), 25);
    const jumlahUraian = Math.min(Math.max(Number(formData.jumlahUraian) || 5, 1), 10);
    const komposisiHots = sanitizeString(formData.komposisiHots, 100) || 'Seimbang (L1 30% / L2 40% / L3 30%)';
    const isSmaSmk = jenjang.includes('SMA') || jenjang.includes('SMK');

    const prompt = `Susun **Bank Soal lengkap (Kisi-kisi Soal, Soal Pilihan Ganda, dan Soal Uraian)** Kurikulum Merdeka siap pakai:
Topik / Cakupan Materi: "${judul}"
Jenjang: ${jenjang} | ${fase} (${kelas})
Mata Pelajaran: ${mataPelajaran}
Jenis Evaluasi: ${jenisEvaluasi}
Target Komposisi Kognitif: ${komposisiHots}
Jumlah Pilihan Ganda TEPAT: ${jumlahPg} butir (${isSmaSmk ? '5 opsi A-E' : '4 opsi A-D'})
Jumlah Uraian TEPAT: ${jumlahUraian} butir

Ketentuan mutu soal:
- kisiKisi WAJIB memuat seluruh butir soal (jumlah baris = ${jumlahPg + jumlahUraian}), memetakan nomor, kodeTp, materiPokok, indikatorSoal operasional, levelKognitif (mis. "L1 / C2 Memahami", "L2 / C3 Menerapkan", "L3 / C4 Menganalisis"), bentukSoal ("Pilihan Ganda" atau "Uraian"), dan nomorSoal.
- Sertakan stimulus kontekstual Indonesia pada soal-soal L3/HOTS.
- Kunci jawaban pilihan ganda hanya huruf tunggal (mis. "B") beserta pembahasan jelas.
- Soal uraian lengkap dengan bobotSkor yang realistis, kunciJawaban komprehensif, dan pedomanPenskoran per aspek.
- Isi rumusNilaiAkhir yang konsisten dengan total skor maksimal 100.`;

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        input: prompt,
        system_instruction: SYSTEM_INSTRUCTION,
        generation_config: { thinking_level: 'low' },
        response_format: { type: 'text', mime_type: 'application/json', schema: SCHEMA_BANK_SOAL },
        store: false,
      });
      const text = interaction.output_text?.trim();
      if (!text) throw new Error('Respons model kosong. Silakan coba lagi.');
      const data = parseJsonSafe(text);
      res.json({ data });
    } catch (err) {
      console.error('[generate-bank-soal]', err);
      const mapped = mapErrorMessage(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  const distPath = path.resolve(__dirname, 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distPath);

  if (isProd) {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Guru Pintar server berjalan di http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Gagal menjalankan server:', err);
  process.exit(1);
});
