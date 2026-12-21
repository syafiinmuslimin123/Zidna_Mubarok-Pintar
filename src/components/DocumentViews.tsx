import {
  AsesmenData,
  CpData,
  LkpdData,
  ModulAjarData,
  PerangkatFormData,
  ProtaPromesData,
} from '../types/perangkat';

function DocHeader({ label, formData }: { label: string; formData: PerangkatFormData }) {
  return (
    <div className="print-avoid-break mb-6 border-b-2 border-[#0F5C4D] pb-4 text-center">
      <p className="font-sans text-xs font-semibold tracking-[0.12em] text-[#0F5C4D] uppercase">
        {label} — Kurikulum Merdeka
      </p>
      <h1 className="mt-1.5 text-xl font-bold tracking-tight text-[#111917] sm:text-2xl">
        {formData.judul}
      </h1>
      <p className="mt-1.5 font-sans text-xs text-[#4C5A55]">
        {formData.namaSekolah || 'Satuan Pendidikan'} · {formData.mataPelajaran} · {formData.fase} (
        {formData.kelas}) · Semester {formData.semester} {formData.tahunAjaran}
      </p>
    </div>
  );
}

function SignatureBlock({ formData }: { formData: PerangkatFormData }) {
  return (
    <div className="print-avoid-break mt-10 grid grid-cols-1 gap-8 font-sans text-sm text-[#1A211E] sm:grid-cols-2">
      <div>
        <p>Mengetahui,</p>
        <p className="font-medium">Kepala Sekolah</p>
        <div className="h-16" />
        <p className="font-semibold underline underline-offset-4">
          {formData.namaKepalaSekolah || '___________________________'}
        </p>
        <p className="mt-0.5 text-xs text-[#4C5A55] tabular-nums">
          NIP. {formData.nipKepalaSekolah || '_______________________'}
        </p>
      </div>
      <div>
        <p>{formData.kotaTanggal || '_____________, ______________'}</p>
        <p className="font-medium">Guru Mata Pelajaran</p>
        <div className="h-16" />
        <p className="font-semibold underline underline-offset-4">
          {formData.namaPenyusun || '___________________________'}
        </p>
        <p className="mt-0.5 text-xs text-[#4C5A55] tabular-nums">
          NIP. {formData.nipPenyusun || '_______________________'}
        </p>
      </div>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mt-7 mb-3 border-b border-[#DFE3DE] pb-1.5 text-base font-bold text-[#0F5C4D]">
      {children}
    </h2>
  );
}

function SubTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="mt-5 mb-2 text-sm font-semibold text-[#141E1B]">{children}</h3>;
}

