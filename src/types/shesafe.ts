export enum AppRoute {
  HOME = 'home',
  SAFETY_CIRCLE = 'safety-circle',
  SAFE_JOURNEY = 'safe-journey',
  NEARBY_PLACES = 'nearby-places',
  FAKE_CALL = 'fake-call',
  EMERGENCY_NUMBERS = 'emergency-numbers',
  SAFETY_TIPS = 'safety-tips',
  SETTINGS = 'settings',
}

export enum PermissionStateValue {
  GRANTED = 'granted',
  PROMPT = 'prompt',
  DENIED = 'denied',
  UNSUPPORTED = 'unsupported',
}

export enum JourneyStatus {
  ACTIVE = 'active',
  OVERDUE = 'overdue',
  COMPLETED = 'completed',
}

export enum FakeCallPhase {
  IDLE = 'idle',
  SCHEDULED = 'scheduled',
  RINGING = 'ringing',
  CONNECTED = 'connected',
}

export enum SafetyTipCategory {
  ALL = 'All',
  PERSONAL = 'Personal Safety',
  TRAVEL = 'Travel Safety',
  ONLINE = 'Online Safety',
  PUBLIC_TRANSPORT = 'Public Transport Safety',
  PREPAREDNESS = 'Emergency Preparedness',
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  updatedAt: number;
}

export interface GeoCoordinates {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
}

export interface SafeJourney {
  id: string;
  startLocation: string;
  destination: string;
  startedAt: number;
  expectedArrivalAt: number;
  status: JourneyStatus;
  startCoords?: GeoCoordinates;
  completedAt?: number;
  overdueNotified?: boolean;
}

export interface AppSettings {
  userName: string;
  journeyNotificationsEnabled: boolean;
  fakeCallSoundEnabled: boolean;
  vibrationEnabled: boolean;
  includeTimestampInSos: boolean;
}

export interface FakeCallConfig {
  callerName: string;
  callerSubtitle: string;
  phase: FakeCallPhase;
  triggerAt: number | null;
  delaySeconds: number;
}

export interface EmergencyHelpline {
  number: string;
  title: string;
  subtitle: string;
  description: string;
  availabilityNote: string;
  category: string;
}

export interface SafePlaceCategory {
  id: string;
  title: string;
  subtitle: string;
  mapsQuery: string;
  iconName: 'shield' | 'hospital' | 'heart-handshake' | 'train' | 'landmark' | 'shopping-bag';
}

export interface SafetyTip {
  id: string;
  category: Exclude<SafetyTipCategory, SafetyTipCategory.ALL>;
  title: string;
  summary: string;
  actionStep: string;
}
