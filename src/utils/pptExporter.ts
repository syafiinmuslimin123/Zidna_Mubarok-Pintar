import PptxGenJS from 'pptxgenjs';
import { MATERI_THEMES } from '../data/curriculum';
import { MateriAjarPackage, MateriSlide } from '../types/perangkat';
import { slugifyFilename } from './validators';

function getThemePalette(themeId: MateriAjarPackage['formData']['theme']) {
  return MATERI_THEMES.find((t) => t.id === themeId) || MATERI_THEMES[1];
}

function addFooter(
  slide: PptxGenJS.Slide,
  pkg: MateriAjarPackage,
  slideIdx: number,
  totalSlides: number,
  colorMuted: string,
  lineColor: string
) {
  slide.addShape('line', {
    x: 0.6,
    y: 6.95,
    w: 12.13,
    h: 0,
    line: { color: lineColor, width: 0.75 },
  });
  slide.addText(
    `${pkg.formData.mataPelajaran}  ·  ${pkg.formData.fase} (${pkg.formData.kelas})  ·  ${pkg.formData.namaSekolah || 'Guru Pintar'}`,
    {
      x: 0.6,
      y: 7.02,
      w: 10.5,
      h: 0.3,
      fontSize: 9.5,
      fontFace: 'Calibri',
      color: colorMuted,
    }
  );
  slide.addText(`${slideIdx + 1} / ${totalSlides}`, {
    x: 11.4,
    y: 7.02,
    w: 1.33,
    h: 0.3,
    align: 'right',
    fontSize: 9.5,
    fontFace: 'Calibri',
    color: colorMuted,
  });
}

