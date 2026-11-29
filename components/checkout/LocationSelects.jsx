// components/checkout/LocationSelects.jsx — District, Zone and Area, used for
// shipping, billing and saved addresses so that all three work the same way.
import CheckoutSelect from './CheckoutSelect';
import { toGeoOptions } from '@/hooks/useBdLocation';

const required = <span className="text-danger" aria-hidden="true">*</span>;

/**
 * @param geo      what useBdLocation() returns
 * @param errors   { city, zone } messages
 * @param beside   optional field shown next to the district
 */
export default function LocationSelects({ geo, onCityChange = geo.selectCity, onZoneChange = geo.selectZone, errors = {}, beside = null }) {
  const { location, cities, loadingCities, citiesError, reloadCities, zones, loadingZones, areas, loadingAreas, selectArea } = geo;

  return (
    <>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <CheckoutSelect
            label={<>City / District {required}</>}
            value={location.cityId || ''}
            onChange={onCityChange}
            options={toGeoOptions(cities)}
            placeholder={loadingCities ? 'Loading districts…' : 'Select City / District'}
            disabled={loadingCities || !!citiesError}
            error={errors.city || citiesError}
          />
          {citiesError ? (
            <p className="field-error" role="alert">
              {citiesError}{' '}
              <button type="button" onClick={reloadCities} className="font-bold underline">Retry</button>
            </p>
          ) : (
            errors.city && <p className="field-error" role="alert">{errors.city}</p>
          )}
        </div>
        {beside}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <CheckoutSelect
            label={<>Zone (Thana / Upazila) {required}</>}
            value={location.zoneId || ''}
            onChange={onZoneChange}
            options={toGeoOptions(zones)}
            placeholder={loadingZones ? 'Loading zones…' : location.cityId ? 'Select Zone' : 'Select a district first'}
            disabled={!location.cityId || loadingZones}
            error={errors.zone}
          />
          {errors.zone && <p className="field-error" role="alert">{errors.zone}</p>}
        </div>

        {/* City thanas have no unions, so there is nothing to choose there. */}
        {(loadingAreas || areas.length > 0) && (
          <div>
            <CheckoutSelect
              label="Union (Area)"
              value={location.areaId || ''}
              onChange={selectArea}
              options={toGeoOptions(areas)}
              placeholder={loadingAreas ? 'Loading unions…' : 'Select Union (Area)'}
              disabled={loadingAreas}
            />
          </div>
        )}
      </div>
    </>
  );
}
