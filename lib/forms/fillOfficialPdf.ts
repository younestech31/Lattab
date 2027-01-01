import { PDFDocument, rgb, StandardFonts, PDFFont } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { FillPdfOptions } from './types';
import { shapeArabicForPdf, hasArabic } from './textShaper';

/**
 * Helper to fetch or read binary resources (PDF templates, TTF fonts)
 * seamlessly in both browser and Node.js environments.
 */
async function loadResourceBytes(url: string): Promise<ArrayBuffer> {
  if (typeof window === 'undefined') {
    const fs = await import('fs');
    const path = await import('path');
    const cleanUrl = url.startsWith('/') ? url.slice(1) : url;
    // Only bundled public assets may be read: reject traversal (`../`,
    // backslashes, absolute paths) so a future caller passing user input
    // cannot escape `public/`. Do not leak the absolute path in errors.
    if (!cleanUrl || cleanUrl.includes('..') || cleanUrl.includes('\\') || path.isAbsolute(cleanUrl)) {
      throw new Error(`مسار مورد غير صالح: ${cleanUrl}`);
    }
    const publicRoot = path.resolve(process.cwd(), 'public');
    let filePath = path.resolve(publicRoot, cleanUrl);
    if (!filePath.startsWith(publicRoot + path.sep)) {
      throw new Error(`مسار مورد غير صالح: ${cleanUrl}`);
    }
    if (!fs.existsSync(filePath)) {
      const altPath = path.resolve(publicRoot, cleanUrl.toLowerCase());
      if (altPath.startsWith(publicRoot + path.sep) && fs.existsSync(altPath)) {
        filePath = altPath;
      }
    }
    if (!fs.existsSync(filePath)) {
      throw new Error(`الملف غير موجود: ${cleanUrl}`);
    }
    const buf = fs.readFileSync(filePath);
    return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  }

  let res = await fetch(url);
  if (!res.ok) {
    const altUrl = url.toLowerCase();
    if (altUrl !== url) {
      res = await fetch(altUrl);
    }
  }
  if (!res.ok) {
    throw new Error(`تعذر تحميل المورد من ${url} (HTTP ${res.status})`);
  }
  return await res.arrayBuffer();
}

/**
 * Calculates font size and text scaling to ensure text strictly fits within maxWidth.
 * Prevents any text from overflowing onto other parts of the official form.
 * Smoothly scales font size down to 6.5pt before any truncation.
 */
function fitTextInBox(
  font: PDFFont,
  text: string,
  initialSize: number,
  maxWidth?: number
): { fontSize: number; textWidth: number; fittedText: string; fits: boolean } {
  let size = initialSize;
  let textWidth = font.widthOfTextAtSize(text, size);

  if (!maxWidth || maxWidth <= 0 || textWidth <= maxWidth) {
    return { fontSize: size, textWidth, fittedText: text, fits: true };
  }

  // Reduce the font gradually, but never delete or shorten official data.
  while (textWidth > maxWidth && size > 6.5) {
    size = Math.max(6.5, size - 0.25);
    textWidth = font.widthOfTextAtSize(text, size);
  }

  return {
    fontSize: size,
    textWidth,
    fittedText: text,
    fits: textWidth <= maxWidth,
  };
}

/**
 * Converts valid HTML date-input values to the DD/MM/YYYY format printed on
 * Algerian administrative forms. Invalid or already formatted values are kept.
 */
export function formatPdfDate(value: string): string {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return value;

  const [, year, month, day] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (
    date.getUTCFullYear() !== Number(year) ||
    date.getUTCMonth() !== Number(month) - 1 ||
    date.getUTCDate() !== Number(day)
  ) {
    return value;
  }
  return day + "/" + month + "/" + year;
}

/**
 * Generic PDF filling engine for official Algerian administrative and tax templates.
 * Operates purely on client-side memory using pdf-lib. Never modifies template structure.
 */