function renderContentSlide(
  pptx: PptxGenJS,
  s: MateriSlide,
  idx: number,
  pkg: MateriAjarPackage
) {
  const theme = getThemePalette(pkg.formData.theme);
  const total = pkg.slides.length;
  const slide = pptx.addSlide();

  if (s.tipe === 'title' || idx === 0) {
    slide.background = { color: theme.primary };
    // Subtle decorative geometric accent band on right
    slide.addShape('rect', {
      x: 10.1,
      y: 0,
      w: 3.23,
      h: 7.5,
      fill: { color: 'FFFFFF', transparency: 90 },
      line: { type: 'none' },
    });
    slide.addShape('rect', {
      x: 0.75,
      y: 1.45,
      w: 1.1,
      h: 0.08,
      fill: { color: theme.accent },
      line: { type: 'none' },
    });
    slide.addText(`${pkg.formData.jenjang}  ·  ${pkg.formData.fase} (${pkg.formData.kelas})  ·  ${pkg.formData.mataPelajaran}`, {
      x: 0.75,
      y: 1.72,
      w: 9.2,
      h: 0.4,
      fontFace: 'Calibri',
      fontSize: 13,
      bold: true,
      color: theme.accent,
    });
    slide.addText(s.judul || pkg.formData.judul, {
      x: 0.75,
      y: 2.25,
      w: 9.4,
      h: 1.8,
      fontFace: 'Calibri',
      fontSize: 36,
      bold: true,
      color: 'FFFFFF',
      valign: 'top',
    });
    slide.addText(s.subjudul || pkg.subjudul, {
      x: 0.75,
      y: 4.2,
      w: 8.8,
      h: 0.9,
      fontFace: 'Calibri',
      fontSize: 16,
      color: 'F0F6FA',
    });
    if (s.poin.length > 0) {
      slide.addText(
        s.poin.slice(0, 3).map((p) => ({ text: `${p}\n`, options: { bullet: true, color: 'E8F1F8', fontSize: 13 } })),
        {
          x: 0.75,
          y: 5.15,
          w: 8.6,
          h: 1.1,
          fontFace: 'Calibri',
        }
      );
    }
    const authorLine = [pkg.formData.namaPenyusun, pkg.formData.namaSekolah]
      .filter(Boolean)
      .join('  ·  ');
    if (authorLine) {
      slide.addText(authorLine, {
        x: 0.75,
        y: 6.62,
        w: 9.0,
        h: 0.4,
        fontFace: 'Calibri',
        fontSize: 12,
        color: theme.accent,
      });
    }
    if (s.catatanGuru) slide.addNotes(s.catatanGuru);
    return;
  }

  // Standard content slide background
  slide.background = { color: theme.surface };

  // Header strip accent bar
  slide.addShape('rect', {
    x: 0,
    y: 0,
    w: 13.33,
    h: 0.14,
    fill: { color: theme.primary },
    line: { type: 'none' },
  });

  // Slide index kicker
  slide.addText(`Slide ${idx + 1}  ·  ${s.tipe === 'activity' ? 'Aktivitas Kelas' : s.tipe === 'summary' ? 'Rangkuman' : 'Materi Inti'}`, {
    x: 0.65,
    y: 0.42,
    w: 9,
    h: 0.3,
    fontFace: 'Calibri',
    fontSize: 11,
    bold: true,
    color: theme.primary,
  });

  // Slide title
  slide.addText(s.judul, {
    x: 0.65,
    y: 0.75,
    w: 12.0,
    h: 0.75,
    fontFace: 'Calibri',
    fontSize: 26,
    bold: true,
    color: theme.text,
  });

  // Subtle title underline
  slide.addShape('line', {
    x: 0.65,
    y: 1.56,
    w: 12.0,
    h: 0,
    line: { color: theme.accent, width: 2 },
  });

  if (s.tipe === 'two-column' && s.kolomKanan && s.kolomKanan.length > 0) {
    // Left card
    slide.addShape('roundRect', {
      x: 0.65,
      y: 1.9,
      w: 5.82,
      h: 4.55,
      rectRadius: 0.12,
      fill: { color: 'FFFFFF' },
      line: { color: theme.accent, width: 1 },
    });
    slide.addText(
      s.poin.map((pt) => ({
        text: `${pt}\n`,
        options: { bullet: true, color: theme.text, fontSize: 15, paraSpaceAfter: 10 },
      })),
      {
        x: 0.92,
        y: 2.25,
        w: 5.28,
        h: 3.9,
        fontFace: 'Calibri',
        valign: 'top',
      }
    );

    // Right card
    slide.addShape('roundRect', {
      x: 6.85,
      y: 1.9,
      w: 5.82,
      h: 4.55,
      rectRadius: 0.12,
      fill: { color: 'FFFFFF' },
      line: { color: theme.accent, width: 1 },
    });
    slide.addText(
      s.kolomKanan.map((pt) => ({
        text: `${pt}\n`,
        options: { bullet: true, color: theme.text, fontSize: 15, paraSpaceAfter: 10 },
      })),
      {
        x: 7.12,
        y: 2.25,
        w: 5.28,
        h: 3.9,
        fontFace: 'Calibri',
        valign: 'top',
      }
    );
  } else if (s.tipe === 'activity') {
    slide.addShape('roundRect', {
      x: 0.65,
      y: 1.9,
      w: 7.9,
      h: 4.55,
      rectRadius: 0.12,
      fill: { color: 'FFFFFF' },
      line: { color: theme.accent, width: 1 },
    });
    slide.addText('Langkah Aktivitas', {
      x: 0.95,
      y: 2.18,
      w: 7.2,
      h: 0.35,
      fontFace: 'Calibri',
      fontSize: 14,
      bold: true,
      color: theme.primary,
    });
    slide.addText(
      s.poin.map((pt, pIdx) => ({
        text: `${pIdx + 1}. ${pt}\n`,
        options: { color: theme.text, fontSize: 16, paraSpaceAfter: 12 },
      })),
      {
        x: 0.95,
        y: 2.65,
        w: 7.3,
        h: 3.5,
        fontFace: 'Calibri',
        valign: 'top',
      }
    );

    // Side callout card
    slide.addShape('roundRect', {
      x: 8.85,
      y: 1.9,
      w: 3.82,
      h: 4.55,
      rectRadius: 0.12,
      fill: { color: theme.primary },
      line: { type: 'none' },
    });
    slide.addText('Petunjuk Guru / Waktu', {
      x: 9.15,
      y: 2.25,
      w: 3.2,
      h: 0.4,
      fontFace: 'Calibri',
      fontSize: 14,
      bold: true,
      color: theme.accent,
    });
    slide.addText(s.aktivitasKelas || s.contohKontekstual || 'Diskusikan bersama kelompok dan presentasikan hasil utama di depan kelas.', {
      x: 9.15,
      y: 2.8,
      w: 3.2,
      h: 3.2,
      fontFace: 'Calibri',
      fontSize: 15,
      color: 'FFFFFF',
      valign: 'top',
    });
  } else {
    // Bullets or summary layout
    slide.addShape('roundRect', {
      x: 0.65,
      y: 1.9,
      w: 12.02,
      h: s.contohKontekstual ? 3.55 : 4.55,
      rectRadius: 0.12,
      fill: { color: 'FFFFFF' },
      line: { color: theme.accent, width: 1 },
    });

    slide.addText(
      s.poin.map((pt) => ({
        text: `${pt}\n`,
        options: {
          bullet: true,
          color: theme.text,
          fontSize: 17,
          paraSpaceAfter: 12,
        },
      })),
      {
        x: 1.0,
        y: 2.25,
        w: 11.3,
        h: s.contohKontekstual ? 2.95 : 3.9,
        fontFace: 'Calibri',
        valign: 'top',
      }
    );

    if (s.contohKontekstual) {
      slide.addShape('roundRect', {
        x: 0.65,
        y: 5.65,
        w: 12.02,
        h: 0.92,
        rectRadius: 0.1,
        fill: { color: theme.accent },
        line: { type: 'none' },
      });
      slide.addText(s.contohKontekstual, {
        x: 0.95,
        y: 5.78,
        w: 11.4,
        h: 0.66,
        fontFace: 'Calibri',
        fontSize: 13.5,
        italic: true,
        color: theme.text,
        valign: 'middle',
      });
    }
  }

  addFooter(slide, pkg, idx, total, theme.muted, theme.accent);
  if (s.catatanGuru) slide.addNotes(s.catatanGuru);
}

export async function downloadMateriPptx(pkg: MateriAjarPackage): Promise<string> {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 13.33 x 7.5 in
  pptx.author = pkg.formData.namaPenyusun || 'Guru Pintar';
  pptx.company = pkg.formData.namaSekolah || 'Guru Pintar';
  pptx.title = pkg.formData.judul;
  pptx.subject = `${pkg.formData.mataPelajaran} - ${pkg.formData.kelas}`;

  pkg.slides.forEach((s, idx) => {
    renderContentSlide(pptx, s, idx, pkg);
  });

  const fileName = `${slugifyFilename(pkg.formData.judul, 'materi-ajar')}-presentasi.pptx`;
  await pptx.writeFile({ fileName });
  return fileName;
}
