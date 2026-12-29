import { useState, useEffect, useId } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import {
  FiCalendar,
  FiChevronDown,
  FiLock,
  FiMapPin,
  FiPhone,
  FiVideo,
} from 'react-icons/fi';
import { usePricing } from '../context/PricingContext';
import { roundToCurrency } from '../utils/countryCurrency';

const GUEST_DETAILS_KEY = 'guestCheckoutDetails';

const loadSavedGuest = () => {
  try {
    const raw = localStorage.getItem(GUEST_DETAILS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const FormField = ({
  label,
  name,
  type = 'text',
  placeholder,
  value,
  onChange,
  required,
  optional,
  autoComplete,
}) => {
  const inputId = useId();

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={inputId}
        className="text-[11px] font-bold uppercase tracking-[0.11em]"
        style={{
          fontFamily: 'var(--font-body)',
          color: 'var(--clr-forest-700)',
        }}
      >
        {label}
        {required && (
          <span className="ml-0.5" style={{ color: 'var(--clr-forest-600)' }}>
            *
          </span>
        )}
        {optional && (
          <span
            className="ml-1.5 font-medium normal-case tracking-normal"
            style={{ color: 'var(--clr-warm-gray)' }}
          >
            (optional)
          </span>
        )}
      </label>
      <input
        id={inputId}
        type={type}
        name={name}
        className="input-field"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        autoComplete={autoComplete}
        style={{
          height: 46,
          padding: '0 14px',
          fontSize: '0.9375rem',
          borderRadius: 'var(--r-md)',
        }}
      />
    </div>
  );
};

const Checkout = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    country,
    countryCode,
    currency,
    symbol,
    getPrice,
    formatPrice,
    exchangeRate,
    gstRate,
    isDomestic,
  } = usePricing();

  // Region follows the detected location: India is domestic, anywhere else is
  // abroad. Derived from isDomestic (country code / currency) so it stays
  // correct even if the server omits countryCategory.
  const countryCategory = isDomestic ? 'india' : 'abroad';

  const [selectedPkg, setSelectedPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savedExists, setSavedExists] = useState(() => Boolean(loadSavedGuest()));
  const [useDifferentWhatsApp, setUseDifferentWhatsApp] = useState(() => {
    const saved = loadSavedGuest();
    return Boolean(
      saved?.customerWhatsApp?.trim() &&
        saved.customerWhatsApp.trim() !== (saved.customerPhone || '').trim()
    );
  });
  const [showNotes, setShowNotes] = useState(false);

  const [formData, setFormData] = useState(() => {
    const saved = loadSavedGuest() || {};
    return {
      customerName: saved.customerName || '',
      customerEmail: saved.customerEmail || '',
      customerPhone: saved.customerPhone || '',
      customerWhatsApp: saved.customerWhatsApp || saved.customerPhone || '',
      address: saved.address || '',
      pincode: saved.pincode || '',
      district: saved.district || '',
      state: saved.state || '',
      savedCountry: saved.country || '',
      notes: '',
    };
  });

  useEffect(() => {
    let active = true;
    const fetchClassDetails = async () => {
      try {
        const { data } = await axios.get(`/api/classes/${id}`);
        if (active) {
          setSelectedPkg(data);
          setLoading(false);
        }
      } catch {
        if (active) {
          navigate('/sessions');
        }
      }
    };
    fetchClassDetails();
    return () => {
      active = false;
    };
  }, [id, navigate]);

  const resolvedCountry = country || formData.savedCountry || '';
  const regionLabel = resolvedCountry
    ? `${resolvedCountry} · ${isDomestic ? 'Domestic' : 'International'}`
    : 'Detecting…';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'customerPhone' && !useDifferentWhatsApp
        ? { customerWhatsApp: value }
        : {}),
    }));
  };

  const toggleDifferentWhatsApp = () => {
    setUseDifferentWhatsApp((prev) => {
      const next = !prev;
      if (!next) {
        setFormData((current) => ({
          ...current,
          customerWhatsApp: current.customerPhone,
        }));
      }
      return next;
    });
  };

  const clearSavedDetails = () => {
    try {
      localStorage.removeItem(GUEST_DETAILS_KEY);
    } catch {
      // Ignore storage errors
    }
    setSavedExists(false);
    setUseDifferentWhatsApp(false);
    setFormData((prev) => ({
      ...prev,
      customerName: '',
      customerEmail: '',
      customerPhone: '',
      customerWhatsApp: '',
      address: '',
      pincode: '',
      district: '',
      state: '',
      savedCountry: '',
      notes: '',
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const customerDetails = {
      customerName: formData.customerName,
      customerEmail: formData.customerEmail,
      customerPhone: formData.customerPhone,
      customerWhatsApp: useDifferentWhatsApp
        ? formData.customerWhatsApp
        : formData.customerPhone,
      address: formData.address,
      pincode: formData.pincode,
      district: formData.district,
      state: formData.state,
      country: resolvedCountry,
      countryCategory,
      notes: formData.notes,
    };

    // Save contact details locally in this browser for faster repeat bookings (no server account).
    const reusable = {
      customerName: customerDetails.customerName,
      customerEmail: customerDetails.customerEmail,
      customerPhone: customerDetails.customerPhone,
      customerWhatsApp: customerDetails.customerWhatsApp,
      address: customerDetails.address,
      pincode: customerDetails.pincode,
      district: customerDetails.district,
      state: customerDetails.state,
      country: customerDetails.country,
    };
    try {
      localStorage.setItem(GUEST_DETAILS_KEY, JSON.stringify(reusable));
      setSavedExists(true);
    } catch {
      // Ignore storage quota errors so checkout can still proceed.
    }

    const dynamicPrice = getPrice(
      selectedPkg.type,
      selectedPkg.duration,
      selectedPkg.price
    );
    const bookingData = {
      attemptId: crypto.randomUUID(),
      package: {
        ...selectedPkg,
        dynamicPrice,
        baseINRAmount: selectedPkg.price,
      },
      // Use the location-derived values directly rather than mirrored form
      // state, so the submitted region can never lag behind detection.
      pricingContext: {
        country,
        countryCode,
        countryCategory,
        currency,
        symbol,
        exchangeRate,
        gstRate,
      },
      customerDetails,
    };
    localStorage.setItem('pendingBooking', JSON.stringify(bookingData));
    navigate('/payment');
  };

  if (loading || !selectedPkg) {
    return (
      <div
        className="min-h-[100svh] flex flex-col items-center justify-center gap-4"
        style={{ background: 'var(--clr-parchment)' }}
      >
        <div className="spinner" style={{ width: 36, height: 36 }} />
        <p className="text-sm" style={{ color: 'var(--clr-warm-gray)' }}>
          Preparing your checkout…
        </p>
      </div>
    );
  }

  const basePrice = getPrice(
    selectedPkg.type,
    selectedPkg.duration,
    selectedPkg.price
  );
  // GST applies to every booking, international included. Amounts are rounded
  // to the currency's own precision so the lines shown always sum to the total.
  const effectiveGstRate = gstRate || 0;
  const gstAmount = roundToCurrency(
    basePrice * (effectiveGstRate / 100),
    currency
  );
  const totalPrice = roundToCurrency(basePrice + gstAmount, currency);

  const summaryItems = [
    {
      icon: FiCalendar,
      label: 'Scheduling',
      main: 'To be arranged after booking',
    },
    {
      icon: selectedPkg.type === 'voice' ? FiPhone : FiVideo,
      label: 'Session',
      main: `${selectedPkg.type === 'voice' ? 'Voice' : 'Video'} call`,
      sub: `${selectedPkg.duration} minutes`,
    },
    {
      icon: FiMapPin,
      label: 'Billing Region',
      main: regionLabel,
    },
  ];

  return (
    <div
      className="min-h-[100svh]"
      style={{
        background: 'var(--clr-parchment)',
        paddingTop: 'calc(var(--nav-h) + 32px)',
      }}
    >
      <div className="max-w-[1160px] mx-auto px-6 pb-20">
        {/* ── Page Header ── */}
        <div className="mb-7">
          <h1
            className="text-3xl sm:text-[2.25rem] font-medium tracking-tight"
            style={{
              fontFamily: 'var(--font-display)',
              color: 'var(--clr-ink)',
            }}
          >
            Confirm Details
          </h1>
        </div>

        {/* ── Two-column Layout ── */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 items-start">
          {/* ── Left Column: Compact Guest Form ── */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white p-6 sm:p-8"
            style={{
              border: '1px solid var(--clr-border)',
              borderRadius: 'var(--r-xl)',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            {/* Card Header */}
            <div
              className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pb-4 mb-6 border-b"
              style={{ borderColor: 'var(--clr-border)' }}
            >
              <h2
                className="text-xl sm:text-[1.375rem] font-medium"
                style={{
                  fontFamily: 'var(--font-display)',
                  color: 'var(--clr-ink)',
                }}
              >
                Your Contact Details
              </h2>
              {savedExists && (
                <button
                  type="button"
                  onClick={clearSavedDetails}
                  className="bg-transparent border-0 p-0 text-xs font-medium underline underline-offset-2 cursor-pointer transition-opacity hover:opacity-75"
                  style={{ color: 'var(--clr-warm-gray)' }}
                >
                  Clear saved details
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              {/* Row 1: Name & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  label="Full Name"
                  name="customerName"
                  type="text"
                  placeholder="Your complete name"
                  value={formData.customerName}
                  onChange={handleChange}
                  autoComplete="name"
                  required
                />
                <FormField
                  label="Email Address"
                  name="customerEmail"
                  type="email"
                  placeholder="name@example.com"
                  value={formData.customerEmail}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>

              {/* Row 2: Phone / WhatsApp */}
              <div>
                <FormField
                  label={
                    useDifferentWhatsApp
                      ? 'Phone Number'
                      : 'Phone / WhatsApp Number'
                  }
                  name="customerPhone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={formData.customerPhone}
                  onChange={handleChange}
                  autoComplete="tel"
                  required
                />
                <button
                  type="button"
                  onClick={toggleDifferentWhatsApp}
                  className="mt-2 bg-transparent border-0 p-0 text-xs font-semibold cursor-pointer transition-opacity hover:opacity-80"
                  style={{ color: 'var(--clr-forest-700)' }}
                >
                  {useDifferentWhatsApp
                    ? '− Use same number for WhatsApp'
                    : '+ Use a different WhatsApp number'}
                </button>

                <AnimatePresence initial={false}>
                  {useDifferentWhatsApp && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pt-3">
                        <FormField
                          label="WhatsApp Number"
                          name="customerWhatsApp"
                          type="tel"
                          placeholder="With country code, e.g. +1 555 0100"
                          value={formData.customerWhatsApp}
                          onChange={handleChange}
                          autoComplete="tel"
                          required
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Row 3: Street Address & PIN (required) */}
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_190px] gap-4 items-end">
                <FormField
                  label="Street Address"
                  name="address"
                  type="text"
                  placeholder="House/Flat no., street, landmark"
                  value={formData.address}
                  onChange={handleChange}
                  autoComplete="street-address"
                  required
                />
                <FormField
                  label="PIN / Postal Code"
                  name="pincode"
                  type="text"
                  placeholder="e.g. 637001"
                  value={formData.pincode}
                  onChange={handleChange}
                  autoComplete="postal-code"
                  required
                />
              </div>

              {/* Row 4: City & State */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  label="City / District"
                  name="district"
                  type="text"
                  placeholder="City or district"
                  value={formData.district}
                  onChange={handleChange}
                  autoComplete="address-level2"
                  required
                />
                <FormField
                  label="State / Province"
                  name="state"
                  type="text"
                  placeholder="State or province"
                  value={formData.state}
                  onChange={handleChange}
                  autoComplete="address-level1"
                  required
                />
              </div>

              {/* Collapsed Optional Section: Notes / Intentions */}
              <div
                className="overflow-hidden"
                style={{
                  border: '1px solid var(--clr-border-strong)',
                  borderRadius: 'var(--r-md)',
                  background: 'var(--clr-linen)',
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowNotes((prev) => !prev)}
                  aria-expanded={showNotes}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left bg-transparent border-0 cursor-pointer"
                >
                  <span
                    className="text-sm font-medium"
                    style={{ color: 'var(--clr-ink-muted)' }}
                  >
                    {showNotes ? '− ' : '+ '}
                    Add notes / intentions (optional)
                  </span>
                  <FiChevronDown
                    size={16}
                    className="shrink-0 transition-transform duration-200"
                    style={{
                      color: 'var(--clr-forest-700)',
                      transform: showNotes ? 'rotate(180deg)' : 'rotate(0deg)',
                    }}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {showNotes && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div
                        className="px-4 pb-4 pt-3 border-t flex flex-col gap-1.5 bg-white"
                        style={{ borderColor: 'var(--clr-border)' }}
                      >
                        <label
                          htmlFor="checkout-notes"
                          className="text-[11px] font-bold uppercase tracking-[0.11em]"
                          style={{
                            fontFamily: 'var(--font-body)',
                            color: 'var(--clr-forest-700)',
                          }}
                        >
                          Notes / Intentions
                          <span
                            className="ml-1.5 font-medium normal-case tracking-normal"
                            style={{ color: 'var(--clr-warm-gray)' }}
                          >
                            (optional)
                          </span>
                        </label>
                        <textarea
                          id="checkout-notes"
                          name="notes"
                          className="input-field"
                          placeholder="Share any intentions or background you wish your healer to know prior to the session…"
                          value={formData.notes}
                          onChange={handleChange}
                          style={{
                            minHeight: 92,
                            padding: '12px 14px',
                            fontSize: '0.9375rem',
                            borderRadius: 'var(--r-md)',
                            resize: 'vertical',
                            lineHeight: 1.6,
                          }}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Submit */}
              <div className="pt-1 flex flex-col gap-2.5">
                <button
                  type="submit"
                  className="btn-primary w-full text-[0.9375rem]"
                  style={{ height: 50, borderRadius: 'var(--r-md)' }}
                >
                  Verify & Proceed to Payment
                </button>
                <p
                  className="flex items-center justify-center gap-1.5 text-xs text-center"
                  style={{ color: 'var(--clr-warm-gray)' }}
                >
                  <FiLock size={12} className="shrink-0" />
                  <span>
                    Secure payment · Contact details saved only in this browser
                  </span>
                </p>
              </div>
            </form>
          </motion.div>

          {/* ── Right Column: Sticky Booking Summary ── */}
          <aside className="lg:sticky lg:top-[calc(var(--nav-h)+24px)]">
            <motion.div
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white overflow-hidden"
              style={{
                border: '1px solid var(--clr-border)',
                borderRadius: 'var(--r-xl)',
                boxShadow: 'var(--shadow-md)',
              }}
            >
              {/* Header */}
              <div
                className="px-6 py-5"
                style={{ background: 'var(--clr-forest-900)' }}
              >
                <h3
                  className="text-lg font-medium text-white"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Booking Summary
                </h3>
              </div>

              {/* Body */}
              <div className="p-6 flex flex-col gap-5">
                <div className="flex flex-col gap-4">
                  {summaryItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.label} className="flex items-start gap-3.5">
                        <div
                          className="w-9 h-9 shrink-0 flex items-center justify-center"
                          style={{
                            borderRadius: 'var(--r-md)',
                            background: 'var(--clr-forest-50)',
                            border: '1px solid var(--clr-border)',
                            color: 'var(--clr-forest-700)',
                          }}
                        >
                          <Icon size={16} />
                        </div>
                        <div className="min-w-0">
                          <p
                            className="text-[10px] font-bold uppercase tracking-[0.12em] leading-tight mb-0.5"
                            style={{ color: 'var(--clr-warm-gray)' }}
                          >
                            {item.label}
                          </p>
                          <p
                            className="text-sm font-semibold leading-snug"
                            style={{ color: 'var(--clr-ink)' }}
                          >
                            {item.main}
                          </p>
                          {item.sub && (
                            <p
                              className="text-xs font-medium mt-0.5 leading-snug"
                              style={{ color: 'var(--clr-forest-700)' }}
                            >
                              {item.sub}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Price Breakdown */}
                <div
                  className="border-t pt-5 flex flex-col gap-2.5"
                  style={{ borderColor: 'var(--clr-border)' }}
                >
                  <div
                    className="flex items-center justify-between text-sm"
                    style={{ color: 'var(--clr-ink-muted)' }}
                  >
                    <span>Honorarium</span>
                    <span className="font-semibold">
                      {formatPrice(basePrice)}
                    </span>
                  </div>
                  {effectiveGstRate > 0 && (
                    <div
                      className="flex items-center justify-between text-sm"
                      style={{ color: 'var(--clr-ink-muted)' }}
                    >
                      <span>GST ({effectiveGstRate}%)</span>
                      <span className="font-semibold">
                        {formatPrice(gstAmount)}
                      </span>
                    </div>
                  )}
                  <div
                    className="border-t pt-4 mt-1 flex items-center justify-between gap-4"
                    style={{ borderColor: 'var(--clr-border-strong)' }}
                  >
                    <span
                      className="text-sm font-bold"
                      style={{ color: 'var(--clr-ink)' }}
                    >
                      Total Payable
                    </span>
                    <span
                      className="text-[1.75rem] font-semibold leading-none"
                      style={{
                        fontFamily: 'var(--font-display)',
                        color: 'var(--clr-forest-700)',
                      }}
                    >
                      {formatPrice(totalPrice)}
                    </span>
                  </div>
                  <p
                    className="text-[11px] text-center leading-relaxed mt-1"
                    style={{ color: 'var(--clr-warm-gray)' }}
                  >
                    Converted from base INR rates. Support is available for
                    custom invoicing.
                  </p>
                </div>
              </div>
            </motion.div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
