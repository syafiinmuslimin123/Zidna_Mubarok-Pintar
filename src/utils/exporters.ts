import { ActiveTabKey, PerangkatPackage } from '../types/perangkat';

function esc(value: unknown): string {
  const str = String(value ?? '');
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function listHtml(items?: string[], ordered = false): string {
  if (!items || items.length === 0) return '<p>-</p>';
  const tag = ordered ? 'ol' : 'ul';
  return `<${tag} style="margin:4px 0 8px 20px;padding:0;">${items
    .map((item) => `<li style="margin-bottom:4px;">${esc(item)}</li>`)
    .join('')}</${tag}>`;
}

function signatureBlockHtml(pkg: PerangkatPackage): string {
  const f = pkg.formData;
  return `
    <table style="width:100%;border:none;margin-top:36px;border-collapse:collapse;font-size:11pt;">
      <tr>
        <td style="width:50%;border:none;vertical-align:top;padding:4px 12px 4px 0;">
          Mengetahui,<br/>
          Kepala Sekolah
          <div style="height:60px;"></div>
          <strong style="text-decoration:underline;">${esc(f.namaKepalaSekolah || '______________________________')}</strong><br/>
          NIP. ${esc(f.nipKepalaSekolah || '__________________________')}
        </td>
        <td style="width:50%;border:none;vertical-align:top;padding:4px 0 4px 12px;">
          ${esc(f.kotaTanggal || '_____________, ______________')}<br/>
          Guru Mata Pelajaran
          <div style="height:60px;"></div>
          <strong style="text-decoration:underline;">${esc(f.namaPenyusun || '______________________________')}</strong><br/>
          NIP. ${esc(f.nipPenyusun || '__________________________')}
        </td>
      </tr>
    </table>
  `;
}

function docHeaderHtml(docLabel: string, pkg: PerangkatPackage): string {
  const f = pkg.formData;
  return `
    <div style="border-bottom:2px solid #0F5C4D;padding-bottom:10px;margin-bottom:18px;text-align:center;">
      <div style="font-size:10pt;font-weight:bold;letter-spacing:1px;color:#0F5C4D;">${esc(docLabel.toUpperCase())} — KURIKULUM MERDEKA</div>
      <div style="font-size:15pt;font-weight:bold;margin:4px 0;color:#111917;">${esc(f.judul)}</div>
      <div style="font-size:10.5pt;color:#444;">
        ${esc(f.namaSekolah || 'Satuan Pendidikan')} · ${esc(f.mataPelajaran)} · ${esc(f.fase)} (${esc(f.kelas)}) · Semester ${esc(f.semester)} ${esc(f.tahunAjaran)}
      </div>
    </div>
  `;
}

function buildModulAjarHtml(pkg: PerangkatPackage): string {
  const m = pkg.modulAjar;
  const f = pkg.formData;
  if (!m) return '';

  const kegiatanHtml = m.kegiatanPembelajaran
    .map(
      (p) => `
      <h3 style="font-size:11.5pt;margin:14px 0 6px;color:#0F5C4D;">Pertemuan ${esc(p.pertemuanKe)}: ${esc(p.fokusTopik)}</h3>
      <table class="tbl">
        <thead>
          <tr>
            <th style="width:20%;">Tahap &amp; Alokasi</th>
            <th style="width:40%;">Aktivitas Guru</th>
            <th style="width:40%;">Aktivitas Peserta Didik</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>${esc(p.pendahuluan.tahap)}</strong><br/>(${esc(p.pendahuluan.durasi)})</td>
            <td>${listHtml(p.pendahuluan.aktivitasGuru)}</td>
            <td>${listHtml(p.pendahuluan.aktivitasSiswa)}</td>
          </tr>
          ${p.kegiatanInti
            .map(
              (inti) => `
            <tr>
              <td><strong>${esc(inti.tahap)}</strong><br/>(${esc(inti.durasi)})</td>
              <td>${listHtml(inti.aktivitasGuru)}</td>
              <td>${listHtml(inti.aktivitasSiswa)}</td>
            </tr>`
            )
            .join('')}
          <tr>
            <td><strong>${esc(p.penutup.tahap)}</strong><br/>(${esc(p.penutup.durasi)})</td>
            <td>${listHtml(p.penutup.aktivitasGuru)}</td>
            <td>${listHtml(p.penutup.aktivitasSiswa)}</td>
          </tr>
        </tbody>
      </table>
    `
    )
    .join('');

  return `
    <section>
      ${docHeaderHtml('Modul Ajar', pkg)}
      <h2>I. Informasi Umum</h2>
      <table class="tbl">
        <tbody>
          <tr><td style="width:32%;font-weight:bold;background:#F3F6F4;">Nama Penyusun</td><td>${esc(f.namaPenyusun || '-')}</td></tr>
          <tr><td style="font-weight:bold;background:#F3F6F4;">Satuan Pendidikan</td><td>${esc(f.namaSekolah || '-')}</td></tr>
          <tr><td style="font-weight:bold;background:#F3F6F4;">Tahun Ajaran / Semester</td><td>${esc(f.tahunAjaran)} / ${esc(f.semester)}</td></tr>
          <tr><td style="font-weight:bold;background:#F3F6F4;">Jenjang / Fase / Kelas</td><td>${esc(f.jenjang)} / ${esc(f.fase)} (${esc(f.kelas)})</td></tr>
          <tr><td style="font-weight:bold;background:#F3F6F4;">Mata Pelajaran</td><td>${esc(f.mataPelajaran)}</td></tr>
          <tr><td style="font-weight:bold;background:#F3F6F4;">Elemen</td><td>${esc(m.elemen)}</td></tr>
          <tr><td style="font-weight:bold;background:#F3F6F4;">Topik / Materi Pokok</td><td>${esc(m.topikUtama)}</td></tr>
          <tr><td style="font-weight:bold;background:#F3F6F4;">Alokasi Waktu</td><td>${esc(f.jumlahPertemuan)} Pertemuan × ${esc(f.alokasiWaktu)}</td></tr>
          <tr><td style="font-weight:bold;background:#F3F6F4;">Model Pembelajaran</td><td>${esc(f.modelPembelajaran)}</td></tr>
          <tr><td style="font-weight:bold;background:#F3F6F4;">Pendekatan Pembelajaran</td><td>${esc(m.pendekatanPembelajaran)}</td></tr>
          <tr><td style="font-weight:bold;background:#F3F6F4;">Metode Pembelajaran</td><td>${esc(m.metodePembelajaran.join(', '))}</td></tr>
        </tbody>
      </table>

      <h3>A. Kompetensi Awal</h3>
      ${listHtml(m.kompetensiAwal)}

      <h3>B. Profil Pelajar Pancasila</h3>
      <table class="tbl">
        <thead><tr><th style="width:30%;">Dimensi</th><th>Perwujudan dalam Pembelajaran</th></tr></thead>
        <tbody>
          ${m.profilPelajarPancasila
            .map((item) => `<tr><td><strong>${esc(item.dimensi)}</strong></td><td>${esc(item.deskripsi)}</td></tr>`)
            .join('')}
        </tbody>
      </table>

      <h3>C. Sarana dan Prasarana</h3>
      ${listHtml(m.saranaPrasarana)}

      <h3>D. Target Peserta Didik</h3>
      ${listHtml(m.targetPesertaDidik)}

      <h2>II. Komponen Inti</h2>
      <h3>A. Tujuan Pembelajaran</h3>
      ${listHtml(m.tujuanPembelajaran, true)}

      <h3>B. Pemahaman Bermakna</h3>
      ${listHtml(m.pemahamanBermakna)}

      <h3>C. Pertanyaan Pemantik</h3>
      ${listHtml(m.pertanyaanPemantik, true)}

      <h3>D. Persiapan Pembelajaran</h3>
      ${listHtml(m.persiapanPembelajaran, true)}

      <h3>E. Strategi Pembelajaran Berdiferensiasi</h3>
      <table class="tbl">
        <thead><tr><th style="width:22%;">Aspek</th><th>Penerapan Diferensiasi</th></tr></thead>
        <tbody>
          <tr><td><strong>Konten</strong></td><td>${esc(m.diferensiasi.konten)}</td></tr>
          <tr><td><strong>Proses</strong></td><td>${esc(m.diferensiasi.proses)}</td></tr>
          <tr><td><strong>Produk</strong></td><td>${esc(m.diferensiasi.produk)}</td></tr>
        </tbody>
      </table>

      <h3>F. Kegiatan Pembelajaran</h3>
      ${kegiatanHtml}

      <h3>G. Refleksi Peserta Didik</h3>
      ${listHtml(m.refleksiPesertaDidik, true)}

      <h3>H. Refleksi Pendidik</h3>
      ${listHtml(m.refleksiPendidik, true)}

      <h2>III. Lampiran</h2>
      <h3>A. Bahan Bacaan Pendidik dan Peserta Didik</h3>
      <p style="text-align:justify;">${esc(m.bahanBacaan.ringkasanKonsep).replace(/\n+/g, '</p><p style="text-align:justify;">')}</p>
      <p><strong>Poin Penting:</strong></p>
      ${listHtml(m.bahanBacaan.poinPenting)}
      <p><strong>Pengayaan Materi:</strong> ${esc(m.bahanBacaan.pengayaanMateri)}</p>

      <h3>B. Glosarium</h3>
      <table class="tbl">
        <thead><tr><th style="width:28%;">Istilah</th><th>Definisi</th></tr></thead>
        <tbody>
          ${m.glosarium.map((g) => `<tr><td><strong>${esc(g.istilah)}</strong></td><td>${esc(g.definisi)}</td></tr>`).join('')}
        </tbody>
      </table>

      <h3>C. Daftar Pustaka</h3>
      ${listHtml(m.daftarPustaka, true)}

      ${signatureBlockHtml(pkg)}
    </section>
  `;
}

function buildCpHtml(pkg: PerangkatPackage): string {
  const c = pkg.cp;
  const f = pkg.formData;
  if (!c) return '';

  return `
    <section>
      ${docHeaderHtml('CP, TP, ATP & KKTP', pkg)}
      <h2>I. Capaian Pembelajaran (CP)</h2>
      <table class="tbl">
        <tbody>
          <tr><td style="width:30%;font-weight:bold;background:#F3F6F4;">Mata Pelajaran / Elemen</td><td>${esc(f.mataPelajaran)} — ${esc(c.elemenCp)}</td></tr>
          <tr><td style="font-weight:bold;background:#F3F6F4;">Fase / Kelas</td><td>${esc(f.fase)} (${esc(f.kelas)})</td></tr>
          <tr><td style="font-weight:bold;background:#F3F6F4;">Karakteristik Fase</td><td>${esc(c.deskripsiFase)}</td></tr>
        </tbody>
      </table>
      <p style="background:#F7FAF8;border:1px solid #CFD6CF;padding:10px 12px;margin-top:10px;text-align:justify;">
        <strong>Rumusan CP:</strong> ${esc(c.rumusanCp)}
      </p>
      <p style="font-size:9.5pt;color:#555;font-style:italic;">Catatan: ${esc(c.catatanVerifikasiBskap)}</p>

      <h2>II. Analisis Kompetensi dan Konten Esensial</h2>
      <table class="tbl">
        <thead><tr><th style="width:24%;">Kompetensi</th><th style="width:26%;">Konten Esensial</th><th>Deskripsi Analisis</th></tr></thead>
        <tbody>
          ${c.analisisCp
            .map((a) => `<tr><td><strong>${esc(a.kompetensi)}</strong></td><td>${esc(a.kontenEsensial)}</td><td>${esc(a.deskripsi)}</td></tr>`)
            .join('')}
        </tbody>
      </table>

      <h2>III. Tujuan Pembelajaran (TP)</h2>
      <table class="tbl">
        <thead><tr><th style="width:10%;">Kode</th><th style="width:38%;">Rumusan Tujuan Pembelajaran</th><th style="width:18%;">Level Kognitif</th><th>Indikator Ketercapaian</th></tr></thead>
        <tbody>
          ${c.tujuanPembelajaran
            .map(
              (tp) => `<tr><td><strong>${esc(tp.kode)}</strong></td><td>${esc(tp.rumusan)}</td><td>${esc(tp.levelKognitif)}</td><td>${esc(tp.indikatorKetercapaian)}</td></tr>`
            )
            .join('')}
        </tbody>
      </table>

      <h2>IV. Alur Tujuan Pembelajaran (ATP)</h2>
      <table class="tbl">
        <thead>
          <tr>
            <th style="width:9%;">Kode TP</th>
            <th style="width:26%;">Tujuan Pembelajaran</th>
            <th style="width:18%;">Materi Esensial</th>
            <th style="width:12%;">Pertemuan / JP</th>
            <th style="width:17%;">Profil Pelajar Pancasila</th>
            <th>Asesmen</th>
          </tr>
        </thead>
        <tbody>
          ${c.alurTujuanPembelajaran
            .map(
              (r) => `<tr>
                <td><strong>${esc(r.kodeTp)}</strong></td>
                <td>${esc(r.tujuanPembelajaran)}</td>
                <td>${esc(r.materiEsensial)}</td>
                <td>${esc(r.pertemuanKe)}<br/>(${esc(r.alokasiJp)})</td>
                <td>${esc(r.profilPelajar)}</td>
                <td>${esc(r.bentukAsesmen)}</td>
              </tr>`
            )
            .join('')}
        </tbody>
      </table>

      <h2>V. Kriteria Ketercapaian Tujuan Pembelajaran (KKTP)</h2>
      <table class="tbl">
        <thead>
          <tr>
            <th style="width:20%;">Kriteria</th>
            <th style="width:20%;">Perlu Bimbingan (0–60)</th>
            <th style="width:20%;">Cukup (61–75)</th>
            <th style="width:20%;">Baik (76–88)</th>
            <th style="width:20%;">Sangat Baik (89–100)</th>
          </tr>
        </thead>
        <tbody>
          ${c.kktp
            .map(
              (k) => `<tr>
                <td><strong>${esc(k.kriteria)}</strong></td>
                <td>${esc(k.perluBimbingan)}</td>
                <td>${esc(k.cukup)}</td>
                <td>${esc(k.baik)}</td>
                <td>${esc(k.sangatBaik)}</td>
              </tr>`
            )
            .join('')}
        </tbody>
      </table>

      ${signatureBlockHtml(pkg)}
    </section>
  `;
}

function buildProtaPromesHtml(pkg: PerangkatPackage): string {
  const pp = pkg.protaPromes;
  if (!pp) return '';
  const k = pp.ringkasanKalender;

  return `
    <section>
      ${docHeaderHtml('Program Tahunan (Prota) & Program Semester (Promes)', pkg)}
      <h2>I. Ringkasan Kalender Akademik &amp; Alokasi Waktu</h2>
      <table class="tbl">
        <tbody>
          <tr>
            <td style="width:34%;font-weight:bold;background:#F3F6F4;">Total Minggu dalam Setahun</td>
            <td>${esc(k.totalMingguSetahun)} minggu</td>
            <td style="width:30%;font-weight:bold;background:#F3F6F4;">Alokasi JP per Minggu</td>
            <td>${esc(k.jpPerMinggu)} JP</td>
          </tr>
          <tr>
            <td style="font-weight:bold;background:#F3F6F4;">Minggu Efektif Ganjil / Genap</td>
            <td>${esc(k.mingguEfektifGanjil)} / ${esc(k.mingguEfektifGenap)} minggu</td>
            <td style="font-weight:bold;background:#F3F6F4;">Total JP Setahun</td>
            <td>${esc(k.totalJpSetahun)} JP</td>
          </tr>
        </tbody>
      </table>
      <p style="font-size:9.5pt;color:#555;font-style:italic;">${esc(k.catatanKalender)}</p>

      <h2>II. Program Tahunan (Prota)</h2>
      <table class="tbl">
        <thead>
          <tr>
            <th style="width:6%;">No</th>
            <th style="width:11%;">Semester</th>
            <th style="width:10%;">Kode TP</th>
            <th style="width:30%;">Tujuan Pembelajaran</th>
            <th style="width:20%;">Materi Pokok</th>
            <th style="width:8%;">JP</th>
            <th>Keterangan</th>
          </tr>
        </thead>
        <tbody>
          ${pp.prota
            .map(
              (r) => `<tr>
                <td style="text-align:center;">${esc(r.no)}</td>
                <td>${esc(r.semester)}</td>
                <td><strong>${esc(r.kodeTp)}</strong></td>
                <td>${esc(r.tujuanPembelajaran)}</td>
                <td>${esc(r.materiPokok)}</td>
                <td style="text-align:center;">${esc(r.alokasiJp)}</td>
                <td>${esc(r.keterangan)}</td>
              </tr>`
            )
            .join('')}
        </tbody>
      </table>

      <h2>III. Program Semester (Promes)</h2>
      <table class="tbl">
        <thead>
          <tr>
            <th style="width:11%;">Kode TP</th>
            <th style="width:28%;">Materi Pokok</th>
            <th style="width:9%;">JP</th>
            <th style="width:16%;">Bulan</th>
            <th style="width:15%;">Minggu Ke</th>
            <th>Asesmen</th>
          </tr>
        </thead>
        <tbody>
          ${pp.promes
            .map(
              (r) => `<tr>
                <td><strong>${esc(r.kodeTp)}</strong></td>
                <td>${esc(r.materiPokok)}</td>
                <td style="text-align:center;">${esc(r.alokasiJp)}</td>
                <td>${esc(r.bulanDistribusi)}</td>
                <td>${esc(r.mingguKe)}</td>
                <td>${esc(r.metodeAsesmen)}</td>
              </tr>`
            )
            .join('')}
        </tbody>
      </table>

      <h3>Catatan Pengembangan</h3>
      ${listHtml(pp.catatanPengembangan)}
      ${signatureBlockHtml(pkg)}
    </section>
  `;
}

function buildLkpdHtml(pkg: PerangkatPackage): string {
  const l = pkg.lkpd;
  const f = pkg.formData;
  if (!l) return '';

  const emptyLines = (count: number) =>
    Array.from({ length: Math.max(2, count) })
      .map(() => `<div style="border-bottom:1px dotted #999;height:24px;"></div>`)
      .join('');

  const blankRows = Array.from({ length: Math.max(3, l.tabelPengamatan.jumlahBarisKosong) })
    .map(
      (_, idx) =>
        `<tr>${l.tabelPengamatan.kolomHeader
          .map((__, cIdx) => `<td style="height:28px;">${cIdx === 0 ? idx + 1 : '&nbsp;'}</td>`)
          .join('')}</tr>`
    )
    .join('');

  return `
    <section>
      ${docHeaderHtml('Lembar Kerja Peserta Didik (LKPD)', pkg)}
      <h2 style="text-align:center;border:none;margin-top:0;">${esc(l.judulLkpd)}</h2>
      <table class="tbl">
        <tbody>
          <tr>
            <td style="width:50%;"><strong>Nama / Kelompok:</strong> ___________________________</td>
            <td style="width:50%;"><strong>Kelas / No. Absen:</strong> ${esc(f.kelas)} / ________</td>
          </tr>
          <tr>
            <td><strong>Anggota Kelompok:</strong><br/>1. ___________________ 3. ___________________<br/>2. ___________________ 4. ___________________</td>
            <td><strong>Hari / Tanggal:</strong> ___________________________<br/><strong>Nilai / Paraf Guru:</strong> _______________________</td>
          </tr>
        </tbody>
      </table>

      <h3>A. Tujuan Kegiatan</h3>
      ${listHtml(l.tujuanKegiatan, true)}

      <h3>B. Petunjuk Belajar</h3>
      ${listHtml(l.petunjukBelajar, true)}

      <h3>C. Alat dan Bahan</h3>
      ${listHtml(l.alatDanBahan)}

      <h3>D. Stimulus / Masalah Kontekstual: ${esc(l.stimulusKontekstual.judulKasus)}</h3>
      <div style="border:1px solid #CFD6CF;background:#F7FAF8;padding:10px 12px;">
        <p style="margin:0 0 6px;text-align:justify;">${esc(l.stimulusKontekstual.narasi).replace(/\n+/g, '</p><p style="margin:6px 0;text-align:justify;">')}</p>
        <p style="margin:4px 0 0;font-size:9pt;color:#555;font-style:italic;">Sumber inspirasi: ${esc(l.stimulusKontekstual.sumberInspirasi)}</p>
      </div>

      <h3>E. Langkah-Langkah Kegiatan</h3>
      ${l.langkahKegiatan
        .map(
          (step) => `
        <div style="margin-bottom:14px;">
          <p style="margin:8px 0 4px;"><strong>Langkah ${esc(step.nomor)}: ${esc(step.judulLangkah)}</strong></p>
          <p style="margin:0 0 4px;">${esc(step.instruksi)}</p>
          ${listHtml(step.pertanyaanPanduan, true)}
          ${emptyLines(step.jumlahBarisJawab)}
        </div>`
        )
        .join('')}

      <h3>F. ${esc(l.tabelPengamatan.judulTabel)}</h3>
      <p style="margin:0 0 6px;">${esc(l.tabelPengamatan.petunjukTabel)}</p>
      <table class="tbl">
        <thead>
          <tr>${l.tabelPengamatan.kolomHeader.map((h) => `<th>${esc(h)}</th>`).join('')}</tr>
        </thead>
        <tbody>${blankRows}</tbody>
      </table>

      <h3>G. Pertanyaan Diskusi</h3>
      ${l.pertanyaanDiskusi
        .map(
          (q, idx) => `<div style="margin-bottom:10px;"><p style="margin:4px 0;">${idx + 1}. ${esc(q)}</p>${emptyLines(2)}</div>`
        )
        .join('')}

      <h3>H. Kesimpulan</h3>
      <p style="margin:0 0 4px;">${esc(l.ruangKesimpulan)}</p>
      ${emptyLines(4)}

      <h3>I. Ceklis Refleksi Diri Peserta Didik</h3>
      <table class="tbl">
        <thead>
          <tr>
            <th>Pernyataan Refleksi</th>
            <th style="width:14%;text-align:center;">Ya</th>
            <th style="width:20%;text-align:center;">Perlu Belajar Lagi</th>
          </tr>
        </thead>
        <tbody>
          ${l.ceklisRefleksiSiswa
            .map(
              (item) =>
                `<tr><td>${esc(item)}</td><td style="text-align:center;">&#9744;</td><td style="text-align:center;">&#9744;</td></tr>`
            )
            .join('')}
        </tbody>
      </table>
    </section>
  `;
}

function buildAsesmenHtml(pkg: PerangkatPackage): string {
  const a = pkg.asesmen;
  if (!a) return '';

  return `
    <section>
      ${docHeaderHtml('Asesmen, Kunci Jawaban & Rubrik Penilaian', pkg)}

      <h2>I. Asesmen Diagnostik</h2>
      <h3>A. Diagnostik Non-Kognitif</h3>
      ${listHtml(a.diagnostik.nonKognitif, true)}
      <h3>B. Diagnostik Kognitif Awal</h3>
      <table class="tbl">
        <thead><tr><th style="width:52%;">Pertanyaan Awal</th><th>Rencana Tindak Lanjut Guru</th></tr></thead>
        <tbody>
          ${a.diagnostik.kognitif
            .map((item) => `<tr><td>${esc(item.pertanyaan)}</td><td>${esc(item.tindakLanjut)}</td></tr>`)
            .join('')}
        </tbody>
      </table>

      <h2>II. Asesmen Formatif</h2>
      <p><strong>Teknik Penilaian:</strong> ${esc(a.formatif.teknikPenilaian)}</p>
      <h3>A. Lembar Observasi Sikap Profil Pelajar Pancasila</h3>
      <table class="tbl">
        <thead><tr><th style="width:28%;">Dimensi</th><th style="width:44%;">Indikator yang Diamati</th><th style="width:7%;text-align:center;">1</th><th style="width:7%;text-align:center;">2</th><th style="width:7%;text-align:center;">3</th><th style="width:7%;text-align:center;">4</th></tr></thead>
        <tbody>
          ${a.formatif.indikatorSikapP5
            .map(
              (item) =>
                `<tr><td><strong>${esc(item.dimensi)}</strong></td><td>${esc(item.indikator)}</td><td style="text-align:center;">&#9744;</td><td style="text-align:center;">&#9744;</td><td style="text-align:center;">&#9744;</td><td style="text-align:center;">&#9744;</td></tr>`
            )
            .join('')}
        </tbody>
      </table>
      <p style="font-size:9pt;color:#555;">Keterangan skala: 1 = Mulai Terlihat, 2 = Sedang Berkembang, 3 = Berkembang Sesuai Harapan, 4 = Sangat Berkembang.</p>

      <h3>B. Pertanyaan Cek Pemahaman (Exit Ticket)</h3>
      ${listHtml(a.formatif.pertanyaanCekPemahaman, true)}

      <h2>III. Asesmen Sumatif (Soal Evaluasi)</h2>
      <p><strong>Kisi-Kisi Ringkas:</strong> ${esc(a.sumatif.kisiKisiRingkas)}</p>
      <p><strong>Petunjuk Umum:</strong> ${esc(a.sumatif.petunjukUmum)}</p>

      <h3>A. Soal Pilihan Ganda</h3>
      ${a.sumatif.pilihanGanda
        .map(
          (q) => `
        <div style="margin-bottom:10px;">
          <p style="margin:4px 0;"><strong>${esc(q.nomor)}.</strong> ${esc(q.pertanyaan)} <span style="font-size:9pt;color:#555;">[${esc(q.levelKognitif)}]</span></p>
          <div style="margin-left:18px;">
            ${q.opsi.map((o) => `<div>${esc(o.label)}. ${esc(o.teks)}</div>`).join('')}
          </div>
        </div>`
        )
        .join('')}

      <h3>B. Soal Uraian / Esai</h3>
      ${a.sumatif.uraian
        .map(
          (q) => `
        <div style="margin-bottom:10px;">
          <p style="margin:4px 0;"><strong>${esc(q.nomor)}.</strong> ${esc(q.pertanyaan)} <span style="font-size:9pt;color:#555;">[${esc(q.levelKognitif)} · Skor Maks. ${esc(q.bobotSkor)}]</span></p>
        </div>`
        )
        .join('')}

      <h2>IV. Kunci Jawaban dan Pedoman Penskoran</h2>
      <h3>A. Kunci Jawaban Pilihan Ganda</h3>
      <table class="tbl">
        <thead><tr><th style="width:7%;">No</th><th style="width:10%;">Kunci</th><th style="width:16%;">Level</th><th>Indikator &amp; Pembahasan</th></tr></thead>
        <tbody>
          ${a.sumatif.pilihanGanda
            .map(
              (q) =>
                `<tr><td style="text-align:center;">${esc(q.nomor)}</td><td style="text-align:center;"><strong>${esc(q.kunciJawaban)}</strong></td><td>${esc(q.levelKognitif)}</td><td><em>${esc(q.indikator)}</em><br/>${esc(q.pembahasan)}</td></tr>`
            )
            .join('')}
        </tbody>
      </table>

      <h3>B. Kunci Jawaban Uraian</h3>
      <table class="tbl">
        <thead><tr><th style="width:7%;">No</th><th style="width:10%;">Skor</th><th style="width:45%;">Kunci Jawaban</th><th>Pedoman Penskoran</th></tr></thead>
        <tbody>
          ${a.sumatif.uraian
            .map(
              (q) =>
                `<tr><td style="text-align:center;">${esc(q.nomor)}</td><td style="text-align:center;">${esc(q.bobotSkor)}</td><td>${esc(q.kunciJawaban)}</td><td>${esc(q.pedomanPenskoran)}</td></tr>`
            )
            .join('')}
        </tbody>
      </table>
      <p style="margin-top:8px;"><strong>Rumus Nilai Akhir:</strong> ${esc(a.sumatif.rumusNilaiAkhir)}</p>

      <h2>V. ${esc(a.rubrikKeterampilan.judulRubrik)}</h2>
      <table class="tbl">
        <thead>
          <tr>
            <th style="width:18%;">Aspek</th>
            <th style="width:20.5%;">Sangat Baik (4)</th>
            <th style="width:20.5%;">Baik (3)</th>
            <th style="width:20.5%;">Cukup (2)</th>
            <th style="width:20.5%;">Perlu Bimbingan (1)</th>
          </tr>
        </thead>
        <tbody>
          ${a.rubrikKeterampilan.kriteria
            .map(
              (r) =>
                `<tr><td><strong>${esc(r.aspek)}</strong></td><td>${esc(r.sangatBaik)}</td><td>${esc(r.baik)}</td><td>${esc(r.cukup)}</td><td>${esc(r.perluBimbingan)}</td></tr>`
            )
            .join('')}
        </tbody>
      </table>

      <h2>VI. Program Remedial dan Pengayaan</h2>
      <table class="tbl">
        <thead><tr><th style="width:50%;">Program Remedial</th><th style="width:50%;">Program Pengayaan</th></tr></thead>
        <tbody>
          <tr>
            <td>${listHtml(a.remedialPengayaan.remedial, true)}</td>
            <td>${listHtml(a.remedialPengayaan.pengayaan, true)}</td>
          </tr>
        </tbody>
      </table>

      ${signatureBlockHtml(pkg)}
    </section>
  `;
}

function slugify(input: string): string {
  return (input || 'perangkat-pembelajaran')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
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

export function downloadWordDoc(pkg: PerangkatPackage, scope: ActiveTabKey): void {
  const sections: string[] = [];
  const pageBreak = '<br clear="all" style="page-break-before:always;" />';

  if (scope === 'lengkap') {
    if (pkg.modulAjar) sections.push(buildModulAjarHtml(pkg));
    if (pkg.cp) sections.push(buildCpHtml(pkg));
    if (pkg.protaPromes) sections.push(buildProtaPromesHtml(pkg));
    if (pkg.lkpd) sections.push(buildLkpdHtml(pkg));
    if (pkg.asesmen) sections.push(buildAsesmenHtml(pkg));
  } else if (scope === 'modulAjar' && pkg.modulAjar) {
    sections.push(buildModulAjarHtml(pkg));
  } else if (scope === 'cp' && pkg.cp) {
    sections.push(buildCpHtml(pkg));
  } else if (scope === 'protaPromes' && pkg.protaPromes) {
    sections.push(buildProtaPromesHtml(pkg));
  } else if (scope === 'lkpd' && pkg.lkpd) {
    sections.push(buildLkpdHtml(pkg));
  } else if (scope === 'asesmen' && pkg.asesmen) {
    sections.push(buildAsesmenHtml(pkg));
  }

  if (sections.length === 0) return;

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8" />
  <title>${esc(pkg.formData.judul)}</title>
  <style>
    @page { size: A4; margin: 1.8cm 1.8cm 1.8cm 1.8cm; }
    body { font-family: Calibri, Arial, sans-serif; font-size: 10.5pt; line-height: 1.45; color: #1A211E; }
    h2 { font-size: 12.5pt; color: #0F5C4D; border-bottom: 1px solid #C9D0C8; padding-bottom: 3px; margin: 18px 0 8px; }
    h3 { font-size: 11pt; color: #141E1B; margin: 12px 0 5px; }
    p { margin: 4px 0 6px; }
    table.tbl { width: 100%; border-collapse: collapse; margin: 6px 0 12px; font-size: 9.8pt; }
    table.tbl th, table.tbl td { border: 1px solid #99A6A0; padding: 5px 7px; vertical-align: top; text-align: left; }
    table.tbl th { background-color: #E8F1EE; color: #141E1B; font-weight: bold; }
  </style>
</head>
<body>
  ${sections.join(pageBreak)}
</body>
</html>`;

  const suffixMap: Record<ActiveTabKey, string> = {
    modulAjar: 'modul-ajar',
    cp: 'cp-tp-atp',
    protaPromes: 'prota-promes',
    lkpd: 'lkpd',
    asesmen: 'asesmen',
    lengkap: 'paket-lengkap',
  };

  triggerDownload(
    html,
    `${slugify(pkg.formData.judul)}-${suffixMap[scope]}.doc`,
    'application/msword;charset=utf-8'
  );
}

