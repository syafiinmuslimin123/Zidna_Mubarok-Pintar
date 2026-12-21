import { BankSoalPackage } from '../types/perangkat';
import { buildBankSoalKisiCsv, slugifyFilename } from './validators';

function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function triggerDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob(['\ufeff', content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadBankSoalCsv(pkg: BankSoalPackage): void {
  const csv = buildBankSoalKisiCsv(pkg);
  triggerDownload(
    csv,
    `${slugifyFilename(pkg.formData.judul, 'bank-soal')}-kisi-kisi.csv`,
    'text/csv;charset=utf-8'
  );
}

export function downloadBankSoalWord(
  pkg: BankSoalPackage,
  options: { includeKisi?: boolean; includeKey?: boolean } = {}
): void {
  const includeKisi = options.includeKisi ?? true;
  const includeKey = options.includeKey ?? true;
  const f = pkg.formData;

  const kisiHtml = includeKisi
    ? `
    <h2>I. Kisi-Kisi Penulisan Soal</h2>
    <table class="tbl">
      <thead>
        <tr>
          <th style="width:6%;">No</th>
          <th style="width:10%;">Kode TP</th>
          <th style="width:20%;">Materi Pokok</th>
          <th style="width:32%;">Indikator Soal</th>
          <th style="width:14%;">Level</th>
          <th style="width:11%;">Bentuk</th>
          <th style="width:7%;">No.</th>
        </tr>
      </thead>
      <tbody>
        ${pkg.kisiKisi
          .map(
            (r) => `<tr>
              <td style="text-align:center;">${esc(r.nomor)}</td>
              <td>${esc(r.kodeTp)}</td>
              <td>${esc(r.materiPokok)}</td>
              <td>${esc(r.indikatorSoal)}</td>
              <td>${esc(r.levelKognitif)}</td>
              <td>${esc(r.bentukSoal)}</td>
              <td style="text-align:center;">${esc(r.nomorSoal)}</td>
            </tr>`
          )
          .join('')}
      </tbody>
    </table>
    <br clear="all" style="page-break-before:always;" />
  `
    : '';

  const pgHtml = pkg.pilihanGanda
    .map(
      (q) => `
      <div style="margin-bottom:10px;">
        ${q.stimulus ? `<p style="background:#F4F7F6;border:1px solid #D3DBD6;padding:6px 8px;margin:4px 0;font-style:italic;">${esc(q.stimulus)}</p>` : ''}
        <p style="margin:4px 0;"><strong>${esc(q.nomor)}.</strong> ${esc(q.pertanyaan)}</p>
        <div style="margin-left:18px;">
          ${q.opsi.map((o) => `<div>${esc(o.label)}. ${esc(o.teks)}</div>`).join('')}
        </div>
      </div>`
    )
    .join('');

  const uraianHtml = pkg.uraian
    .map(
      (q) => `
      <div style="margin-bottom:12px;">
        ${q.stimulus ? `<p style="background:#F4F7F6;border:1px solid #D3DBD6;padding:6px 8px;margin:4px 0;font-style:italic;">${esc(q.stimulus)}</p>` : ''}
        <p style="margin:4px 0;"><strong>${esc(q.nomor)}.</strong> ${esc(q.pertanyaan)} <span style="font-size:9pt;color:#555;">(Skor maks. ${esc(q.bobotSkor)})</span></p>
      </div>`
    )
    .join('');

  const keyHtml = includeKey
    ? `
    <br clear="all" style="page-break-before:always;" />
    <h2>Kunci Jawaban dan Pedoman Penskoran</h2>
    <h3>A. Pilihan Ganda</h3>
    <table class="tbl">
      <thead><tr><th style="width:7%;">No</th><th style="width:9%;">Kunci</th><th style="width:16%;">Level</th><th>Pembahasan</th></tr></thead>
      <tbody>
        ${pkg.pilihanGanda
          .map(
            (q) => `<tr>
              <td style="text-align:center;">${esc(q.nomor)}</td>
              <td style="text-align:center;"><strong>${esc(q.kunciJawaban)}</strong></td>
              <td>${esc(q.levelKognitif)}</td>
              <td>${esc(q.pembahasan)}</td>
            </tr>`
          )
          .join('')}
      </tbody>
    </table>
    <h3>B. Uraian</h3>
    <table class="tbl">
      <thead><tr><th style="width:7%;">No</th><th style="width:9%;">Skor</th><th style="width:46%;">Kunci Jawaban</th><th>Pedoman Penskoran</th></tr></thead>
      <tbody>
        ${pkg.uraian
          .map(
            (q) => `<tr>
              <td style="text-align:center;">${esc(q.nomor)}</td>
              <td style="text-align:center;">${esc(q.bobotSkor)}</td>
              <td>${esc(q.kunciJawaban)}</td>
              <td>${esc(q.pedomanPenskoran)}</td>
            </tr>`
          )
          .join('')}
      </tbody>
    </table>
    <p><strong>Rumus Nilai Akhir:</strong> ${esc(pkg.rumusNilaiAkhir)}</p>
  `
    : '';

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8" />
  <title>${esc(f.judul)}</title>
  <style>
    @page { size: A4; margin: 1.8cm; }
    body { font-family: Calibri, Arial, sans-serif; font-size: 10.5pt; line-height: 1.45; color: #1A211E; }
    h2 { font-size: 12.5pt; color: #0F5C4D; border-bottom: 1px solid #C9D0C8; padding-bottom: 3px; margin: 16px 0 8px; }
    h3 { font-size: 11pt; color: #141E1B; margin: 12px 0 5px; }
    table.tbl { width: 100%; border-collapse: collapse; margin: 6px 0 12px; font-size: 9.5pt; }
    table.tbl th, table.tbl td { border: 1px solid #99A6A0; padding: 5px 7px; vertical-align: top; text-align: left; }
    table.tbl th { background-color: #E8F1EE; color: #141E1B; font-weight: bold; }
  </style>
</head>
<body>
  <div style="border-bottom:2px solid #0F5C4D;padding-bottom:10px;margin-bottom:14px;text-align:center;">
    <div style="font-size:10pt;font-weight:bold;color:#0F5C4D;">${esc(f.jenisEvaluasi.toUpperCase())}</div>
    <div style="font-size:14pt;font-weight:bold;margin:4px 0;">${esc(f.judul)}</div>
    <div style="font-size:10pt;color:#444;">
      ${esc(f.namaSekolah || 'Satuan Pendidikan')} · ${esc(f.mataPelajaran)} · ${esc(f.fase)} (${esc(f.kelas)}) · Semester ${esc(f.semester)} ${esc(f.tahunAjaran)} · Waktu: ${esc(f.alokasiWaktu)}
    </div>
  </div>
  ${kisiHtml}
  <h2>Naskah Soal</h2>
  <p><strong>Petunjuk Umum:</strong> ${esc(pkg.petunjukUmum)}</p>
  <h3>A. Pilihan Ganda</h3>
  ${pgHtml}
  <h3>B. Uraian</h3>
  ${uraianHtml}
  ${keyHtml}
</body>
</html>`;

  const suffix = includeKey ? 'lengkap-kunci' : 'naskah-siswa';
  triggerDownload(
    html,
    `${slugifyFilename(f.judul, 'bank-soal')}-${suffix}.doc`,
    'application/msword;charset=utf-8'
  );
}
