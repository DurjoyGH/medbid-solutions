// pages/checkout/index.js

import Head from 'next/head';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { Check, Lock } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import PageHeader from '@/components/ui/PageHeader';
import { FormSkeleton, Skeleton, SkeletonRegion } from '@/components/ui/Skeleton';
import CheckoutContactForm from '@/components/checkout/CheckoutContactForm';
import CheckoutOrderSummary from '@/components/checkout/CheckoutOrderSummary';
import useCart from '@/hooks/useCart';

const breadcrumbItems = [
  { label: 'Home', href: '/' },
  { label: 'My Bag', href: '/bag' },
  { label: 'Checkout' },
];

const INITIAL_FORM = {
  fullName: '',
  email: '',
  phone: '',
  whatsapp: '',
  address: '',
  altPhone: '',
  note: '',
};

const INITIAL_ERRORS = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  zone: '',
};

const INITIAL_BILLING_FORM = { fullName: '', phone: '', address: '', city: '' };
const INITIAL_BILLING_ERRORS = { fullName: '', phone: '', address: '', city: '' };

// NOTE (FR-008/FR-009): Guest checkout is now fully supported at the
// frontend layer. Registered-customer orders still POST to the real
// /api/orders -> MongoDB Order model. Guest orders are simulated locally
// (order number generated client-side, guest cart cleared) because
// models/Order.js currently requires `user: ObjectId` — real guest orders
// need the exact fix the DB Design doc already specifies for order-service:
// guest_name/guest_phone/guest_whatsapp/guest_email columns with `user`
// made optional. That's Step 2 (Database) + Step 3 (Backend) work.
export default function CheckoutPage() {
  const { data: session, status } = useSession();
  const isGuest = status !== 'loading' && !session;

  const { items, isLoading: cartLoading } = useCart();

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState(INITIAL_ERRORS);
  const [billingSameAsShipping, setBillingSameAsShipping] = useState(true);
  const [billingForm, setBillingForm] = useState(INITIAL_BILLING_FORM);
  const [billingErrors, setBillingErrors] = useState(INITIAL_BILLING_ERRORS);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [shippingMethod, setShippingMethod] = useState('pathao');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [orderSummary, setOrderSummary] = useState({
    subtotal: 0, discountAmount: 0, couponCode: '', shippingFee: 0, total: 0
  });
  const [cities, setCities] = useState([]);
  const [loadingCities, setLoadingCities] = useState(true);
  const [citiesError, setCitiesError] = useState('');
  const [zones, setZones] = useState([]);
  const [areas, setAreas] = useState([]);
  const [loadingZones, setLoadingZones] = useState(false);
  const [loadingAreas, setLoadingAreas] = useState(false);
  const [loadingFee, setLoadingFee] = useState(false);
  const [shippingFee, setShippingFee] = useState(null);
  const [location, setLocation] = useState({
    cityId: null, cityName: '',
    zoneId: null, zoneName: '',
    areaId: null, areaName: '',
  });

  /*
  // =========================================================================
  // PATHAO COURIER CODE (Commented out - API timeout issues)
  // Kept for future use when Pathao integration is re-enabled.
  // =========================================================================
  const loadCities = useCallback(() => {
    setLoadingCities(true);
    setCitiesError('');
    axios.get('/api/delivery/cities')
      .then((res) => setCities(Array.isArray(res.data) ? res.data : []))
      .catch((err) => {
        setCities([]);
        setCitiesError(err.response?.data?.error || 'Could not load cities.');
      })
      .finally(() => setLoadingCities(false));
  }, []);

  useEffect(() => { loadCities(); }, [loadCities]);

  const handleCityChange = (cityId) => {
    const city = cities.find((c) => String(c.city_id) === String(cityId));
    setLocation({ cityId, cityName: city?.city_name || '', zoneId: null, zoneName: '', areaId: null, areaName: '' });
    setZones([]);
    setAreas([]);
    setShippingFee(null);
    if (errors.city) setErrors((prev) => ({ ...prev, city: '' }));

    setLoadingZones(true);
    axios.get(`/api/delivery/zones?city_id=${cityId}`)
      .then((res) => setZones(Array.isArray(res.data) ? res.data : []))
      .catch((err) => {
        toast.error(err.response?.data?.error || 'Could not load zones. Please try again.');
        setZones([]);
      })
      .finally(() => setLoadingZones(false));
  };

  const handleZoneChange = (zoneId) => {
    const zone = zones.find((z) => String(z.zone_id) === String(zoneId));
    setLocation((prev) => ({ ...prev, zoneId, zoneName: zone?.zone_name || '', areaId: null, areaName: '' }));
    setAreas([]);
    if (errors.zone) setErrors((prev) => ({ ...prev, zone: '' }));

    setLoadingAreas(true);
    axios.get(`/api/delivery/areas?zone_id=${zoneId}`)
      .then((res) => setAreas(Array.isArray(res.data) ? res.data : []))
      .catch((err) => {
        toast.error(err.response?.data?.error || 'Could not load areas. Please try again.');
        setAreas([]);
      })
      .finally(() => setLoadingAreas(false));
  };

  const handleAreaChange = (areaId) => {
    const area = areas.find((a) => String(a.area_id) === String(areaId));
    setLocation((prev) => ({ ...prev, areaId, areaName: area?.area_name || '' }));
  };

  useEffect(() => {
    if (!location.cityId || !location.zoneId || shippingMethod !== 'pathao') return;
    setLoadingFee(true);
    axios.post('/api/delivery/price', {
      recipient_city: location.cityId,
      recipient_zone: location.zoneId,
    })
      .then((res) => setShippingFee(res.data.price))
      .catch(() => setShippingFee(null))
      .finally(() => setLoadingFee(false));
  }, [location.cityId, location.zoneId, shippingMethod]);
  // =========================================================================
  */

  // =========================================================================
  // BDAPIS GEO LOCATION CODE (https://bdapis.pro.bd/)
  // Districts (City / District) -> Upazilas (Zone) -> Unions (Area)
  // =========================================================================
  const loadDistricts = useCallback(() => {
    setLoadingCities(true);
    setCitiesError('');
    axios.get('https://bdapis.pro.bd/geo/v2.0/districts')
      .then((res) => {
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        setCities(list);
      })
      .catch((err) => {
        console.error('Failed to load districts from bdapis:', err);
        setCities([]);
        setCitiesError('Could not load districts. Please try again.');
      })
      .finally(() => setLoadingCities(false));
  }, []);

  useEffect(() => {
    loadDistricts();
  }, [loadDistricts]);

  // Keep loadCities pointing to loadDistricts for retry compatibility
  const loadCities = loadDistricts;

  // Prefill from the customer's saved profile — registered customers only
  // (FR-009). Guests simply fill the form themselves (FR-008).
  useEffect(() => {
    if (status === 'authenticated' && session) {
      setIsProfileLoading(true);
      axios.get('/api/users/profile').then((profRes) => {
        const profile = profRes.data;
        if (profile?.addresses?.length > 0) {
          const defaultAddr = profile.addresses.find(a => a.isDefault) || profile.addresses[0];
          setForm(prev => ({
            ...prev,
            fullName: defaultAddr.fullName || profile.name || '',
            phone: defaultAddr.phone || profile.phone || '',
            email: profile.email || '',
            address: defaultAddr.address || '',
          }));
        } else {
          setForm(prev => ({ ...prev, fullName: profile.name || '', email: profile.email || '', phone: profile.phone || '' }));
        }
      }).catch(() => {
        toast.error('Failed to load your profile. Please refresh the page.');
      }).finally(() => {
        setIsProfileLoading(false);
      });
    }
  }, [session, status]);

  const handleCityChange = (cityId) => {
    const city = cities.find((c) => String(c.id ?? c.city_id) === String(cityId));
    const cityName = city?.name || city?.city_name || '';
    setLocation({ cityId, cityName, zoneId: null, zoneName: '', areaId: null, areaName: '' });
    setZones([]);
    setAreas([]);
    if (errors.city) setErrors((prev) => ({ ...prev, city: '' }));

    // Standard courier rate: ৳60 inside Dhaka, ৳120 outside Dhaka
    const isDhaka = cityName.toLowerCase().includes('dhaka');
    setShippingFee(isDhaka ? 60 : 120);

    setLoadingZones(true);
    axios.get(`https://bdapis.pro.bd/geo/v2.0/upazilas/${cityId}`)
      .then((res) => {
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        setZones(list);
      })
      .catch((err) => {
        console.error('Failed to load upazilas from bdapis:', err);
        toast.error('Could not load zones / upazilas. Please try again.');
        setZones([]);
      })
      .finally(() => setLoadingZones(false));
  };

  const handleZoneChange = (zoneId) => {
    const zone = zones.find((z) => String(z.id ?? z.zone_id) === String(zoneId));
    const zoneName = zone?.name || zone?.zone_name || '';
    setLocation((prev) => ({ ...prev, zoneId, zoneName, areaId: null, areaName: '' }));
    setAreas([]);
    if (errors.zone) setErrors((prev) => ({ ...prev, zone: '' }));

    setLoadingAreas(true);
    axios.get(`https://bdapis.pro.bd/geo/v2.0/unions/${zoneId}`)
      .then((res) => {
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        setAreas(list);
      })
      .catch(() => {
        // Some urban zones or upazilas may not have unions; this is expected
        setAreas([]);
      })
      .finally(() => setLoadingAreas(false));
  };

  const handleAreaChange = (areaId) => {
    const area = areas.find((a) => String(a.id ?? a.area_id) === String(areaId));
    const areaName = area?.name || area?.area_name || '';
    setLocation((prev) => ({ ...prev, areaId, areaName }));
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleBillingChange = (field, value) => {
    setBillingForm((prev) => ({ ...prev, [field]: value }));
    if (billingErrors[field]) setBillingErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const newErrors = { ...INITIAL_ERRORS };
    let valid = true;

    if (!form.fullName.trim()) {
      newErrors.fullName = 'Full name is required.';
      valid = false;
    }
    if (!isGuest && !form.email.trim()) {
      newErrors.email = 'Email address is required.';
      valid = false;
    } else if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      newErrors.email = 'Enter a valid email address.';
      valid = false;
    }
    if (!form.phone.trim()) {
      newErrors.phone = 'Phone number is required.';
      valid = false;
    } else if (!/^(?:\+?88)?01[3-9]\d{8}$/.test(form.phone.trim().replace(/[-\s]/g, ''))) {
      newErrors.phone = 'Enter a valid Bangladeshi phone number.';
      valid = false;
    }
    if (!form.address.trim()) {
      newErrors.address = 'Delivery address is required.';
      valid = false;
    }
    if (!location.cityId) {
      newErrors.city = 'Please select a city / district.';
      valid = false;
    }
    if (!location.zoneId) {
      newErrors.zone = 'Please select a zone.';
      valid = false;
    }

    setErrors(newErrors);

    let billingValid = true;
    if (!billingSameAsShipping) {
      const newBillingErrors = { ...INITIAL_BILLING_ERRORS };
      if (!billingForm.fullName.trim()) { newBillingErrors.fullName = 'Required.'; billingValid = false; }
      if (!billingForm.phone.trim()) { newBillingErrors.phone = 'Required.'; billingValid = false; }
      if (!billingForm.address.trim()) { newBillingErrors.address = 'Required.'; billingValid = false; }
      if (!billingForm.city.trim()) { newBillingErrors.city = 'Required.'; billingValid = false; }
      setBillingErrors(newBillingErrors);
    }

    return valid && billingValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      // Move focus to the first invalid field (after React commits the errors)
      // so keyboard/screen-reader users land on it.
      setTimeout(() => {
        const first = [...document.querySelectorAll('form [aria-invalid="true"]')].find((el) => !el.disabled);
        first?.focus();
        first?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }, 0);
      return;
    }

    if (!agreedToTerms) {
      toast.error('Please agree to the Terms & Conditions, Refund Policy and Privacy Policy.');
      return;
    }

    if (items.length === 0) {
      toast.error('Your bag is empty.');
      return;
    }

    setIsSubmitting(true);

    const billingAddress = billingSameAsShipping
      ? { fullName: form.fullName, phone: form.phone, address: form.address, city: location.cityName }
      : billingForm;

    const orderItems = items.map((item) => ({
      productId: item.productId,
      name: item.name,
      slug: item.slug,
      image: item.image,
      quantity: item.quantity,
      price: item.price,
      salePrice: item.salePrice,
      color: item.colorLabel,
      size: item.sizeLabel,
    }));

    try {
      const res = await axios.post('/api/orders', {
        items: session ? undefined : items.map((item) => ({
          productId: item.productId, size: item.sizeLabel, color: item.colorLabel, quantity: item.quantity,
        })),
        guestInfo: session ? undefined : { name: form.fullName, phone: form.phone, whatsapp: form.whatsapp, email: form.email },
        shippingAddress: {
          fullName: form.fullName, phone: form.phone, city: location.cityName, zone: location.zoneName, area: location.areaName,
          address: form.address, cityId: location.cityId, zoneId: location.zoneId, areaId: location.areaId,
          altPhone: form.altPhone || '',
          whatsapp: form.whatsapp || '',
          email: form.email || session?.user?.email || '',
          note: form.note || '',
        },
        billingAddress,
        note: form.note || '',
        altPhone: form.altPhone || '',
        whatsapp: form.whatsapp || '',
        email: form.email || session?.user?.email || '',
        paymentMethod: paymentMethod === 'cod' ? 'Cash on Delivery' : paymentMethod,
        shippingMethod,
        couponCode: orderSummary.couponCode,
      });
      setOrderNumber(res.data.orderId);
      if (!session && typeof window !== 'undefined') window.localStorage.removeItem('novamart_guest_cart');

      setOrderPlaced(true);
      window.dispatchEvent(new Event('cartUpdated'));
      toast.success('Order placed successfully!');
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to place order. Please try again.';
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (orderPlaced) {
    return (
      <>
        <Head>
          <title>Order Confirmed | MedBid Solutions</title>
          <meta name="robots" content="noindex, nofollow" />
        </Head>
        <Layout>
          <div className="container-page flex justify-center py-14 sm:py-20">
            <div className="card w-full max-w-lg overflow-hidden text-center" role="status">
              <div className="px-6 py-10 sm:px-10">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-signal text-ink">
                  <Check size={32} strokeWidth={2.5} aria-hidden="true" />
                </span>
                <h1 className="heading-display mt-6 text-3xl sm:text-4xl">Order Confirmed</h1>
                <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed text-ink/65">
                  Thank you, {form.fullName.split(' ')[0]}. Your order has been placed and will be delivered within 2–3 business days.
                </p>
                {orderNumber && (
                  <p className="mt-5 inline-flex items-center gap-2 rounded-lg bg-mist px-4 py-2 text-sm">
                    <span className="text-ink/55">Order No.</span>
                    <span className="font-mono font-bold">{orderNumber}</span>
                  </p>
                )}
                <p className="mt-4 text-[13px] text-ink/55">You&apos;ll receive a confirmation call shortly.</p>
                <div className="mt-8 flex flex-col justify-center gap-2.5 sm:flex-row">
                  <Link href="/shop" className="btn btn-primary btn-lg">
                    Continue Shopping
                  </Link>
                  <Link href="/" className="btn btn-outline btn-lg">
                    Go to Home
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </Layout>
      </>
    );
  }

  const isPageLoading = status === 'loading' || cartLoading || isProfileLoading;

  return (
    <>
      <Head>
        <title>Checkout | MedBid Solutions</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <Layout>
        <div className="container-page pb-20 pt-6 sm:pt-8">
          <PageHeader
            title="Checkout"
            breadcrumb={breadcrumbItems}
            meta={
              <span className="inline-flex items-center gap-1.5">
                <Lock size={14} aria-hidden="true" /> Secure checkout
              </span>
            }
          />

          {isPageLoading ? (
            <SkeletonRegion label="Loading checkout…">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_420px] xl:grid-cols-[minmax(0,1fr)_460px]">
                <div className="card space-y-6 p-5 sm:p-7">
                  <Skeleton className="h-5 w-48" />
                  <FormSkeleton fields={6} />
                  <Skeleton className="h-24 w-full rounded-lg" />
                </div>
                <Skeleton className="h-[460px] rounded-xl" />
              </div>
            </SkeletonRegion>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_420px] xl:grid-cols-[minmax(0,1fr)_460px]">
                <div className="card p-5 sm:p-7">
                  <CheckoutContactForm
                    form={form}
                    errors={errors}
                    onChange={handleChange}
                    isGuest={isGuest}
                    cities={cities}
                    loadingCities={loadingCities}
                    citiesError={citiesError}
                    onRetryCities={loadCities}
                    zones={zones}
                    areas={areas}
                    location={location}
                    onCityChange={handleCityChange}
                    onZoneChange={handleZoneChange}
                    onAreaChange={handleAreaChange}
                    loadingZones={loadingZones}
                    loadingAreas={loadingAreas}
                    billingSameAsShipping={billingSameAsShipping}
                    onBillingToggle={setBillingSameAsShipping}
                    billingForm={billingForm}
                    billingErrors={billingErrors}
                    onBillingChange={handleBillingChange}
                  />
                </div>
                <div className="space-y-3 lg:sticky lg:top-24 lg:self-start">
                  <CheckoutOrderSummary
                    items={items}
                    shippingFee={shippingFee}
                    loadingFee={loadingFee}
                    cityName={location.cityName}
                    agreedToTerms={agreedToTerms}
                    onAgreeChange={setAgreedToTerms}
                    onSummaryChange={setOrderSummary}
                    paymentMethod={paymentMethod}
                    onPaymentMethodChange={setPaymentMethod}
                    shippingMethod={shippingMethod}
                    onShippingMethodChange={setShippingMethod}
                  />
                  <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting || undefined} className="btn btn-signal btn-lg btn-block h-14 text-base">
                    <Lock size={17} aria-hidden="true" />
                    {isSubmitting ? 'Placing Order…' : 'Confirm Order'}
                  </button>
                  {!agreedToTerms && <p className="text-center text-[13px] text-ink/55">Please agree to the policies above to confirm.</p>}
                </div>
              </div>
            </form>
          )}
        </div>
      </Layout>
    </>
  );
}
