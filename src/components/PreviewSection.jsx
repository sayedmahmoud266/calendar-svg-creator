import React, { useRef } from 'react';
import CalendarSVG from './CalendarSVG';
import './PreviewSection.css';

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
  pngQuality,
  translations,
  language
}) => {
  const svgRef = useRef(null);
  
  const handleDownloadSVG = () => {
    if (!svgRef.current) return;
    
    const svgElement = svgRef.current.querySelector('svg');
    if (!svgElement) return;
    
    // Clone the SVG to avoid modifying the original
    const svgClone = svgElement.cloneNode(true);
    
    // Get SVG string
    const svgString = new XMLSerializer().serializeToString(svgClone);
    
    // Create blob and download
    const blob = new Blob([svgString], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `calendar-${year}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  
  const handleDownloadPNG = () => {
    if (!svgRef.current) return;
    
    const svgElement = svgRef.current.querySelector('svg');
    if (!svgElement) return;
    
    // Get quality dimensions
    const qualityMap = {
      'hd': { width: 1920, height: 1080 },
      '2k': { width: 2560, height: 1440 },
      '4k': { width: 3840, height: 2160 },
      '8k': { width: 7680, height: 4320 }
    };
    
    const { width, height } = qualityMap[pngQuality];
    
    // Clone and prepare SVG
    const svgClone = svgElement.cloneNode(true);
    const svgString = new XMLSerializer().serializeToString(svgClone);
    
    // Create canvas
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    // Get original SVG dimensions
    const svgRect = svgElement.getBoundingClientRect();
    const aspectRatio = svgRect.width / svgRect.height;
    
    // Set canvas dimensions maintaining aspect ratio
    if (width / height > aspectRatio) {
      canvas.height = height;
      canvas.width = height * aspectRatio;
    } else {
      canvas.width = width;
      canvas.height = width / aspectRatio;
    }
    
    img.onload = () => {
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      
      // Convert to PNG and download
      canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `calendar-${year}-${pngQuality}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }, 'image/png', 1.0);
    };
    
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgString)));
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
          translations={translations}
          language={language}
        />
      </div>
    </div>
  );
};

export default PreviewSection;
