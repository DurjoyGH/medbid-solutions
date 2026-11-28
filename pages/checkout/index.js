// pages/checkout/index.js

import Head from 'next/head';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import axios from 'axios';
import { Lock } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import PageHeader from '@/components/ui/PageHeader';
import { FormSkeleton, Skeleton, SkeletonRegion } from '@/components/ui/Skeleton';
import CheckoutContactForm from '@/components/checkout/CheckoutContactForm';
import CheckoutOrderSummary from '@/components/checkout/CheckoutOrderSummary';
import OrderConfirmation from '@/components/checkout/OrderConfirmation';
import useCart, { GUEST_CART_KEY } from '@/hooks/useCart';
import useBdLocation from '@/hooks/useBdLocation';
import { endCheckout, hasCheckoutAccess } from '@/lib/client/checkoutAccess';
import { BD_PHONE_PATTERN } from '@/constants/checkout';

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
  const router = useRouter();
  const [hasAccess, setHasAccess] = useState(false);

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
  const [placedOrder, setPlacedOrder] = useState(null);
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [orderSummary, setOrderSummary] = useState({
    subtotal: 0, discountAmount: 0, couponCode: '', shippingFee: 0, total: 0
  });
  const [shippingFee, setShippingFee] = useState(null);
  const {
    location, cities, loadingCities, citiesError, reloadCities, zones, loadingZones, areas, loadingAreas,
    selectCity, selectZone, selectArea, restore: restoreLocation,
  } = useBdLocation();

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

  // Standard courier rate: ৳60 inside Dhaka, ৳120 outside Dhaka
  useEffect(() => {
    setShippingFee(location.cityName ? (location.cityName.toLowerCase().includes('dhaka') ? 60 : 120) : null);
  }, [location.cityName]);

  // Prefill from the customer's saved profile — registered customers only
  // (FR-009). Guests simply fill the form themselves (FR-008).
  useEffect(() => {
    if (status === 'authenticated' && session) {
      setIsProfileLoading(true);
      axios.get('/api/users/profile').then((profRes) => {
        const profile = profRes.data;
        const saved = profile?.addresses?.find((a) => a.isDefault) || profile?.addresses?.[0];
        setForm((prev) => ({
          ...prev,
          fullName: saved?.recipientName || profile.name || '',
          phone: saved?.phone || profile.phone || '',
          email: profile.email || '',
          whatsapp: saved?.whatsapp || '',
          altPhone: saved?.altPhone || '',
          address: saved?.addressLine1 || '',
        }));
        if (saved) restoreLocation(saved);
      }).catch(() => {
        toast.error('Failed to load your profile. Please refresh the page.');
      }).finally(() => {
        setIsProfileLoading(false);
      });
    }
    // Keyed on the user id so a session refresh does not overwrite typed values.
  }, [session?.user?.id, status, restoreLocation]);

  // Typed addresses and empty bags go to the shop instead.
  useEffect(() => {
    if (hasCheckoutAccess()) setHasAccess(true);
    else router.replace('/shop');
  }, []);

  useEffect(() => {
    if (!hasAccess || orderPlaced || isSubmitting || status === 'loading' || cartLoading) return;
    if (items.length === 0) router.replace('/shop');
  }, [hasAccess, orderPlaced, isSubmitting, status, cartLoading, items.length]);

  // The button that places the order sits far down the page.
  useEffect(() => {
    if (!orderPlaced) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }, [orderPlaced]);

  const handleCityChange = (cityId) => {
    selectCity(cityId);
    if (errors.city) setErrors((prev) => ({ ...prev, city: '' }));
  };

  const handleZoneChange = (zoneId) => {
    selectZone(zoneId);
    if (errors.zone) setErrors((prev) => ({ ...prev, zone: '' }));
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
    } else if (!BD_PHONE_PATTERN.test(form.phone.trim().replace(/[-\s]/g, ''))) {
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
      setPlacedOrder(res.data.order);
      // Lets the public tracking page open this order without retyping the phone.
      window.sessionStorage.setItem(`trackPhone:${res.data.orderId}`, form.phone.trim());
      if (!session && typeof window !== 'undefined') window.localStorage.removeItem(GUEST_CART_KEY);

      setOrderPlaced(true);
      endCheckout();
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
          <OrderConfirmation
            firstName={form.fullName.split(' ')[0]}
            orderNumber={orderNumber}
            order={placedOrder}
            trackHref={`${session ? '/account/track' : '/track-order'}?id=${encodeURIComponent(orderNumber)}`}
          />
        </Layout>
      </>
    );
  }

  // About to redirect: render nothing rather than a glimpse of checkout. This
  // also keeps the pre-built HTML of /checkout empty.
  const bagIsEmpty = status !== 'loading' && !cartLoading && items.length === 0;
  if (!hasAccess || bagIsEmpty) {
    return (
      <Head>
        <title>Checkout | MedBid Solutions</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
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
                    onRetryCities={reloadCities}
                    zones={zones}
                    areas={areas}
                    location={location}
                    onCityChange={handleCityChange}
                    onZoneChange={handleZoneChange}
                    onAreaChange={selectArea}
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
                    loadingFee={false}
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
