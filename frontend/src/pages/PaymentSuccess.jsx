import { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { FiCopy, FiMessageSquare, FiVideo } from 'react-icons/fi';
import { getCurrencyDecimals } from '../utils/countryCurrency';
import { toast } from 'react-toastify';

const PaymentSuccess = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [booking, setBooking] = useState(null);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (!token) return;
    const fetchBooking = async () => {
      try {
        const { data } = await axios.get(`/api/bookings/${id}`, {
          params: { token },
        });
        setBooking(data);
      } catch (error) {
        setLoadError(error.response?.data?.message || 'Could not load this booking. Please use Track Booking to verify your details.');
      }
    };
    fetchBooking();
  }, [id, token]);

  const displayError = !token
    ? 'Use your secure tracking link from email or look up your booking below.'
    : loadError;

  if (displayError) {
    return (
      <div style={{ minHeight: '100svh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--clr-parchment)', padding: 'calc(var(--nav-h) + 24px) 24px 80px' }}>
        <div style={{ maxWidth: '460px', width: '100%', background: '#fff', border: '1px solid var(--clr-border)', borderRadius: 'var(--r-xl)', padding: '36px', textAlign: 'center', boxShadow: 'var(--shadow-sm)' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 500, color: 'var(--clr-ink)', marginBottom: '12px' }}>
            Booking Access Required
          </h2>
          <p style={{ fontSize: '0.9375rem', color: 'var(--clr-warm-gray)', lineHeight: 1.6, marginBottom: '24px' }}>
            {displayError}
          </p>
          <Link to="/track-booking" className="btn-primary" style={{ display: 'inline-flex', width: '100%', justifyContent: 'center', height: 48, alignItems: 'center', borderRadius: 'var(--r-md)' }}>
            Track Your Booking
          </Link>
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div style={{ minHeight: '100svh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--clr-parchment)' }}>
        <div className="spinner" style={{ width: 36, height: 36 }} />
      </div>
    );
  }

  const isPaid = Boolean(booking.paidAt);
  const isQueued = !isPaid && booking.bookingStatus === 'Queued';
  const isAccepted = isPaid || (booking.paymentStatus === 'Completed' && ['Accepted', 'Completed'].includes(booking.bookingStatus));
  const isRejected = booking.bookingStatus === 'Rejected';
  const bookingRef = booking.invoiceNumber || booking._id;

  const copyText = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied`);
    } catch {
      toast.info(`${label}: ${text}`);
    }
  };

  const handleDownloadInvoice = async () => {
    try {
      const { data } = await axios.get(`/api/invoice/${id}`, {
        params: { token },
        responseType: 'blob',
      });
      const url = URL.createObjectURL(data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice-${booking.invoiceNumber || id}.pdf`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      toast.error('Could not download your invoice. Please try again.');
    }
  };

  const displayPrice = isPaid
    ? booking.paymentAmountMinor / 10 ** (booking.paymentAmountDecimals ?? getCurrencyDecimals(booking.currency))
    : booking.convertedAmount || booking.price;

  return (
    <div style={{ minHeight: '100svh', background: 'var(--clr-parchment)', paddingTop: 'calc(var(--nav-h) + 32px)', paddingBottom: '80px', display: 'flex', justifyContent: 'center' }}>
      <div style={{ maxWidth: '640px', width: '100%', padding: '0 24px' }}>

        {/* ── Status Header ── */}
        {isQueued && (
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              style={{
                width: 72, height: 72, borderRadius: '50%',
                background: 'var(--clr-warn-bg, #fef3c7)', color: 'var(--clr-warn-text, #d97706)',
                border: '1.5px solid var(--clr-warn-border, #fcd34d)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', margin: '0 auto 24px',
              }}
            >
              ⏳
            </motion.div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', fontWeight: 500, color: 'var(--clr-ink)', letterSpacing: '-0.02em', marginBottom: '12px' }}>
              Booking Under Review
            </h2>
            <p style={{ fontSize: '0.9375rem', color: 'var(--clr-warm-gray)', lineHeight: 1.6, maxWidth: '460px', margin: '0 auto' }}>
              Your payment confirmation is pending.
            </p>
          </div>
        )}

        {isAccepted && (
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              style={{
                width: 72, height: 72, borderRadius: '50%',
                background: 'var(--clr-success-bg, #e8f5e9)', color: 'var(--clr-success-text, #2e7d32)',
                border: '1.5px solid var(--clr-success-border, #a5d6a7)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', margin: '0 auto 24px',
              }}
            >
              ✓
            </motion.div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', fontWeight: 500, color: 'var(--clr-forest-750, #1b3d20)', letterSpacing: '-0.02em', marginBottom: '12px' }}>
              {isPaid ? 'Payment Confirmed' : 'Booking Confirmed'}
            </h2>
            <p style={{ fontSize: '0.9375rem', color: 'var(--clr-warm-gray)', lineHeight: 1.6, maxWidth: '460px', margin: '0 auto' }}>
              {booking.appointmentDate ? 'Your appointment has been scheduled.' : 'We will confirm your appointment slot within 2–3 days. Save your booking reference or tracking link below.'}
            </p>
          </div>
        )}

        {isRejected && (
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              style={{
                width: 72, height: 72, borderRadius: '50%',
                background: '#fee2e2', color: '#ef4444', border: '1.5px solid #fecaca',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', margin: '0 auto 24px',
              }}
            >
              ✕
            </motion.div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', fontWeight: 500, color: '#b91c1c', letterSpacing: '-0.02em', marginBottom: '12px' }}>
              Transfer Verification Failed
            </h2>
            <p style={{ fontSize: '0.9375rem', color: 'var(--clr-warm-gray)', lineHeight: 1.6, maxWidth: '460px', margin: '0 auto' }}>
              Our financial desk was unable to match the payment details submitted. Please reach out to customer support to coordinate.
            </p>
          </div>
        )}

        {/* ── Summary Card ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          style={{
            background: '#fff', border: '1px solid var(--clr-border)', borderRadius: 'var(--r-xl)',
            padding: '40px', boxShadow: 'var(--shadow-sm)', marginBottom: '32px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--clr-border)', paddingBottom: '20px', marginBottom: '28px', gap: '12px', flexWrap: 'wrap' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.375rem', fontWeight: 500, color: 'var(--clr-ink)' }}>
              Booking Summary
            </h3>
            <span style={{
              display: 'inline-flex', padding: '6px 14px', borderRadius: '99px',
              fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
              background: isQueued ? '#fffbeb' : isAccepted ? 'var(--clr-forest-50)' : '#fef2f2',
              color: isQueued ? '#b45309' : isAccepted ? 'var(--clr-forest-700)' : '#b91c1c',
              border: '1px solid', borderColor: isQueued ? '#fde68a' : isAccepted ? 'var(--clr-border)' : '#fca5a5',
            }}>
              {isPaid && booking.bookingStatus === 'Queued' ? 'Awaiting schedule' : booking.bookingStatus}
            </span>
          </div>

          {/* Copyable Booking Reference */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap',
            background: 'var(--clr-forest-50)', border: '1px solid var(--clr-border)', borderRadius: 'var(--r-md)',
            padding: '14px 16px', marginBottom: '24px',
          }}>
            <div>
              <p style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--clr-warm-gray)', marginBottom: '2px' }}>
                Booking Reference (Save this to track anytime)
              </p>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9375rem', fontWeight: 700, color: 'var(--clr-forest-750)', overflowWrap: 'anywhere' }}>
                {bookingRef}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyText(bookingRef, 'Booking reference')}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 12px',
                borderRadius: 'var(--r-md)', border: '1px solid var(--clr-border-strong)', background: '#fff',
                color: 'var(--clr-forest-700)', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer',
              }}
            >
              <FiCopy size={13} /> Copy
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '28px' }}>
            <div>
              <p style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--clr-warm-gray)', marginBottom: '3px' }}>Session</p>
              <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--clr-ink)' }}>{booking.appointmentType}</p>
            </div>
            <div>
              <p style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--clr-warm-gray)', marginBottom: '3px' }}>Channel</p>
              <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--clr-ink)', textTransform: 'capitalize' }}>{booking.callType}</p>
            </div>
            <div>
              <p style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--clr-warm-gray)', marginBottom: '3px' }}>Scheduled For</p>
              <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--clr-ink)' }}>
                {booking.appointmentDate ? `${new Date(booking.appointmentDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}${booking.appointmentTime ? ` at ${booking.appointmentTime}` : ''}` : 'Session time to be arranged'} · {booking.duration} Min
              </p>
            </div>
            <div>
              <p style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--clr-warm-gray)', marginBottom: '3px' }}>Total Amount</p>
              <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--clr-ink)' }}>
                {booking.currencySymbol || '₹'}{displayPrice.toLocaleString()}
              </p>
            </div>
            {(booking.razorpayPaymentId || booking.transactionId) && (
              <div style={{ gridColumn: '1 / -1' }}>
                <p style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--clr-warm-gray)', marginBottom: '3px' }}>Transaction ID</p>
                <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--clr-ink)', overflowWrap: 'anywhere' }}>{booking.razorpayPaymentId || booking.transactionId}</p>
              </div>
            )}
            <div>
              <p style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--clr-warm-gray)', marginBottom: '3px' }}>Payment Method</p>
              <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--clr-ink)' }}>{booking.paymentMethod}</p>
            </div>
          </div>

          {booking.zoomMeetingLink && booking.bookingStatus === 'Accepted' && (
            <a
              href={booking.zoomMeetingLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
              style={{ width: '100%', height: 48, borderRadius: 'var(--r-md)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '16px' }}
            >
              <FiVideo size={16} /> Join Zoom Meeting
            </a>
          )}

          {booking.adminSuggestion?.trim() && (
            <div style={{
              marginBottom: '24px', padding: '16px', background: 'var(--clr-forest-50)',
              border: '1px solid var(--clr-border)', borderLeft: '3px solid var(--clr-forest-600)', borderRadius: 'var(--r-md)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap', marginBottom: '6px' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--clr-forest-700)' }}>
                  <FiMessageSquare size={12} /> Guidance from Baghya Ashok
                </span>
                {booking.adminSuggestionAt && (
                  <span style={{ fontSize: '0.625rem', color: 'var(--clr-warm-gray)' }}>
                    {new Date(booking.adminSuggestionAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </span>
                )}
              </div>
              <p style={{ fontSize: '0.875rem', lineHeight: 1.65, color: 'var(--clr-ink-muted)', whiteSpace: 'pre-wrap', margin: 0 }}>
                {booking.adminSuggestion}
              </p>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {isAccepted && (
              <button
                onClick={handleDownloadInvoice}
                className="btn-primary"
                style={{ width: '100%', height: 48, borderRadius: 'var(--r-md)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                📥 Download Invoice Statement
              </button>
            )}
            <button
              type="button"
              onClick={() => copyText(window.location.href, 'Tracking link')}
              style={{
                width: '100%', height: 48, borderRadius: 'var(--r-md)',
                border: '1.5px solid var(--clr-border-strong)', background: '#fff',
                color: 'var(--clr-forest-700)', fontSize: '0.875rem', fontWeight: 600,
                cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              }}
            >
              <FiCopy size={14} /> Copy Private Tracking Link
            </button>
            {isQueued && (
              <button
                onClick={() => toast.info('Invoice will be available once your booking is confirmed.')}
                style={{
                  width: '100%', height: 48, borderRadius: 'var(--r-md)',
                  background: '#f9f8f6', border: '1.5px solid var(--clr-border)',
                  color: 'var(--clr-warm-gray)', fontSize: '0.875rem', fontWeight: 600, cursor: 'not-allowed',
                }}
                disabled
              >
                Verification Pending Confirmation
              </button>
            )}
            <Link to="/" style={{ width: '100%' }}>
              <button
                className="btn-secondary"
                style={{
                  width: '100%', height: 48, borderRadius: 'var(--r-md)',
                  boxShadow: 'none', border: '1px solid var(--clr-border)', background: '#fff',
                }}
              >
                Return Home
              </button>
            </Link>
          </div>
        </motion.div>

        {/* ── Banner Panel ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
          style={{
            position: 'relative', height: 180, borderRadius: 'var(--r-xl)', overflow: 'hidden',
            boxShadow: 'var(--shadow-sm)', border: '1px solid var(--clr-border)',
          }}
        >
          <div style={{ position: 'absolute', inset: 0, backgroundImage: "url('/hero-bg.png')", backgroundSize: 'cover', backgroundPosition: 'center', filter: 'brightness(0.35)' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 0%, rgba(13,26,14,0.85) 100%)' }} />
          <div style={{ position: 'relative', zIndex: 1, padding: '24px', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'flex-start' }}>
            <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 500, color: '#fff', marginBottom: '4px' }}>
              Setting Your Intentions
            </h4>
            <p style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.6, maxWidth: '480px' }}>
              We encourage you to pause, disconnect for a few moments, and align your thoughts before this session begins.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
