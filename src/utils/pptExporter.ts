import PptxGenJS from 'pptxgenjs';
import { MATERI_THEMES } from '../data/curriculum';
import { MateriAjarPackage, MateriSlide } from '../types/perangkat';
import { slugifyFilename } from './validators';

function getThemePalette(themeId: MateriAjarPackage['formData']['theme']) {
  return MATERI_THEMES.find((t) => t.id === themeId) || MATERI_THEMES[1];
}

function formatSlideNumber(num: number): string {
  return String(num).padStart(2, '0');
}

function addImageCard(
  slide: PptxGenJS.Slide,
  s: MateriSlide,
  box: { x: number; y: number; w: number; h: number },
  borderColor: string,
  captionColor: string,
  darkBg = false
) {
  if (!s.imageDataUrl) return;
  const captionH = s.imageCaption ? 0.42 : 0;
  slide.addShape('roundRect', {
    x: box.x,
    y: box.y,
    w: box.w,
    h: box.h,
    rectRadius: 0.16,
    fill: { color: darkBg ? 'FFFFFF' : 'FFFFFF', transparency: darkBg ? 6 : 0 },
    line: { color: borderColor, width: 1.25 },
    shadow: { type: 'outer', color: '0F172A', blur: 8, offset: 2, angle: 90, opacity: 0.08 },
  });
  slide.addImage({
    data: s.imageDataUrl,
    x: box.x + 0.18,
    y: box.y + 0.18,
    w: box.w - 0.36,
    h: box.h - 0.36 - captionH,
    sizing: { type: 'contain', w: box.w - 0.36, h: box.h - 0.36 - captionH },
  });
  if (s.imageCaption) {
    slide.addText(s.imageCaption, {
      x: box.x + 0.18,
      y: box.y + box.h - captionH - 0.06,
      w: box.w - 0.36,
      h: captionH,
      fontFace: 'Calibri',
      fontSize: 10.5,
      italic: true,
      align: 'center',
      valign: 'middle',
      color: captionColor,
    });
  }
}