export function ModulAjarView({
  data,
  formData,
}: {
  data: ModulAjarData;
  formData: PerangkatFormData;
}) {
  return (
    <article className="doc-paper">
      <DocHeader label="Modul Ajar" formData={formData} />

      <SectionTitle>I. Informasi Umum</SectionTitle>
      <div className="overflow-x-auto">
        <table className="doc-table">
          <tbody>
            <tr>
              <th className="w-[32%]">Nama Penyusun</th>
              <td>{formData.namaPenyusun || '-'}</td>
            </tr>
            <tr>
              <th>Satuan Pendidikan</th>
              <td>{formData.namaSekolah || '-'}</td>
            </tr>
            <tr>
              <th>Tahun Ajaran / Semester</th>
              <td className="tabular-nums">
                {formData.tahunAjaran} / {formData.semester}
              </td>
            </tr>
            <tr>
              <th>Jenjang / Fase / Kelas</th>
              <td>
                {formData.jenjang} / {formData.fase} ({formData.kelas})
              </td>
            </tr>
            <tr>
              <th>Mata Pelajaran</th>
              <td>{formData.mataPelajaran}</td>
            </tr>
            <tr>
              <th>Elemen</th>
              <td>{data.elemen}</td>
            </tr>
            <tr>
              <th>Topik / Materi Pokok</th>
              <td>{data.topikUtama}</td>
            </tr>
            <tr>
              <th>Alokasi Waktu</th>
              <td className="tabular-nums">
                {formData.jumlahPertemuan} Pertemuan × {formData.alokasiWaktu}
              </td>
            </tr>
            <tr>
              <th>Model Pembelajaran</th>
              <td>{formData.modelPembelajaran}</td>
            </tr>
            <tr>
              <th>Pendekatan Pembelajaran</th>
              <td>{data.pendekatanPembelajaran}</td>
            </tr>
            <tr>
              <th>Metode Pembelajaran</th>
              <td>{data.metodePembelajaran.join(', ')}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <SubTitle>A. Kompetensi Awal</SubTitle>
      <ul className="list-disc space-y-1 pl-5 text-[15px]">
        {data.kompetensiAwal.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>

      <SubTitle>B. Profil Pelajar Pancasila</SubTitle>
      <div className="overflow-x-auto">
        <table className="doc-table">
          <thead>
            <tr>
              <th className="w-[30%]">Dimensi</th>
              <th>Perwujudan dalam Pembelajaran</th>
            </tr>
          </thead>
          <tbody>
            {data.profilPelajarPancasila.map((item, i) => (
              <tr key={i}>
                <td className="font-semibold">{item.dimensi}</td>
                <td>{item.deskripsi}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <SubTitle>C. Sarana dan Prasarana</SubTitle>
      <ul className="list-disc space-y-1 pl-5 text-[15px]">
        {data.saranaPrasarana.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>

      <SubTitle>D. Target Peserta Didik</SubTitle>
      <ul className="list-disc space-y-1 pl-5 text-[15px]">
        {data.targetPesertaDidik.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>

      <SectionTitle>II. Komponen Inti</SectionTitle>

      <SubTitle>A. Tujuan Pembelajaran</SubTitle>
      <ol className="list-decimal space-y-1 pl-5 text-[15px]">
        {data.tujuanPembelajaran.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ol>

      <SubTitle>B. Pemahaman Bermakna</SubTitle>
      <ul className="list-disc space-y-1 pl-5 text-[15px]">
        {data.pemahamanBermakna.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>

      <SubTitle>C. Pertanyaan Pemantik</SubTitle>
      <ol className="list-decimal space-y-1 pl-5 text-[15px]">
        {data.pertanyaanPemantik.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ol>

      <SubTitle>D. Persiapan Pembelajaran</SubTitle>
      <ol className="list-decimal space-y-1 pl-5 text-[15px]">
        {data.persiapanPembelajaran.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ol>

      <SubTitle>E. Strategi Pembelajaran Berdiferensiasi</SubTitle>
      <div className="overflow-x-auto">
        <table className="doc-table">
          <thead>
            <tr>
              <th className="w-[20%]">Aspek</th>
              <th>Penerapan Diferensiasi</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="font-semibold">Konten</td>
              <td>{data.diferensiasi.konten}</td>
            </tr>
            <tr>
              <td className="font-semibold">Proses</td>
              <td>{data.diferensiasi.proses}</td>
            </tr>
            <tr>
              <td className="font-semibold">Produk</td>
              <td>{data.diferensiasi.produk}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <SubTitle>F. Kegiatan Pembelajaran</SubTitle>
      <div className="space-y-6">
        {data.kegiatanPembelajaran.map((p) => (
          <div key={p.pertemuanKe} className="print-avoid-break">
            <h4 className="mb-2 font-sans text-sm font-bold text-[#141E1B]">
              Pertemuan {p.pertemuanKe}: {p.fokusTopik}
            </h4>
            <div className="overflow-x-auto">
              <table className="doc-table">
                <thead>
                  <tr>
                    <th className="w-[22%]">Tahap &amp; Alokasi</th>
                    <th className="w-[39%]">Aktivitas Guru</th>
                    <th className="w-[39%]">Aktivitas Peserta Didik</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <p className="font-semibold">{p.pendahuluan.tahap}</p>
                      <p className="mt-0.5 text-xs text-[#6D7B76] tabular-nums">
                        {p.pendahuluan.durasi}
                      </p>
                    </td>
                    <td>
                      <ul className="list-disc space-y-1 pl-4">
                        {p.pendahuluan.aktivitasGuru.map((g, gi) => (
                          <li key={gi}>{g}</li>
                        ))}
                      </ul>
                    </td>
                    <td>
                      <ul className="list-disc space-y-1 pl-4">
                        {p.pendahuluan.aktivitasSiswa.map((s, si) => (
                          <li key={si}>{s}</li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                  {p.kegiatanInti.map((inti, ii) => (
                    <tr key={ii}>
                      <td>
                        <p className="font-semibold">{inti.tahap}</p>
                        <p className="mt-0.5 text-xs text-[#6D7B76] tabular-nums">
                          {inti.durasi}
                        </p>
                      </td>
                      <td>
                        <ul className="list-disc space-y-1 pl-4">
                          {inti.aktivitasGuru.map((g, gi) => (
                            <li key={gi}>{g}</li>
                          ))}
                        </ul>
                      </td>
                      <td>
                        <ul className="list-disc space-y-1 pl-4">
                          {inti.aktivitasSiswa.map((s, si) => (
                            <li key={si}>{s}</li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <td>
                      <p className="font-semibold">{p.penutup.tahap}</p>
                      <p className="mt-0.5 text-xs text-[#6D7B76] tabular-nums">
                        {p.penutup.durasi}
                      </p>
                    </td>
                    <td>
                      <ul className="list-disc space-y-1 pl-4">
                        {p.penutup.aktivitasGuru.map((g, gi) => (
                          <li key={gi}>{g}</li>
                        ))}
                      </ul>
                    </td>
                    <td>
                      <ul className="list-disc space-y-1 pl-4">
                        {p.penutup.aktivitasSiswa.map((s, si) => (
                          <li key={si}>{s}</li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      <div className="print-avoid-break grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <SubTitle>G. Refleksi Peserta Didik</SubTitle>
          <ol className="list-decimal space-y-1 pl-5 text-[15px]">
            {data.refleksiPesertaDidik.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ol>
        </div>
        <div>
          <SubTitle>H. Refleksi Pendidik</SubTitle>
          <ol className="list-decimal space-y-1 pl-5 text-[15px]">
            {data.refleksiPendidik.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ol>
        </div>
      </div>

      <SectionTitle>III. Lampiran</SectionTitle>
      <SubTitle>A. Bahan Bacaan Pendidik dan Peserta Didik</SubTitle>
      <div className="space-y-3 text-[15px]">
        {data.bahanBacaan.ringkasanKonsep
          .split(/\n+/)
          .filter(Boolean)
          .map((para, i) => (
            <p key={i} className="text-justify">
              {para}
            </p>
          ))}
        <div>
          <p className="font-sans text-xs font-semibold text-[#141E1B]">Poin Penting:</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {data.bahanBacaan.poinPenting.map((pt, i) => (
              <li key={i}>{pt}</li>
            ))}
          </ul>
        </div>
        <p className="rounded-lg border border-[#DFE3DE] bg-[#F7FAF8] p-3.5 text-sm font-sans text-[#33403B]">
          <strong>Pengayaan Materi: </strong>
          {data.bahanBacaan.pengayaanMateri}
        </p>
      </div>

      <SubTitle>B. Glosarium</SubTitle>
      <div className="overflow-x-auto">
        <table className="doc-table">
          <thead>
            <tr>
              <th className="w-[28%]">Istilah</th>
              <th>Definisi</th>
            </tr>
          </thead>
          <tbody>
            {data.glosarium.map((g, i) => (
              <tr key={i}>
                <td className="font-semibold">{g.istilah}</td>
                <td>{g.definisi}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <SubTitle>C. Daftar Pustaka</SubTitle>
      <ol className="list-decimal space-y-1 pl-5 text-sm font-sans text-[#33403B]">
        {data.daftarPustaka.map((d, i) => (
          <li key={i}>{d}</li>
        ))}
      </ol>

      <SignatureBlock formData={formData} />
    </article>
  );
}

export function CpView({ data, formData }: { data: CpData; formData: PerangkatFormData }) {
  return (
    <article className="doc-paper">
      <DocHeader label="Capaian Pembelajaran, TP, ATP & KKTP" formData={formData} />

      <SectionTitle>I. Capaian Pembelajaran (CP)</SectionTitle>
      <div className="overflow-x-auto">
        <table className="doc-table">
          <tbody>
            <tr>
              <th className="w-[30%]">Mata Pelajaran / Elemen</th>
              <td>
                {formData.mataPelajaran} — {data.elemenCp}
              </td>
            </tr>
            <tr>
              <th>Fase / Kelas</th>
              <td>
                {formData.fase} ({formData.kelas})
              </td>
            </tr>
            <tr>
              <th>Karakteristik Fase</th>
              <td>{data.deskripsiFase}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mt-4 rounded-lg border border-[#CFD6CF] bg-[#F7FAF8] p-4 text-[15px]">
        <p className="font-sans text-xs font-semibold text-[#0F5C4D]">Rumusan Capaian Pembelajaran</p>
        <p className="mt-1.5 text-justify">{data.rumusanCp}</p>
      </div>
      <p className="mt-2 font-sans text-xs italic text-[#6D7B76]">
        Catatan: {data.catatanVerifikasiBskap}
      </p>

      <SectionTitle>II. Analisis Kompetensi dan Konten Esensial</SectionTitle>
      <div className="overflow-x-auto">
        <table className="doc-table">
          <thead>
            <tr>
              <th className="w-[24%]">Kompetensi</th>
              <th className="w-[26%]">Konten Esensial</th>
              <th>Deskripsi Analisis</th>
            </tr>
          </thead>
          <tbody>
            {data.analisisCp.map((item, i) => (
              <tr key={i}>
                <td className="font-semibold">{item.kompetensi}</td>
                <td>{item.kontenEsensial}</td>
                <td>{item.deskripsi}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <SectionTitle>III. Tujuan Pembelajaran (TP)</SectionTitle>
      <div className="overflow-x-auto">
        <table className="doc-table">
          <thead>
            <tr>
              <th className="w-[10%]">Kode</th>
              <th className="w-[38%]">Rumusan Tujuan Pembelajaran</th>
              <th className="w-[18%]">Level Kognitif</th>
              <th>Indikator Ketercapaian</th>
            </tr>
          </thead>
          <tbody>
            {data.tujuanPembelajaran.map((tp, i) => (
              <tr key={i}>
                <td className="font-mono text-xs font-semibold tabular-nums">{tp.kode}</td>
                <td>{tp.rumusan}</td>
                <td>{tp.levelKognitif}</td>
                <td>{tp.indikatorKetercapaian}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <SectionTitle>IV. Alur Tujuan Pembelajaran (ATP)</SectionTitle>
      <div className="overflow-x-auto">
        <table className="doc-table">
          <thead>
            <tr>
              <th className="w-[10%]">Kode TP</th>
              <th className="w-[26%]">Tujuan Pembelajaran</th>
              <th className="w-[17%]">Materi Esensial</th>
              <th className="w-[13%]">Pertemuan / JP</th>
              <th className="w-[17%]">Profil Pelajar Pancasila</th>
              <th>Asesmen</th>
            </tr>
          </thead>
          <tbody>
            {data.alurTujuanPembelajaran.map((row, i) => (
              <tr key={i}>
                <td className="font-mono text-xs font-semibold tabular-nums">{row.kodeTp}</td>
                <td>{row.tujuanPembelajaran}</td>
                <td>{row.materiEsensial}</td>
                <td className="tabular-nums">
                  {row.pertemuanKe}
                  <div className="text-xs text-[#6D7B76]">{row.alokasiJp}</div>
                </td>
                <td>{row.profilPelajar}</td>
                <td>{row.bentukAsesmen}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <SectionTitle>V. Kriteria Ketercapaian Tujuan Pembelajaran (KKTP)</SectionTitle>
      <div className="overflow-x-auto">
        <table className="doc-table">
          <thead>
            <tr>
              <th className="w-[20%]">Kriteria</th>
              <th className="w-[20%]">Perlu Bimbingan (0–60)</th>
              <th className="w-[20%]">Cukup (61–75)</th>
              <th className="w-[20%]">Baik (76–88)</th>
              <th className="w-[20%]">Sangat Baik (89–100)</th>
            </tr>
          </thead>
          <tbody>
            {data.kktp.map((k, i) => (
              <tr key={i}>
                <td className="font-semibold">{k.kriteria}</td>
                <td>{k.perluBimbingan}</td>
                <td>{k.cukup}</td>
                <td>{k.baik}</td>
                <td>{k.sangatBaik}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <SignatureBlock formData={formData} />
    </article>
  );
}

export function ProtaPromesView({
  data,
  formData,
}: {
  data: ProtaPromesData;
  formData: PerangkatFormData;
}) {
  const k = data.ringkasanKalender;
  return (
    <article className="doc-paper">
      <DocHeader label="Program Tahunan (Prota) & Program Semester (Promes)" formData={formData} />

      <SectionTitle>I. Ringkasan Kalender Akademik &amp; Alokasi Waktu</SectionTitle>
      <div className="overflow-x-auto">
        <table className="doc-table">
          <tbody>
            <tr>
              <th className="w-[30%]">Total Minggu Setahun</th>
              <td className="tabular-nums">{k.totalMingguSetahun} minggu</td>
              <th className="w-[26%]">Alokasi JP / Minggu</th>
              <td className="tabular-nums">{k.jpPerMinggu} JP</td>
            </tr>
            <tr>
              <th>Minggu Efektif Ganjil / Genap</th>
              <td className="tabular-nums">
                {k.mingguEfektifGanjil} / {k.mingguEfektifGenap} minggu
              </td>
              <th>Total JP Setahun</th>
              <td className="tabular-nums font-semibold">{k.totalJpSetahun} JP</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-2 font-sans text-xs italic text-[#6D7B76]">{k.catatanKalender}</p>

      <SectionTitle>II. Program Tahunan (Prota)</SectionTitle>
      <div className="overflow-x-auto">
        <table className="doc-table">
          <thead>
            <tr>
              <th className="w-[6%] text-center">No</th>
              <th className="w-[11%]">Semester</th>
              <th className="w-[10%]">Kode TP</th>
              <th className="w-[30%]">Tujuan Pembelajaran</th>
              <th className="w-[20%]">Materi Pokok</th>
              <th className="w-[7%] text-center">JP</th>
              <th>Keterangan</th>
            </tr>
          </thead>
          <tbody>
            {data.prota.map((row) => (
              <tr key={`${row.no}-${row.kodeTp}`}>
                <td className="text-center font-mono text-xs tabular-nums">{row.no}</td>
                <td>{row.semester}</td>
                <td className="font-mono text-xs font-semibold">{row.kodeTp}</td>
                <td>{row.tujuanPembelajaran}</td>
                <td>{row.materiPokok}</td>
                <td className="text-center font-mono text-xs tabular-nums">{row.alokasiJp}</td>
                <td>{row.keterangan}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <SectionTitle>III. Program Semester (Promes)</SectionTitle>
      <div className="overflow-x-auto">
        <table className="doc-table">
          <thead>
            <tr>
              <th className="w-[11%]">Kode TP</th>
              <th className="w-[28%]">Materi Pokok</th>
              <th className="w-[8%] text-center">JP</th>
              <th className="w-[16%]">Bulan</th>
              <th className="w-[15%]">Minggu Ke</th>
              <th>Metode Asesmen</th>
            </tr>
          </thead>
          <tbody>
            {data.promes.map((row, idx) => (
              <tr key={`${row.kodeTp}-${idx}`}>
                <td className="font-mono text-xs font-semibold">{row.kodeTp}</td>
                <td>{row.materiPokok}</td>
                <td className="text-center font-mono text-xs tabular-nums">{row.alokasiJp}</td>
                <td>{row.bulanDistribusi}</td>
                <td>{row.mingguKe}</td>
                <td>{row.metodeAsesmen}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data.catatanPengembangan.length > 0 && (
        <>
          <SubTitle>Catatan Pengembangan</SubTitle>
          <ul className="list-disc space-y-1 pl-5 text-[15px]">
            {data.catatanPengembangan.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
        </>
      )}

      <SignatureBlock formData={formData} />
    </article>
  );
}

export function LkpdView({ data, formData }: { data: LkpdData; formData: PerangkatFormData }) {
  return (
    <article className="doc-paper">
      <DocHeader label="Lembar Kerja Peserta Didik (LKPD)" formData={formData} />

      <h2 className="mb-4 text-center text-lg font-bold text-[#141E1B]">{data.judulLkpd}</h2>

      <div className="overflow-x-auto">
        <table className="doc-table">
          <tbody>
            <tr>
              <td className="w-1/2">
                <strong>Nama / Kelompok:</strong> ________________________
              </td>
              <td className="w-1/2">
                <strong>Kelas / No. Absen:</strong> {formData.kelas} / ______
              </td>
            </tr>
            <tr>
              <td>
                <strong>Anggota Kelompok:</strong>
                <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                  <span>1. _________________</span>
                  <span>3. _________________</span>
                  <span>2. _________________</span>
                  <span>4. _________________</span>
                </div>
              </td>
              <td>
                <p>
                  <strong>Hari / Tanggal:</strong> ________________________
                </p>
                <p className="mt-1">
                  <strong>Nilai / Paraf Guru:</strong> ____________________
                </p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <SubTitle>A. Tujuan Kegiatan</SubTitle>
          <ol className="list-decimal space-y-1 pl-5 text-[15px]">
            {data.tujuanKegiatan.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ol>
        </div>
        <div>
          <SubTitle>B. Alat dan Bahan</SubTitle>
          <ul className="list-disc space-y-1 pl-5 text-[15px]">
            {data.alatDanBahan.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <SubTitle>C. Petunjuk Belajar</SubTitle>
      <ol className="list-decimal space-y-1 pl-5 text-[15px]">
        {data.petunjukBelajar.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ol>

      <SectionTitle>D. Stimulus: {data.stimulusKontekstual.judulKasus}</SectionTitle>
      <div className="rounded-lg border border-[#CFD6CF] bg-[#F7FAF8] p-4 text-[15px]">
        {data.stimulusKontekstual.narasi
          .split(/\n+/)
          .filter(Boolean)
          .map((para, i) => (
            <p key={i} className={i > 0 ? 'mt-2.5 text-justify' : 'text-justify'}>
              {para}
            </p>
          ))}
        <p className="mt-2 font-sans text-xs italic text-[#6D7B76]">
          Sumber inspirasi: {data.stimulusKontekstual.sumberInspirasi}
        </p>
      </div>

      <SectionTitle>E. Langkah-Langkah Kegiatan</SectionTitle>
      <div className="space-y-6">
        {data.langkahKegiatan.map((step) => (
          <div key={step.nomor} className="print-avoid-break">
            <h4 className="font-sans text-sm font-bold text-[#141E1B]">
              Langkah {step.nomor}. {step.judulLangkah}
            </h4>
            <p className="mt-1 text-[15px]">{step.instruksi}</p>
            <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-sm font-sans text-[#33403B]">
              {step.pertanyaanPanduan.map((q, qi) => (
                <li key={qi}>{q}</li>
              ))}
            </ol>
            <div
              className="writing-lines mt-2 rounded border border-[#DFE3DE]"
              style={{ minHeight: `${Math.max(2, step.jumlahBarisJawab) * 30}px` }}
            />
          </div>
        ))}
      </div>

      <SectionTitle>F. {data.tabelPengamatan.judulTabel}</SectionTitle>
      <p className="mb-2 text-sm font-sans text-[#4C5A55]">{data.tabelPengamatan.petunjukTabel}</p>
      <div className="overflow-x-auto">
        <table className="doc-table">
          <thead>
            <tr>
              {data.tabelPengamatan.kolomHeader.map((col, i) => (
                <th key={i}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: Math.max(3, data.tabelPengamatan.jumlahBarisKosong) }).map(
              (_, rIdx) => (
                <tr key={rIdx}>
                  {data.tabelPengamatan.kolomHeader.map((__, cIdx) => (
                    <td key={cIdx} className="h-9 text-xs text-[#6D7B76] tabular-nums">
                      {cIdx === 0 ? rIdx + 1 : ''}
                    </td>
                  ))}
                </tr>
              )
            )}
          </tbody>
        </table>
      </div>

      <SectionTitle>G. Pertanyaan Diskusi</SectionTitle>
      <div className="space-y-4">
        {data.pertanyaanDiskusi.map((q, i) => (
          <div key={i} className="print-avoid-break">
            <p className="text-[15px]">
              <strong className="font-sans tabular-nums">{i + 1}.</strong> {q}
            </p>
            <div className="writing-lines mt-1.5 rounded border border-[#DFE3DE]" style={{ minHeight: '60px' }} />
          </div>
        ))}
      </div>

      <div className="print-avoid-break">
        <SectionTitle>H. Kesimpulan</SectionTitle>
        <p className="text-sm font-sans text-[#4C5A55]">{data.ruangKesimpulan}</p>
        <div className="writing-lines mt-2 rounded border border-[#DFE3DE]" style={{ minHeight: '120px' }} />
      </div>

      <div className="print-avoid-break">
        <SectionTitle>I. Ceklis Refleksi Diri Peserta Didik</SectionTitle>
        <div className="overflow-x-auto">
          <table className="doc-table">
            <thead>
              <tr>
                <th>Pernyataan Refleksi</th>
                <th className="w-[14%] text-center">Ya</th>
                <th className="w-[22%] text-center">Perlu Belajar Lagi</th>
              </tr>
            </thead>
            <tbody>
              {data.ceklisRefleksiSiswa.map((item, i) => (
                <tr key={i}>
                  <td>{item}</td>
                  <td className="text-center text-base" aria-label="Kotak centang Ya">
                    &#9744;
                  </td>
                  <td className="text-center text-base" aria-label="Kotak centang Perlu Belajar Lagi">
                    &#9744;
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </article>
  );
}

export function AsesmenView({
  data,
  formData,
}: {
  data: AsesmenData;
  formData: PerangkatFormData;
}) {
  return (
    <article className="doc-paper">
      <DocHeader label="Asesmen, Kunci Jawaban & Rubrik Penilaian" formData={formData} />

      <SectionTitle>I. Asesmen Diagnostik</SectionTitle>
      <SubTitle>A. Diagnostik Non-Kognitif</SubTitle>
      <ol className="list-decimal space-y-1 pl-5 text-[15px]">
        {data.diagnostik.nonKognitif.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ol>

      <SubTitle>B. Diagnostik Kognitif Awal</SubTitle>
      <div className="overflow-x-auto">
        <table className="doc-table">
          <thead>
            <tr>
              <th className="w-[50%]">Pertanyaan Awal</th>
              <th>Rencana Tindak Lanjut Guru</th>
            </tr>
          </thead>
          <tbody>
            {data.diagnostik.kognitif.map((item, i) => (
              <tr key={i}>
                <td>{item.pertanyaan}</td>
                <td>{item.tindakLanjut}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <SectionTitle>II. Asesmen Formatif</SectionTitle>
      <p className="text-sm font-sans text-[#33403B]">
        <strong>Teknik Penilaian: </strong>
        {data.formatif.teknikPenilaian}
      </p>

      <SubTitle>A. Lembar Observasi Sikap Profil Pelajar Pancasila</SubTitle>
      <div className="overflow-x-auto">
        <table className="doc-table">
          <thead>
            <tr>
              <th className="w-[26%]">Dimensi</th>
              <th className="w-[46%]">Indikator yang Diamati</th>
              <th className="w-[7%] text-center">1</th>
              <th className="w-[7%] text-center">2</th>
              <th className="w-[7%] text-center">3</th>
              <th className="w-[7%] text-center">4</th>
            </tr>
          </thead>
          <tbody>
            {data.formatif.indikatorSikapP5.map((item, i) => (
              <tr key={i}>
                <td className="font-semibold">{item.dimensi}</td>
                <td>{item.indikator}</td>
                <td className="text-center">&#9744;</td>
                <td className="text-center">&#9744;</td>
                <td className="text-center">&#9744;</td>
                <td className="text-center">&#9744;</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-1.5 font-sans text-xs text-[#6D7B76]">
        Keterangan skala: 1 = Mulai Terlihat · 2 = Sedang Berkembang · 3 = Berkembang Sesuai Harapan · 4 = Sangat Berkembang
      </p>

      <SubTitle>B. Pertanyaan Cek Pemahaman (Exit Ticket)</SubTitle>
      <ol className="list-decimal space-y-1 pl-5 text-[15px]">
        {data.formatif.pertanyaanCekPemahaman.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ol>

      <SectionTitle>III. Asesmen Sumatif (Soal Evaluasi)</SectionTitle>
      <p className="text-sm font-sans text-[#33403B]">
        <strong>Kisi-Kisi Ringkas: </strong>
        {data.sumatif.kisiKisiRingkas}
      </p>
      <p className="mt-1 text-sm font-sans text-[#4C5A55]">
        <strong>Petunjuk Umum: </strong>
        {data.sumatif.petunjukUmum}
      </p>

      <SubTitle>A. Soal Pilihan Ganda</SubTitle>
      <div className="space-y-4">
        {data.sumatif.pilihanGanda.map((q) => (
          <div key={q.nomor} className="print-avoid-break">
            <p className="text-[15px]">
              <strong className="font-sans tabular-nums">{q.nomor}.</strong> {q.pertanyaan}{' '}
              <span className="font-sans text-xs text-[#6D7B76]">({q.levelKognitif})</span>
            </p>
            <div className="mt-1.5 grid grid-cols-1 gap-1 pl-6 text-sm font-sans text-[#2D3834]">
              {q.opsi.map((o) => (
                <p key={o.label}>
                  <span className="font-semibold">{o.label}.</span> {o.teks}
                </p>
              ))}
            </div>
          </div>
        ))}
      </div>

      <SubTitle>B. Soal Uraian / Esai</SubTitle>
      <div className="space-y-3">
        {data.sumatif.uraian.map((q) => (
          <div key={q.nomor} className="print-avoid-break text-[15px]">
            <strong className="font-sans tabular-nums">{q.nomor}.</strong> {q.pertanyaan}{' '}
            <span className="font-sans text-xs text-[#6D7B76] tabular-nums">
              ({q.levelKognitif} · Skor maks. {q.bobotSkor})
            </span>
          </div>
        ))}
      </div>

      <div className="print-page-break">
        <SectionTitle>IV. Kunci Jawaban dan Pedoman Penskoran</SectionTitle>
        <SubTitle>A. Kunci Jawaban Pilihan Ganda</SubTitle>
        <div className="overflow-x-auto">
          <table className="doc-table">
            <thead>
              <tr>
                <th className="w-[7%] text-center">No</th>
                <th className="w-[10%] text-center">Kunci</th>
                <th className="w-[16%]">Level</th>
                <th>Indikator &amp; Pembahasan</th>
              </tr>
            </thead>
            <tbody>
              {data.sumatif.pilihanGanda.map((q) => (
                <tr key={q.nomor}>
                  <td className="text-center font-mono text-xs tabular-nums">{q.nomor}</td>
                  <td className="text-center font-mono text-xs font-bold text-[#0F5C4D]">
                    {q.kunciJawaban}
                  </td>
                  <td className="text-xs">{q.levelKognitif}</td>
                  <td>
                    <p className="text-xs italic text-[#4C5A55]">{q.indikator}</p>
                    <p className="mt-0.5 text-sm">{q.pembahasan}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <SubTitle>B. Kunci Jawaban Uraian</SubTitle>
        <div className="overflow-x-auto">
          <table className="doc-table">
            <thead>
              <tr>
                <th className="w-[7%] text-center">No</th>
                <th className="w-[10%] text-center">Skor</th>
                <th className="w-[45%]">Kunci Jawaban</th>
                <th>Pedoman Penskoran</th>
              </tr>
            </thead>
            <tbody>
              {data.sumatif.uraian.map((q) => (
                <tr key={q.nomor}>
                  <td className="text-center font-mono text-xs tabular-nums">{q.nomor}</td>
                  <td className="text-center font-mono text-xs tabular-nums">{q.bobotSkor}</td>
                  <td>{q.kunciJawaban}</td>
                  <td>{q.pedomanPenskoran}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 rounded-lg border border-[#DFE3DE] bg-[#F7FAF8] p-3 font-sans text-sm text-[#1A211E]">
          <strong>Rumus Nilai Akhir: </strong>
          {data.sumatif.rumusNilaiAkhir}
        </p>
      </div>

      <SectionTitle>V. {data.rubrikKeterampilan.judulRubrik}</SectionTitle>
      <div className="overflow-x-auto">
        <table className="doc-table">
          <thead>
            <tr>
              <th className="w-[18%]">Aspek</th>
              <th className="w-[20.5%]">Sangat Baik (4)</th>
              <th className="w-[20.5%]">Baik (3)</th>
              <th className="w-[20.5%]">Cukup (2)</th>
              <th className="w-[20.5%]">Perlu Bimbingan (1)</th>
            </tr>
          </thead>
          <tbody>
            {data.rubrikKeterampilan.kriteria.map((r, i) => (
              <tr key={i}>
                <td className="font-semibold">{r.aspek}</td>
                <td>{r.sangatBaik}</td>
                <td>{r.baik}</td>
                <td>{r.cukup}</td>
                <td>{r.perluBimbingan}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <SectionTitle>VI. Program Remedial dan Pengayaan</SectionTitle>
      <div className="overflow-x-auto">
        <table className="doc-table">
          <thead>
            <tr>
              <th className="w-1/2">Program Remedial</th>
              <th className="w-1/2">Program Pengayaan</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <ol className="list-decimal space-y-1 pl-4">
                  {data.remedialPengayaan.remedial.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ol>
              </td>
              <td>
                <ol className="list-decimal space-y-1 pl-4">
                  {data.remedialPengayaan.pengayaan.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ol>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <SignatureBlock formData={formData} />
    </article>
  );
}
