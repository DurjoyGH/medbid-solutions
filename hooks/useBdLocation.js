// hooks/useBdLocation.js — District -> Zone (upazila) -> Area (union) pickers,
// shared by checkout and Manage Addresses so both save the same shape.
// A zone is an upazila or a city thana. Data: data/locations (see its README).
import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';

// Spellings that older saved addresses may carry.
const RENAMED = { comilla: 'cumilla', barisal: 'barishal', chittagong: 'chattogram', jessore: 'jashore', bogra: 'bogura' };
const sameName = (name) => RENAMED[name.toLowerCase()] || name.toLowerCase();

export const EMPTY_LOCATION = { cityId: null, cityName: '', zoneId: null, zoneName: '', areaId: null, areaName: '' };

function useGeoList(path) {
  const [state, setState] = useState({ path: null, list: [], loading: false, error: false });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!path) return undefined;
    let cancelled = false;
    setState({ path, list: [], loading: true, error: false });
    axios
      .get(path)
      .then((res) => {
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        if (!cancelled) setState({ path, list, loading: false, error: false });
      })
      .catch((err) => {
        console.error(`Failed to load ${path}:`, err);
        if (!cancelled) setState({ path, list: [], loading: false, error: true });
      });
    return () => {
      cancelled = true;
    };
  }, [path, attempt]);

  const current = state.path === path ? state : null;
  return {
    list: current?.list ?? [],
    loading: Boolean(path) && (current?.loading ?? true),
    error: current?.error ?? false,
    reload: useCallback(() => setAttempt((n) => n + 1), []),
  };
}

const findById = (list, id) => list.find((x) => String(x.id) === String(id));

export default function useBdLocation() {
  const [location, setLocation] = useState(EMPTY_LOCATION);
  const districts = useGeoList('/api/locations');
  const zones = useGeoList(location.cityId ? `/api/locations?district=${location.cityId}` : null);
  const areas = useGeoList(location.zoneId ? `/api/locations?zone=${location.zoneId}` : null);

  useEffect(() => {
    if (zones.error) toast.error('Could not load zones / upazilas. Please select the district again.');
  }, [zones.error]);

  // Addresses saved before the district id was stored only have its name.
  useEffect(() => {
    if (location.cityId || !location.cityName) return;
    const match = districts.list.find((d) => sameName(d.name) === sameName(location.cityName));
    if (match) setLocation((prev) => ({ ...prev, cityId: match.id, cityName: match.name }));
  }, [location.cityId, location.cityName, districts.list]);

  const selectCity = (cityId) => {
    if (zones.error) zones.reload();
    setLocation({ ...EMPTY_LOCATION, cityId, cityName: findById(districts.list, cityId)?.name || '' });
  };
  const selectZone = (zoneId) =>
    setLocation((prev) => ({ ...prev, zoneId, zoneName: findById(zones.list, zoneId)?.name || '', areaId: null, areaName: '' }));
  const selectArea = (areaId) => setLocation((prev) => ({ ...prev, areaId, areaName: findById(areas.list, areaId)?.name || '' }));

  /** Restores the pickers from a saved address. */
  const restore = useCallback((address) => {
    setLocation({
      cityId: address?.cityId || null,
      cityName: address?.city || '',
      zoneId: address?.zoneId || null,
      zoneName: address?.zone || '',
      areaId: address?.areaId || null,
      areaName: address?.area || '',
    });
  }, []);

  return {
    location,
    cities: districts.list,
    loadingCities: districts.loading,
    citiesError: districts.error ? 'Could not load districts. Please try again.' : '',
    reloadCities: districts.reload,
    zones: zones.list,
    loadingZones: zones.loading,
    areas: areas.list,
    loadingAreas: areas.loading,
    selectCity,
    selectZone,
    selectArea,
    restore,
  };
}

export const toGeoOptions = (list) => list.map((x) => ({ value: x.id, label: x.bn_name ? `${x.name} (${x.bn_name})` : x.name }));