function addFooter(
  slide: PptxGenJS.Slide,
  pkg: MateriAjarPackage,
  slideIdx: number,
  totalSlides: number,
  primary: string,
  colorMuted: string,
  lineColor: string
) {
  slide.addShape('line', {
    x: 0.65,
    y: 6.9,
    w: 12.03,
    h: 0,
    line: { color: lineColor, width: 0.75 },
  });
  slide.addText(
    `${pkg.formData.mataPelajaran}  ·  ${pkg.formData.fase} (${pkg.formData.kelas})  ·  ${
      pkg.formData.namaSekolah || 'Guru Pintar'
    }`,
    {
      x: 0.65,
      y: 6.98,
      w: 10.2,
      h: 0.32,
      fontFace: 'Calibri',
      fontSize: 9.5,
      color: colorMuted,
    }
  );
  // Modern pill page badge
  slide.addShape('roundRect', {
    x: 11.75,
    y: 6.98,
    w: 0.93,
    h: 0.3,
    rectRadius: 0.14,
    fill: { color: lineColor },
    line: { type: 'none' },
  });
  slide.addText(`${slideIdx + 1} / ${totalSlides}`, {
    x: 11.75,
    y: 6.98,
    w: 0.93,
    h: 0.3,
    align: 'center',
    valign: 'middle',
    fontSize: 9.5,
    bold: true,
    fontFace: 'Calibri',
    color: primary,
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
  const hasImage = Boolean(s.imageDataUrl);
  const imgLeft = s.imagePosition === 'left';

  if (s.tipe === 'title' || idx === 0) {
    slide.background = { color: theme.primary };

    // Modern layered decorative shapes (soft geometric depth)
    slide.addShape('ellipse', {
      x: 9.3,
      y: -1.4,
      w: 5.8,
      h: 5.8,
      fill: { color: 'FFFFFF', transparency: 91 },
      line: { type: 'none' },
    });
    slide.addShape('ellipse', {
      x: 10.6,
      y: 4.5,
      w: 4.0,
      h: 4.0,
      fill: { color: theme.accent, transparency: 86 },
      line: { type: 'none' },
    });
    slide.addShape('rect', {
      x: 0,
      y: 0,
      w: 0.22,
      h: 7.5,
      fill: { color: theme.accent },
      line: { type: 'none' },
    });

    const textW = hasImage ? 6.8 : 9.4;

    // Pill metadata kicker
    slide.addShape('roundRect', {
      x: 0.85,
      y: 1.35,
      w: hasImage ? 5.6 : 6.4,
      h: 0.42,
      rectRadius: 0.2,
      fill: { color: 'FFFFFF', transparency: 84 },
      line: { type: 'none' },
    });
    slide.addText(
      `${pkg.formData.jenjang}  ·  ${pkg.formData.fase} (${pkg.formData.kelas})  ·  ${pkg.formData.mataPelajaran}`,
      {
        x: 1.05,
        y: 1.35,
        w: hasImage ? 5.2 : 6.0,
        h: 0.42,
        fontFace: 'Calibri',
        fontSize: 11.5,
        bold: true,
        valign: 'middle',
        color: 'FFFFFF',
      }
    );

    slide.addText(s.judul || pkg.formData.judul, {
      x: 0.85,
      y: 2.05,
      w: textW,
      h: 2.0,
      fontFace: 'Calibri',
      fontSize: hasImage ? 32 : 38,
      bold: true,
      color: 'FFFFFF',
      valign: 'top',
    });

    slide.addShape('rect', {
      x: 0.85,
      y: 4.12,
      w: 1.4,
      h: 0.08,
      fill: { color: theme.accent },
      line: { type: 'none' },
    });

    slide.addText(s.subjudul || pkg.subjudul, {
      x: 0.85,
      y: 4.38,
      w: textW - 0.2,
      h: 0.85,
      fontFace: 'Calibri',
      fontSize: 15.5,
      color: 'F0F6FA',
    });

    if (s.poin.length > 0) {
      slide.addText(
        s.poin.slice(0, 3).map((p) => ({
          text: `${p}\n`,
          options: { bullet: true, color: 'E8F1F8', fontSize: 12.5, paraSpaceAfter: 6 },
        })),
        {
          x: 0.85,
          y: 5.25,
          w: textW - 0.2,
          h: 1.05,
          fontFace: 'Calibri',
        }
      );
    }

    if (hasImage) {
      addImageCard(
        slide,
        s,
        { x: 8.15, y: 1.45, w: 4.45, h: 4.65 },
        theme.accent,
        theme.muted,
        true
      );
    }

    const authorLine = [pkg.formData.namaPenyusun, pkg.formData.namaSekolah]
      .filter(Boolean)
      .join('  ·  ');
    if (authorLine) {
      slide.addText(authorLine, {
        x: 0.85,
        y: 6.55,
        w: 9.0,
        h: 0.4,
        fontFace: 'Calibri',
        fontSize: 12,
        bold: true,
        color: theme.accent,
      });
    }
    if (s.catatanGuru) slide.addNotes(s.catatanGuru);
    return;
  }

  // Modern content slide canvas
  slide.background = { color: theme.surface };

  // Slim top accent bar
  slide.addShape('rect', {
    x: 0,
    y: 0,
    w: 13.33,
    h: 0.12,
    fill: { color: theme.primary },
    line: { type: 'none' },
  });

  // Subtle decorative corner arc
  slide.addShape('ellipse', {
    x: 11.4,
    y: -1.1,
    w: 2.9,
    h: 2.9,
    fill: { color: theme.accent, transparency: 55 },
    line: { type: 'none' },
  });

  // Slide number badge pill
  slide.addShape('roundRect', {
    x: 0.65,
    y: 0.42,
    w: 0.54,
    h: 0.36,
    rectRadius: 0.1,
    fill: { color: theme.primary },
    line: { type: 'none' },
  });
  slide.addText(formatSlideNumber(idx + 1), {
    x: 0.65,
    y: 0.42,
    w: 0.54,
    h: 0.36,
    align: 'center',
    valign: 'middle',
    fontFace: 'Calibri',
    fontSize: 11,
    bold: true,
    color: 'FFFFFF',
  });

  // Kicker label
  const kicker =
    s.tipe === 'activity'
      ? 'AKTIVITAS KELAS'
      : s.tipe === 'summary'
      ? 'RANGKUMAN & REFLEKSI'
      : s.tipe === 'two-column'
      ? 'PERBANDINGAN KONSEP'
      : 'MATERI INTI';

  slide.addText(kicker, {
    x: 1.32,
    y: 0.44,
    w: 8.5,
    h: 0.32,
    fontFace: 'Calibri',
    fontSize: 10.5,
    bold: true,
    charSpacing: 1.5,
    color: theme.primary,
    valign: 'middle',
  });

  // Bold slide title
  slide.addText(s.judul, {
    x: 0.65,
    y: 0.86,
    w: 11.9,
    h: 0.68,
    fontFace: 'Calibri',
    fontSize: 25,
    bold: true,
    color: theme.text,
  });

  // Dual-tone accent underline
  slide.addShape('rect', {
    x: 0.65,
    y: 1.6,
    w: 1.5,
    h: 0.06,
    fill: { color: theme.primary },
    line: { type: 'none' },
  });
  slide.addShape('rect', {
    x: 2.15,
    y: 1.62,
    w: 10.53,
    h: 0.02,
    fill: { color: theme.accent },
    line: { type: 'none' },
  });

  // Layout coordinates respecting optional slide image
  const imgW = 4.45;
  const imgBox = imgLeft
    ? { x: 0.65, y: 1.9, w: imgW, h: 4.68 }
    : { x: 8.23, y: 1.9, w: imgW, h: 4.68 };
  const mainX = hasImage && imgLeft ? 0.65 + imgW + 0.35 : 0.65;
  const mainW = hasImage ? 12.03 - imgW - 0.35 : 12.03;

  if (hasImage) {
    addImageCard(slide, s, imgBox, theme.accent, theme.muted);
  }

  if (s.tipe === 'two-column' && s.kolomKanan && s.kolomKanan.length > 0 && !hasImage) {
    // Two modern side-by-side cards with colored header accents
    const cardW = 5.82;
    [
      { x: 0.65, items: s.poin, bar: theme.primary, label: 'Aspek Pertama' },
      { x: 6.86, items: s.kolomKanan, bar: theme.primary, label: 'Aspek Pembanding' },
    ].forEach((col, cIdx) => {
      slide.addShape('roundRect', {
        x: col.x,
        y: 1.92,
        w: cardW,
        h: 4.62,
        rectRadius: 0.14,
        fill: { color: 'FFFFFF' },
        line: { color: theme.accent, width: 1 },
        shadow: { type: 'outer', color: '0F172A', blur: 6, offset: 2, angle: 90, opacity: 0.05 },
      });
      slide.addShape('rect', {
        x: col.x,
        y: 1.92,
        w: cardW,
        h: 0.1,
        fill: { color: cIdx === 0 ? theme.primary : theme.muted },
        line: { type: 'none' },
      });
      slide.addText(col.label.toUpperCase(), {
        x: col.x + 0.32,
        y: 2.2,
        w: cardW - 0.64,
        h: 0.3,
        fontFace: 'Calibri',
        fontSize: 10,
        bold: true,
        charSpacing: 1.2,
        color: cIdx === 0 ? theme.primary : theme.muted,
      });
      slide.addText(
        col.items.map((pt) => ({
          text: `${pt}\n`,
          options: { bullet: true, color: theme.text, fontSize: 15, paraSpaceAfter: 12 },
        })),
        {
          x: col.x + 0.32,
          y: 2.6,
          w: cardW - 0.64,
          h: 3.65,
          fontFace: 'Calibri',
          valign: 'top',
        }
      );
    });
  } else if (s.tipe === 'activity' && !hasImage) {
    // Activity steps card with crisp numbered circles
    slide.addShape('roundRect', {
      x: 0.65,
      y: 1.92,
      w: 7.9,
      h: 4.62,
      rectRadius: 0.14,
      fill: { color: 'FFFFFF' },
      line: { color: theme.accent, width: 1 },
      shadow: { type: 'outer', color: '0F172A', blur: 6, offset: 2, angle: 90, opacity: 0.05 },
    });
    slide.addText('LANGKAH AKTIVITAS SISWA', {
      x: 0.98,
      y: 2.22,
      w: 7.2,
      h: 0.3,
      fontFace: 'Calibri',
      fontSize: 10.5,
      bold: true,
      charSpacing: 1.2,
      color: theme.primary,
    });

    s.poin.slice(0, 5).forEach((pt, pIdx) => {
      const rowY = 2.68 + pIdx * 0.74;
      slide.addShape('ellipse', {
        x: 0.98,
        y: rowY,
        w: 0.38,
        h: 0.38,
        fill: { color: theme.primary },
        line: { type: 'none' },
      });
      slide.addText(String(pIdx + 1), {
        x: 0.98,
        y: rowY,
        w: 0.38,
        h: 0.38,
        align: 'center',
        valign: 'middle',
        fontFace: 'Calibri',
        fontSize: 12,
        bold: true,
        color: 'FFFFFF',
      });
      slide.addText(pt, {
        x: 1.5,
        y: rowY - 0.04,
        w: 6.75,
        h: 0.6,
        fontFace: 'Calibri',
        fontSize: 14.5,
        color: theme.text,
        valign: 'middle',
      });
    });

    // Side callout card
    slide.addShape('roundRect', {
      x: 8.85,
      y: 1.92,
      w: 3.83,
      h: 4.62,
      rectRadius: 0.14,
      fill: { color: theme.primary },
      line: { type: 'none' },
    });
    slide.addText('WAKTU & PETUNJUK GURU', {
      x: 9.18,
      y: 2.28,
      w: 3.2,
      h: 0.32,
      fontFace: 'Calibri',
      fontSize: 10.5,
      bold: true,
      charSpacing: 1.2,
      color: theme.accent,
    });
    slide.addShape('rect', {
      x: 9.18,
      y: 2.68,
      w: 0.9,
      h: 0.05,
      fill: { color: theme.accent },
      line: { type: 'none' },
    });
    slide.addText(
      s.aktivitasKelas ||
        s.contohKontekstual ||
        'Diskusikan bersama kelompok dan presentasikan hasil utama di depan kelas.',
      {
        x: 9.18,
        y: 2.95,
        w: 3.16,
        h: 3.2,
        fontFace: 'Calibri',
        fontSize: 15,
        color: 'FFFFFF',
        valign: 'top',
      }
    );
  } else {
    // Bullets, summary, or image-split mode (clean modern white card with left accent bar)
    const combinedPoints =
      s.tipe === 'two-column' && s.kolomKanan?.length
        ? [...s.poin, ...s.kolomKanan].slice(0, 6)
        : s.poin;
    const hasCallout = Boolean(s.contohKontekstual || (s.tipe === 'activity' && s.aktivitasKelas));
    const cardH = hasCallout ? 3.56 : 4.68;

    slide.addShape('roundRect', {
      x: mainX,
      y: 1.9,
      w: mainW,
      h: cardH,
      rectRadius: 0.14,
      fill: { color: 'FFFFFF' },
      line: { color: theme.accent, width: 1 },
      shadow: { type: 'outer', color: '0F172A', blur: 6, offset: 2, angle: 90, opacity: 0.05 },
    });
    // Left vertical accent bar
    slide.addShape('rect', {
      x: mainX,
      y: 1.9,
      w: 0.1,
      h: cardH,
      fill: { color: theme.primary },
      line: { type: 'none' },
    });

    slide.addText(
      combinedPoints.map((pt) => ({
        text: `${pt}\n`,
        options: {
          bullet: true,
          color: theme.text,
          fontSize: hasImage ? 14.5 : 16.5,
          paraSpaceAfter: hasImage ? 9 : 12,
        },
      })),
      {
        x: mainX + 0.36,
        y: 2.22,
        w: mainW - 0.62,
        h: cardH - 0.56,
        fontFace: 'Calibri',
        valign: 'top',
      }
    );

    if (hasCallout) {
      const calloutText = s.contohKontekstual || s.aktivitasKelas || '';
      slide.addShape('roundRect', {
        x: mainX,
        y: 5.66,
        w: mainW,
        h: 0.92,
        rectRadius: 0.12,
        fill: { color: theme.accent },
        line: { type: 'none' },
      });
      slide.addText(calloutText, {
        x: mainX + 0.3,
        y: 5.76,
        w: mainW - 0.6,
        h: 0.72,
        fontFace: 'Calibri',
        fontSize: hasImage ? 12 : 13.5,
        italic: true,
        color: theme.text,
        valign: 'middle',
      });
    }
  }

  addFooter(slide, pkg, idx, total, theme.primary, theme.muted, theme.accent);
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
