import React, { useEffect, useRef, useState } from 'react';
import {
  Building2,
  ExternalLink,
  HeartHandshake,
  Landmark,
  Loader2,
  MapPin,
  RefreshCw,
  Shield,
  ShoppingBag,
  Train,
} from 'lucide-react';
import { SAFE_PLACE_CATEGORIES } from '../../data/emergencyData';
import { GeoCoordinates, PermissionStateValue, SafePlaceCategory } from '../../types/shesafe';
import { buildGoogleMapsCoordinateUrl, buildGoogleMapsSearchUrl } from '../../utils/storage';
import { NoticeBanner } from '../NoticeBanner';

interface NearbySafePlacesViewProps {
  coords: GeoCoordinates | null;
  lastKnownCoords: GeoCoordinates | null;
  geoLoading: boolean;
  geoError: string | null;
  geoPermission: PermissionStateValue;
  onRequestLocation: () => Promise<GeoCoordinates | null>;
}

const CATEGORY_ICONS: Record<SafePlaceCategory['iconName'], React.FC<{ className?: string }>> = {
  shield: Shield,
  hospital: Building2,
  'heart-handshake': HeartHandshake,
  train: Train,
  landmark: Landmark,
  'shopping-bag': ShoppingBag,
};

export const NearbySafePlacesView: React.FC<NearbySafePlacesViewProps> = ({
  coords,
  lastKnownCoords,
  geoLoading,
  geoError,
  geoPermission,
  onRequestLocation,
}) => {
  const [manualArea, setManualArea] = useState('');
  const hasAutoRequestedRef = useRef(false);

  useEffect(() => {
    if (hasAutoRequestedRef.current) return;
    if (!coords && geoPermission === PermissionStateValue.GRANTED) {
      hasAutoRequestedRef.current = true;
      void onRequestLocation();
    }
  }, [coords, geoPermission, onRequestLocation]);

  const activeCoords = coords || lastKnownCoords;

  const getCategoryUrl = (category: SafePlaceCategory): string => {
    if (activeCoords && !manualArea.trim()) {
      return buildGoogleMapsSearchUrl(category.mapsQuery, activeCoords.latitude, activeCoords.longitude);
    }
    if (manualArea.trim()) {
      return buildGoogleMapsSearchUrl(`${category.mapsQuery} near ${manualArea.trim()}`);
    }
    return buildGoogleMapsSearchUrl(`${category.mapsQuery} near me`);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
          Nearby Safe Places
        </h1>
        <p className="text-sm text-slate-300 max-w-2xl">
          Uses your current GPS coordinates anywhere across India to open dynamic Google Maps searches for nearby assistance and public hubs.
        </p>
      </div>

      {/* Dynamic Location Status Bar */}
      <section className="bg-[#0F1C36]/80 backdrop-blur-md rounded-3xl border border-slate-400/15 shadow-[0_18px_40px_-18px_rgba(2,8,23,0.7)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-400/15 border border-teal-400/25 text-teal-300 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-0.5">
              <h2 className="font-display text-base font-bold text-white">
                {coords
                  ? 'Live GPS Coordinates Ready'
                  : lastKnownCoords
                    ? 'Using Last Detected Coordinates'
                    : geoLoading
                      ? 'Detecting Your Current Location…'
                      : geoPermission === PermissionStateValue.DENIED
                        ? 'Location Access Blocked'
                        : geoPermission === PermissionStateValue.UNSUPPORTED
                          ? 'Location Services Unavailable'
                          : 'Location Permission Required'}
              </h2>
              {activeCoords ? (
                <p className="font-mono tabular-nums text-xs text-teal-200">
                  {activeCoords.latitude.toFixed(5)}, {activeCoords.longitude.toFixed(5)} · Accuracy ±
                  {Math.round(activeCoords.accuracy)}m
                </p>
              ) : (
                <p className="text-xs text-slate-300">
                  {geoPermission === PermissionStateValue.DENIED
                    ? 'Enable Location in your browser settings or enter a neighbourhood/PIN code below.'
                    : geoPermission === PermissionStateValue.UNSUPPORTED
                      ? 'This browser does not support GPS geolocation. Enter your neighbourhood or PIN code below.'
                      : 'Allow location access so Google Maps searches center dynamically on where you are right now.'}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => void onRequestLocation()}
              disabled={geoLoading || geoPermission === PermissionStateValue.UNSUPPORTED}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 active:scale-[0.98] text-white text-xs sm:text-sm font-semibold flex items-center gap-2 cursor-pointer transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed shadow-md shadow-teal-950/50"
            >
              {geoLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
              )}
              <span>
                {geoPermission === PermissionStateValue.UNSUPPORTED
                  ? 'Location Unsupported'
                  : geoLoading
                    ? 'Updating GPS…'
                    : 'Detect My Location'}
              </span>
            </button>

            {activeCoords && (
              <a
                href={buildGoogleMapsCoordinateUrl(activeCoords.latitude, activeCoords.longitude)}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-400/20 bg-[#0A1429] hover:bg-[#132240] text-xs sm:text-sm font-semibold text-teal-300 flex items-center gap-1.5 transition-colors"
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        {geoLoading && (
          <div className="rounded-xl bg-[#0A1730] border border-teal-400/20 p-3 loading-shimmer">
            <p className="text-xs text-slate-300">Acquiring high-accuracy GPS position…</p>
          </div>
        )}

        {(geoError ||
          geoPermission === PermissionStateValue.DENIED ||
          geoPermission === PermissionStateValue.UNSUPPORTED) &&
          !geoLoading && (
            <NoticeBanner
              variant="warning"
              message={
                geoPermission === PermissionStateValue.UNSUPPORTED
                  ? 'Location is not supported on this browser or device. Type your neighbourhood or PIN code below to search nearby safe places on Google Maps.'
                  : `${geoError || 'Location-based search cannot center on your position without permission.'} Retry or enter your area / PIN code below.`
              }
              actionLabel={
                geoPermission !== PermissionStateValue.UNSUPPORTED
                  ? geoLoading
                    ? 'Retrying…'
                    : 'Retry Location'
                  : undefined
              }
              onAction={
                geoPermission !== PermissionStateValue.UNSUPPORTED
                  ? () => void onRequestLocation()
                  : undefined
              }
              actionDisabled={geoLoading}
            />
          )}

        <div className="pt-1">
          <label htmlFor="manual-area-override" className="block text-xs font-medium text-slate-300 mb-1.5">
            Optional area / PIN code fallback (leave empty to use live GPS coordinates)
          </label>
          <input
            id="manual-area-override"
            type="text"
            maxLength={120}
            value={manualArea}
            onChange={(e) => setManualArea(e.target.value)}
            placeholder="e.g., Indiranagar Bengaluru or 400001"
            className="w-full sm:max-w-md min-h-[42px] px-3.5 py-2 rounded-xl bg-[#091224] border border-slate-400/20 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
          />
        </div>
      </section>

      {/* 6 Required Categories */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {SAFE_PLACE_CATEGORIES.map((category, idx) => {
          const IconComponent = CATEGORY_ICONS[category.iconName];
          const mapsUrl = getCategoryUrl(category);
          const isEven = idx % 2 === 0;
          return (
            <div
              key={category.id}
              className="group bg-[#0F1C36]/75 hover:bg-[#132342]/90 backdrop-blur-md rounded-2xl border border-slate-400/15 hover:border-teal-400/35 shadow-[0_12px_30px_-15px_rgba(2,8,23,0.65)] p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5"
            >
              <div className="space-y-3">
                <div
                  className={`w-11 h-11 rounded-xl border flex items-center justify-center ${
                    isEven
                      ? 'bg-teal-400/15 border-teal-400/25 text-teal-300'
                      : 'bg-violet-400/15 border-violet-300/25 text-violet-200'
                  }`}
                >
                  <IconComponent className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-display text-base font-bold text-white">
                    {category.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {category.subtitle}
                  </p>
                </div>
              </div>

              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] w-full px-4 py-2.5 rounded-xl bg-[#0A1429] hover:bg-teal-500/15 border border-teal-400/25 text-teal-200 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          );
        })}
      </section>

      {/* Honest Disclaimer */}
      <section className="rounded-2xl bg-[#0A1328]/80 border border-slate-400/15 p-4 text-xs text-slate-400 leading-relaxed">
        Search results are opened directly in Google Maps around your dynamic GPS position (or manual area entry). SheSafe does not fabricate nearby business listings, opening hours, or claim that any specific location is officially verified as safe.
      </section>
    </div>
  );
};
