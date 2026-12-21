import { BankSoalPackage, MateriSlide } from '../types/perangkat';

export function slugifyFilename(input: string, fallback = 'dokumen-guru-pintar'): string {
  const cleaned = (input || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return cleaned || fallback;
}

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'Masukkan alamat email.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return 'Format email tidak valid.';
  }
  return null;
}

export function validateAuthForm(
  mode: 'login' | 'register',
  fields: { name: string; email: string; password: string }
): string | null {
  if (mode === 'register') {
    if (fields.name.trim().length < 2) {
      return 'Nama lengkap minimal 2 karakter.';
    }
  }
  const emailErr = validateEmail(fields.email);
  if (emailErr) return emailErr;

  if (fields.password.length < 6) {
    return mode === 'register'
      ? 'Kata sandi minimal 6 karakter.'
      : 'Masukkan kata sandi (minimal 6 karakter).';
  }
  return null;
}

export function validateTopicTitle(title: string, minLen = 3): string | null {
  const trimmed = title.trim();
  if (trimmed.length < minLen) {
    return `Masukkan judul atau topik pembelajaran (minimal ${minLen} karakter).`;
  }
  return null;
}

export function computeCognitiveDistribution(
  pkg: Pick<BankSoalPackage, 'pilihanGanda' | 'uraian'>
): { l1: number; l2: number; l3: number; total: number; totalSkorUraian: number } {
  const allLevels = [
    ...pkg.pilihanGanda.map((q) => q.levelKognitif || ''),
    ...pkg.uraian.map((q) => q.levelKognitif || ''),
  ];

  let l1 = 0;
  let l2 = 0;
  let l3 = 0;

  for (const level of allLevels) {
    const upper = level.toUpperCase();
    if (upper.includes('L3') || upper.includes('C4') || upper.includes('C5') || upper.includes('C6') || upper.includes('HOTS')) {
      l3 += 1;
    } else if (upper.includes('L2') || upper.includes('C3')) {
      l2 += 1;
    } else {
      l1 += 1;
    }
  }

  const totalSkorUraian = pkg.uraian.reduce((sum, q) => sum + (Number(q.bobotSkor) || 0), 0);

  return {
    l1,
    l2,
    l3,
    total: allLevels.length,
    totalSkorUraian,
  };
}

export function sanitizeSlideNumber(index: number, slides: MateriSlide[]): number {
  if (slides.length === 0) return 0;
  if (index < 0) return 0;
  if (index >= slides.length) return slides.length - 1;
  return index;
}

export function csvEscape(value: unknown): string {
  const str = String(value ?? '');
  if (str.includes('"') || str.includes(',') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildBankSoalKisiCsv(pkg: BankSoalPackage): string {
  const headers = [
    'No',
    'Kode TP',
    'Materi Pokok',
    'Indikator Soal',
    'Level Kognitif',
    'Bentuk Soal',
    'Nomor Soal',
  ];
  const rows = pkg.kisiKisi.map((row) =>
    [
      row.nomor,
      row.kodeTp,
      row.materiPokok,
      row.indikatorSoal,
      row.levelKognitif,
      row.bentukSoal,
      row.nomorSoal,
    ]
      .map(csvEscape)
      .join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}

export function validatePasswordChange(
  newPassword: string,
  confirmPassword: string
): string | null {
  if (newPassword.length < 6) {
    return 'Kata sandi baru minimal 6 karakter.';
  }
  if (newPassword !== confirmPassword) {
    return 'Konfirmasi kata sandi tidak cocok.';
  }
  return null;
}

export function normalizeUserStatus(
  raw: unknown,
  role?: unknown
): 'pending' | 'approved' | 'rejected' {
  if (role === 'admin') return 'approved';
  if (raw === 'pending' || raw === 'approved' || raw === 'rejected') {
    return raw;
  }
  // Backward compatibility for accounts created before verification workflow was added
  return 'approved';
}

export function stripMateriSlideImages<T extends { slides: Array<Record<string, unknown>> }>(
  pkg: T
): T {
  return {
    ...pkg,
    slides: pkg.slides.map((slide) => {
      const { imageDataUrl: _ignored, ...rest } = slide;
      return rest;
    }),
  };
}
