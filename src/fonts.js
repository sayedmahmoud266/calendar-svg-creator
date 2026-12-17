/**
 * Fonts available for the calendar. All support both Arabic and Latin text, are bundled with
 * the app (no requests to external font services), and are licensed under the SIL Open Font
 * License.
 *
 * Only the regular (400) and bold (700) weights are included; the 600 weight used for day
 * names falls back to bold.
 */
import '@fontsource/cairo/400.css';
import '@fontsource/cairo/700.css';
import '@fontsource/tajawal/400.css';
import '@fontsource/tajawal/700.css';
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/700.css';
import '@fontsource/almarai/400.css';
import '@fontsource/almarai/700.css';
import '@fontsource/amiri/400.css';
import '@fontsource/amiri/700.css';
import '@fontsource/el-messiri/400.css';
import '@fontsource/el-messiri/700.css';

export const SYSTEM_FONT_STACK =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Noto Sans', 'Noto Sans Arabic', Tahoma, 'Helvetica Neue', Arial, sans-serif";

export const FONT_OPTIONS = [
  { id: 'system', family: null, label: { en: 'System Default', ar: 'خط النظام الافتراضي' } },
  { id: 'cairo', family: 'Cairo', label: { en: 'Cairo', ar: 'القاهرة (Cairo)' } },
  { id: 'tajawal', family: 'Tajawal', label: { en: 'Tajawal', ar: 'تجوال (Tajawal)' } },
  { id: 'ibm-plex-sans-arabic', family: 'IBM Plex Sans Arabic', label: { en: 'IBM Plex Sans Arabic', ar: 'آي بي إم بلكس (IBM Plex)' } },
  { id: 'almarai', family: 'Almarai', label: { en: 'Almarai', ar: 'المراعي (Almarai)' } },
  { id: 'amiri', family: 'Amiri', label: { en: 'Amiri (serif)', ar: 'أميري (Amiri)' } },
  { id: 'el-messiri', family: 'El Messiri', label: { en: 'El Messiri', ar: 'المسيري (El Messiri)' } }
];

const getFamily = (fontId) => FONT_OPTIONS.find(font => font.id === fontId)?.family || null;

/** CSS font-family value for a font, with system fonts as fallback */
export const getFontStack = (fontId) => {
  const family = getFamily(fontId);
  return family ? `'${family}', ${SYSTEM_FONT_STACK}` : SYSTEM_FONT_STACK;
};

/** Make sure the Arabic and Latin files of a font are loaded, in regular and bold */
export const loadFont = async (fontId) => {
  const family = getFamily(fontId);
  if (!family || !document.fonts?.load) return;
  const sample = 'Aa 09 أب ١٢';
  await Promise.all(['400', '700'].map(weight => document.fonts.load(`${weight} 12px '${family}'`, sample)));
};

const readAsDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

const embeddedCssCache = new Map();

/**
 * @font-face rules for a font with the font files embedded as data URLs.
 *
 * Exported files (and the SVG image drawn for PNG/PDF) can't use the page's web fonts, so the
 * font is embedded into them. The rules are read from the page's loaded stylesheets, which keeps
 * the correct file URLs and unicode ranges in both development and production builds. Only the
 * Arabic and Latin subsets are embedded to keep files small.
 */
export const getEmbeddedFontCss = async (fontId) => {
  const family = getFamily(fontId);
  if (!family) return '';
  if (embeddedCssCache.has(family)) return embeddedCssCache.get(family);

  const faces = [];
  for (const sheet of document.styleSheets) {
    let rules;
    try {
      rules = sheet.cssRules;
    } catch {
      continue; // Stylesheets from other origins can't be read
    }
    for (const rule of rules) {
      if (!(rule instanceof CSSFontFaceRule)) continue;
      const ruleFamily = rule.style.getPropertyValue('font-family').replace(/["']/g, '').trim();
      if (ruleFamily !== family) continue;

      const src = rule.style.getPropertyValue('src');
      const url = src.match(/url\(["']?([^"')]+\.woff2)["']?\)/)?.[1];
      if (!url || !/-(arabic|latin)-\d+-normal/.test(url)) continue;

      faces.push({
        url: new URL(url, sheet.href || document.baseURI).href,
        weight: rule.style.getPropertyValue('font-weight') || '400',
        unicodeRange: rule.style.getPropertyValue('unicode-range')
      });
    }
  }

  const css = (
    await Promise.all(
      faces.map(async ({ url, weight, unicodeRange }) => {
        const response = await fetch(url);
        const dataUrl = await readAsDataUrl(await response.blob());
        const range = unicodeRange ? `unicode-range:${unicodeRange};` : '';
        return `@font-face{font-family:'${family}';font-style:normal;font-weight:${weight};src:url(${dataUrl}) format('woff2');${range}}`;
      })
    )
  ).join('\n');

  embeddedCssCache.set(family, css);
  return css;
};
