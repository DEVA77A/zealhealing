import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { usePricing } from '../context/PricingContext';
import countriesList from '../data/countries.json';
import CountrySelector from './CountrySelector';

const NavLink = ({ to, children, onClick }) => {
  const location = useLocation();
  const isActive = location.pathname === to || (to !== '/' && location.pathname.startsWith(to));

  return (
    <Link to={to} onClick={onClick} className="relative group inline-flex items-center whitespace-nowrap">
      <span
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: '0.8125rem',
          fontWeight: isActive ? 600 : 500,
          letterSpacing: '0.01em',
          color: isActive ? 'var(--clr-forest-700)' : 'var(--clr-ink-muted)',
          transition: 'color 200ms ease',
        }}
      >
        {children}
      </span>
      <span
        style={{
          position: 'absolute',
          bottom: '-4px',
          left: 0,
          right: 0,
          height: '1.5px',
          background: 'var(--clr-forest-700)',
          borderRadius: '99px',
          transformOrigin: 'left',
          transform: isActive ? 'scaleX(1)' : 'scaleX(0)',
          opacity: isActive ? 1 : 0,
          transition: 'transform 280ms var(--ease-out-expo), opacity 280ms ease',
        }}
      />
      <span
        style={{
          position: 'absolute',
          bottom: '-4px',
          left: 0,
          right: 0,
          height: '1.5px',
          background: 'var(--clr-forest-400)',
          borderRadius: '99px',
          transformOrigin: 'left',
          transform: 'scaleX(0)',
          opacity: 0,
          transition: 'transform 280ms var(--ease-out-expo), opacity 280ms ease',
        }}
        className="group-hover:!scale-x-100 group-hover:!opacity-100"
      />
    </Link>
  );
};

const Navbar = () => {
  const { country, currency, changeCountry, loading } = usePricing();
  const location = useLocation();
  const [openLocationKey, setOpenLocationKey] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  const mobileOpen = openLocationKey === location.key;
  const closeMobile = () => setOpenLocationKey(null);
  const toggleMobile = () => setOpenLocationKey(prev => (prev === location.key ? null : location.key));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleCountrySelect = (c) => changeCountry(c.country, c.currency, c.symbol);

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/classes', label: 'Appointments' },
    { to: '/sessions', label: 'Sessions' },
    { to: '/track-booking', label: 'Track Booking' },
    { to: '/about', label: 'About' },
  ];

  const navStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    height: 'var(--nav-h)',
    transition: 'background 350ms ease, border-color 350ms ease, backdrop-filter 350ms ease',
    background: scrolled ? 'rgba(250, 248, 244, 0.96)' : 'rgba(250, 248, 244, 0.7)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderBottom: scrolled ? '1px solid var(--clr-border)' : '1px solid transparent',
  };

  return (
    <nav style={navStyle}>
      <div
        className="max-w-[1280px] mx-auto px-6 h-full flex items-center justify-between gap-4"
      >

        {/* ── Logo ── */}
        <Link to="/" className="flex items-center gap-2.5 no-underline shrink-0">
          <div style={{
            width: 36, height: 36, borderRadius: '50%', overflow: 'hidden',
            border: '1.5px solid var(--clr-border-strong)',
            flexShrink: 0,
            background: '#fff',
          }}>
            <img src="/logo.png" alt="Zeal Healing" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>
          <span style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.125rem',
            fontWeight: 600,
            color: 'var(--clr-forest-900)',
            letterSpacing: '-0.01em',
            lineHeight: 1,
          }}>
            Zeal Healing
          </span>
        </Link>

        {/* ── Desktop Navigation ── */}
        <div className="hidden md:flex items-center gap-5 lg:gap-9">
          {navLinks.map(link => (
            <NavLink key={link.to} to={link.to}>{link.label}</NavLink>
          ))}
        </div>

        {/* ── Desktop Right ── */}
        <div className="hidden md:flex items-center gap-3 lg:gap-4 shrink-0">
          {!loading && (
            <CountrySelector
              countriesList={countriesList}
              country={country}
              currency={currency}
              onCountryChange={handleCountrySelect}
            />
          )}

          <Link to="/sessions" className="inline-flex items-center shrink-0">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="btn-primary"
              style={{ height: 40, fontSize: '0.8125rem', padding: '0 20px', borderRadius: 'var(--r-md)' }}
            >
              Book a Session
            </motion.button>
          </Link>
        </div>

        {/* ── Mobile Hamburger ── */}
        <button
          onClick={toggleMobile}
          className="flex md:hidden flex-col items-center justify-center gap-[5px] w-10 h-10 p-2 bg-transparent border-0 cursor-pointer shrink-0 transition-colors"
          style={{ borderRadius: 'var(--r-md)' }}
          aria-label="Toggle menu"
        >
          <motion.span
            animate={mobileOpen ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }}
            transition={{ duration: 0.22 }}
            style={{ width: 20, height: 1.5, background: 'var(--clr-ink)', borderRadius: 99, display: 'block' }}
          />
          <motion.span
            animate={mobileOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.22 }}
            style={{ width: 20, height: 1.5, background: 'var(--clr-ink)', borderRadius: 99, display: 'block' }}
          />
          <motion.span
            animate={mobileOpen ? { rotate: -45, y: -6 } : { rotate: 0, y: 0 }}
            transition={{ duration: 0.22 }}
            style={{ width: 20, height: 1.5, background: 'var(--clr-ink)', borderRadius: 99, display: 'block' }}
          />
        </button>
      </div>

      {/* ── Mobile Menu ── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="md:hidden"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            style={{
              overflow: 'hidden',
              background: 'rgba(250, 248, 244, 0.98)',
              backdropFilter: 'blur(20px)',
              borderTop: '1px solid var(--clr-border)',
            }}
          >
            <div style={{ padding: '20px 24px 28px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginBottom: '20px' }}>
                {navLinks.map((link, i) => (
                  <motion.div
                    key={link.to}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04, duration: 0.22 }}
                  >
                    <Link
                      to={link.to}
                      onClick={closeMobile}
                      style={{
                        display: 'block',
                        padding: '12px 16px',
                        borderRadius: 'var(--r-md)',
                        fontSize: '1rem',
                        fontWeight: 500,
                        color: 'var(--clr-ink)',
                        transition: 'background 150ms ease, color 150ms ease',
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'var(--clr-forest-50)'; e.currentTarget.style.color = 'var(--clr-forest-700)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = 'var(--clr-ink)'; }}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                ))}
              </div>

              {!loading && (
                <div style={{ marginBottom: '16px', padding: '0 16px' }}>
                  <CountrySelector
                    countriesList={countriesList}
                    country={country}
                    currency={currency}
                    onCountryChange={(c) => { handleCountrySelect(c); closeMobile(); }}
                  />
                </div>
              )}

              <div style={{ borderTop: '1px solid var(--clr-border)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <Link to="/sessions" onClick={closeMobile}>
                  <button className="btn-primary" style={{ width: '100%', borderRadius: 'var(--r-md)' }}>
                    Book a Session
                  </button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
