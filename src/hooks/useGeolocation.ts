import { useCallback, useEffect, useRef, useState } from 'react';
import { GeoCoordinates, PermissionStateValue } from '../types/shesafe';
import {
  clearLastKnownCoords,
  loadLastKnownCoords,
  saveLastKnownCoords,
} from '../utils/storage';

export interface GeolocationResult {
  coords: GeoCoordinates | null;
  lastKnownCoords: GeoCoordinates | null;
  permission: PermissionStateValue;
  loading: boolean;
  error: string | null;
  requestLocation: (highAccuracy?: boolean) => Promise<GeoCoordinates | null>;
  refreshPermission: () => Promise<PermissionStateValue>;
  clearLocation: () => void;
}

export function useGeolocation(): GeolocationResult {
  const [coords, setCoords] = useState<GeoCoordinates | null>(null);
  const [lastKnownCoords, setLastKnownCoords] = useState<GeoCoordinates | null>(() => loadLastKnownCoords());
  const [permission, setPermission] = useState<PermissionStateValue>(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      return PermissionStateValue.UNSUPPORTED;
    }
    return PermissionStateValue.PROMPT;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const permissionStatusRef = useRef<PermissionStatus | null>(null);
  const mountedRef = useRef(true);

  const refreshPermission = useCallback(async (): Promise<PermissionStateValue> => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      if (mountedRef.current) setPermission(PermissionStateValue.UNSUPPORTED);
      return PermissionStateValue.UNSUPPORTED;
    }

    if ('permissions' in navigator && typeof navigator.permissions.query === 'function') {
      try {
        const status = await navigator.permissions.query({ name: 'geolocation' });
        if (!mountedRef.current) return PermissionStateValue.PROMPT;
        const mapState = (state: PermissionState): PermissionStateValue =>
          state === 'granted'
            ? PermissionStateValue.GRANTED
            : state === 'denied'
              ? PermissionStateValue.DENIED
              : PermissionStateValue.PROMPT;

        const mapped = mapState(status.state);
        setPermission(mapped);
        if (permissionStatusRef.current && permissionStatusRef.current !== status) {
          permissionStatusRef.current.onchange = null;
        }
        permissionStatusRef.current = status;
        status.onchange = () => {
          if (mountedRef.current) {
            setPermission(mapState(status.state));
          }
        };
        return mapped;
      } catch {
        return PermissionStateValue.PROMPT;
      }
    }
    return PermissionStateValue.PROMPT;
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    void refreshPermission();
    return () => {
      mountedRef.current = false;
      if (permissionStatusRef.current) {
        permissionStatusRef.current.onchange = null;
        permissionStatusRef.current = null;
      }
    };
  }, [refreshPermission]);

  const requestLocation = useCallback(
    (highAccuracy = true): Promise<GeoCoordinates | null> => {
      return new Promise((resolve) => {
        if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
          setPermission(PermissionStateValue.UNSUPPORTED);
          setError(
            'Location is not supported on this browser or device. Enter a landmark or area manually instead.'
          );
          resolve(null);
          return;
        }

        setLoading(true);
        setError(null);

        navigator.geolocation.getCurrentPosition(
          (position) => {
            const nextCoords: GeoCoordinates = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy,
              timestamp: position.timestamp || Date.now(),
            };
            setCoords(nextCoords);
            setLastKnownCoords(nextCoords);
            saveLastKnownCoords(nextCoords);
            setPermission(PermissionStateValue.GRANTED);
            setLoading(false);
            setError(null);
            resolve(nextCoords);
          },
          (geoErr) => {
            setLoading(false);
            if (geoErr.code === geoErr.PERMISSION_DENIED) {
              setPermission(PermissionStateValue.DENIED);
              setError(
                'Location-based features cannot work without permission. Allow Location in your browser settings and retry.'
              );
            } else if (geoErr.code === geoErr.POSITION_UNAVAILABLE) {
              setError(
                'GPS position is unavailable right now. Move near a window or outdoors and retry, or enter a landmark.'
              );
            } else if (geoErr.code === geoErr.TIMEOUT) {
              setError(
                'Location request timed out. Ensure device GPS is turned on and retry.'
              );
            } else {
              setError('Could not detect your location. Check device GPS settings and retry.');
            }
            resolve(null);
          },
          {
            enableHighAccuracy: highAccuracy,
            timeout: 10000,
            maximumAge: 30000,
          }
        );
      });
    },
    []
  );

  const clearLocation = useCallback(() => {
    setCoords(null);
    setLastKnownCoords(null);
    setError(null);
    clearLastKnownCoords();
  }, []);

  return {
    coords,
    lastKnownCoords,
    permission,
    loading,
    error,
    requestLocation,
    refreshPermission,
    clearLocation,
  };
}
