import {
  AppSettings,
  EmergencyContact,
  FakeCallConfig,
  FakeCallPhase,
  GeoCoordinates,
  JourneyStatus,
  SafeJourney,
} from '../types/shesafe';

const STORAGE_KEYS = {
  PRIMARY_CONTACT: 'shesafe_primary_contact_v1',
  ACTIVE_JOURNEY: 'shesafe_active_journey_v1',
  JOURNEY_HISTORY: 'shesafe_journey_history_v1',
  SETTINGS: 'shesafe_settings_v1',
  SAVED_TIPS: 'shesafe_saved_tips_v1',
  LAST_KNOWN_COORDS: 'shesafe_last_coords_v1',
  FAKE_CALL_SCHEDULE: 'shesafe_fake_call_v1',
} as const;

// Expire cached coordinates after 2 hours to minimize location exposure on shared devices
const MAX_LAST_KNOWN_COORDS_AGE_MS = 2 * 60 * 60 * 1000;

export const DEFAULT_SETTINGS: AppSettings = {
  userName: '',
  journeyNotificationsEnabled: true,
  fakeCallSoundEnabled: true,
  vibrationEnabled: true,
  includeTimestampInSos: true,
};

export function sanitizeTextInput(input: string, maxLength = 160): string {
  return input
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function getStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !('localStorage' in window)) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const storage = getStorage();
    if (!storage) return fallback;
    const raw = storage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): boolean {
  try {
    const storage = getStorage();
    if (!storage) return false;
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function safeRemoveKey(key: string): boolean {
  try {
    const storage = getStorage();
    if (!storage) return false;
    storage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidCoordinatePair(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

function isValidCoords(value: unknown): value is GeoCoordinates {
  if (!isPlainObject(value)) return false;
  return (
    typeof value.latitude === 'number' &&
    typeof value.longitude === 'number' &&
    isValidCoordinatePair(value.latitude, value.longitude) &&
    typeof value.accuracy === 'number' &&
    Number.isFinite(value.accuracy) &&
    value.accuracy >= 0 &&
    typeof value.timestamp === 'number' &&
    Number.isFinite(value.timestamp) &&
    value.timestamp > 0
  );
}

function isValidContact(value: unknown): value is EmergencyContact {
  if (!isPlainObject(value)) return false;
  if (
    typeof value.id !== 'string' ||
    value.id.trim().length === 0 ||
    value.id.length > 64 ||
    typeof value.name !== 'string' ||
    typeof value.phone !== 'string' ||
    typeof value.relationship !== 'string' ||
    typeof value.updatedAt !== 'number' ||
    !Number.isFinite(value.updatedAt)
  ) {
    return false;
  }
  const cleanName = sanitizeTextInput(value.name, 80);
  const phoneCheck = validateIndianPhone(value.phone);
  return cleanName.length >= 2 && phoneCheck.valid;
}

function isValidJourney(value: unknown): value is SafeJourney {
  if (!isPlainObject(value)) return false;
  const validStatus =
    value.status === JourneyStatus.ACTIVE ||
    value.status === JourneyStatus.OVERDUE ||
    value.status === JourneyStatus.COMPLETED;
  return (
    typeof value.id === 'string' &&
    value.id.trim().length > 0 &&
    value.id.length <= 64 &&
    typeof value.startLocation === 'string' &&
    sanitizeTextInput(value.startLocation, 140).length > 0 &&
    typeof value.destination === 'string' &&
    sanitizeTextInput(value.destination, 140).length > 0 &&
    typeof value.startedAt === 'number' &&
    Number.isFinite(value.startedAt) &&
    value.startedAt > 0 &&
    typeof value.expectedArrivalAt === 'number' &&
    Number.isFinite(value.expectedArrivalAt) &&
    value.expectedArrivalAt > 0 &&
    validStatus &&
    (value.startCoords === undefined || isValidCoords(value.startCoords)) &&
    (value.completedAt === undefined ||
      (typeof value.completedAt === 'number' &&
        Number.isFinite(value.completedAt) &&
        value.completedAt > 0))
  );
}

export function loadPrimaryContact(): EmergencyContact | null {
  const parsed = safeReadJson<unknown>(STORAGE_KEYS.PRIMARY_CONTACT, null);
  if (isValidContact(parsed)) {
    const phoneCheck = validateIndianPhone(parsed.phone);
    return {
      ...parsed,
      name: sanitizeTextInput(parsed.name, 80),
      phone: phoneCheck.normalized,
      relationship: sanitizeTextInput(parsed.relationship, 40) || 'Trusted Contact',
    };
  }
  if (parsed !== null) safeRemoveKey(STORAGE_KEYS.PRIMARY_CONTACT);
  return null;
}

export function savePrimaryContact(contact: EmergencyContact | null): boolean {
  if (!contact) {
    return safeRemoveKey(STORAGE_KEYS.PRIMARY_CONTACT);
  }
  const phoneCheck = validateIndianPhone(contact.phone);
  if (!phoneCheck.valid) return false;
  const sanitized: EmergencyContact = {
    ...contact,
    name: sanitizeTextInput(contact.name, 80),
    phone: phoneCheck.normalized,
    relationship: sanitizeTextInput(contact.relationship, 40) || 'Trusted Contact',
  };
  return safeWriteJson(STORAGE_KEYS.PRIMARY_CONTACT, sanitized);
}

export function loadActiveJourney(): SafeJourney | null {
  const parsed = safeReadJson<unknown>(STORAGE_KEYS.ACTIVE_JOURNEY, null);
  if (isValidJourney(parsed)) {
    return {
      ...parsed,
      startLocation: sanitizeTextInput(parsed.startLocation, 140),
      destination: sanitizeTextInput(parsed.destination, 140),
    };
  }
  if (parsed !== null) safeRemoveKey(STORAGE_KEYS.ACTIVE_JOURNEY);
  return null;
}

export function saveActiveJourney(journey: SafeJourney | null): boolean {
  if (!journey) {
    return safeRemoveKey(STORAGE_KEYS.ACTIVE_JOURNEY);
  }
  const sanitized: SafeJourney = {
    ...journey,
    startLocation: sanitizeTextInput(journey.startLocation, 140),
    destination: sanitizeTextInput(journey.destination, 140),
  };
  return safeWriteJson(STORAGE_KEYS.ACTIVE_JOURNEY, sanitized);
}

export function loadJourneyHistory(): SafeJourney[] {
  const parsed = safeReadJson<unknown>(STORAGE_KEYS.JOURNEY_HISTORY, []);
  if (!Array.isArray(parsed)) {
    safeRemoveKey(STORAGE_KEYS.JOURNEY_HISTORY);
    return [];
  }
  return parsed.filter(isValidJourney).map((item) => ({
    ...item,
    startLocation: sanitizeTextInput(item.startLocation, 140),
    destination: sanitizeTextInput(item.destination, 140),
    startCoords: undefined,
  }));
}

export function appendJourneyHistory(journey: SafeJourney): SafeJourney[] {
  const existing = loadJourneyHistory();
  const sanitizedCompleted: SafeJourney = {
    ...journey,
    startLocation: sanitizeTextInput(journey.startLocation, 140),
    destination: sanitizeTextInput(journey.destination, 140),
    startCoords: undefined,
  };
  const updated = [sanitizedCompleted, ...existing.filter((j) => j.id !== journey.id)].slice(0, 10);
  safeWriteJson(STORAGE_KEYS.JOURNEY_HISTORY, updated);
  return updated;
}

export function loadSettings(): AppSettings {
  const parsed = safeReadJson<unknown>(STORAGE_KEYS.SETTINGS, null);
  if (!isPlainObject(parsed)) {
    return { ...DEFAULT_SETTINGS };
  }
  return {
    userName:
      typeof parsed.userName === 'string'
        ? sanitizeTextInput(parsed.userName, 50)
        : DEFAULT_SETTINGS.userName,
    journeyNotificationsEnabled:
      typeof parsed.journeyNotificationsEnabled === 'boolean'
        ? parsed.journeyNotificationsEnabled
        : DEFAULT_SETTINGS.journeyNotificationsEnabled,
    fakeCallSoundEnabled:
      typeof parsed.fakeCallSoundEnabled === 'boolean'
        ? parsed.fakeCallSoundEnabled
        : DEFAULT_SETTINGS.fakeCallSoundEnabled,
    vibrationEnabled:
      typeof parsed.vibrationEnabled === 'boolean'
        ? parsed.vibrationEnabled
        : DEFAULT_SETTINGS.vibrationEnabled,
    includeTimestampInSos:
      typeof parsed.includeTimestampInSos === 'boolean'
        ? parsed.includeTimestampInSos
        : DEFAULT_SETTINGS.includeTimestampInSos,
  };
}

export function saveSettings(settings: AppSettings): boolean {
  const sanitized: AppSettings = {
    ...settings,
    userName: sanitizeTextInput(settings.userName, 50),
  };
  return safeWriteJson(STORAGE_KEYS.SETTINGS, sanitized);
}

export function loadSavedTipIds(): string[] {
  const parsed = safeReadJson<unknown>(STORAGE_KEYS.SAVED_TIPS, []);
  if (!Array.isArray(parsed)) {
    safeRemoveKey(STORAGE_KEYS.SAVED_TIPS);
    return [];
  }
  return parsed.filter((item): item is string => typeof item === 'string' && item.length <= 64);
}

export function saveSavedTipIds(ids: string[]): boolean {
  return safeWriteJson(STORAGE_KEYS.SAVED_TIPS, ids);
}

export function loadLastKnownCoords(): GeoCoordinates | null {
  const parsed = safeReadJson<unknown>(STORAGE_KEYS.LAST_KNOWN_COORDS, null);
  if (isValidCoords(parsed)) {
    const age = Date.now() - parsed.timestamp;
    if (age >= -60000 && age <= MAX_LAST_KNOWN_COORDS_AGE_MS) {
      return parsed;
    }
    safeRemoveKey(STORAGE_KEYS.LAST_KNOWN_COORDS);
    return null;
  }
  if (parsed !== null) safeRemoveKey(STORAGE_KEYS.LAST_KNOWN_COORDS);
  return null;
}

export function saveLastKnownCoords(coords: GeoCoordinates): boolean {
  if (!isValidCoords(coords)) return false;
  return safeWriteJson(STORAGE_KEYS.LAST_KNOWN_COORDS, coords);
}

export function clearLastKnownCoords(): boolean {
  return safeRemoveKey(STORAGE_KEYS.LAST_KNOWN_COORDS);
}

export function clearAllLocalData(): void {
  Object.values(STORAGE_KEYS).forEach((key) => {
    safeRemoveKey(key);
  });
}

export const DEFAULT_FAKE_CALL: FakeCallConfig = {
  callerName: 'Mom',
  callerSubtitle: 'Mobile · Family',
  phase: FakeCallPhase.IDLE,
  triggerAt: null,
  delaySeconds: 15,
};

export function saveFakeCallSchedule(config: FakeCallConfig | null): boolean {
  if (!config || config.phase !== FakeCallPhase.SCHEDULED || config.triggerAt === null) {
    return safeRemoveKey(STORAGE_KEYS.FAKE_CALL_SCHEDULE);
  }
  const sanitized: FakeCallConfig = {
    ...config,
    callerName: sanitizeTextInput(config.callerName, 40) || 'Mom',
    callerSubtitle: sanitizeTextInput(config.callerSubtitle, 50) || 'Mobile · India',
  };
  return safeWriteJson(STORAGE_KEYS.FAKE_CALL_SCHEDULE, sanitized);
}

export function loadFakeCallSchedule(): FakeCallConfig {
  const stored = safeReadJson<unknown>(STORAGE_KEYS.FAKE_CALL_SCHEDULE, null);
  if (
    !isPlainObject(stored) ||
    stored.phase !== FakeCallPhase.SCHEDULED ||
    typeof stored.triggerAt !== 'number' ||
    !Number.isFinite(stored.triggerAt) ||
    stored.triggerAt <= Date.now() ||
    typeof stored.callerName !== 'string' ||
    typeof stored.callerSubtitle !== 'string' ||
    typeof stored.delaySeconds !== 'number' ||
    !Number.isFinite(stored.delaySeconds) ||
    stored.delaySeconds < 0 ||
    stored.delaySeconds > 3600
  ) {
    if (stored !== null) {
      safeRemoveKey(STORAGE_KEYS.FAKE_CALL_SCHEDULE);
    }
    return DEFAULT_FAKE_CALL;
  }
  return {
    callerName: sanitizeTextInput(stored.callerName, 40) || 'Mom',
    callerSubtitle: sanitizeTextInput(stored.callerSubtitle, 50) || 'Mobile · India',
    phase: FakeCallPhase.SCHEDULED,
    triggerAt: stored.triggerAt,
    delaySeconds: stored.delaySeconds,
  };
}

export function normalizeIndianPhone(input: string): string {
  const trimmed = input.trim();
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) {
    return `+91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith('91') && /^[6-9]\d{9}$/.test(digits.slice(2))) {
    return `+${digits}`;
  }
  if (digits.length === 11 && digits.startsWith('0') && /^[6-9]\d{9}$/.test(digits.slice(1))) {
    return `+91${digits.slice(1)}`;
  }
  return trimmed;
}

export function validateIndianPhone(input: string): { valid: boolean; normalized: string; error?: string } {
  const digits = input.replace(/\D/g, '');
  if (!digits) {
    return { valid: false, normalized: '', error: 'Please enter a mobile number.' };
  }
  if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) {
    return { valid: true, normalized: `+91${digits}` };
  }
  if (digits.length === 12 && digits.startsWith('91') && /^[6-9]\d{9}$/.test(digits.slice(2))) {
    return { valid: true, normalized: `+${digits}` };
  }
  if (digits.length === 11 && digits.startsWith('0') && /^[6-9]\d{9}$/.test(digits.slice(1))) {
    return { valid: true, normalized: `+91${digits.slice(1)}` };
  }
  return {
    valid: false,
    normalized: input.trim(),
    error: 'Enter a valid 10-digit Indian mobile number (e.g. 9876543210 or +91 9876543210).',
  };
}

export function formatPhoneDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    const local = digits.slice(2);
    return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
  }
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return phone;
}

function formatDialablePhone(phone: string): string {
  const trimmed = phone.trim();
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return '';
  return trimmed.startsWith('+') ? `+${digits}` : digits;
}

export function buildTelUri(phone: string): string {
  const cleanPhone = formatDialablePhone(phone);
  return cleanPhone ? `tel:${cleanPhone}` : '';
}

export function buildGoogleMapsCoordinateUrl(lat: number, lng: number): string {
  if (!isValidCoordinatePair(lat, lng)) {
    return 'https://www.google.com/maps';
  }
  return `https://maps.google.com/?q=${lat.toFixed(6)},${lng.toFixed(6)}`;
}

export function buildGoogleMapsSearchUrl(query: string, lat?: number, lng?: number): string {
  const safeQuery = sanitizeTextInput(query, 160);
  if (!safeQuery) {
    return 'https://www.google.com/maps';
  }
  if (typeof lat === 'number' && typeof lng === 'number' && isValidCoordinatePair(lat, lng)) {
    const fullQuery = `${safeQuery} near ${lat.toFixed(5)},${lng.toFixed(5)}`;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullQuery)}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(safeQuery)}`;
}

export function buildSmsUri(phone: string, body: string): string {
  const cleanPhone = formatDialablePhone(phone);
  if (!cleanPhone) return '';
  return `sms:${cleanPhone}?body=${encodeURIComponent(body.slice(0, 1000))}`;
}

export function buildWhatsAppUri(phone: string, body: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  return `https://wa.me/${digits}?text=${encodeURIComponent(body.slice(0, 1000))}`;
}

export function buildEmergencySosMessage(params: {
  coords: GeoCoordinates | null;
  manualLandmark?: string;
  includeTimestamp?: boolean;
  customPrefix?: string;
}): string {
  const lines: string[] = [];
  const safePrefix = params.customPrefix
    ? sanitizeTextInput(params.customPrefix, 240)
    : 'EMERGENCY SOS via SheSafe: I need immediate help. Please contact me right away.';
  lines.push(safePrefix);

  if (params.coords && isValidCoordinatePair(params.coords.latitude, params.coords.longitude)) {
    lines.push(
      `My live GPS location: ${buildGoogleMapsCoordinateUrl(params.coords.latitude, params.coords.longitude)}`
    );
    lines.push(
      `Coordinates: ${params.coords.latitude.toFixed(5)}, ${params.coords.longitude.toFixed(5)} (±${Math.max(0, Math.round(params.coords.accuracy))}m)`
    );
  } else {
    lines.push('GPS location could not be retrieved automatically.');
  }

  const safeLandmark = params.manualLandmark ? sanitizeTextInput(params.manualLandmark, 160) : '';
  if (safeLandmark) {
    lines.push(`Nearest landmark / area: ${safeLandmark}`);
  }

  if (params.includeTimestamp !== false) {
    const formattedTime = new Date().toLocaleString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      day: 'numeric',
      month: 'short',
    });
    lines.push(`Alert prepared at: ${formattedTime}`);
  }

  return lines.join('\n');
}
