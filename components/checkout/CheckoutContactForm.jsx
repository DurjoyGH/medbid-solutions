// components/checkout/CheckoutContactForm.jsx
import Link from 'next/link';
import { UserRound } from 'lucide-react';
import AuthInput from '@/components/auth/AuthInput';
import CheckoutSelect from './CheckoutSelect';

export default function CheckoutContactForm({
  form, errors, onChange, isGuest,
  cities, loadingCities, citiesError, onRetryCities,
  zones, areas, location,
  onCityChange, onZoneChange, onAreaChange,
  loadingZones, loadingAreas,
  billingSameAsShipping, onBillingToggle,
  billingForm, billingErrors, onBillingChange,
}) {
  return (
    <div className="space-y-9">
      {isGuest && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-mist px-4 py-3.5">
          <p className="flex items-center gap-2 text-sm text-ink/75">
            <UserRound size={16} aria-hidden="true" /> Checking out as a guest — no account needed.
          </p>
          <Link
            href="/auth/login"
            className="text-sm font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4 hover:text-ochre"
          >
            Log in for faster checkout
          </Link>
        </div>
      )}

      <section>
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink font-display text-sm font-extrabold text-signal" aria-hidden="true">1</span>
          <h2 className="font-display text-lg font-extrabold tracking-tight text-ink">Contact Information</h2>
        </div>

        <div className="mt-5 space-y-5">
          <AuthInput
            label={<>Full Name <span className="text-danger" aria-hidden="true">*</span></>}
            placeholder="Enter your full name"
            autoComplete="name"
            value={form.fullName}
            onChange={(e) => onChange('fullName', e.target.value)}
            error={errors.fullName}
          />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <AuthInput
                label={<>Phone Number <span className="text-danger" aria-hidden="true">*</span></>}
                type="tel"
                placeholder="01XXXXXXXXX"
                autoComplete="tel"
                inputMode="tel"
                value={form.phone}
                onChange={(e) => onChange('phone', e.target.value)}
                error={errors.phone}
              />
            </div>
            <div>
              <AuthInput
                label={<>WhatsApp Number <span className="font-normal text-ink/45">(optional)</span></>}
                type="tel"
                placeholder="01XXXXXXXXX"
                value={form.whatsapp}
                onChange={(e) => onChange('whatsapp', e.target.value)}
              />
            </div>
          </div>

          <div>
            <AuthInput
              label={
                <>
                  Email{' '}
                  {isGuest ? (
                    <span className="font-normal text-ink/45">(optional)</span>
                  ) : (
                    <span className="text-danger" aria-hidden="true">*</span>
                  )}
                </>
              }
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={form.email}
              onChange={(e) => onChange('email', e.target.value)}
              error={errors.email}
            />
          </div>
        </div>
      </section>

      <section>
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink font-display text-sm font-extrabold text-signal" aria-hidden="true">2</span>
          <h2 className="font-display text-lg font-extrabold tracking-tight text-ink">Shipping Address</h2>
        </div>

        <div className="mt-5 space-y-5">
          <div>
            <AuthInput
              label={<>Detailed Address <span className="text-danger" aria-hidden="true">*</span></>}
              placeholder="House, Road, Area"
              autoComplete="street-address"
              value={form.address}
              onChange={(e) => onChange('address', e.target.value)}
              error={errors.address}
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <CheckoutSelect
                label={<>City / District <span className="text-danger" aria-hidden="true">*</span></>}
                value={location.cityId || ''}
                onChange={onCityChange}
                options={
                  Array.isArray(cities)
                    ? cities.map((c) => ({
                        value: c.id ?? c.city_id,
                        label: c.bn_name ? `${c.name || c.city_name} (${c.bn_name})` : (c.name || c.city_name),
                      }))
                    : []
                }
                placeholder={loadingCities ? 'Loading districts…' : 'Select City / District'}
                disabled={loadingCities || !!citiesError}
                error={errors.city || citiesError}
              />
              {citiesError ? (
                <p className="field-error" role="alert">
                  {citiesError}{' '}
                  <button type="button" onClick={onRetryCities} className="font-bold underline">
                    Retry
                  </button>
                </p>
              ) : (
                errors.city && <p className="field-error" role="alert">{errors.city}</p>
              )}
            </div>
            <div>
              <AuthInput
                label="Alt. Phone"
                type="tel"
                placeholder="01XXXXXXXXX (optional)"
                value={form.altPhone}
                onChange={(e) => onChange('altPhone', e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <CheckoutSelect
                label={<>Zone <span className="text-danger" aria-hidden="true">*</span></>}
                value={location.zoneId || ''}
                onChange={onZoneChange}
                options={
                  Array.isArray(zones)
                    ? zones.map((z) => ({
                        value: z.id ?? z.zone_id,
                        label: z.bn_name ? `${z.name || z.zone_name} (${z.bn_name})` : (z.name || z.zone_name),
                      }))
                    : []
                }
                placeholder={loadingZones ? 'Loading zones…' : location.cityId ? 'Select Zone' : 'Select a district first'}
                disabled={!location.cityId || loadingZones}
                error={errors.zone}
              />
              {errors.zone && <p className="field-error" role="alert">{errors.zone}</p>}
            </div>

            {(loadingAreas || areas.length > 0) && (
              <div>
                <CheckoutSelect
                  label="Unions (Area)"
                  value={location.areaId || ''}
                  onChange={onAreaChange}
                  options={
                    Array.isArray(areas)
                      ? areas.map((a) => ({
                          value: a.id ?? a.area_id,
                          label: a.bn_name ? `${a.name || a.area_name} (${a.bn_name})` : (a.name || a.area_name),
                        }))
                      : []
                  }
                  placeholder={loadingAreas ? 'Loading unions…' : 'Select Union (Area)'}
                  disabled={loadingAreas}
                />
              </div>
            )}
          </div>

          <div>
            <label htmlFor="checkout-note" className="field-label">
              Note for Delivery <span className="font-normal text-ink/45">(optional)</span>
            </label>
            <textarea
              id="checkout-note"
              rows={3}
              placeholder="Special instructions (optional)"
              value={form.note}
              onChange={(e) => onChange('note', e.target.value)}
              className="field"
            />
          </div>
        </div>
      </section>

      <section>
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink font-display text-sm font-extrabold text-signal" aria-hidden="true">3</span>
          <h2 className="font-display text-lg font-extrabold tracking-tight text-ink">Billing Address</h2>
        </div>

        <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-ink/15 px-4 hover:border-ink/40">
          <input type="checkbox" checked={billingSameAsShipping} onChange={(e) => onBillingToggle(e.target.checked)} className="h-4 w-4 shrink-0" />
          <span className="text-sm text-ink/85">Same as shipping address</span>
        </label>

        {!billingSameAsShipping && (
          <div className="mt-5 space-y-5">
            <AuthInput
              label={<>Full Name <span className="text-danger" aria-hidden="true">*</span></>}
              placeholder="Enter billing full name"
              value={billingForm.fullName}
              onChange={(e) => onBillingChange('fullName', e.target.value)}
              error={billingErrors.fullName}
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <AuthInput
                label={<>Phone Number <span className="text-danger" aria-hidden="true">*</span></>}
                type="tel"
                placeholder="01XXXXXXXXX"
                value={billingForm.phone}
                onChange={(e) => onBillingChange('phone', e.target.value)}
                error={billingErrors.phone}
              />
              <AuthInput
                label={<>City <span className="text-danger" aria-hidden="true">*</span></>}
                placeholder="e.g. Dhaka"
                value={billingForm.city}
                onChange={(e) => onBillingChange('city', e.target.value)}
                error={billingErrors.city}
              />
            </div>
            <AuthInput
              label={<>Billing Address <span className="text-danger" aria-hidden="true">*</span></>}
              placeholder="House, Road, Area"
              value={billingForm.address}
              onChange={(e) => onBillingChange('address', e.target.value)}
              error={billingErrors.address}
            />
          </div>
        )}
      </section>
    </div>
  );
}