export function buildPlainMarkdown(pkg: PerangkatPackage, scope: ActiveTabKey): string {
  const f = pkg.formData;
  const parts: string[] = [];

  const include = (key: 'modulAjar' | 'cp' | 'protaPromes' | 'lkpd' | 'asesmen') =>
    scope === 'lengkap' || scope === key;

  parts.push(`# ${f.judul}`);
  parts.push(
    `${f.jenjang} · ${f.fase} (${f.kelas}) · ${f.mataPelajaran} · Semester ${f.semester} ${f.tahunAjaran}`
  );
  if (f.namaSekolah) parts.push(`Satuan Pendidikan: ${f.namaSekolah}`);
  if (f.namaPenyusun) parts.push(`Penyusun: ${f.namaPenyusun}${f.nipPenyusun ? ` (NIP. ${f.nipPenyusun})` : ''}`);

  if (include('modulAjar') && pkg.modulAjar) {
    const m = pkg.modulAjar;
    parts.push('\n---\n## MODUL AJAR');
    parts.push(`**Elemen:** ${m.elemen}\n**Topik:** ${m.topikUtama}\n**Model:** ${f.modelPembelajaran}\n**Alokasi:** ${f.jumlahPertemuan} × ${f.alokasiWaktu}`);
    parts.push('\n### Kompetensi Awal\n' + m.kompetensiAwal.map((x) => `- ${x}`).join('\n'));
    parts.push('\n### Profil Pelajar Pancasila\n' + m.profilPelajarPancasila.map((x) => `- **${x.dimensi}**: ${x.deskripsi}`).join('\n'));
    parts.push('\n### Tujuan Pembelajaran\n' + m.tujuanPembelajaran.map((x, i) => `${i + 1}. ${x}`).join('\n'));
    parts.push('\n### Pemahaman Bermakna\n' + m.pemahamanBermakna.map((x) => `- ${x}`).join('\n'));
    parts.push('\n### Pertanyaan Pemantik\n' + m.pertanyaanPemantik.map((x, i) => `${i + 1}. ${x}`).join('\n'));
    parts.push(
      '\n### Diferensiasi\n' +
        `- **Konten:** ${m.diferensiasi.konten}\n- **Proses:** ${m.diferensiasi.proses}\n- **Produk:** ${m.diferensiasi.produk}`
    );
    m.kegiatanPembelajaran.forEach((p) => {
      parts.push(`\n### Pertemuan ${p.pertemuanKe}: ${p.fokusTopik}`);
      parts.push(`- **${p.pendahuluan.tahap} (${p.pendahuluan.durasi})**: ${p.pendahuluan.aktivitasGuru.join('; ')}`);
      p.kegiatanInti.forEach((k) => {
        parts.push(`- **${k.tahap} (${k.durasi})**: Guru: ${k.aktivitasGuru.join('; ')} | Siswa: ${k.aktivitasSiswa.join('; ')}`);
      });
      parts.push(`- **${p.penutup.tahap} (${p.penutup.durasi})**: ${p.penutup.aktivitasGuru.join('; ')}`);
    });
    parts.push(`\n### Bahan Bacaan\n${m.bahanBacaan.ringkasanKonsep}`);
    parts.push('\n### Glosarium\n' + m.glosarium.map((g) => `- **${g.istilah}**: ${g.definisi}`).join('\n'));
    parts.push('\n### Daftar Pustaka\n' + m.daftarPustaka.map((d, i) => `${i + 1}. ${d}`).join('\n'));
  }

  if (include('cp') && pkg.cp) {
    const c = pkg.cp;
    parts.push('\n---\n## CAPAIAN PEMBELAJARAN (CP), TP & ATP');
    parts.push(`**Elemen CP:** ${c.elemenCp}\n\n${c.rumusanCp}`);
    parts.push('\n### Tujuan Pembelajaran (TP)\n' + c.tujuanPembelajaran.map((tp) => `- **${tp.kode}** (${tp.levelKognitif}): ${tp.rumusan}`).join('\n'));
    parts.push(
      '\n### Alur Tujuan Pembelajaran (ATP)\n' +
        c.alurTujuanPembelajaran
          .map((r) => `- ${r.kodeTp} | ${r.pertemuanKe} (${r.alokasiJp}) | ${r.tujuanPembelajaran} | Asesmen: ${r.bentukAsesmen}`)
          .join('\n')
    );
  }

  if (include('protaPromes') && pkg.protaPromes) {
    const pp = pkg.protaPromes;
    parts.push('\n---\n## PROGRAM TAHUNAN (PROTA) & PROGRAM SEMESTER (PROMES)');
    parts.push(
      `Minggu Efektif Ganjil: ${pp.ringkasanKalender.mingguEfektifGanjil} | Genap: ${pp.ringkasanKalender.mingguEfektifGenap} | Total JP: ${pp.ringkasanKalender.totalJpSetahun} JP`
    );
    parts.push(
      '\n### Prota\n' +
        pp.prota
          .map((r) => `- ${r.kodeTp} (${r.semester}): ${r.materiPokok} — ${r.alokasiJp} JP`)
          .join('\n')
    );
    parts.push(
      '\n### Promes\n' +
        pp.promes
          .map((r) => `- ${r.kodeTp}: ${r.materiPokok} — ${r.bulanDistribusi} (${r.mingguKe}), ${r.alokasiJp} JP`)
          .join('\n')
    );
  }

  if (include('lkpd') && pkg.lkpd) {
    const l = pkg.lkpd;
    parts.push(`\n---\n## LKPD: ${l.judulLkpd}`);
    parts.push('\n### Tujuan Kegiatan\n' + l.tujuanKegiatan.map((x, i) => `${i + 1}. ${x}`).join('\n'));
    parts.push(`\n### Stimulus: ${l.stimulusKontekstual.judulKasus}\n${l.stimulusKontekstual.narasi}`);
    l.langkahKegiatan.forEach((s) => {
      parts.push(`\n#### Langkah ${s.nomor}: ${s.judulLangkah}\n${s.instruksi}\n` + s.pertanyaanPanduan.map((q, i) => `${i + 1}. ${q}`).join('\n'));
    });
    parts.push('\n### Pertanyaan Diskusi\n' + l.pertanyaanDiskusi.map((q, i) => `${i + 1}. ${q}`).join('\n'));
  }

  if (include('asesmen') && pkg.asesmen) {
    const a = pkg.asesmen;
    parts.push('\n---\n## ASESMEN, KUNCI JAWABAN & RUBRIK');
    parts.push('\n### Soal Pilihan Ganda');
    a.sumatif.pilihanGanda.forEach((q) => {
      parts.push(`\n${q.nomor}. ${q.pertanyaan}\n` + q.opsi.map((o) => `   ${o.label}. ${o.teks}`).join('\n'));
    });
    parts.push('\n### Soal Uraian');
    a.sumatif.uraian.forEach((q) => {
      parts.push(`${q.nomor}. ${q.pertanyaan} (Skor maks. ${q.bobotSkor})`);
    });
    parts.push('\n### Kunci Jawaban Pilihan Ganda\n' + a.sumatif.pilihanGanda.map((q) => `${q.nomor}. ${q.kunciJawaban}`).join(' | '));
    parts.push('\n### Kunci Jawaban Uraian\n' + a.sumatif.uraian.map((q) => `${q.nomor}. ${q.kunciJawaban}`).join('\n'));
  }

  return parts.join('\n');
}

export function downloadMarkdown(pkg: PerangkatPackage, scope: ActiveTabKey): void {
  const md = buildPlainMarkdown(pkg, scope);
  const suffix = scope === 'lengkap' ? 'paket-lengkap' : scope;
  triggerDownload(md, `${slugify(pkg.formData.judul)}-${suffix}.md`, 'text/markdown;charset=utf-8');
}
