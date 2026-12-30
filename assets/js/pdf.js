// Minimal PDF writer for text, lines, rectangles and images. It runs entirely in the browser.
(function (global) {
  'use strict';

  const PAGE_WIDTH = 595;
  const PAGE_HEIGHT = 842;
  const FIRST_CODE = 32;

  // Character widths of the PDF standard fonts, in 1/1000 of the font size, for the codes 32 to 255.
  const WIDTHS = {
    regular: (
      '278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 ' +
      '556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 ' +
      '722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 ' +
      '500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584 350 556 350 222 556 ' +
      '333 1000 556 556 333 1000 667 333 1000 350 611 350 350 222 222 333 333 350 556 1000 333 1000 500 333 ' +
      '944 350 500 667 278 333 556 556 556 556 260 556 333 737 370 556 584 333 737 333 400 584 333 333 333 ' +
      '556 537 278 333 333 365 556 834 834 834 611 667 667 667 667 667 667 1000 722 667 667 667 667 278 278 ' +
      '278 278 722 722 778 778 778 778 778 584 778 722 722 722 722 667 667 611 556 556 556 556 556 556 889 ' +
      '500 556 556 556 556 278 278 278 278 556 556 556 556 556 556 556 584 611 556 556 556 556 500 556 500 '
    ).trim().split(' ').map(Number),
    bold: (
      '278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 ' +
      '556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 ' +
      '722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 ' +
      '556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584 350 556 350 278 556 ' +
      '500 1000 556 556 333 1000 667 333 1000 350 611 350 350 278 278 500 500 350 556 1000 333 1000 556 333 ' +
      '944 350 500 667 278 333 556 556 556 556 280 556 333 737 370 556 584 333 737 333 400 584 333 333 333 ' +
      '611 556 278 333 333 365 556 834 834 834 611 722 722 722 722 722 722 1000 722 667 667 667 667 278 278 ' +
      '278 278 722 722 778 778 778 778 778 584 778 722 722 722 722 667 667 611 556 556 556 556 556 556 889 ' +
      '556 556 556 556 556 278 278 278 278 611 611 611 611 611 611 611 584 611 611 611 611 611 556 611 556 '
    ).trim().split(' ').map(Number)
  };

  // Characters that the PDF encoding "WinAnsi" keeps at codes 128 to 159.
  const WIN_ANSI = {
    '€': 128, '‚': 130, 'ƒ': 131, '„': 132, '…': 133, '†': 134, '‡': 135, 'ˆ': 136, '‰': 137, 'Š': 138,
    '‹': 139, 'Œ': 140, 'Ž': 142, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151,
    '˜': 152, '™': 153, 'š': 154, '›': 155, 'œ': 156, 'ž': 158, 'Ÿ': 159, '−': 150
  };

  // Letters that Unicode does not decompose into a base letter and an accent.
  const BASE_LETTERS = { 'Ł': 'L', 'ł': 'l', 'Đ': 'D', 'đ': 'd', 'ı': 'i' };

  function encodeChar(char) {
    if (/\s/.test(char)) return 32;
    if (char in WIN_ANSI) return WIN_ANSI[char];
    const code = char.codePointAt(0);
    if ((code >= 32 && code < 127) || (code >= 161 && code <= 255)) return code;
    return null;
  }

  // Letters outside the encoding lose their accent, everything else becomes "?".
  function encode(text) {
    return Array.from(String(text).normalize('NFC'), (char) => {
      const code = encodeChar(char);
      if (code !== null) return code;
      const base = encodeChar(BASE_LETTERS[char] || char.normalize('NFD').charAt(0));
      return base === null ? 63 : base;
    });
  }

  function width(text, size, bold) {
    const widths = bold ? WIDTHS.bold : WIDTHS.regular;
    return encode(text).reduce((sum, code) => sum + widths[code - FIRST_CODE], 0) * size / 1000;
  }

  function fit(text, maxWidth, size, bold) {
    if (width(text, size, bold) <= maxWidth) return text;
    const chars = Array.from(text);
    while (chars.length && width(chars.join('') + '…', size, bold) > maxWidth) chars.pop();
    return chars.join('') + '…';
  }

  function wrap(text, maxWidth, size, bold) {
    const lines = [];
    let line = '';
    text.split(' ').forEach((word) => {
      const next = line ? `${line} ${word}` : word;
      if (line && width(next, size, bold) > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    });
    return line ? lines.concat(line) : lines;
  }

  function color(hex) {
    return [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3)).join(' ');
  }

  // Coordinates start at the top left corner of the page.
  function create(title) {
    const pages = [];
    const images = [];
    const draw = (command) => pages[pages.length - 1].push(command);

    function addPage() {
      pages.push([]);
    }

    function text(value, x, y, options = {}) {
      const { size = 10, bold = false, fill = '#17202b', align = 'left' } = options;
      const left = align === 'right' ? x - width(value, size, bold) : x;
      const hex = encode(value).map((code) => code.toString(16).padStart(2, '0')).join('');
      draw(`BT ${color(fill)} rg /${bold ? 'F2' : 'F1'} ${size} Tf ${left.toFixed(2)} ${(PAGE_HEIGHT - y).toFixed(2)} Td <${hex}> Tj ET`);
    }

    function line(x1, x2, y, stroke = '#dfe3e8', thickness = 0.75) {
      draw(`${color(stroke)} RG ${thickness} w ${x1} ${(PAGE_HEIGHT - y).toFixed(2)} m ${x2} ${(PAGE_HEIGHT - y).toFixed(2)} l S`);
    }

    function rect(x, y, w, h, fill) {
      draw(`${color(fill)} rg ${x} ${(PAGE_HEIGHT - y - h).toFixed(2)} ${w} ${h} re f`);
    }

    // Draws an <img> element on white, because JPEG has no transparency.
    function image(element, x, y, w, h) {
      const canvas = document.createElement('canvas');
      canvas.width = element.naturalWidth;
      canvas.height = element.naturalHeight;
      const context = canvas.getContext('2d');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(element, 0, 0);
      const bytes = atob(canvas.toDataURL('image/jpeg', 0.95).split(',')[1]);
      const hex = Array.from(bytes, (byte) => byte.charCodeAt(0).toString(16).padStart(2, '0')).join('');
      images.push({ width: canvas.width, height: canvas.height, data: `${hex}>` });
      draw(`q ${w} 0 0 ${h} ${x} ${(PAGE_HEIGHT - y - h).toFixed(2)} cm /I${images.length} Do Q`);
    }

    function toBlob() {
      const hexTitle = Array.from({ length: title.length }, (_, i) => title.charCodeAt(i).toString(16).padStart(4, '0')).join('');
      const pageIds = pages.map((_, index) => 6 + index * 2);
      const firstImageId = 6 + pages.length * 2;
      const imageRefs = images.map((_, index) => `/I${index + 1} ${firstImageId + index} 0 R`).join(' ');
      const objects = [
        '<< /Type /Catalog /Pages 2 0 R >>',
        `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>`,
        '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
        '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
        `<< /Title <feff${hexTitle}> /Producer (rebalanceItnow) >>`
      ];
      pages.forEach((commands, index) => {
        const stream = commands.join('\n');
        objects.push(
          `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] ` +
          `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << ${imageRefs} >> >> /Contents ${pageIds[index] + 1} 0 R >>`,
          `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`
        );
      });

      images.forEach(({ width: w, height: h, data }) => {
        objects.push(
          `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 ` +
          `/Filter [/ASCIIHexDecode /DCTDecode] /Length ${data.length} >>\nstream\n${data}\nendstream`
        );
      });

      // The whole file is ASCII, so string positions equal byte positions.
      let file = '%PDF-1.4\n';
      const offsets = objects.map((object, index) => {
        const offset = file.length;
        file += `${index + 1} 0 obj\n${object}\nendobj\n`;
        return offset;
      });
      const start = file.length;
      file += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
      file += offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('');
      file += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${start}\n%%EOF\n`;
      return new Blob([file], { type: 'application/pdf' });
    }

    return { addPage, text, line, rect, image, toBlob };
  }

  global.Pdf = { PAGE_WIDTH, PAGE_HEIGHT, create, width, fit, wrap };
})(window);
