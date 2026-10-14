// pages/checkout/index.js

import Head from 'next/head';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import ReadIntoSection from '@/components/home/ReadInto/ReadIntoSection';
import ProductBreadcrumb from '@/components/products/single/ProductBreadcrumb';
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
    if (!validate()) return;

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
      <meta name="robots" content="noindex, nofollow" />
     </Head>
      <div className="min-h-screen bg-white font-['Inter'] text-black">
        <AnnouncementBar />
        <Navbar />
        <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 pt-28 py-24 text-center">
          <div className="flex h-20 w-20 items-center justify-center border-2 border-black bg-[#FFD400]">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#0A0A0A" strokeWidth="2">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h1 className="mt-6 font-['Archivo'] font-extrabold uppercase text-3xl md:text-4xl">
            Order Confirmed
          </h1>
          <p className="mt-4 max-w-sm text-sm text-black/70">
            Thank you, {form.fullName.split(' ')[0]}. Your order has been placed and will be delivered within 2–3 business days.
          </p>
          {orderNumber && (
            <p className="mt-3 font-mono text-sm font-bold text-black">
              Order No. {orderNumber}
            </p>
          )}
          <p className="mt-2 text-[11px] font-bold uppercase tracking-[0.15em] text-black/50">
            You'll receive a confirmation call shortly.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/shop"
              className="bg-black px-10 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-[#FFD400] hover:text-black"
            >
              Continue Shopping
            </Link>
            <Link
              href="/"
              className="border-2 border-black px-10 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] text-black transition hover:bg-black hover:text-white"
            >
              Go to Home
            </Link>
          </div>
        </div>
        <Footer />
      </div>
       </>
    );
  }

  const isPageLoading = status === 'loading' || cartLoading || isProfileLoading;

  if (isPageLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-black">Loading Checkout...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-['Inter'] text-black">
      <AnnouncementBar />
      <Navbar />

      <main className="px-6 pt-32 pb-12 lg:px-10">
        <div className="mx-auto max-w-[1440px]">
          <ProductBreadcrumb items={breadcrumbItems} />

          <form onSubmit={handleSubmit} noValidate>
            <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_420px] xl:grid-cols-[1fr_460px]">
              <div className="border-2 border-black p-6 md:p-8">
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

              <div className="lg:sticky lg:top-6 lg:self-start space-y-4">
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

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-black py-4 text-[11px] font-bold uppercase tracking-[0.25em] text-white transition hover:bg-[#FFD400] hover:text-black disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? 'Placing Order...' : 'Confirm Order'}
                </button>

                {!agreedToTerms && (
                  <p className="text-center text-[11px] text-black/50">
                    Please agree to the policies above to confirm.
                  </p>
                )}
              </div>
            </div>
          </form>
        </div>
      </main>

      <ReadIntoSection />
      <Footer />
    </div>
  );
}