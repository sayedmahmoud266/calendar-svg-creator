import React, { useRef, useState } from 'react';
import CalendarSVG from './CalendarSVG';
import { getEmbeddedFontCss } from '../fonts';
import './PreviewSection.css';

// Paper sizes in millimetres (portrait)
const PAPER_SIZES = {
  a3: { width: 297, height: 420 },
  a4: { width: 210, height: 297 },
  a5: { width: 148, height: 210 }
};
const PDF_DPI = 300;

const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Turn the calendar into a standalone SVG document, with the chosen font embedded so it looks
 * the same outside the app. With `whiteBackground`, the calendar's grey background is replaced
 * with white (used for PDFs so printing doesn't waste ink).
 */
const serializeSvg = async (svgElement, fontId, { whiteBackground = false } = {}) => {
  const svgClone = svgElement.cloneNode(true);
  if (whiteBackground) {
    svgClone.querySelector('[data-role="background"]')?.setAttribute('fill', 'white');
  }
  const fontCss = await getEmbeddedFontCss(fontId);
  if (fontCss) {
    const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    style.textContent = fontCss;
    svgClone.insertBefore(style, svgClone.firstChild);
  }
  return new XMLSerializer().serializeToString(svgClone);
};

/**
 * Draw an SVG document onto a new canvas of the given pixel size, on a white background.
 */
const renderSvgToCanvas = (svgString, width, height) =>
  new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width);
    canvas.height = Math.round(height);
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas);
    };
    img.onerror = reject;
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgString)));
  });

/** Width / height of the SVG drawing */
const getAspectRatio = (svgElement) => {
  const { width, height } = svgElement.viewBox.baseVal;
  return width / height;
};

const PreviewSection = ({
  year,
  layout,
  daysPosition,
  color,
  dayNameFormat,
  monthNameFormat,
  weekStartsOn,
  events,
  roundedCorners,
  dayBorders,
  daySpacing,
  showEventsTable,
  eventsTableColumns,
  notesTable,
  pngQuality,
  pdfSize,
  pdfOrientation,
  fontId,
  textStyle,
  translations,
  language
}) => {
  const svgRef = useRef(null);
  const [creatingPDF, setCreatingPDF] = useState(false);

  const getSvgElement = () => svgRef.current?.querySelector('svg');

  const handleDownloadSVG = async () => {
    const svgElement = getSvgElement();
    if (!svgElement) return;

    const svgString = await serializeSvg(svgElement, fontId);
    downloadBlob(new Blob([svgString], { type: 'image/svg+xml' }), `calendar-${year}.svg`);
  };

  const handleDownloadPNG = async () => {
    const svgElement = getSvgElement();
    if (!svgElement) return;

    // Fit the calendar inside the chosen resolution, keeping its aspect ratio
    const qualityMap = {
      'hd': { width: 1920, height: 1080 },
      '2k': { width: 2560, height: 1440 },
      '4k': { width: 3840, height: 2160 },
      '8k': { width: 7680, height: 4320 }
    };
    const { width, height } = qualityMap[pngQuality];
    const aspectRatio = getAspectRatio(svgElement);
    const size = width / height > aspectRatio
      ? { width: height * aspectRatio, height }
      : { width, height: width / aspectRatio };

    const canvas = await renderSvgToCanvas(await serializeSvg(svgElement, fontId), size.width, size.height);
    canvas.toBlob((blob) => downloadBlob(blob, `calendar-${year}-${pngQuality}.png`), 'image/png', 1.0);
  };

  const handleDownloadPDF = async () => {
    const svgElement = getSvgElement();
    if (!svgElement || creatingPDF) return;

    setCreatingPDF(true);
    try {
      // Loaded on demand so the PDF library isn't part of the initial page load
      const { jsPDF } = await import('jspdf');
      const aspectRatio = getAspectRatio(svgElement);
      const paper = PAPER_SIZES[pdfSize];

      // Auto picks the orientation that matches the calendar's shape
      const orientation = pdfOrientation === 'auto'
        ? (aspectRatio > 1 ? 'landscape' : 'portrait')
        : pdfOrientation;
      const pageWidth = orientation === 'landscape' ? paper.height : paper.width;
      const pageHeight = orientation === 'landscape' ? paper.width : paper.height;

      // Largest size that fits on the page with no margins, centred.
      // The calendar's own edge padding keeps content a few millimetres from the paper edge.
      const imageWidth = Math.min(pageWidth, pageHeight * aspectRatio);
      const imageHeight = imageWidth / aspectRatio;
      const x = (pageWidth - imageWidth) / 2;
      const y = (pageHeight - imageHeight) / 2;

      // Rendered as a high-resolution image so Arabic text is shaped exactly as in the preview
      const pxPerMm = PDF_DPI / 25.4;
      const svgString = await serializeSvg(svgElement, fontId, { whiteBackground: true });
      const canvas = await renderSvgToCanvas(svgString, imageWidth * pxPerMm, imageHeight * pxPerMm);

      const pdf = new jsPDF({ orientation, unit: 'mm', format: pdfSize });
      pdf.addImage(canvas, 'PNG', x, y, imageWidth, imageHeight, undefined, 'FAST');
      pdf.save(`calendar-${year}-${pdfSize.toUpperCase()}.pdf`);
    } finally {
      setCreatingPDF(false);
    }
  };

  return (
    <div className="preview-section">
      <div className="preview-header">
        <h2>{translations.preview}</h2>
        <div className="download-buttons">
          <button onClick={handleDownloadSVG} className="download-btn">
            📥 {translations.downloadSVG}
          </button>
          <button onClick={handleDownloadPNG} className="download-btn">
            🖼️ {translations.downloadPNG}
          </button>
          <button onClick={handleDownloadPDF} className="download-btn" disabled={creatingPDF}>
            📄 {creatingPDF ? translations.creatingPDF : `${translations.downloadPDF} (${pdfSize.toUpperCase()})`}
          </button>
        </div>
      </div>

      <div className="preview-container" ref={svgRef}>
        <CalendarSVG
          year={year}
          layout={layout}
          daysPosition={daysPosition}
          color={color}
          dayNameFormat={dayNameFormat}
          monthNameFormat={monthNameFormat}
          weekStartsOn={weekStartsOn}
          events={events}
          roundedCorners={roundedCorners}
          dayBorders={dayBorders}
          daySpacing={daySpacing}
          showEventsTable={showEventsTable}
          eventsTableColumns={eventsTableColumns}
          notesTable={notesTable}
          fontId={fontId}
          textStyle={textStyle}
          translations={translations}
          language={language}
        />
      </div>
    </div>
  );
};

export default PreviewSection;
