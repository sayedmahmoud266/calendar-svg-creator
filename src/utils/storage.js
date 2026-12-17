import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Saving user options in localStorage so they survive a page refresh.
 */

const PREFIX = 'calendarSvgCreator.';

export const loadSetting = (key) => {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
};

export const saveSetting = (key, value) => {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Storage can be full or blocked (e.g. some private browsing modes); the app still works without it
  }
};

/** Remove saved options, keeping the keys listed in `keep` */
export const clearSettings = (keep = []) => {
  try {
    Object.keys(localStorage)
      .filter(key => key.startsWith(PREFIX) && !keep.includes(key.slice(PREFIX.length)))
      .forEach(key => localStorage.removeItem(key));
  } catch {
    // Ignore storage errors
  }
};

/**
 * Like useState, but the value is restored from localStorage on load and saved whenever it is set.
 *
 * Nothing is written until the value is changed, so untouched options keep following the
 * app's defaults (for example, the detected language).
 *
 * `normalize` checks a stored value: return it (or a corrected copy) to use it, or undefined
 * to fall back to the default (for example, after an option is removed from the app).
 */
export const usePersistentState = (key, defaultValue, normalize = (value) => value) => {
  const [value, setValue] = useState(() => {
    const stored = loadSetting(key);
    const normalized = stored === undefined ? undefined : normalize(stored);
    if (normalized !== undefined) return normalized;
    return typeof defaultValue === 'function' ? defaultValue() : defaultValue;
  });

  const changed = useRef(false);
  const setAndSave = useCallback((next) => {
    changed.current = true;
    setValue(next);
  }, []);

  useEffect(() => {
    if (changed.current) saveSetting(key, value);
  }, [key, value]);

  return [value, setAndSave];
};

/** Validator: accept only one of the listed values */
export const oneOf = (...allowed) => (value) => (allowed.includes(value) ? value : undefined);

/** Validator: accept only booleans */
export const isBoolean = (value) => (typeof value === 'boolean' ? value : undefined);

/**
 * Pick the app language from the browser's preferred languages: the first of them that the
 * app supports, otherwise English.
 */
export const detectLanguage = (supported = ['en', 'ar']) => {
  const preferred = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const tag of preferred) {
    const base = String(tag || '').toLowerCase().split('-')[0];
    if (supported.includes(base)) return base;
  }
  return 'en';
};
