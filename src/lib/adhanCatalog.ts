// Extensible Adhan audio catalog & local IndexedDB store for user-uploaded MP3/WAV/OGG/M4A files.
// Includes verified Public Domain Mark 1.0 full Adhan recordings (archive.org/details/adhan.notifications)
// plus a bundled local copy of the default recording for reliable Web, PWA, and Windows Desktop playback.

export type AdhanSourceType = 'builtin-synth' | 'silent' | 'user-upload' | 'verified-url';

export const DEFAULT_REAL_ADHAN_ID = 'adhan-nasser-al-qatami';
export const DEFAULT_FAJR_ADHAN_ID = 'adhan-mishary-fajr';

export interface AdhanVoiceEntry {
  id: string;
  nameAr: string;
  nameEn: string;
  muadhdhinAr: string;
  muadhdhinEn: string;
  sourceType: AdhanSourceType;
  supportsFajr: boolean;
  licenseLabel: string;
  attribution?: string;
  /** Optional bundled local path (served from public/audio) tried before remote HTTPS fallback. */
  localUrl?: string;
  /** Verified HTTPS Public Domain recording URL. */
  url?: string;
  /** Only populated for user-uploaded recordings stored locally in IndexedDB. */
  fileName?: string;
  mimeType?: string;
  sizeBytes?: number;
  createdAt?: string;
}

export function isRealAdhanVoice(entry: AdhanVoiceEntry | undefined): boolean {
  return Boolean(entry && (entry.sourceType === 'verified-url' || entry.sourceType === 'user-upload'));
}

export const BUILTIN_ADHAN_VOICES: AdhanVoiceEntry[] = [
  {
    id: DEFAULT_REAL_ADHAN_ID,
    nameAr: 'أذان ناصر القطامي (كامل)',
    nameEn: 'Nasser al-Qatami (Full Adhan)',
    muadhdhinAr: 'ناصر القطامي',
    muadhdhinEn: 'Nasser al-Qatami',
    sourceType: 'verified-url',
    supportsFajr: false,
    licenseLabel: 'Public Domain Mark 1.0',
    attribution: 'https://archive.org/details/adhan.notifications',
    localUrl: './audio/adhan-nasser-al-qatami.mp3',
    url: 'https://archive.org/download/adhan.notifications/Nasser_al_Qatami_Adhan.mp3',
  },
  {
    id: 'adhan-majed-al-hamathani',
    nameAr: 'أذان ماجد الهمثاني (كامل)',
    nameEn: 'Majed al-Hamathani (Full Adhan)',
    muadhdhinAr: 'ماجد الهمثاني',
    muadhdhinEn: 'Majed al-Hamathani',
    sourceType: 'verified-url',
    supportsFajr: false,
    licenseLabel: 'Public Domain Mark 1.0',
    attribution: 'https://archive.org/details/adhan.notifications',
    url: 'https://archive.org/download/adhan.notifications/Majed_al_Hamathani_Adhan.mp3',
  },
  {
    id: 'adhan-ahmed-al-imadi',
    nameAr: 'أذان أحمد العمادي (كامل)',
    nameEn: 'Ahmed al-Imadi (Full Adhan)',
    muadhdhinAr: 'أحمد العمادي',
    muadhdhinEn: 'Ahmed al-Imadi',
    sourceType: 'verified-url',
    supportsFajr: false,
    licenseLabel: 'Public Domain Mark 1.0',
    attribution: 'https://archive.org/details/adhan.notifications',
    url: 'https://archive.org/download/adhan.notifications/Ahmed_al_Imadi_Adhan.mp3',
  },
  {
    id: 'adhan-mokhtar-slimane',
    nameAr: 'أذان مختار الحاج سليمان (كامل)',
    nameEn: 'Mokhtar Hadj Slimane (Full Adhan)',
    muadhdhinAr: 'مختار الحاج سليمان',
    muadhdhinEn: 'Mokhtar Hadj Slimane',
    sourceType: 'verified-url',
    supportsFajr: false,
    licenseLabel: 'Public Domain Mark 1.0',
    attribution: 'https://archive.org/details/adhan.notifications',
    url: 'https://archive.org/download/adhan.notifications/Mokhtar_Hadj_Slimane_Adhan.mp3',
  },
  {
    id: DEFAULT_FAJR_ADHAN_ID,
    nameAr: 'أذان الفجر — مشاري راشد العفاسي (كامل)',
    nameEn: 'Fajr Adhan — Mishary Rashid al-Afasy (Full)',
    muadhdhinAr: 'مشاري راشد العفاسي',
    muadhdhinEn: 'Mishary Rashid al-Afasy',
    sourceType: 'verified-url',
    supportsFajr: true,
    licenseLabel: 'Public Domain Mark 1.0',
    attribution: 'https://archive.org/details/adhan.notifications',
    url: 'https://archive.org/download/adhan.notifications/Mishary_Rashid_al_Afasy_Fajr_Adhan.mp3',
  },
  {
    id: 'chime-serene',
    nameAr: 'نغمة تنبيه هادئة — ليست أذاناً كاملاً',
    nameEn: 'Serene Alert Tone — Not a Full Adhan',
    muadhdhinAr: 'توليد محلي (Web Audio)',
    muadhdhinEn: 'Local Synth (Web Audio)',
    sourceType: 'builtin-synth',
    supportsFajr: true,
    licenseLabel: 'Built-in procedural alert tone (no external license needed)',
  },
  {
    id: 'chime-soft-takbir',
    nameAr: 'تنبيه لطيف قصير — ليس أذاناً كاملاً',
    nameEn: 'Soft Short Alert Tone — Not a Full Adhan',
    muadhdhinAr: 'توليد محلي (Web Audio)',
    muadhdhinEn: 'Local Synth (Web Audio)',
    sourceType: 'builtin-synth',
    supportsFajr: true,
    licenseLabel: 'Built-in procedural alert tone (no external license needed)',
  },
  {
    id: 'silent',
    nameAr: 'إشعار مرئي فقط (بدون صوت)',
    nameEn: 'Visual Notification Only (Silent)',
    muadhdhinAr: 'صامت',
    muadhdhinEn: 'Silent',
    sourceType: 'silent',
    supportsFajr: true,
    licenseLabel: 'No audio asset',
  },
];