export async function fillOfficialPdf(options: FillPdfOptions): Promise<Uint8Array> {
  const { templateUrl, fields, values, fontUrl = '/fonts/Amiri-Regular.ttf', debug = false } = options;

  // 1. Load official PDF template bytes
  const templateBytes = await loadResourceBytes(templateUrl);

  // 2. Load PDF document into pdf-lib
  const pdfDoc = await PDFDocument.load(templateBytes);
  pdfDoc.registerFontkit(fontkit);

  // 3. Load & embed required Arabic custom font (Amiri-Regular)
  let customFont: PDFFont;
  try {
    const fontBytes = await loadResourceBytes(fontUrl);
    customFont = await pdfDoc.embedFont(fontBytes);

    // Override fontkit layout engine so that custom-shaped Presentation Forms glyphs are rendered as-is
    const fontEmbedder = (customFont as unknown as { embedder?: { font?: { layout?: (text: string) => unknown; glyphForCodePoint?: (codePoint: number) => { advanceWidth: number } | null } } }).embedder;
    const fkFont = fontEmbedder?.font;
    if (fkFont && typeof fkFont.glyphForCodePoint === 'function') {
      fkFont.layout = (text: string) => {
        const glyphs = Array.from(text).map((ch) => fkFont.glyphForCodePoint!(ch.codePointAt(0) || 0));
        return {
          glyphs,
          positions: glyphs.map((g: { advanceWidth: number } | null) => ({
            xAdvance: g ? g.advanceWidth : 0,
            yAdvance: 0,
            xOffset: 0,
            yOffset: 0,
          })),
        };
      };
    }
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : String(err);
    throw new Error(`فشل تحميل أو تضمين الخط العربي الرسمي (${fontUrl}): ${errMsg}`);
  }

  // Standard fallback font for ASCII / numbers / debug
  const standardFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const pageCount = pdfDoc.getPageCount();

  // Refuse to produce a document from an unexpected or incomplete template.
  if (options.expectedPages !== undefined && pageCount !== options.expectedPages) {
    throw new Error(
      `عدد صفحات النموذج غير مطابق: المتوقع ${options.expectedPages}، والملف يحتوي على ${pageCount} صفحة.`
    );
  }

  // Validate every configured coordinate before drawing anything. Invalid fields
  // must stop generation instead of being silently skipped.
  for (const field of fields) {
    if (!Number.isInteger(field.page) || field.page < 1 || field.page > pageCount) {
      throw new Error(`حقل PDF "${field.id}" يشير إلى صفحة غير موجودة (${field.page} من ${pageCount}).`);
    }
    if (!Number.isFinite(field.x) || !Number.isFinite(field.y) || field.x < 0 || field.y < 0) {
      throw new Error(`إحداثيات حقل PDF "${field.id}" غير صالحة.`);
    }
    if (field.size !== undefined && (!Number.isFinite(field.size) || field.size <= 0)) {
      throw new Error(`حجم الخط للحقل "${field.id}" غير صالح.`);
    }
    if (field.maxWidth !== undefined && (!Number.isFinite(field.maxWidth) || field.maxWidth <= 0)) {
      throw new Error(`عرض المساحة المخصصة للحقل "${field.id}" غير صالح.`);
    }

    const page = pdfDoc.getPage(field.page - 1);
    const pageWidth = page.getWidth();
    const pageHeight = page.getHeight();
    if (field.x >= pageWidth || field.y >= pageHeight) {
      throw new Error(`إحداثيات حقل PDF "${field.id}" تقع خارج حدود الصفحة ${field.page}.`);
    }
    if (field.maxWidth !== undefined && field.x + field.maxWidth > pageWidth) {
      throw new Error(`مساحة حقل PDF "${field.id}" تتجاوز الحد الأفقي للصفحة ${field.page}.`);
    }
  }

  // 4. Fill fields onto coordinates
  for (const field of fields) {
    const pageIndex = field.page - 1;
    if (!Number.isInteger(pageIndex) || pageIndex < 0 || pageIndex >= pageCount) {
      throw new Error(`حقل PDF "${field.id}" يشير إلى صفحة غير موجودة (${field.page} من ${pageCount}).`);
    }

    const page = pdfDoc.getPage(pageIndex);
    const rawValue = values[field.id];

    // Debug overlay if requested
    if (debug) {
      page.drawCircle({
        x: field.x,
        y: field.y,
        size: 3,
        color: rgb(0.9, 0.2, 0.2),
      });
      page.drawText(field.id, {
        x: field.x + 4,
        y: field.y + 2,
        size: 7,
        font: standardFont,
        color: rgb(0.8, 0.1, 0.1),
      });
    }

    if (rawValue === undefined || rawValue === null || rawValue === '') {
      continue;
    }

    // Handle Checkbox
    if (typeof rawValue === 'boolean') {
      if (rawValue) {
        page.drawText('X', {
          x: field.x,
          y: field.y,
          size: field.size || 12,
          font: standardFont,
          color: field.color ? rgb(field.color.r, field.color.g, field.color.b) : rgb(0.05, 0.15, 0.35),
        });
      }
      continue;
    }

    // Format text representation
    let formattedText = String(rawValue);
    if (field.format === 'currency' && typeof rawValue === 'number') {
      // Clean numeric formatting for official tax columns without appending mixed text or non-WinAnsi spaces
      formattedText = Math.round(rawValue).toLocaleString('fr-DZ').replace(/[\u202F\u00A0]/g, ' ');
    } else if (field.format === 'percent' && typeof rawValue === 'number') {
      formattedText = `${rawValue} %`;
    }

    // HTML date inputs return ISO dates; official forms use DD/MM/YYYY.
    formattedText = formatPdfDate(formattedText);

    const isArabic = hasArabic(formattedText);
    const activeFont = isArabic ? customFont : standardFont;
    const initialFontSize = field.size || 10;
    const fontColor = field.color
      ? rgb(field.color.r, field.color.g, field.color.b)
      : rgb(0.05, 0.15, 0.35); // dark navy/slate for formal print

    const rawTextToDraw = shapeArabicForPdf(formattedText);

    // Fit text within box bounds
    const { fontSize, textWidth, fittedText, fits } = fitTextInBox(
      activeFont,
      rawTextToDraw,
      initialFontSize,
      field.maxWidth
    );

    // Preserve all user-entered information. Never truncate names, identifiers,
    // addresses, dates, or legal references to make them fit.
    if (!fits) {
      throw new Error(
        `النص في الحقل "${field.id}" أطول من المساحة المخصصة حتى عند حجم خط 6.5pt. لم يتم حذف أي جزء من البيانات؛ راجع الإحداثيات أو قسّم النص على أسطر مناسبة.`
      );
    }

    if (!field.maxWidth && field.x + textWidth > page.getWidth()) {
      throw new Error(`النص في الحقل "${field.id}" يتجاوز الحد الأفقي للصفحة.`);
    }

    // Handle text alignment
    let drawX = field.x;
    if (field.align === 'right' || (isArabic && field.align !== 'left')) {
      if (field.maxWidth && field.maxWidth > 0) {
        drawX = field.x + field.maxWidth - textWidth;
      }
    } else if (field.align === 'center') {
      if (field.maxWidth && field.maxWidth > 0) {
        drawX = field.x + (field.maxWidth - textWidth) / 2;
      } else {
        drawX = field.x - textWidth / 2;
      }
    }

    try {
      page.drawText(fittedText, {
        x: drawX,
        y: field.y,
        size: fontSize,
        font: activeFont,
        color: fontColor,
      });
    } catch (err) {
      if (isArabic) {
        throw new Error(`خطأ في كتابة النص العربي للحقل ${field.id}: ${err instanceof Error ? err.message : String(err)}`);
      }
      // Never swallow a drawing error: a generated PDF must not silently omit data.
      throw new Error(
        `تعذر رسم النص في الحقل "${field.id}": ${err instanceof Error ? err.message : String(err)}`
      );
    }
  }

  // 5. Serialize filled PDF
  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}

/**
 * Triggers an immediate browser download of the filled PDF
 */
export function downloadPdfBytes(bytes: Uint8Array, fileName: string): void {
  const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 100);
}
