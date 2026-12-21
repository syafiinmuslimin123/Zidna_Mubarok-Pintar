import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBankSoalKisiCsv,
  computeCognitiveDistribution,
  csvEscape,
  normalizeUserStatus,
  sanitizeSlideNumber,
  slugifyFilename,
  stripMateriSlideImages,
  validateAuthForm,
  validatePasswordChange,
  validateTopicTitle,
} from './validators';

test('slugifyFilename cleans spaces and punctuation safely', () => {
  assert.equal(
    slugifyFilename('Sistem Pencernaan & Pola Hidup Sehat!'),
    'sistem-pencernaan-pola-hidup-sehat'
  );
  assert.equal(slugifyFilename('   ', 'fallback'), 'fallback');
});

test('validateAuthForm checks name, email, and password rules', () => {
  assert.equal(
    validateAuthForm('login', { name: '', email: 'guru@sekolah.id', password: 'password123' }),
    null
  );
  assert.ok(
    validateAuthForm('register', { name: 'A', email: 'guru@sekolah.id', password: 'password123' })
  );
  assert.ok(
    validateAuthForm('login', { name: '', email: 'bukan-email', password: 'password123' })
  );
  assert.ok(
    validateAuthForm('register', { name: 'Budi Santoso', email: 'guru@sekolah.id', password: '123' })
  );
});

test('validateTopicTitle rejects empty and short topics', () => {
  assert.ok(validateTopicTitle(''));
  assert.ok(validateTopicTitle('ab'));
  assert.equal(validateTopicTitle('Fotosintesis Tumbuhan'), null);
});

test('computeCognitiveDistribution buckets L1, L2, and L3/HOTS correctly', () => {
  const result = computeCognitiveDistribution({
    pilihanGanda: [
      { nomor: 1, indikator: '', levelKognitif: 'C1 Mengingat', pertanyaan: '', opsi: [], kunciJawaban: 'A', pembahasan: '' },
      { nomor: 2, indikator: '', levelKognitif: 'L2 / C3 Menerapkan', pertanyaan: '', opsi: [], kunciJawaban: 'B', pembahasan: '' },
      { nomor: 3, indikator: '', levelKognitif: 'L3 / C4 Menganalisis', pertanyaan: '', opsi: [], kunciJawaban: 'C', pembahasan: '' },
    ],
    uraian: [
      { nomor: 1, indikator: '', levelKognitif: 'C5 Mengevaluasi (HOTS)', pertanyaan: '', bobotSkor: 15, kunciJawaban: '', pedomanPenskoran: '' },
      { nomor: 2, indikator: '', levelKognitif: 'C3 Menerapkan', pertanyaan: '', bobotSkor: 10, kunciJawaban: '', pedomanPenskoran: '' },
    ],
  });
  assert.equal(result.l1, 1);
  assert.equal(result.l2, 2);
  assert.equal(result.l3, 2);
  assert.equal(result.total, 5);
  assert.equal(result.totalSkorUraian, 25);
});

test('sanitizeSlideNumber clamps indices within bounds', () => {
  const slides = [{ nomor: 1, judul: 'A', tipe: 'title' as const, poin: [], catatanGuru: '' }, { nomor: 2, judul: 'B', tipe: 'summary' as const, poin: [], catatanGuru: '' }];
  assert.equal(sanitizeSlideNumber(-3, slides), 0);
  assert.equal(sanitizeSlideNumber(99, slides), 1);
  assert.equal(sanitizeSlideNumber(1, slides), 1);
  assert.equal(sanitizeSlideNumber(0, []), 0);
});

test('csvEscape and buildBankSoalKisiCsv escape commas and quotes properly', () => {
  assert.equal(csvEscape('a, "b"'), '"a, ""b"""');
  const csv = buildBankSoalKisiCsv({
    id: 'bs-1',
    createdAt: '',
    updatedAt: '',
    formData: {
      judul: 'Tes',
      jenjang: 'SMP / MTs',
      fase: 'Fase D',
      kelas: 'Kelas 8',
      mataPelajaran: 'IPA',
      jenisEvaluasi: 'Ulangan Harian (UH)',
      jumlahPg: 1,
      jumlahUraian: 0,
      komposisiHots: 'Seimbang (L1 30% / L2 40% / L3 30%)',
      alokasiWaktu: '60 Menit',
      namaSekolah: '',
      namaPenyusun: '',
      tahunAjaran: '2026/2027',
      semester: 'Ganjil',
    },
    petunjukUmum: '',
    kisiKisi: [
      {
        nomor: 1,
        kodeTp: 'TP.1',
        materiPokok: 'Organ, Fungsi',
        indikatorSoal: 'Menjelaskan fungsi lambung',
        levelKognitif: 'C2',
        bentukSoal: 'Pilihan Ganda',
        nomorSoal: '1',
      },
    ],
    pilihanGanda: [],
    uraian: [],
    rumusNilaiAkhir: '',
  });
  assert.ok(csv.includes('"Organ, Fungsi"'));
  assert.ok(csv.startsWith('No,Kode TP,Materi Pokok'));
});

test('validatePasswordChange enforces length and matching confirmation', () => {
  assert.equal(validatePasswordChange('rahasia123', 'rahasia123'), null);
  assert.ok(validatePasswordChange('12345', '12345'));
  assert.ok(validatePasswordChange('rahasia123', 'berbeda123'));
});

test('normalizeUserStatus handles admin, explicit statuses, and legacy accounts', () => {
  assert.equal(normalizeUserStatus('pending', 'admin'), 'approved');
  assert.equal(normalizeUserStatus('pending', 'guru'), 'pending');
  assert.equal(normalizeUserStatus('rejected', 'guru'), 'rejected');
  assert.equal(normalizeUserStatus('approved', 'guru'), 'approved');
  assert.equal(normalizeUserStatus(undefined, 'guru'), 'approved');
});

test('stripMateriSlideImages removes inline imageDataUrl while keeping metadata', () => {
  const cleaned = stripMateriSlideImages({
    id: 'm1',
    slides: [
      {
        nomor: 1,
        judul: 'Cover',
        imageDataUrl: 'data:image/jpeg;base64,ABC123',
        imageName: 'diagram.jpg',
        imageCaption: 'Ilustrasi',
        imagePosition: 'right',
      },
    ],
  });
  assert.equal('imageDataUrl' in cleaned.slides[0], false);
  assert.equal(cleaned.slides[0].imageName, 'diagram.jpg');
  assert.equal(cleaned.slides[0].imageCaption, 'Ilustrasi');
  assert.equal(cleaned.slides[0].imagePosition, 'right');
});