const DB_NAME = 'redora_adhan_audio_db_v1';
const DB_VERSION = 1;
const STORE_NAME = 'custom_adhan_files';
const MAX_FILE_BYTES = 25 * 1024 * 1024; // 25 MB safety ceiling
const ALLOWED_MIME_TYPES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/ogg',
  'audio/mp4',
  'audio/x-m4a',
  'audio/aac',
  'audio/webm',
]);

interface StoredAdhanRecord {
  id: string;
  nameAr: string;
  nameEn: string;
  muadhdhinAr: string;
  muadhdhinEn: string;
  supportsFajr: boolean;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
  blob: Blob;
}

function openAudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('IndexedDB open error'));
  });
}

function recordToEntry(rec: StoredAdhanRecord): AdhanVoiceEntry {
  return {
    id: rec.id,
    nameAr: rec.nameAr,
    nameEn: rec.nameEn,
    muadhdhinAr: rec.muadhdhinAr,
    muadhdhinEn: rec.muadhdhinEn,
    sourceType: 'user-upload',
    supportsFajr: rec.supportsFajr,
    licenseLabel: 'Local user-supplied file (stored privately in browser)',
    fileName: rec.fileName,
    mimeType: rec.mimeType,
    sizeBytes: rec.sizeBytes,
    createdAt: rec.createdAt,
  };
}

export function validateAdhanAudioFile(file: File): { ok: true } | { ok: false; reasonKey: 'invalidType' | 'tooLarge' | 'emptyFile' } {
  if (file.size <= 0) return { ok: false, reasonKey: 'emptyFile' };
  if (file.size > MAX_FILE_BYTES) return { ok: false, reasonKey: 'tooLarge' };
  const extOk = /\.(mp3|wav|ogg|m4a|aac|webm)$/i.test(file.name);
  const mimeOk = !file.type || ALLOWED_MIME_TYPES.has(file.type.toLowerCase());
  if (!extOk || !mimeOk) return { ok: false, reasonKey: 'invalidType' };
  return { ok: true };
}

export async function listCustomAdhanVoices(): Promise<AdhanVoiceEntry[]> {
  try {
    const db = await openAudioDb();
    return await new Promise<AdhanVoiceEntry[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const rows = (req.result as StoredAdhanRecord[]) ?? [];
        resolve(rows.map(recordToEntry).sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '')));
      };
      req.onerror = () => reject(req.error ?? new Error('Failed to read custom Adhan voices'));
    });
  } catch {
    return [];
  }
}

export async function saveCustomAdhanFile(
  file: File,
  meta?: { label?: string; supportsFajr?: boolean }
): Promise<AdhanVoiceEntry> {
  const check = validateAdhanAudioFile(file);
  if (!check.ok) {
    throw new Error(check.reasonKey);
  }
  const cleanName = (meta?.label?.trim() || file.name.replace(/\.(mp3|wav|ogg|m4a|aac|webm)$/i, '')).slice(0, 80);
  const id = `custom:${typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Date.now()}`;
  const rec: StoredAdhanRecord = {
    id,
    nameAr: cleanName,
    nameEn: cleanName,
    muadhdhinAr: 'ملف مرفوع محلياً',
    muadhdhinEn: 'User-uploaded audio',
    supportsFajr: Boolean(meta?.supportsFajr ?? true),
    fileName: file.name,
    mimeType: file.type || 'audio/mpeg',
    sizeBytes: file.size,
    createdAt: new Date().toISOString(),
    blob: file,
  };

  const db = await openAudioDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(rec);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to store Adhan audio'));
  });
  return recordToEntry(rec);
}

export async function getCustomAdhanBlob(id: string): Promise<Blob | null> {
  try {
    const db = await openAudioDb();
    return await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => {
        const rec = req.result as StoredAdhanRecord | undefined;
        resolve(rec?.blob ?? null);
      };
      req.onerror = () => reject(req.error ?? new Error('Failed to load Adhan blob'));
    });
  } catch {
    return null;
  }
}

export async function deleteCustomAdhanVoice(id: string): Promise<void> {
  const db = await openAudioDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to delete Adhan voice'));
  });
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
