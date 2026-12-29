import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { FiSearch, FiArrowRight } from 'react-icons/fi';
import { toast } from 'react-toastify';

const TrackBooking = () => {
  const navigate = useNavigate();
  const [reference, setReference] = useState('');
  const [contact, setContact] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await axios.post('/api/bookings/lookup', {
        reference: reference.trim(),
        contact: contact.trim(),
      });
      navigate(`/success/${data.bookingId}?token=${encodeURIComponent(data.accessToken)}`);
    } catch (err) {
      const message = err.response?.data?.message || 'Could not find that booking. Check your details and try again.';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100svh', background: 'var(--clr-parchment)', paddingTop: 'calc(var(--nav-h) + 48px)', paddingBottom: '80px', paddingLeft: '24px', paddingRight: '24px' }}>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        style={{ maxWidth: '480px', margin: '0 auto' }}
      >
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div className="eyebrow" style={{ marginBottom: '12px' }}>
            <span style={{ color: 'var(--clr-forest-400)', marginRight: '8px' }}>—</span>
            No Account Needed
            <span style={{ color: 'var(--clr-forest-400)', marginLeft: '8px' }}>—</span>
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', fontWeight: 500, color: 'var(--clr-ink)', letterSpacing: '-0.02em', marginBottom: '8px' }}>
            Track Your Booking
          </h1>
          <p style={{ fontSize: '0.9375rem', color: 'var(--clr-warm-gray)', lineHeight: 1.6 }}>
            Enter your booking reference and the email or phone number you used at checkout to check your schedule, Zoom link, guidance, and invoice.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            background: '#fff',
            border: '1px solid var(--clr-border)',
            borderRadius: 'var(--r-xl)',
            padding: '36px',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}
        >
          <div className="field-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label htmlFor="track-reference" style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--clr-forest-700)' }}>
              Booking Reference / Invoice No. *
            </label>
            <input
              id="track-reference"
              type="text"
              className="input-field"
              placeholder="e.g. ZH-..."
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              required
              style={{ width: '100%', height: 50, padding: '0 16px', background: '#fff', border: '1.5px solid var(--clr-border-strong)', borderRadius: 'var(--r-md)', fontSize: '0.9375rem' }}
            />
          </div>

          <div className="field-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label htmlFor="track-contact" style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--clr-forest-700)' }}>
              Email Address or Phone Number *
            </label>
            <input
              id="track-contact"
              type="text"
              className="input-field"
              placeholder="name@example.com or +91 98765 43210"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              required
              style={{ width: '100%', height: 50, padding: '0 16px', background: '#fff', border: '1.5px solid var(--clr-border-strong)', borderRadius: 'var(--r-md)', fontSize: '0.9375rem' }}
            />
          </div>

          {error && (
            <p role="alert" style={{ fontSize: '0.8125rem', color: '#b91c1c', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 'var(--r-md)', padding: '10px 14px', margin: 0 }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
            style={{ width: '100%', height: 50, borderRadius: 'var(--r-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.9375rem', opacity: loading ? 0.7 : 1 }}
          >
            <FiSearch size={16} />
            {loading ? 'Looking up…' : 'View Booking'}
            {!loading && <FiArrowRight size={16} />}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--clr-warm-gray)', marginTop: '24px' }}>
          Need a new reading?{' '}
          <Link to="/sessions" style={{ fontWeight: 600, color: 'var(--clr-forest-700)' }}>
            Book a session
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default TrackBooking;
