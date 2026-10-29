// components/checkout/CheckoutContactForm.jsx
import Link from 'next/link';
import { User, MapPin, Receipt } from 'lucide-react';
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
    <div className="space-y-8">
      {isGuest && (
        <div className="flex flex-wrap items-center justify-between gap-3 border border-[#272930]/20 bg-[#F5F5F5] px-4 py-3">
          <p className="text-[12px] text-black/70">
            Checking out as a guest — no account needed.
          </p>
          <Link
            href="/auth/login"
            className="text-[11px] font-bold uppercase tracking-[0.15em] text-black underline hover:text-[#B58900]"
          >
            Log in for faster checkout
          </Link>
        </div>
      )}

      <section>
        <div className="flex items-center gap-2.5 border-b border-[#272930]/20 pb-4">
          <User size={15} strokeWidth={1.75} className="text-black/60" />
          <h2 className="text-[11px] font-bold uppercase tracking-[0.25em] text-black">
            Contact Information
          </h2>
        </div>

        <div className="mt-6 space-y-5">
          <AuthInput
            label={<>Full Name <span className="text-[#B3261E]">*</span></>}
            placeholder="Enter your full name"
            value={form.fullName}
            onChange={(e) => onChange('fullName', e.target.value)}
            error={errors.fullName}
          />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <AuthInput
                label={<>Phone Number <span className="text-[#B3261E]">*</span></>}
                type="tel"
                placeholder="01XXXXXXXXX"
                value={form.phone}
                onChange={(e) => onChange('phone', e.target.value)}
                error={errors.phone}
              />
            </div>
            <div>
              <AuthInput
                label={<>WhatsApp Number <span className="text-black/40 normal-case">(optional)</span></>}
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
                    <span className="text-black/40 normal-case">(optional)</span>
                  ) : (
                    <span className="text-[#B3261E]">*</span>
                  )}
                </>
              }
              type="email"
              placeholder="your@email.com"
              value={form.email}
              onChange={(e) => onChange('email', e.target.value)}
              error={errors.email}
            />
          </div>
        </div>
      </section>

      <section>
        <div className="flex items-center gap-2.5 border-b border-[#272930]/20 pb-4">
          <MapPin size={15} strokeWidth={1.75} className="text-black/60" />
          <h2 className="text-[11px] font-bold uppercase tracking-[0.25em] text-black">
            Shipping Address
          </h2>
        </div>

        <div className="mt-6 space-y-5">
          <div>
            <AuthInput
              label={<>Detailed Address <span className="text-[#B3261E]">*</span></>}
              placeholder="House, Road, Area"
              value={form.address}
              onChange={(e) => onChange('address', e.target.value)}
              error={errors.address}
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <CheckoutSelect
                label={<>City / District <span className="text-[#B3261E]">*</span></>}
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
                placeholder={loadingCities ? 'Loading districts...' : 'Select City / District'}
                disabled={loadingCities || !!citiesError}
                error={errors.city || citiesError}
              />
              {citiesError ? (
                <p className="mt-1 text-[11px] text-[#B3261E]">
                  {citiesError}{' '}
                  <button type="button" onClick={onRetryCities} className="font-bold underline">
                    Retry
                  </button>
                </p>
              ) : (
                errors.city && <p className="mt-1 text-[11px] text-[#B3261E]">{errors.city}</p>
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
                label={<>Zone <span className="text-[#B3261E]">*</span></>}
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
                placeholder={loadingZones ? 'Loading zones...' : location.cityId ? 'Select Zone' : 'Select a district first'}
                disabled={!location.cityId || loadingZones}
                error={errors.zone}
              />
              {errors.zone && <p className="mt-1 text-[11px] text-[#B3261E]">{errors.zone}</p>}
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
                  placeholder={loadingAreas ? 'Loading unions...' : 'Select Union (Area)'}
                  disabled={loadingAreas}
                />
              </div>
            )}
          </div>

          <div>
            <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.2em] text-black/70">
              Note for Delivery
            </label>
            <textarea
              rows={3}
              placeholder="Special instructions (optional)"
              value={form.note}
              onChange={(e) => onChange('note', e.target.value)}
              className="w-full border border-[#272930]/30 focus:border-[#272930]/70 bg-transparent px-4 py-3 text-sm text-[#272930] placeholder:text-[#272930]/40 focus:outline-none resize-none transition-colors"
            />
          </div>
        </div>
      </section>

      <section>
        <div className="flex items-center gap-2.5 border-b border-[#272930]/20 pb-4">
          <Receipt size={15} strokeWidth={1.75} className="text-black/60" />
          <h2 className="text-[11px] font-bold uppercase tracking-[0.25em] text-black">
            Billing Address
          </h2>
        </div>

        <label className="mt-5 flex cursor-pointer items-center gap-3">
          <div className="relative flex-shrink-0">
            <input
              type="checkbox"
              checked={billingSameAsShipping}
              onChange={(e) => onBillingToggle(e.target.checked)}
              className="sr-only"
            />
            <div
              className={`flex h-4 w-4 items-center justify-center border transition ${
                billingSameAsShipping ? 'border-[#272930] bg-[#272930]' : 'border-[#272930]/40'
              }`}
            >
              {billingSameAsShipping && <div className="h-1.5 w-1.5 bg-[#FFD400]" />}
            </div>
          </div>
          <span className="text-sm text-black/80">Same as shipping address</span>
        </label>

        {!billingSameAsShipping && (
          <div className="mt-5 space-y-5">
            <AuthInput
              label={<>Full Name <span className="text-[#B3261E]">*</span></>}
              placeholder="Enter billing full name"
              value={billingForm.fullName}
              onChange={(e) => onBillingChange('fullName', e.target.value)}
              error={billingErrors.fullName}
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <AuthInput
                label={<>Phone Number <span className="text-[#B3261E]">*</span></>}
                type="tel"
                placeholder="01XXXXXXXXX"
                value={billingForm.phone}
                onChange={(e) => onBillingChange('phone', e.target.value)}
                error={billingErrors.phone}
              />
              <AuthInput
                label={<>City <span className="text-[#B3261E]">*</span></>}
                placeholder="e.g. Dhaka"
                value={billingForm.city}
                onChange={(e) => onBillingChange('city', e.target.value)}
                error={billingErrors.city}
              />
            </div>
            <AuthInput
              label={<>Billing Address <span className="text-[#B3261E]">*</span></>}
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