const SAVE_KEY = 'bounce_arcade_save_v1';
const SETTINGS_KEY = 'bounce_arcade_settings_v1';

export const DEFAULT_SAVE = {
  unlockedLevel: 1,
  highScore: 0,
  totalRings: 0,
  initials: 'BNC',
  levelStats: {},
};

export const DEFAULT_SETTINGS = {
  masterVolume: 82,
  sfxEnabled: true,
  musicEnabled: false,
  bgmStyle: 'modern',
  visualFilter: 'hd', // 'hd' | 'crt' | 'nokia'
  controlScheme: 'dpad',
};

export function loadSaveData() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { ...DEFAULT_SAVE };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SAVE,
      ...parsed,
      levelStats: parsed.levelStats || {},
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function saveGameProgress(data) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearGameProgress() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore
  }
  return { ...DEFAULT_SAVE };
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}
